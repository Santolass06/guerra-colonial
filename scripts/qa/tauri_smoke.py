#!/usr/bin/python3
import datetime
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import signal
import sqlite3
import struct
import subprocess
import sys
import tempfile
import time

ROOT = Path(__file__).resolve().parents[2]
OUT_JSON = Path(os.environ.get('TAURI_SMOKE_OUT_JSON', ROOT / 'research/qa/2026-12-24-tauri-smoke.json'))
SHOT_DIR = Path(os.environ.get('TAURI_SMOKE_SHOT_DIR', ROOT / 'proof/platform'))
RAW_DIR = SHOT_DIR / 'tauri-raw'
DIST_DIR = Path(os.environ.get('TAURI_SMOKE_DIST_DIR', ROOT / 'dist'))
BINARY = ROOT / 'src-tauri/target/debug/guerra-colonial'
SAVE_KEY = 'guerra-colonial-save-v1'
BACKUP_KEY = SAVE_KEY + '-backup'
PATIENCE_MS = 180000
POLL_S = 0.1
PIXEL_POLL_S = 0.15
STABLE_READS = 3
TOP_EXCLUSION_PX = 80
SHOT_NAMES = ['initial', 'prologue', 'scene', 'menu', 'restored', 'restart-start', 'restart-scene']
AX_NAMES = ['initial', 'prologue', 'scene', 'saved', 'menu', 'restored', 'restart-start', 'restart-scene']
EXPECTED_CHECKS = [
  'dist.manifestRecorded',
  'telemetry.buildDisabled',
  'start.reached',
  'start.brandAndControls',
  'start.screenshotCaptured',
  'prologue.reached',
  'prologue.screenshotCaptured',
  'scene.reached',
  'scene.screenshotCaptured',
  'save.statusText',
  'save.persistedState',
  'save.rawEvidencePreserved',
  'menu.startWithContinue',
  'menu.screenshotCaptured',
  'restore.sameScene',
  'restore.screenshotCaptured',
  'restart.ownedProcessStopped',
  'restart.stopPersistedState',
  'restart.persistedState',
  'restart.rawEvidencePreserved',
  'restart.startWithContinue',
  'restart.startScreenshotCaptured',
  'restart.sameScene',
  'restart.sceneScreenshotCaptured',
  'capture.coordinateSpacesRecorded',
  'dist.unchangedAfterRun',
  'telemetry.logMeasuredBeforeCleanup',
  'cleanup.ownedProcessesStopped',
  'cleanup.runDirRemoved',
  'artifacts.hashesVerified',
]


def utc_now():
  return datetime.datetime.now(datetime.timezone.utc).isoformat()


def sha256_bytes(raw):
  return hashlib.sha256(raw).hexdigest()


def sha256_file(path):
  return sha256_bytes(Path(path).read_bytes())


def normalize(value):
  return ' '.join((value or '').split()).casefold()


def png_dimensions(raw):
  if len(raw) < 24 or raw[:8] != b'\x89PNG\r\n\x1a\n':
    raise ValueError('invalid PNG')
  return {'width': struct.unpack('>I', raw[16:20])[0], 'height': struct.unpack('>I', raw[20:24])[0]}


def decode_item_value(raw):
  return json.loads(raw.decode('utf-16le').rstrip('\x00'))


def semantic_signature(tree):
  rows = tree['rows']
  return {
    'documents': [row['name'] for row in rows if row['role'] == 'document web' and row['name']],
    'headings': [row['name'] for row in rows if row['role'] == 'heading' and row['name']],
    'buttons': [row['name'] for row in rows if row['role'] == 'button' and row['name']],
    'statuses': [
      {'role': row['role'], 'name': row['name'], 'text': row['text']}
      for row in rows
      if row['role'] in ('status bar', 'status', 'notification') and (row['name'] or row['text'])
    ],
  }


def phase_signature(signature):
  return {
    'documents': signature['documents'],
    'headings': signature['headings'],
    'buttons': signature['buttons'],
  }


def signature_stability(previous_signature, current_signature, previous_count, predicate_result):
  current = json.dumps(current_signature, ensure_ascii=False, sort_keys=True)
  if predicate_result and current == previous_signature:
    return current, previous_count + 1
  if predicate_result:
    return current, 1
  return None, 0


def expected_coverage(checks, expected=EXPECTED_CHECKS):
  names = [check['name'] for check in checks]
  return len(checks) == len(expected) and all(names.count(name) == 1 for name in expected) and all(check['ok'] for check in checks)


def pixel_stability(history, digest, previous_phase_hash):
  updated = history + [digest] if history and history[-1] == digest else [digest]
  stable = len(updated) >= STABLE_READS and len(set(updated[-STABLE_READS:])) == 1 and digest != previous_phase_hash
  return updated, stable


def read_dist_manifest(dist_dir=DIST_DIR):
  dist_dir = Path(dist_dir)
  files = []
  for path in sorted(item for item in dist_dir.rglob('*') if item.is_file()):
    raw = path.read_bytes()
    files.append({'path': str(path.relative_to(dist_dir)), 'bytes': len(raw), 'sha256': sha256_bytes(raw)})
  digest = hashlib.sha256()
  for file in files:
    digest.update(file['path'].encode() + b'\0' + str(file['bytes']).encode() + b'\0' + file['sha256'].encode() + b'\n')
  return {
    'algorithm': 'SHA-256 over sorted relative path NUL byte length NUL file SHA-256 hex newline for every dist file',
    'fileCount': len(files),
    'sha256': digest.hexdigest(),
    'files': files,
  }


def read_telemetry_build(manifest, dist_dir=DIST_DIR):
  dist_dir = Path(dist_dir)
  candidates = []
  for file in manifest['files']:
    if not file['path'].endswith('.js'):
      continue
    source = (dist_dir / file['path']).read_text()
    zero = 'VITE_TELEMETRY:"0"' in source
    one = 'VITE_TELEMETRY:"1"' in source
    position = source.find('VITE_TELEMETRY:"0"')
    snippet = source[max(0, position - 100):position + 420] if position >= 0 else ''
    candidates.append({
      'bundlePath': file['path'],
      'bundleSha256': file['sha256'],
      'compiledZero': zero,
      'compiledOne': one,
      'enableComparisonPresent': 'VITE_TELEMETRY==="1"' in source,
      'productionDevTrue': bool(re.search(r'DEV\s*:\s*(?:true|!0)', snippet)),
      'snippet': snippet,
      'snippetSha256': sha256_bytes(snippet.encode()) if snippet else None,
    })
  match = next((candidate for candidate in candidates if candidate['compiledZero'] and not candidate['compiledOne'] and candidate['enableComparisonPresent']), None)
  disabled = bool(match and not match['productionDevTrue'])
  return {
    'method': 'static production-bundle evidence; runtime VITE_* environment and native log absence are not build proof',
    'compiledValue': '0' if match else None,
    'bundleDisabled': disabled,
    'productionDevTrue': match['productionDevTrue'] if match else None,
    'match': match,
    'candidates': candidates,
  }


def envelope_summary(envelope, raw):
  state = envelope.get('state') or {}
  return {
    'envelopeVersion': envelope.get('envelopeVersion'),
    'appVersion': envelope.get('appVersion'),
    'savedAt': envelope.get('savedAt'),
    'phase': state.get('phase'),
    'turn': state.get('turn'),
    'sceneIndex': state.get('sceneIndex'),
    'sceneQueue': state.get('sceneQueue'),
    'guidedPresent': 'guided' in state,
    'guided': state.get('guided') if 'guided' in state else None,
    'rawValueSha256': sha256_bytes(raw),
  }


def load_atspi():
  import warnings
  import gi
  warnings.filterwarnings('ignore', category=DeprecationWarning)
  gi.require_version('Atspi', '2.0')
  from gi.repository import Atspi
  Atspi.init()
  return Atspi


class AtspiDriver:
  def __init__(self, deadline):
    self.Atspi = load_atspi()
    self.desktop = self.Atspi.get_desktop(0)
    self.deadline = deadline

  def remaining(self):
    value = self.deadline - time.monotonic()
    if value <= 0:
      raise RuntimeError('shared patience exhausted')
    return value

  def app(self, pid):
    for index in range(self.desktop.get_child_count()):
      app = self.desktop.get_child_at_index(index)
      if app is not None and app.get_process_id() == pid:
        return app
    return None

  def walk(self, acc, depth=0, path='0'):
    yield acc, depth, path
    for index in range(acc.get_child_count()):
      child = acc.get_child_at_index(index)
      if child is not None:
        yield from self.walk(child, depth + 1, path + '.' + str(index))

  def states(self, acc):
    try:
      current = acc.get_state_set()
      names = ('enabled', 'sensitive', 'visible', 'showing', 'focused', 'selected', 'checked', 'pressed')
      return [name for name in names if current.contains(getattr(self.Atspi.StateType, name.upper()))]
    except Exception:
      return []

  def actions(self, acc):
    try:
      return [acc.get_action_name(index) for index in range(acc.get_n_actions())]
    except Exception:
      return []

  def text(self, acc):
    try:
      count = self.Atspi.Text.get_character_count(acc)
      return self.Atspi.Text.get_text(acc, 0, -1) if count else ''
    except Exception:
      return ''

  def row(self, acc, depth, path):
    row = {
      'path': path,
      'depth': depth,
      'role': acc.get_role_name() or 'unknown',
      'name': acc.get_name() or '',
      'text': self.text(acc),
      'description': acc.get_description() or '',
      'states': self.states(acc),
      'actions': self.actions(acc),
    }
    try:
      component = acc.get_component_iface()
      if component:
        extents = component.get_extents(self.Atspi.CoordType.SCREEN)
        row['frame'] = {'x': extents.x, 'y': extents.y, 'w': extents.width, 'h': extents.height}
    except Exception:
      pass
    return row

  def read_tree(self, pid):
    app = self.app(pid)
    if app is None:
      return None
    return {
      'pid': pid,
      'application': app.get_name() or '',
      'capturedAt': utc_now(),
      'rows': [self.row(acc, depth, path) for acc, depth, path in self.walk(app)],
    }

  def wait_semantic(self, pid, description, predicate):
    previous = None
    count = 0
    polls = 0
    started = time.monotonic()
    while True:
      self.remaining()
      tree = self.read_tree(pid)
      polls += 1
      if tree is not None:
        signature = semantic_signature(tree)
        try:
          accepted = bool(predicate(signature, tree))
        except Exception:
          accepted = False
        previous, count = signature_stability(previous, signature, count, accepted)
        if accepted and count >= STABLE_READS:
          return {
            'tree': tree,
            'signature': signature,
            'stableReads': count,
            'pollCount': polls,
            'elapsedMs': round((time.monotonic() - started) * 1000, 3),
          }
      else:
        previous = None
        count = 0
      time.sleep(POLL_S)

  def click(self, pid, label):
    while True:
      self.remaining()
      app = self.app(pid)
      if app is not None:
        matches = []
        for acc, depth, path in self.walk(app):
          if acc.get_role_name() == 'button' and normalize(acc.get_name()) == normalize(label):
            matches.append((acc, path))
        if len(matches) == 1:
          acc, path = matches[0]
          states = self.states(acc)
          actions = self.actions(acc)
          if {'enabled', 'sensitive', 'visible', 'showing'}.issubset(set(states)) and actions:
            index = actions.index('press') if 'press' in actions else 0
            result = acc.do_action(index)
            return {
              'at': utc_now(),
              'pid': pid,
              'label': label,
              'path': path,
              'action': actions[index],
              'actionIndex': index,
              'result': result,
              'states': states,
              'frameUsedForInput': False,
            }
      time.sleep(POLL_S)


class Smoke:
  def __init__(self):
    self.run_dir = Path(tempfile.mkdtemp(prefix='guerra-tauri-smoke-', dir='/tmp'))
    for name in ('data', 'cache', 'config'):
      (self.run_dir / name).mkdir()
    self.deadline = time.monotonic() + PATIENCE_MS / 1000
    self.atspi = AtspiDriver(self.deadline)
    self.checks = []
    self.actions = []
    self.captures = []
    self.semantic_reads = []
    self.process_runs = []
    self.sql_snapshots = {}
    self.handle = None
    self.dist_before = None
    self.dist_after = None
    self.telemetry_build = None
    self.telemetry = None
    self.last_capture_hash = None
    self.fatal = None
    self.notification_layer = None

  def record(self, name, ok, values):
    self.checks.append({'name': name, 'ok': bool(ok), 'values': values})
    return bool(ok)

  def require(self, name, ok, values):
    if not self.record(name, ok, values):
      raise RuntimeError('check failed: ' + name + ' ' + json.dumps(values, ensure_ascii=False)[:1200])

  def prepare_output(self):
    SHOT_DIR.mkdir(parents=True, exist_ok=True)
    removed = []
    for path in SHOT_DIR.glob('tauri-*'):
      if path.is_dir():
        shutil.rmtree(path)
      else:
        path.unlink()
      removed.append(str(path))
    RAW_DIR.mkdir(parents=True, exist_ok=True)
    OUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    return removed

  def env(self):
    env = os.environ.copy()
    env.pop('VITE_TELEMETRY', None)
    env.update({
      'XDG_DATA_HOME': str(self.run_dir / 'data'),
      'XDG_CACHE_HOME': str(self.run_dir / 'cache'),
      'XDG_CONFIG_HOME': str(self.run_dir / 'config'),
      'TELEMETRY_LOG': str(self.run_dir / 'telemetry.jsonl'),
    })
    return env

  def process_identity(self, pid):
    proc = Path('/proc') / str(pid)
    stat = (proc / 'stat').read_text().split()
    env_raw = (proc / 'environ').read_bytes().split(b'\0')
    selected = {}
    for item in env_raw:
      if b'=' not in item:
        continue
      key, value = item.split(b'=', 1)
      if key in (b'XDG_DATA_HOME', b'XDG_CACHE_HOME', b'XDG_CONFIG_HOME', b'TELEMETRY_LOG', b'VITE_TELEMETRY'):
        selected[key.decode()] = value.decode()
    return {
      'pid': pid,
      'cmdline': (proc / 'cmdline').read_bytes().replace(b'\0', b' ').decode().strip(),
      'exe': os.readlink(proc / 'exe'),
      'procStartTimeTicks': stat[21],
      'selectedEnvironment': selected,
    }

  def launch(self, phase):
    stdout_path = RAW_DIR / ('tauri-' + phase + '-stdout.log')
    stderr_path = RAW_DIR / ('tauri-' + phase + '-stderr.log')
    with stdout_path.open('wb') as stdout, stderr_path.open('wb') as stderr:
      popen = subprocess.Popen([str(BINARY)], cwd=ROOT, env=self.env(), stdout=stdout, stderr=stderr, start_new_session=True)
    identity = self.process_identity(popen.pid)
    self.handle = {
      'phase': phase,
      'popen': popen,
      'pid': popen.pid,
      'pgid': os.getpgid(popen.pid),
      'launchedAt': utc_now(),
      'identity': identity,
      'stdoutPath': str(stdout_path),
      'stderrPath': str(stderr_path),
    }
    raw = dict(self.handle)
    raw.pop('popen')
    self.process_runs.append({'event': 'launch', **raw})
    (RAW_DIR / ('tauri-' + phase + '-process-launch.json')).write_text(json.dumps(raw, ensure_ascii=False, indent=2) + '\n')
    return self.handle

  def owned_processes(self):
    needle = str(self.run_dir).encode()
    found = []
    for proc in Path('/proc').iterdir():
      if not proc.name.isdigit() or int(proc.name) in (os.getpid(), os.getppid()):
        continue
      try:
        if needle in (proc / 'environ').read_bytes():
          found.append(int(proc.name))
      except (FileNotFoundError, PermissionError, ProcessLookupError):
        pass
    return sorted(found)

  def stop(self, phase):
    handle = self.handle
    if handle is None:
      return {'phase': phase, 'alreadyStopped': True, 'ownedProcessesRemaining': self.owned_processes()}
    popen = handle['popen']
    backstop = 'none'
    if popen.poll() is None:
      try:
        os.killpg(handle['pgid'], signal.SIGTERM)
      except ProcessLookupError:
        pass
      try:
        popen.wait(timeout=8)
      except subprocess.TimeoutExpired:
        backstop = 'SIGKILL after 8 s SIGTERM grace'
        try:
          os.killpg(handle['pgid'], signal.SIGKILL)
        except ProcessLookupError:
          pass
        popen.wait(timeout=5)
    remaining = self.owned_processes()
    if remaining:
      backstop = 'owned child SIGTERM/SIGKILL cleanup'
      for pid in remaining:
        try:
          os.kill(pid, signal.SIGTERM)
        except ProcessLookupError:
          pass
      deadline = time.monotonic() + 5
      while self.owned_processes() and time.monotonic() < deadline:
        time.sleep(POLL_S)
      for pid in self.owned_processes():
        try:
          os.kill(pid, signal.SIGKILL)
        except ProcessLookupError:
          pass
      deadline = time.monotonic() + 5
      while self.owned_processes() and time.monotonic() < deadline:
        time.sleep(POLL_S)
    remaining = self.owned_processes()
    result = {
      'phase': phase,
      'pid': handle['pid'],
      'pgid': handle['pgid'],
      'launchedAt': handle['launchedAt'],
      'stoppedAt': utc_now(),
      'exitCode': popen.poll(),
      'terminationBackstop': backstop,
      'identity': handle['identity'],
      'ownedProcessesRemaining': remaining,
      'procExistsAfterStop': (Path('/proc') / str(handle['pid'])).exists(),
    }
    self.process_runs.append({'event': 'stop', **result})
    (RAW_DIR / ('tauri-' + phase + '-process-stop.json')).write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n')
    self.handle = None
    return result

  def hypr_client(self, pid):
    clients = json.loads(subprocess.check_output(['hyprctl', 'clients', '-j']))
    matches = [client for client in clients if client.get('pid') == pid and client.get('class') == 'guerra-colonial']
    if len(matches) != 1:
      raise RuntimeError('expected one exact client for PID ' + str(pid) + ', got ' + str(len(matches)))
    client = matches[0]
    if not client.get('mapped') or not client.get('visible') or client.get('hidden'):
      raise RuntimeError('exact client is not mapped and visible')
    return client

  def raw_client(self, pid, label, timing):
    client = self.hypr_client(pid)
    monitors = json.loads(subprocess.check_output(['hyprctl', 'monitors', '-j']))
    monitor = next((item for item in monitors if item.get('id') == client.get('monitor')), None)
    payload = {
      'capturedAt': utc_now(),
      'command': 'hyprctl clients -j + hyprctl monitors -j',
      'filter': 'exact PID and class guerra-colonial; exact monitor id only',
      'client': client,
      'monitor': monitor,
    }
    path = RAW_DIR / ('tauri-' + label + '-' + timing + '-client.json')
    path.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + '\n')
    return {'client': client, 'monitor': monitor, 'path': str(path), 'sha256': sha256_file(path)}

  def preserve_notification_layer(self):
    layers = json.loads(subprocess.check_output(['hyprctl', 'layers', '-j']))
    matches = []
    def walk(value):
      if isinstance(value, dict):
        if value.get('namespace') == 'omarchy-notifications':
          matches.append(value)
        for child in value.values():
          walk(child)
      elif isinstance(value, list):
        for child in value:
          walk(child)
    walk(layers)
    payload = {
      'capturedAt': utc_now(),
      'command': 'hyprctl layers -j',
      'filter': 'namespace omarchy-notifications only',
      'layers': matches,
      'purpose': 'documents the unrelated external overlay; no top-strip capture or interaction is performed',
    }
    path = RAW_DIR / 'tauri-notification-layer.json'
    path.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + '\n')
    self.notification_layer = {'path': str(path), 'sha256': sha256_file(path), 'layerCount': len(matches)}

  def save_ax(self, label, result):
    tree = dict(result['tree'])
    tree['semanticSignature'] = result['signature']
    tree['stableReads'] = result['stableReads']
    tree['pollCount'] = result['pollCount']
    tree['elapsedMs'] = result['elapsedMs']
    tree['coordinateSpaceLimit'] = 'AT-SPI component frames are window-relative/semantic-only on this Wayland WebKit surface; they are not used for input or capture geometry'
    path = SHOT_DIR / ('tauri-' + label + '-ax.json')
    path.write_text(json.dumps(tree, ensure_ascii=False, indent=2) + '\n')
    self.semantic_reads.append({'label': label, 'stableReads': result['stableReads'], 'pollCount': result['pollCount'], 'elapsedMs': result['elapsedMs'], 'sha256': sha256_file(path)})
    return {'path': str(path), 'sha256': sha256_file(path)}

  def capture(self, label, pid, check_name, predicate, expected_signature, ax):
    before = self.raw_client(pid, label, 'before')
    if self.notification_layer is None:
      self.preserve_notification_layer()
    history = []
    candidates = []
    stable = False
    while True:
      self.atspi.remaining()
      client = self.hypr_client(pid)
      x, y = client['at']
      width, height = client['size']
      capture_y = y + TOP_EXCLUSION_PX
      capture_height = height - TOP_EXCLUSION_PX
      candidate = self.run_dir / (label + '-candidate.png')
      subprocess.run(['grim', '-g', f'{x},{capture_y} {width}x{capture_height}', str(candidate)], check=True)
      raw = candidate.read_bytes()
      digest = sha256_bytes(raw)
      dimensions = png_dimensions(raw)
      history, stable = pixel_stability(history, digest, self.last_capture_hash)
      candidates.append({
        'capturedAt': utc_now(),
        'address': client['address'],
        'pid': client['pid'],
        'class': client['class'],
        'at': client['at'],
        'size': client['size'],
        'sha256': digest,
        'physicalDimensions': dimensions,
      })
      if stable:
        break
      time.sleep(PIXEL_POLL_S)
    after = self.raw_client(pid, label, 'after')
    identity_keys = ('address', 'class', 'pid', 'at', 'size', 'workspace', 'monitor')
    identical = all(before['client'].get(key) == after['client'].get(key) for key in identity_keys)
    if not identical:
      raise RuntimeError('window identity or geometry changed during ' + label)
    output = SHOT_DIR / ('tauri-' + label + '.png')
    output.write_bytes(raw)
    candidates_path = RAW_DIR / ('tauri-' + label + '-capture-candidates.json')
    candidates_path.write_text(json.dumps({'label': label, 'candidates': candidates, 'stableReads': STABLE_READS, 'previousPhaseHashRejected': self.last_capture_hash}, ensure_ascii=False, indent=2) + '\n')
    post = self.atspi.wait_semantic(pid, 'post-capture ' + label, predicate)
    post_match = phase_signature(post['signature']) == phase_signature(expected_signature)
    transient_statuses = {'before': expected_signature['statuses'], 'after': post['signature']['statuses']}
    self.semantic_reads.append({'label': label + '-post', 'stableReads': post['stableReads'], 'pollCount': post['pollCount'], 'elapsedMs': post['elapsedMs'], 'signatureMatch': post_match, 'transientStatuses': transient_statuses})
    monitor = after['monitor'] or {}
    metadata = {
      'label': label,
      'pid': pid,
      'capturedAt': utc_now(),
      'address': after['client']['address'],
      'class': after['client']['class'],
      'windowAt': after['client']['at'],
      'windowSize': after['client']['size'],
      'captureAt': [after['client']['at'][0], after['client']['at'][1] + TOP_EXCLUSION_PX],
      'captureLogicalSize': [after['client']['size'][0], after['client']['size'][1] - TOP_EXCLUSION_PX],
      'physicalPngDimensions': png_dimensions(raw),
      'monitorScale': monitor.get('scale'),
      'monitor': monitor,
      'excludedTopLogicalPixels': TOP_EXCLUSION_PX,
      'exclusionReason': 'unrelated persistent external notification; filtered layer evidence preserved; no full-window/top-bar pixel claim',
      'notificationLayer': self.notification_layer,
      'atspiCoordinateSpace': 'window-relative semantic-only; no uniform mapping to Hyprland logical coordinates is claimed',
      'geometryReconciliation': 'AT-SPI frame and Hyprland client sizes are both preserved with monitor scale; no uniform-scale explanation is asserted',
      'identityAndGeometryStableBeforeAfter': identical,
      'pixelStableReads': STABLE_READS,
      'pixelPollCount': len(candidates),
      'previousPhaseHashRejected': self.last_capture_hash,
      'postCaptureSemanticSignatureMatch': post_match,
      'postCapturePhaseComparison': 'documents/headings/buttons only; transient status text is recorded separately',
      'postCaptureSignature': post['signature'],
      'postCaptureTransientStatuses': transient_statuses,
      'phaseBinding': expected_signature,
      'distFileListSha256': self.dist_before['sha256'],
      'ax': ax,
      'rawBefore': before,
      'rawAfter': after,
      'candidatesPath': str(candidates_path),
      'candidatesSha256': sha256_file(candidates_path),
      'file': str(output),
      'bytes': len(raw),
      'sha256': sha256_bytes(raw),
    }
    self.require(check_name, identical and post_match and metadata['bytes'] > 0, {
      'file': str(output),
      'bytes': len(raw),
      'sha256': metadata['sha256'],
      'physicalPngDimensions': metadata['physicalPngDimensions'],
      'postCaptureSemanticSignatureMatch': post_match,
      'distFileListSha256': metadata['distFileListSha256'],
    })
    self.captures.append(metadata)
    self.last_capture_hash = metadata['sha256']
    return metadata

  def snapshot_sqlite(self, label):
    source_path = self.run_dir / 'data/pt.quintoimperio.jogo/localstorage/tauri_localhost_0.localstorage'
    destination = RAW_DIR / ('tauri-' + label + '-localstorage.sqlite')
    source = sqlite3.connect('file:' + str(source_path) + '?mode=ro', uri=True)
    target = sqlite3.connect(destination)
    try:
      source.backup(target)
    finally:
      target.close()
      source.close()
    connection = sqlite3.connect('file:' + str(destination) + '?immutable=1', uri=True)
    try:
      integrity = connection.execute('pragma integrity_check').fetchone()[0]
      rows = connection.execute('select key,value from ItemTable order by key').fetchall()
    finally:
      connection.close()
    items = []
    summaries = {}
    for key, raw in rows:
      decoded = decode_item_value(raw)
      items.append({'key': key, 'bytes': len(raw), 'rawValueSha256': sha256_bytes(raw), 'decoded': decoded})
      if key in (SAVE_KEY, BACKUP_KEY):
        summaries[key] = envelope_summary(decoded, raw)
    items_path = RAW_DIR / ('tauri-' + label + '-items.json')
    items_path.write_text(json.dumps({'label': label, 'integrityCheck': integrity, 'items': items}, ensure_ascii=False, indent=2) + '\n')
    result = {
      'label': label,
      'capturedAt': utc_now(),
      'sourcePath': str(source_path),
      'databasePath': str(destination),
      'databaseBytes': destination.stat().st_size,
      'databaseSha256': sha256_file(destination),
      'integrityCheck': integrity,
      'itemsPath': str(items_path),
      'itemsSha256': sha256_file(items_path),
      'rowCount': len(rows),
      'summaries': summaries,
    }
    self.sql_snapshots[label] = result
    return result

  def sql_files_ok(self, snapshot):
    return (
      snapshot['integrityCheck'] == 'ok'
      and Path(snapshot['databasePath']).exists()
      and Path(snapshot['itemsPath']).exists()
      and sha256_file(snapshot['databasePath']) == snapshot['databaseSha256']
      and sha256_file(snapshot['itemsPath']) == snapshot['itemsSha256']
      and SAVE_KEY in snapshot['summaries']
      and BACKUP_KEY in snapshot['summaries']
    )

  def sql_identity(self, snapshot):
    return {key: value['rawValueSha256'] for key, value in snapshot['summaries'].items()}

  def artifact_entries(self):
    entries = []
    for path in sorted(item for item in SHOT_DIR.rglob('tauri-*') if item.is_file()):
      entries.append({'path': str(path), 'bytes': path.stat().st_size, 'sha256': sha256_file(path)})
    return entries

  def run(self):
    self.prepare_output()
    self.dist_before = read_dist_manifest()
    self.telemetry_build = read_telemetry_build(self.dist_before)
    self.require('dist.manifestRecorded', self.dist_before['fileCount'] > 0, {'fileCount': self.dist_before['fileCount'], 'sha256': self.dist_before['sha256'], 'algorithm': self.dist_before['algorithm']})
    self.require('telemetry.buildDisabled', self.telemetry_build['bundleDisabled'], self.telemetry_build)
    if not BINARY.exists():
      raise RuntimeError('Tauri debug binary missing: ' + str(BINARY))

    handle = self.launch('a')
    pid = handle['pid']
    start_predicate = lambda signature, tree: 'Quinto Império' in signature['headings'] and any(normalize(name) == normalize('Novo Governo') for name in signature['buttons'])
    start = self.atspi.wait_semantic(pid, 'fresh start', start_predicate)
    start_signature = start['signature']
    self.require('start.reached', True, start_signature)
    self.require('start.brandAndControls', any(normalize(name) == normalize('Jogos guardados') for name in start_signature['buttons']) and not any(normalize(name) == normalize('Continuar') for name in start_signature['buttons']), {'buttons': start_signature['buttons'], 'freshIsolatedProfile': True})
    ax = self.save_ax('initial', start)
    self.capture('initial', pid, 'start.screenshotCaptured', start_predicate, start_signature, ax)

    self.actions.append(self.atspi.click(pid, 'Novo Governo'))
    prologue_predicate = lambda signature, tree: 'Ao Senhor Presidente do Conselho' in signature['headings'] and any(normalize(name) == normalize('Abrir o gabinete') for name in signature['buttons'])
    prologue = self.atspi.wait_semantic(pid, 'prologue', prologue_predicate)
    prologue_signature = prologue['signature']
    self.require('prologue.reached', True, prologue_signature)
    ax = self.save_ax('prologue', prologue)
    self.capture('prologue', pid, 'prologue.screenshotCaptured', prologue_predicate, prologue_signature, ax)

    self.actions.append(self.atspi.click(pid, 'Abrir o gabinete'))
    scene_predicate = lambda signature, tree: any(' — Cena: ' in name for name in signature['documents']) and 'O paquete desaparecido' in signature['headings'] and any(normalize(name) == normalize('Guardar') for name in signature['buttons'])
    scene = self.atspi.wait_semantic(pid, 'first scene', scene_predicate)
    scene_signature = scene['signature']
    self.require('scene.reached', True, scene_signature)
    ax = self.save_ax('scene', scene)
    self.capture('scene', pid, 'scene.screenshotCaptured', scene_predicate, scene_signature, ax)

    self.actions.append(self.atspi.click(pid, 'Guardar'))
    save_predicate = lambda signature, tree: any(normalize(status['text'] or status['name']) == normalize('Progresso guardado') for status in signature['statuses'])
    saved = self.atspi.wait_semantic(pid, 'save status text', save_predicate)
    status_values = [status for status in saved['signature']['statuses'] if normalize(status['text'] or status['name']) == normalize('Progresso guardado')]
    self.require('save.statusText', len(status_values) == 1, {'observed': status_values, 'matching': 'case-insensitive; CSS uppercase is preserved verbatim'})
    self.save_ax('saved', saved)
    manual_sql = self.snapshot_sqlite('after-manual-save')
    manual_summary = manual_sql['summaries'].get(SAVE_KEY, {})
    self.require('save.persistedState', manual_summary.get('phase') == 'scene' and manual_summary.get('turn') == -1 and manual_summary.get('sceneIndex') == 0 and manual_summary.get('sceneQueue') == ['p_santa_maria'] and BACKUP_KEY in manual_sql['summaries'], manual_sql)
    self.require('save.rawEvidencePreserved', self.sql_files_ok(manual_sql), {'databaseSha256': manual_sql['databaseSha256'], 'itemsSha256': manual_sql['itemsSha256'], 'integrityCheck': manual_sql['integrityCheck']})

    self.actions.append(self.atspi.click(pid, 'Menu'))
    menu_predicate = lambda signature, tree: 'Quinto Império' in signature['headings'] and any(normalize(name) == normalize('Continuar') for name in signature['buttons']) and any(' — Cena: ' in name for name in signature['documents'])
    menu = self.atspi.wait_semantic(pid, 'menu overlay with scene document and start controls', menu_predicate)
    menu_signature = menu['signature']
    reconciliation = 'atMenu renders StartScreen while state.phase remains scene; the scene document title is expected. Actual process restart boots phase=start and therefore has the Ecrã de título document instead.'
    self.require('menu.startWithContinue', True, {'signature': menu_signature, 'reconciliation': reconciliation, 'source': 'src/App.tsx StartScreen condition and liveMessage/document.title derive from state.phase'})
    ax = self.save_ax('menu', menu)
    self.capture('menu', pid, 'menu.screenshotCaptured', menu_predicate, menu_signature, ax)

    self.actions.append(self.atspi.click(pid, 'Continuar'))
    restore_predicate = lambda signature, tree: signature['documents'] == scene_signature['documents'] and signature['headings'] == scene_signature['headings'] and any(normalize(name) == normalize('Guardar') for name in signature['buttons'])
    restored = self.atspi.wait_semantic(pid, 'same scene after Menu Continue', restore_predicate)
    self.require('restore.sameScene', restored['signature']['documents'] == scene_signature['documents'] and restored['signature']['headings'] == scene_signature['headings'], {'before': scene_signature, 'after': restored['signature']})
    ax = self.save_ax('restored', restored)
    self.capture('restored', pid, 'restore.screenshotCaptured', restore_predicate, restored['signature'], ax)

    before_restart = self.snapshot_sqlite('before-restart')
    stopped = self.stop('a')
    self.require('restart.ownedProcessStopped', stopped.get('exitCode') is not None and not stopped.get('ownedProcessesRemaining') and not stopped.get('procExistsAfterStop'), stopped)
    after_stop = self.snapshot_sqlite('after-stop')
    self.require('restart.stopPersistedState', self.sql_identity(before_restart) == self.sql_identity(after_stop), {'beforeRestart': self.sql_identity(before_restart), 'afterStop': self.sql_identity(after_stop)})

    handle_b = self.launch('b')
    pid_b = handle_b['pid']
    after_relaunch = self.snapshot_sqlite('after-relaunch')
    restart_start_predicate = lambda signature, tree: 'Quinto Império' in signature['headings'] and any(normalize(name) == normalize('Continuar') for name in signature['buttons']) and any('Ecrã de título' in name for name in signature['documents'])
    restart_start = self.atspi.wait_semantic(pid_b, 'restart start with Continue', restart_start_predicate)
    restart_start_signature = restart_start['signature']
    self.require('restart.startWithContinue', True, {'signature': restart_start_signature, 'previousPid': pid, 'restartPid': pid_b, 'previousProcStartTimeTicks': handle['identity']['procStartTimeTicks'], 'restartProcStartTimeTicks': handle_b['identity']['procStartTimeTicks'], 'menuOverlayVsBootDocumentReconciliation': reconciliation})
    ax = self.save_ax('restart-start', restart_start)
    self.capture('restart-start', pid_b, 'restart.startScreenshotCaptured', restart_start_predicate, restart_start_signature, ax)

    self.actions.append(self.atspi.click(pid_b, 'Continuar'))
    restart_scene_predicate = lambda signature, tree: signature['documents'] == scene_signature['documents'] and signature['headings'] == scene_signature['headings'] and any(normalize(name) == normalize('Guardar') for name in signature['buttons'])
    restart_scene = self.atspi.wait_semantic(pid_b, 'same scene after actual restart', restart_scene_predicate)
    self.require('restart.sameScene', restart_scene['signature']['documents'] == scene_signature['documents'] and restart_scene['signature']['headings'] == scene_signature['headings'], {'expected': scene_signature, 'actual': restart_scene['signature']})
    ax = self.save_ax('restart-scene', restart_scene)
    self.capture('restart-scene', pid_b, 'restart.sceneScreenshotCaptured', restart_scene_predicate, restart_scene['signature'], ax)
    after_continue = self.snapshot_sqlite('after-continue')
    identities = {label: self.sql_identity(snapshot) for label, snapshot in self.sql_snapshots.items() if label in ('before-restart', 'after-stop', 'after-relaunch', 'after-continue')}
    identity_values = list(identities.values())
    self.require('restart.persistedState', len(identity_values) == 4 and all(value == identity_values[0] for value in identity_values), identities)
    self.require('restart.rawEvidencePreserved', all(self.sql_files_ok(self.sql_snapshots[label]) for label in ('before-restart', 'after-stop', 'after-relaunch', 'after-continue')), {label: {'databaseSha256': self.sql_snapshots[label]['databaseSha256'], 'itemsSha256': self.sql_snapshots[label]['itemsSha256']} for label in ('before-restart', 'after-stop', 'after-relaunch', 'after-continue')})
    coordinate_ok = len(self.captures) == len(SHOT_NAMES) and all(capture['monitorScale'] is not None and capture['rawBefore'] and capture['rawAfter'] and capture['physicalPngDimensions'] and capture['atspiCoordinateSpace'] and capture['notificationLayer'] for capture in self.captures)
    self.require('capture.coordinateSpacesRecorded', coordinate_ok, {'captureCount': len(self.captures), 'monitorScale': self.captures[0]['monitorScale'] if self.captures else None, 'mappingClaim': 'no uniform AT-SPI/Hyprland mapping claimed; raw coordinate spaces and physical PNG dimensions preserved'})
    self.stop('b')

  def finalize(self):
    if self.handle is not None:
      try:
        self.stop('failure')
      except Exception as error:
        self.fatal = (self.fatal or '') + ' stop failure: ' + str(error)
    try:
      self.dist_after = read_dist_manifest()
      unchanged = self.dist_before is not None and self.dist_after['sha256'] == self.dist_before['sha256'] and self.dist_after['files'] == self.dist_before['files']
      self.record('dist.unchangedAfterRun', unchanged, {'before': self.dist_before['sha256'] if self.dist_before else None, 'after': self.dist_after['sha256']})
    except Exception as error:
      self.record('dist.unchangedAfterRun', False, {'error': str(error)})
    telemetry_path = self.run_dir / 'telemetry.jsonl'
    try:
      if telemetry_path.exists():
        raw = telemetry_path.read_bytes()
        self.telemetry = {'present': True, 'bytes': len(raw), 'rows': len([line for line in raw.splitlines() if line]), 'sha256': sha256_bytes(raw)}
      else:
        self.telemetry = {'present': False, 'bytes': 0, 'rows': 0, 'sha256': None}
      self.record('telemetry.logMeasuredBeforeCleanup', True, {'measurement': self.telemetry, 'informationalOnly': True, 'buildDisabledGateSeparate': True})
    except Exception as error:
      self.telemetry = {'present': None, 'bytes': None, 'rows': None, 'sha256': None, 'error': str(error)}
      self.record('telemetry.logMeasuredBeforeCleanup', False, self.telemetry)
    remaining = self.owned_processes()
    self.record('cleanup.ownedProcessesStopped', not remaining, {'ownedProcessesRemaining': remaining})
    entries = self.artifact_entries()
    captures_ok = len(self.captures) == len(SHOT_NAMES) and all(Path(capture['file']).exists() and sha256_file(capture['file']) == capture['sha256'] for capture in self.captures)
    ax_ok = all((SHOT_DIR / ('tauri-' + label + '-ax.json')).exists() for label in AX_NAMES)
    sql_ok = len(self.sql_snapshots) >= 5 and all(self.sql_files_ok(snapshot) for snapshot in self.sql_snapshots.values())
    self.record('artifacts.hashesVerified', captures_ok and ax_ok and sql_ok, {'artifactFiles': len(entries), 'capturesOk': captures_ok, 'axOk': ax_ok, 'sqlOk': sql_ok, 'sqlSnapshotCount': len(self.sql_snapshots)})
    try:
      shutil.rmtree(self.run_dir)
      removed = not self.run_dir.exists()
    except Exception as error:
      removed = False
      self.fatal = (self.fatal or '') + ' run dir removal failure: ' + str(error)
    self.record('cleanup.runDirRemoved', removed, {'runDir': str(self.run_dir), 'removed': removed})
    coverage = expected_coverage(self.checks)
    all_pass = all(check['ok'] for check in self.checks)
    gates = {
      'noFatal': not self.fatal,
      'exactCheckCoverage': coverage,
      'allChecksPass': all_pass,
      'distIdentityStable': self.dist_after is not None and self.dist_before is not None and self.dist_after['sha256'] == self.dist_before['sha256'],
      'telemetryBuildDisabled': bool(self.telemetry_build and self.telemetry_build['bundleDisabled']),
      'sevenCaptures': len(self.captures) == len(SHOT_NAMES),
      'eightAxTrees': all((SHOT_DIR / ('tauri-' + label + '-ax.json')).exists() for label in AX_NAMES),
      'rawPersistenceEvidence': len(self.sql_snapshots) >= 5 and all(self.sql_files_ok(snapshot) for snapshot in self.sql_snapshots.values()),
      'rawClientEvidence': len(self.captures) == len(SHOT_NAMES) and all(capture['rawBefore'] and capture['rawAfter'] for capture in self.captures),
      'semanticStability': all(read['stableReads'] >= STABLE_READS for read in self.semantic_reads) and all(capture['postCaptureSemanticSignatureMatch'] for capture in self.captures),
      'telemetryLogMeasuredBeforeCleanup': self.telemetry is not None and self.telemetry.get('present') is not None,
      'ownedProcessesStopped': not self.owned_processes(),
      'runDirRemoved': not self.run_dir.exists(),
      'driverRecorded': Path(__file__).exists(),
    }
    artifact = {
      'generatedAt': utc_now(),
      'kind': 'visible-tauri-webkitgtk-atspi-smoke-reusable-driver',
      'ok': all(gates.values()),
      'evidenceClass': 'automated-qa',
      'humanPlaytestEvidence': False,
      'driver': {'path': str(Path(__file__).resolve()), 'sha256': sha256_file(__file__), 'expectedChecks': EXPECTED_CHECKS},
      'gates': gates,
      'environment': {
        'binary': str(BINARY),
        'binaryBytes': BINARY.stat().st_size if BINARY.exists() else None,
        'binarySha256': sha256_file(BINARY) if BINARY.exists() else None,
        'dist': self.dist_before,
        'distAfterSha256': self.dist_after['sha256'] if self.dist_after else None,
        'processRuns': self.process_runs,
      },
      'isolation': {
        'runDir': str(self.run_dir),
        'dataHome': str(self.run_dir / 'data'),
        'cacheHome': str(self.run_dir / 'cache'),
        'configHome': str(self.run_dir / 'config'),
        'runtimeViteTelemetryRemoved': True,
        'note': 'all functional evidence uses this isolated profile; no default-profile save action is performed by the driver',
      },
      'method': {
        'patience': 'one shared 180000 ms deadline across launch and all semantic/pixel condition polling; 100 ms semantic and 150 ms pixel poll intervals; bounded backstops only for owned-process termination',
        'semantic': 'every accepted AT-SPI snapshot requires the expected predicate and three identical semantic signatures; every capture repeats the predicate afterward and requires identical documents/headings/buttons, with transient status changes preserved separately',
        'text': 'AT-SPI Text methods are called unbound (Atspi.Text.get_character_count/get_text), preserving exact transient status text including CSS uppercase',
        'menuRestart': 'Menu is an atMenu overlay while state.phase remains scene; actual restart boots phase=start. Different document titles with identical pixels are reconciled explicitly, not treated as stale by assertion.',
        'capture': 'exact PID+class Hyprland client and monitor scale are preserved before/after; three identical pixel hashes plus a new-phase hash are required; logical and physical PNG dimensions are recorded',
        'geometry': 'AT-SPI frames are window-relative semantic-only. No uniform mapping to Hyprland logical coordinates is claimed; both raw coordinate spaces and scale are preserved.',
        'persistence': 'SQLite read-only backup API creates consistent standalone snapshots; immutable reads and ItemTable UTF-16LE JSON dumps are preserved with hashes before cleanup',
        'telemetry': 'compiled bundle value/enable predicate/DEV scan is the actual gate; TELEMETRY_LOG belongs to Vite middleware, not Tauri, so native log absence is informational only',
        'cleanup': 'only owned process groups are signalled; telemetry and artifact hashes are captured before owned run-directory removal',
      },
      'checks': self.checks,
      'summary': {
        'checksTotal': len(self.checks),
        'checksExpected': len(EXPECTED_CHECKS),
        'checksPassed': sum(1 for check in self.checks if check['ok']),
        'checksFailed': sum(1 for check in self.checks if not check['ok']),
        'exactCheckCoverage': coverage,
        'screenshotCount': len(self.captures),
        'axTreeCount': len(AX_NAMES),
        'actionCount': len(self.actions),
        'sqlSnapshotCount': len(self.sql_snapshots),
      },
      'actions': self.actions,
      'captures': self.captures,
      'sqlSnapshots': self.sql_snapshots,
      'semanticReads': self.semantic_reads,
      'artifacts': entries,
      'telemetryBuild': self.telemetry_build,
      'telemetry': {'path': str(telemetry_path), 'capturedBeforeRunDirRemoval': True, **self.telemetry, 'removedWithRunDir': not self.run_dir.exists(), 'absenceClaim': 'informational only; no native Vite middleware sink exists'},
      'cleanup': {'ownedProcessesRemaining': self.owned_processes(), 'runDirRemoved': not self.run_dir.exists()},
      'fatal': self.fatal,
      'scopeLimits': [
        'Visible Linux x86_64 Tauri debug binary on Hyprland/Wayland WebKitGTK only; not release/installers/other OS/target hardware.',
        'Automated background AT-SPI QA, not human playtest, task-time/misclick/comprehension, manual screen-reader, audible audio or performance evidence.',
        'PNGs exclude the top 80 logical pixels because of a documented unrelated external notification; no full-window/top-bar pixel claim or full-desktop capture.',
        'AT-SPI frames are semantic-only; no uniform coordinate mapping to Hyprland is claimed. Raw frames, client geometry, monitor scale and physical PNG dimensions are preserved.',
        'No Android emulator/real-device, code-signing, installer, auto-update or store-readiness claim.',
        'This QA-only driver does not replace the governing npm run check and npm run proof evidence.',
      ],
    }
    OUT_JSON.write_text(json.dumps(artifact, ensure_ascii=False, indent=2) + '\n')
    return artifact


def main():
  smoke = Smoke()
  try:
    smoke.run()
  except Exception as error:
    smoke.fatal = str(error)
  artifact = smoke.finalize()
  print(json.dumps({'ok': artifact['ok'], 'gates': artifact['gates'], 'summary': artifact['summary'], 'fatal': artifact['fatal'], 'artifact': str(OUT_JSON), 'artifactSha256': sha256_file(OUT_JSON), 'telemetry': artifact['telemetry'], 'cleanup': artifact['cleanup']}, ensure_ascii=False, indent=2))
  return 0 if artifact['ok'] else 1


if __name__ == '__main__':
  sys.exit(main())
