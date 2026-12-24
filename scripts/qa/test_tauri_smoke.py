import importlib.util
import json
from pathlib import Path
import struct
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[2]
SPEC = importlib.util.spec_from_file_location('tauri_smoke', ROOT / 'scripts/qa/tauri_smoke.py')
smoke = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(smoke)


class TauriSmokeHelpersTest(unittest.TestCase):
  def test_normalize_case_and_whitespace(self):
    self.assertEqual(smoke.normalize('  PROGRESSO\n GUARDADO '), 'progresso guardado')

  def test_png_dimensions_reads_ihdr(self):
    raw = b'\x89PNG\r\n\x1a\n' + b'\x00' * 8 + struct.pack('>II', 940, 947)
    self.assertEqual(smoke.png_dimensions(raw), {'width': 940, 'height': 947})
    with self.assertRaises(ValueError):
      smoke.png_dimensions(b'not a png')

  def test_sqlite_utf16_json_and_guided_presence(self):
    envelope = {'envelopeVersion': 1, 'appVersion': '0.1.0', 'savedAt': 'now', 'state': {'phase': 'scene', 'turn': -1, 'sceneIndex': 0, 'sceneQueue': ['p_santa_maria']}}
    raw = json.dumps(envelope).encode('utf-16le')
    decoded = smoke.decode_item_value(raw)
    summary = smoke.envelope_summary(decoded, raw)
    self.assertEqual(decoded, envelope)
    self.assertFalse(summary['guidedPresent'])
    self.assertIsNone(summary['guided'])
    self.assertEqual(summary['rawValueSha256'], smoke.sha256_bytes(raw))
    with self.assertRaises(UnicodeDecodeError):
      smoke.decode_item_value(b'\xff\x00\x00')

  def test_semantic_signature_preserves_document_and_exact_status_text(self):
    tree = {'rows': [
      {'role': 'document web', 'name': 'Quinto Império — Cena: O paquete desaparecido. 24 de janeiro de 1961.', 'text': ''},
      {'role': 'heading', 'name': 'Quinto Império', 'text': 'Quinto Império'},
      {'role': 'button', 'name': 'CONTINUAR', 'text': ''},
      {'role': 'status bar', 'name': '', 'text': 'PROGRESSO GUARDADO'},
    ]}
    signature = smoke.semantic_signature(tree)
    self.assertIn('Quinto Império — Cena: O paquete desaparecido. 24 de janeiro de 1961.', signature['documents'])
    self.assertEqual(signature['statuses'][0]['text'], 'PROGRESSO GUARDADO')
    self.assertEqual(signature['buttons'], ['CONTINUAR'])

  def test_phase_signature_ignores_only_transient_status_changes(self):
    base = {'documents': ['scene'], 'headings': ['Scene'], 'buttons': ['Continue'], 'statuses': []}
    toast = dict(base, statuses=[{'role': 'status bar', 'name': '', 'text': 'PROGRESSO GUARDADO'}])
    changed_document = dict(toast, documents=['other'])
    self.assertEqual(smoke.phase_signature(base), smoke.phase_signature(toast))
    self.assertNotEqual(smoke.phase_signature(base), smoke.phase_signature(changed_document))

  def test_signature_stability_rejects_transition_and_recovers(self):
    first = {'documents': ['scene'], 'headings': ['Quinto Império'], 'buttons': ['CONTINUAR'], 'statuses': []}
    second = {'documents': ['title'], 'headings': ['Quinto Império'], 'buttons': ['CONTINUAR'], 'statuses': []}
    previous, count = smoke.signature_stability(None, first, 0, True)
    self.assertEqual(count, 1)
    previous, count = smoke.signature_stability(previous, first, count, True)
    self.assertEqual(count, 2)
    previous, count = smoke.signature_stability(previous, second, count, False)
    self.assertIsNone(previous)
    self.assertEqual(count, 0)
    previous, count = smoke.signature_stability(previous, second, count, True)
    self.assertEqual(count, 1)

  def test_expected_coverage_rejects_missing_duplicate_and_failed(self):
    checks = [{'name': name, 'ok': True} for name in smoke.EXPECTED_CHECKS]
    self.assertTrue(smoke.expected_coverage(checks))
    self.assertFalse(smoke.expected_coverage(checks[:-1]))
    self.assertFalse(smoke.expected_coverage(checks + [checks[0]]))
    failed = [dict(check) for check in checks]
    failed[0]['ok'] = False
    self.assertFalse(smoke.expected_coverage(failed))
    self.assertEqual(len(smoke.EXPECTED_CHECKS), len(set(smoke.EXPECTED_CHECKS)))

  def test_pixel_stability_rejects_stale_phase_then_accepts_new_stable_frame(self):
    history = []
    for _ in range(4):
      history, stable = smoke.pixel_stability(history, 'old', 'old')
      self.assertFalse(stable)
    for index in range(3):
      history, stable = smoke.pixel_stability(history, 'new', 'old')
      self.assertEqual(stable, index == 2)

  def test_dist_manifest_and_compiled_telemetry_disabled(self):
    with tempfile.TemporaryDirectory() as directory:
      root = Path(directory)
      (root / 'assets').mkdir()
      (root / 'index.html').write_text('<!doctype html>')
      (root / 'assets/index.js').write_text('const env={VITE_TELEMETRY:"0"}; function enabled(o,s){return!s||!o?!1:o.VITE_TELEMETRY==="1"}')
      manifest = smoke.read_dist_manifest(root)
      build = smoke.read_telemetry_build(manifest, root)
      self.assertEqual(manifest['fileCount'], 2)
      self.assertTrue(build['bundleDisabled'])
      self.assertEqual(build['compiledValue'], '0')
      before = manifest['sha256']
      (root / 'index.html').write_text('<!doctype html><p>changed</p>')
      self.assertNotEqual(smoke.read_dist_manifest(root)['sha256'], before)

  def test_compiled_telemetry_enabled_and_dev_true_are_rejected(self):
    with tempfile.TemporaryDirectory() as directory:
      root = Path(directory)
      (root / 'assets').mkdir()
      (root / 'index.html').write_text('<!doctype html>')
      bundle = root / 'assets/index.js'
      bundle.write_text('const env={VITE_TELEMETRY:"1"}; function enabled(o){return o.VITE_TELEMETRY==="1"}')
      manifest = smoke.read_dist_manifest(root)
      self.assertFalse(smoke.read_telemetry_build(manifest, root)['bundleDisabled'])
      bundle.write_text('const env={DEV:!0,VITE_TELEMETRY:"0"}; function enabled(o,s){return!s||!o?!1:o.VITE_TELEMETRY==="1"}')
      manifest = smoke.read_dist_manifest(root)
      build = smoke.read_telemetry_build(manifest, root)
      self.assertTrue(build['match']['productionDevTrue'])
      self.assertFalse(build['bundleDisabled'])


if __name__ == '__main__':
  unittest.main()
