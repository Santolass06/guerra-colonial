import hashlib
import json
import re
import sys
from collections import Counter
from pathlib import Path
from urllib.parse import unquote

ROOT = Path(__file__).resolve().parents[2]
REGISTER_PATH = ROOT / 'research/sources/visual-rights-register.json'
MARKDOWN_PATH = ROOT / 'research/sources/visual-rights-register.md'
PLACES_MANIFEST_PATH = ROOT / 'research/sources/places-manifest.json'
PORTRAITS_MANIFEST_PATH = ROOT / 'research/sources/portraits-manifest.json'
NOTICES_PATH = ROOT / 'THIRD-PARTY-NOTICES.md'
MEDIA_SUFFIXES = {'.jpg', '.jpeg', '.png', '.svg'}
REF_FIELDS = {
    'sourceOpenItemRefs': 'source',
    'rightsOpenItemRefs': 'rights',
    'processRefs': 'process',
    'registerWideSourceRefs': 'wide-source',
    'registerWideRightsRefs': 'wide-rights',
}
CATEGORY_VALUES = {
    'source': ('asset-specific', 'source'),
    'rights': ('asset-specific', 'rights'),
    'process': ('process', 'process'),
    'wide-source': ('register-wide', 'source'),
    'wide-rights': ('register-wide', 'rights'),
}
ITEM_CATEGORIES = {
    'OI-01': ('asset-specific', 'rights'),
    'OI-02': ('asset-specific', 'rights'),
    'OI-03': ('asset-specific', 'rights'),
    'OI-04': ('asset-specific', 'rights'),
    'OI-05': ('asset-specific', 'rights'),
    'OI-06': ('asset-specific', 'rights'),
    'OI-07': ('asset-specific', 'rights'),
    'OI-08': ('process', 'process'),
    'OI-09': ('asset-specific', 'source'),
    'OI-10': ('asset-specific', 'source'),
    'OI-11': ('process', 'process'),
    'OI-12': ('asset-specific', 'source'),
    'OI-13': ('asset-specific', 'source'),
    'OI-14': ('asset-specific', 'source'),
    'OI-15': ('process', 'process'),
    'OI-16': ('asset-specific', 'source'),
    'OI-17': ('process', 'process'),
    'OI-18': ('process', 'process'),
    'OI-19': ('process', 'process'),
    'OI-20': ('asset-specific', 'source'),
    'OI-21': ('register-wide', 'rights'),
    'OI-22': ('register-wide', 'rights'),
}
LEGACY_PRODUCT_COMMIT = '8fad925b8e69eec1c53e4073f623544910e3a308'
CYCLE9_PRODUCT_COMMIT = 'eb271f445a4f02f11ea9064b02555cc4332894a7'
PRODUCT_COMMIT = CYCLE9_PRODUCT_COMMIT
REGISTER_REVISION = 6
LEGACY_PROCESS_ITEMS = {'OI-08', 'OI-15', 'OI-17', 'OI-18', 'OI-19'}
PROCESS_COMMIT_ANCHORS = {identifier: LEGACY_PRODUCT_COMMIT for identifier in LEGACY_PROCESS_ITEMS}
PROCESS_COMMIT_ANCHORS['OI-11'] = CYCLE9_PRODUCT_COMMIT
GATE_BACKED_PROCESS_ITEMS = set(PROCESS_COMMIT_ANCHORS)
EXPECTED_OPEN_ITEMS = set(ITEM_CATEGORIES) - GATE_BACKED_PROCESS_ITEMS
EXPECTED_RESOLVED_ITEMS = {'OI-23'} | GATE_BACKED_PROCESS_ITEMS
EXPECTED_OPEN_COUNT = 16
EXPECTED_RESOLVED_COUNT = 7
OI11_REF_COUNT = 18
REQUIRED_RIGHTS_LINKS = {
    'OI-01': {'portrait-photo:salazar'},
    'OI-02': {'portrait-photo:tomas'},
    'OI-03': {'portrait-photo:galvao'},
    'OI-04': {'portrait-photo:delgado'},
    'OI-05': {'portrait-photo:cabral'},
    'OI-06': {'place-photo:bissau'},
    'OI-07': {'portrait-photo:roberto', 'portrait-photo:soares', 'portrait-photo:otelo', 'place-photo:goa'},
}
NATURAL_EARTH_IDS = {'map:strategic-outlines', 'map:theatre-base-geo'}
MANIFEST_FIELDS = [
    'inventoryClass', 'provenanceStatus', 'provenanceNote', 'rightsStatus',
    'rightsNote', 'rightsEvidence', 'obligations', 'sourceOpenItemRefs',
    'rightsOpenItemRefs', 'processRefs', 'registerWideSourceRefs',
    'registerWideRightsRefs',
]


def read_json(path):
    with path.open(encoding='utf-8') as handle:
        return json.load(handle)


def read_text(path):
    return path.read_text(encoding='utf-8')


def public_path(value):
    text = str(value or '')
    return 'public' + text if text.startswith('/') else text


def source_path(value):
    return str(value or '').split(' (', 1)[0]


def revision_baseline_errors(data):
    errors = []
    if data.get('revision') != REGISTER_REVISION:
        errors.append(('revision', 'value', {'expected': REGISTER_REVISION, 'actual': data.get('revision')}))
    actual = data.get('baseline', {}).get('committedHead')
    if actual != PRODUCT_COMMIT:
        errors.append(('baseline.committedHead', 'value', {'expected': PRODUCT_COMMIT, 'actual': actual}))
    return errors


def item_id_errors(data):
    errors = []
    for field, expected, count in (
        ('openItems', EXPECTED_OPEN_ITEMS, EXPECTED_OPEN_COUNT),
        ('resolvedItems', EXPECTED_RESOLVED_ITEMS, EXPECTED_RESOLVED_COUNT),
    ):
        items = data.get(field, [])
        ids = [item.get('id') for item in items]
        duplicates = sorted((key for key, value in Counter(ids).items() if value > 1), key=str)
        if len(items) != count or set(ids) != expected or duplicates:
            errors.append((field, 'ids', {
                'expectedCount': count,
                'actualCount': len(items),
                'missing': sorted(expected - set(ids)),
                'extra': sorted(set(ids) - expected, key=str),
                'duplicates': duplicates,
            }))
    return errors


def item_evidence_text(item):
    evidence = item.get('evidence') or []
    if not isinstance(evidence, list):
        return str(evidence)
    return ' '.join(str(value) for value in evidence)


def item_narrative_text(item):
    return ' '.join((str(item.get('state', '')), str(item.get('resolution', '')), item_evidence_text(item)))


def process_commit_errors(data):
    errors = []
    resolved = {item.get('id'): item for item in data.get('resolvedItems', [])}
    for identifier, anchor in sorted(PROCESS_COMMIT_ANCHORS.items()):
        item = resolved.get(identifier)
        if not item:
            errors.append((identifier, 'item', 'missing resolved item'))
            continue
        if item.get('status') != 'resolved' or item.get('scope') != 'process' or item.get('domain') != 'process':
            errors.append((identifier, 'processStatus', 'expected resolved process/process'))
        commit_evidence = item.get('commitEvidence')
        actual = commit_evidence.get('productCommit') if isinstance(commit_evidence, dict) else None
        if actual != anchor:
            errors.append((identifier, 'commitEvidence.productCommit', {'expected': anchor, 'actual': actual}))
        for field in ('state', 'resolution'):
            if anchor not in str(item.get(field) or ''):
                errors.append((identifier, field, 'missing full product commit'))
        if anchor not in item_evidence_text(item):
            errors.append((identifier, 'evidence', 'missing full product commit'))
        if not item.get('assetRefs'):
            errors.append((identifier, 'assetRefs', 'missing one-way traceability refs'))
    historical = resolved.get('OI-23')
    if not historical or LEGACY_PRODUCT_COMMIT not in item_narrative_text(historical):
        errors.append(('OI-23', 'narrative', 'missing legacy product commit'))
    return errors


def expected_oi11_asset_refs(data):
    distributed = {'distributed-referenced', 'distributed-unwired'}
    assets = data.get('assets', [])
    refs = {
        asset.get('id') for asset in assets
        if asset.get('kind') == 'portrait-photo'
        and asset.get('inventoryClass') in distributed
        and str(asset.get('id') or '').startswith('portrait-photo:')
    }
    if any(
        asset.get('id') == 'portrait-illustration:spinola'
        and asset.get('kind') == 'portrait-illustration'
        and asset.get('inventoryClass') in distributed
        for asset in assets
    ):
        refs.add('portrait-illustration:spinola')
    return refs


def oi11_asset_ref_errors(data, portraits_manifest):
    errors = []
    expected = expected_oi11_asset_refs(data)
    if len(expected) != OI11_REF_COUNT:
        errors.append(('OI-11', 'expectedRefs', {'expected': OI11_REF_COUNT, 'actual': len(expected)}))
    for identifier in sorted(expected):
        if identifier.split(':', 1)[1] not in portraits_manifest:
            errors.append(('OI-11', 'manifestCoverage', identifier))
    item = next((item for item in data.get('resolvedItems', []) if item.get('id') == 'OI-11'), None)
    if not item:
        errors.append(('OI-11', 'item', 'missing resolved item'))
    else:
        refs = item.get('assetRefs')
        if not isinstance(refs, list):
            errors.append(('OI-11', 'assetRefs.type', 'expected a list'))
        else:
            if len(refs) != OI11_REF_COUNT:
                errors.append(('OI-11', 'assetRefs.count', {'expected': OI11_REF_COUNT, 'actual': len(refs)}))
            if not all(isinstance(ref, str) for ref in refs):
                errors.append(('OI-11', 'assetRefs.type', 'expected string refs'))
            else:
                duplicates = sorted(ref for ref, count in Counter(refs).items() if count > 1)
                if duplicates:
                    errors.append(('OI-11', 'assetRefs.duplicate', duplicates))
                actual = set(refs)
                if actual != expected:
                    errors.append(('OI-11', 'assetRefs.set', {
                        'missing': sorted(expected - actual),
                        'extra': sorted(actual - expected),
                    }))
    for asset in data.get('assets', []) + data.get('notDistributed', []):
        for field in REF_FIELDS:
            if 'OI-11' in (asset.get(field) or []):
                errors.append((asset.get('id'), field, 'resolved OI-11 refs must be one-way'))
    for key, entry in portraits_manifest.items():
        if isinstance(entry, dict) and 'OI-11' in (entry.get('processRefs') or []):
            errors.append(('portraits-manifest:' + key, 'processRefs', 'resolved OI-11 refs must be one-way'))
    return errors


def notices_consistency_errors(data, notices_text):
    errors = []
    status = next((line for line in notices_text.splitlines() if line.startswith('> **Status / licence notice')), '')
    revision = data.get('revision')
    open_count = len(data.get('openItems', []))
    resolved_count = len(data.get('resolvedItems', []))
    required = {
        'revision': f'> **Status / licence notice (revision {revision}; mixed per-item product commits).**',
        'counts': f'{open_count} items remain open and {resolved_count} are resolved',
        'OI-11': 'OI-11, which is resolved for process/gate scope only at cycle-9 product commit `' + CYCLE9_PRODUCT_COMMIT + '`',
        'legacyAnchor': 'OI-08/OI-15/OI-17/OI-18/OI-19 remain resolved for process/gate scope only at legacy product commit `' + LEGACY_PRODUCT_COMMIT + '`',
    }
    for code, fragment in required.items():
        if fragment not in status:
            errors.append(('notices', code, 'missing current status fragment'))
    if re.search(r'\bOI-11\s+(?:is|are|remains?|stays?)\s+(?:formally\s+)?open\b', notices_text, re.I):
        errors.append(('notices', 'staleOI11Open', 'OI-11 is described as open'))
    return errors


def media_files(directory, root):
    if not directory.exists():
        return set()
    return {
        str(path.relative_to(root))
        for path in directory.iterdir()
        if path.is_file() and path.suffix.lower() in MEDIA_SUFFIXES
    }


def parse_portraits(root):
    text = read_text(root / 'src/content/era1961/portraits.ts')
    block = text.split('export const PORTRAITS', 1)[1].split('export const SPEAKER_PORTRAITS', 1)[0]
    chunks = re.findall(r'^  (\w+): \{(.*?)^  \},?', block, re.M | re.S)
    definitions = {}
    for key, body in chunks:
        identifier = re.search(r"id: '([^']+)'", body)
        if not identifier:
            continue
        source = re.search(r"src: '([^']+)'", body)
        definitions[identifier.group(1)] = {
            'illustration': 'illustration: true' in body,
            'src': source.group(1) if source else '',
            'body': body,
        }
    speaker = text.split('export const SPEAKER_PORTRAITS', 1)[1].split('export const CODEX_PORTRAITS', 1)[0]
    codex = text.split('export const CODEX_PORTRAITS', 1)[1].split('};', 1)[0]
    references = set(re.findall(r": '([^']+)'", speaker))
    references.update(re.findall(r": '([^']+)'", codex))
    for path in (root / 'src').rglob('*'):
        if path.is_file() and path.suffix in ('.ts', '.tsx'):
            references.update(re.findall(r"portrait: '([^']+)'", read_text(path)))
    return text, definitions, references


def parse_places(root):
    text = read_text(root / 'src/content/era1961/places.ts')
    block = text.split('export const PLACES', 1)[1].split('export const CODEX_PLACES', 1)[0]
    chunks = re.findall(r"^  (?:\w+|'[^']+'): \{(.*?)^  \},?", block, re.M | re.S)
    definitions = {}
    for body in chunks:
        identifier = re.search(r"id: '([^']+)'", body)
        source = re.search(r"src: '([^']+)'", body)
        if identifier and source:
            definitions[identifier.group(1)] = source.group(1)
    codex = text.split('export const CODEX_PLACES', 1)[1]
    referenced = set(re.findall(r": '([^']+)'", codex))
    return definitions, referenced


def parse_maps(root):
    strategic_path = root / 'src/content/era1961/strategicMapGeo.generated.ts'
    theatre_geo_path = root / 'src/content/era1961/theatre/geo.generated.ts'
    maps_path = root / 'src/content/era1961/theatre/maps.ts'
    markers_path = root / 'src/content/era1961/mapMarkers.ts'
    strategic_ui = read_text(root / 'src/ui/StrategicMap.tsx')
    strategic_sim = read_text(root / 'src/sim/strategicMap.ts')
    maps_text = read_text(maps_path)
    if 'STRATEGIC_MAP_GEO' not in strategic_ui or 'strategicMapGeo.generated' not in strategic_ui:
        raise ValueError('strategic outline product reference is missing')
    if 'GEO_MAPS' not in maps_text or 'geo.generated' not in maps_text:
        raise ValueError('theatre base geography product reference is missing')
    if 'MAP_MARKERS' not in strategic_sim:
        raise ValueError('strategic marker product reference is missing')
    maps_block = maps_text.split('export const THEATRE_MAPS', 1)[1].split('for (const [mapId', 1)[0]
    theatre_ids = set(re.findall(r"^    id: '([^']+)'", maps_block, re.M))
    markers_text = read_text(markers_path)
    markers_block = markers_text.split('export const MAP_MARKERS', 1)[1].split('];', 1)[0]
    flags = set(re.findall(r"\bflag:\s*'([^']+)'", markers_block))
    expected = {
        'map:strategic-outlines': {
            'file': 'src/content/era1961/strategicMapGeo.generated.ts',
            'kind': 'map-layer',
            'inventoryClass': 'distributed-referenced',
        },
        'map:theatre-base-geo': {
            'file': 'src/content/era1961/theatre/geo.generated.ts',
            'kind': 'map-layer',
            'inventoryClass': 'distributed-referenced',
        },
        'map:strategic-markers': {
            'file': 'src/content/era1961/mapMarkers.ts',
            'kind': 'map-layer',
            'inventoryClass': 'distributed-referenced',
        },
    }
    for identifier in sorted(theatre_ids):
        expected['map:theatre-' + identifier] = {
            'file': 'src/content/era1961/theatre/maps.ts',
            'kind': 'map-layer',
            'inventoryClass': 'distributed-referenced',
        }
    for path in [strategic_path, theatre_geo_path, maps_path, markers_path]:
        if not path.is_file():
            raise ValueError('map source file is missing: ' + str(path))
    return expected, len(theatre_ids), len(flags)


def parse_credits(root):
    text = read_text(root / 'src/content/credits.ts')
    portrait_block = text.split('export const PORTRAIT_CREDITS', 1)[1].split('export const PLACE_CREDITS', 1)[0]
    place_block = text.split('export const PLACE_CREDITS', 1)[1].split('export const RTP_LINKS', 1)[0]
    portrait_rows = re.findall(r"portraitCreditRow\(\s*'([^']+)'", portrait_block)
    place_rows = re.findall(r"placeCreditRow\(\s*'([^']+)'", place_block)
    return portrait_rows, place_rows, text


def portrait_credit_authors(text):
    block = text.split('export const PORTRAIT_CREDITS', 1)[1].split('export const PLACE_CREDITS', 1)[0]
    rows = re.findall(r"portraitCreditRow\(\s*'([^']+)',\s*'([^']+)'", block, re.S)
    authors = {}
    for identifier, credit in rows:
        prefix = 'Photograph: '
        if not credit.startswith(prefix) or ' · ' not in credit:
            raise ValueError('invalid portrait credit for ' + identifier)
        authors[identifier] = credit[len(prefix):].rsplit(' · ', 1)[0]
    return authors


def manifest_public_path(value):
    text = str(value or '')
    return text[len('public'):] if text.startswith('public/') else text


def extend_portraits_manifest(data, existing, authors):
    manifest = dict(existing)
    distributed = {'distributed-referenced', 'distributed-unwired'}
    assets = [
        asset for asset in data.get('assets', [])
        if asset.get('inventoryClass') in distributed
        and str(asset.get('id') or '').startswith(('portrait-photo:', 'portrait-illustration:'))
    ]
    photo_ids = {
        asset['id'].split(':', 1)[1]
        for asset in assets
        if asset.get('kind') == 'portrait-photo'
    }
    missing_authors = sorted(photo_ids - set(authors))
    if missing_authors:
        raise ValueError('missing portrait credit authors: ' + ', '.join(missing_authors))
    for asset in assets:
        identifier = asset['id']
        key = identifier.split(':', 1)[1]
        if asset.get('kind') != 'portrait-photo' and key not in manifest:
            continue
        source_page = str(asset.get('sourceUrl') or '')
        defaults = {
            'id': key,
            'person': str(asset.get('subject') or ''),
            'file': manifest_public_path(asset.get('file')),
            'sourcePage': source_page or None,
            'sourceFile': unquote(source_page.rsplit('/', 1)[-1]).removeprefix('File:') if source_page else None,
            'license': str(asset.get('recordedLicence') or ''),
            'author': authors.get(key) or str(asset.get('subject') or '') + ' (original project artwork)',
        }
        entry = dict(manifest.get(key) or {})
        for field, value in defaults.items():
            entry.setdefault(field, value)
        entry['id'] = key
        entry['file'] = defaults['file']
        for field in MANIFEST_FIELDS:
            entry[field] = asset.get(field)
        manifest[key] = entry
    return manifest


def write_json_if_changed(path, data):
    output = json.dumps(data, ensure_ascii=False, indent=2) + '\n'
    if path.is_file() and read_text(path) == output:
        return False
    with path.open('w', encoding='utf-8', newline='') as handle:
        handle.write(output)
    return True


def parse_notices(root):
    text = read_text(root / 'THIRD-PARTY-NOTICES.md')
    section = text.split('## 5.', 1)[1].split('## 6.', 1)[0]
    files_line = next((line for line in section.split('\n') if 'Files:' in line and 'illus_' in line), '')
    svg_files = {
        'illus_' + match.group(1).lower() + '.svg'
        for match in re.finditer(r'illus_([a-z0-9-]+)', files_line, re.I)
    }
    return text, svg_files


def derive_inventory(root):
    portraits_text, definitions, references = parse_portraits(root)
    place_definitions, referenced_places = parse_places(root)
    map_assets, theatre_map_count, marker_count = parse_maps(root)
    credit_portrait_rows, credit_place_rows, credits_text = parse_credits(root)
    notices_text, notices_svg_files = parse_notices(root)
    portrait_disk = media_files(root / 'public/portraits', root)
    place_disk = media_files(root / 'public/places', root)
    actual_public_files = portrait_disk | place_disk
    expected = {}
    file_classes = {}

    def add_expected(identifier, file, kind, inventory_class):
        if identifier in expected:
            raise ValueError('duplicate derived asset id: ' + identifier)
        expected[identifier] = {'file': file, 'kind': kind, 'inventoryClass': inventory_class}
        if file.startswith('public/'):
            file_classes[file] = inventory_class

    for identifier, definition in definitions.items():
        kind = 'portrait-illustration' if definition['illustration'] else 'portrait-photo'
        inventory_class = 'distributed-referenced' if identifier in references else 'distributed-unwired'
        add_expected(kind + ':' + identifier, public_path(definition['src']), kind, inventory_class)
    product_text = '\n'.join(
        read_text(path)
        for path in (root / 'src').rglob('*')
        if path.is_file() and path.suffix in ('.ts', '.tsx') and path.name != 'portraits.ts'
    )
    for file in sorted(portrait_disk - set(file_classes)):
        name = Path(file).name
        stem = name.rsplit('.', 1)[0]
        if name.lower().endswith('.svg') and stem.startswith('illus_'):
            identifier = 'portrait-illustration-alt:' + stem[len('illus_'):]
            kind = 'portrait-illustration'
        else:
            identifier = 'portrait-photo:' + stem
            kind = 'portrait-photo'
        referenced_elsewhere = name in product_text or stem in product_text
        inventory_class = 'distributed-referenced' if referenced_elsewhere else 'alternate-unreferenced'
        add_expected(identifier, file, kind, inventory_class)
    for identifier, source in place_definitions.items():
        file = public_path(source)
        kind = 'place-document' if identifier == 'pide-carimbo' or file.lower().endswith('.png') else 'place-photo'
        inventory_class = 'distributed-referenced' if identifier in referenced_places else 'distributed-unwired'
        add_expected(kind + ':' + identifier, file, kind, inventory_class)
    for file in sorted(place_disk - set(file_classes)):
        stem = Path(file).stem
        kind = 'place-document' if file.lower().endswith('.png') else 'place-photo'
        add_expected(kind + ':' + stem, file, kind, 'alternate-unreferenced')
    for identifier, asset in map_assets.items():
        add_expected(identifier, asset['file'], asset['kind'], asset['inventoryClass'])
    actual_file_classes = {file: value for file, value in file_classes.items() if file in actual_public_files}
    photo_ids = {identifier for identifier, definition in definitions.items() if not definition['illustration']}
    illustration_ids = set(definitions) - photo_ids
    referenced_ids = set(definitions) & references
    alternate_svg_count = sum(
        1 for file, value in actual_file_classes.items()
        if file.startswith('public/portraits/') and file.lower().endswith('.svg') and value == 'alternate-unreferenced'
    )
    working = {
        'portraitsDefinitions': len(definitions),
        'renderReferencedDefinitions': len(referenced_ids),
        'photoBackedDefinitions': len(photo_ids),
        'photoBackedRenderReferenced': len(photo_ids & references),
        'illustrationBackedDefinitions': len(illustration_ids),
        'illustrationBackedRenderReferenced': len(illustration_ids & references),
        'soleUnwiredDefinition': sorted(set(definitions) - references),
        'unreferencedAlternateSvgFiles': alternate_svg_count,
        'placeEntries': len(place_definitions),
        'theatreMaps': theatre_map_count,
        'strategicMarkers': marker_count,
    }
    return {
        'expected_assets': expected,
        'actual_public_files': actual_public_files,
        'actual_file_classes': actual_file_classes,
        'definitions': definitions,
        'references': references,
        'photo_ids': photo_ids,
        'illustration_ids': illustration_ids,
        'place_definitions': place_definitions,
        'referenced_places': referenced_places,
        'map_ids': set(map_assets),
        'credit_portrait_rows': credit_portrait_rows,
        'credit_place_rows': credit_place_rows,
        'credits_text': credits_text,
        'notices_text': notices_text,
        'notices_svg_files': notices_svg_files,
        'portraits_text': portraits_text,
        'working': working,
    }


def expected_provenance(asset):
    if asset.get('inventoryClass') == 'not-distributed':
        return 'removed'
    if asset.get('sourceOpenItemRefs') or asset.get('registerWideSourceRefs'):
        return 'source-open'
    return 'source-checked'


def expected_wide_rights(asset):
    if asset.get('inventoryClass') == 'not-distributed':
        return set()
    expected = set()
    if asset.get('subjectType') == 'real-person':
        expected.add('OI-21')
    if asset.get('kind') == 'portrait-illustration' or (asset.get('kind') == 'map-layer' and asset.get('id') not in NATURAL_EARTH_IDS):
        expected.add('OI-22')
    return expected


def obligations_open(asset):
    obligations = asset.get('obligations') or {}
    return any(obligations.get(key) == 'open' for key in ['attribution', 'shareAlike', 'changeNotice', 'permission'])


def clearance_review_valid(asset):
    evidence = asset.get('rightsEvidence') or {}
    review = evidence.get('clearanceReview')
    if not isinstance(review, dict):
        return False
    evidence_file = str(review.get('evidenceFile') or '')
    evidence_path = (ROOT / evidence_file).resolve()
    if ROOT.resolve() not in evidence_path.parents or not evidence_path.is_file():
        return False
    try:
        record = json.loads(evidence_path.read_text(encoding='utf-8'))
    except (OSError, UnicodeError, ValueError):
        return False
    return bool(
        isinstance(record, dict)
        and str(review.get('reviewer') or '').strip()
        and re.fullmatch(r'\d{4}-\d{2}-\d{2}', str(review.get('date') or ''))
        and review.get('obligationsClosed') is True
        and evidence.get('clearanceReference')
        and evidence.get('clearanceVerified') is True
        and evidence.get('status') == 'recorded'
        and record.get('assetId') == asset.get('id')
        and record.get('clearanceReference') == evidence.get('clearanceReference')
        and record.get('clearanceVerified') is True
        and record.get('obligationsClosed') is True
        and record.get('reviewer') == review.get('reviewer')
        and record.get('date') == review.get('date')
        and not (asset.get('rightsOpenItemRefs') or asset.get('registerWideRightsRefs'))
        and not obligations_open(asset)
    )


def expected_rights(asset):
    evidence = asset.get('rightsEvidence') or {}
    rights_refs = asset.get('rightsOpenItemRefs') or []
    wide_refs = asset.get('registerWideRightsRefs') or []
    if rights_refs or wide_refs or obligations_open(asset) or evidence.get('status') != 'recorded':
        return 'rights-open'
    if evidence.get('clearanceReference') or evidence.get('clearanceVerified') or evidence.get('clearanceReview'):
        return 'rights-cleared' if clearance_review_valid(asset) else 'rights-open'
    return 'licence-recorded'


def sha256_file(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


def alternate_unreferenced_public_files(inventory):
    return sorted(
        file for file, value in inventory.get('actual_file_classes', {}).items()
        if value == 'alternate-unreferenced'
    )


def preservation_errors(not_distributed, root=ROOT):
    errors = []
    root = Path(root).resolve()
    research_assets = (root / 'research/assets').resolve()
    for asset in not_distributed:
        removal = asset.get('removal') or {}
        preserved_at = removal.get('preservedAt')
        if not preserved_at:
            continue
        identifier = asset.get('id')
        text = str(preserved_at)
        if Path(text).is_absolute():
            errors.append((identifier, 'preservedAt not a repo-local relative path', text))
            continue
        candidate = (root / text).resolve()
        if research_assets != candidate and research_assets not in candidate.parents:
            errors.append((identifier, 'preservedAt outside research/assets', text))
            continue
        if not candidate.is_file():
            errors.append((identifier, 'preservedAt file missing', text))
            continue
        recorded = str(removal.get('sha256') or '').strip().lower()
        if not recorded:
            errors.append((identifier, 'removal.sha256 missing', text))
            continue
        actual = sha256_file(candidate)
        if recorded != actual:
            errors.append((identifier, 'removal.sha256 mismatch', recorded, actual))
    return errors


def derive_item_categories(data):
    found = {}
    for asset in data.get('assets', []) + data.get('notDistributed', []):
        for field, category in REF_FIELDS.items():
            for identifier in asset.get(field) or []:
                found.setdefault(identifier, set()).add(category)
    expected = {}
    mixed = []
    for item in data.get('openItems', []):
        identifier = item.get('id')
        categories = found.get(identifier, set())
        canonical = ITEM_CATEGORIES.get(identifier)
        if canonical:
            expected[identifier] = canonical
            if any(CATEGORY_VALUES[category] != canonical for category in categories):
                mixed.append((identifier, sorted(categories), canonical))
        elif not categories:
            expected[identifier] = ('process', 'process')
        elif len(categories) == 1:
            expected[identifier] = CATEGORY_VALUES[next(iter(categories))]
        else:
            mixed.append((identifier, sorted(categories)))
            expected[identifier] = ('mixed', 'mixed')
    return expected, mixed, found


def portraits_manifest_coverage_open_item(data):
    return next((
        item.get('id') for item in data.get('openItems', [])
        if item.get('scope') == 'process' and 'portraits-manifest' in str(item.get('item', ''))
    ), None)


def derive_summary(data, inventory, places_manifest, portraits_manifest):
    assets = data.get('assets', [])
    not_distributed = data.get('notDistributed', [])
    all_rows = assets + not_distributed
    expected_assets = inventory['expected_assets']
    actual_classes = inventory['actual_file_classes']
    actual_public = inventory['actual_public_files']
    item_categories, mixed, found_refs = derive_item_categories(data)
    expected_provenance_by_id = {asset['id']: expected_provenance(asset) for asset in assets}
    expected_rights_by_id = {asset['id']: expected_rights(asset) for asset in assets}
    public_referenced = sum(value == 'distributed-referenced' for value in actual_classes.values())
    public_unwired = sum(value == 'distributed-unwired' for value in actual_classes.values())
    public_alternates = sum(value == 'alternate-unreferenced' for value in actual_classes.values())
    map_count = len(inventory['map_ids'])
    portrait_jpegs = {file for file in actual_public if file.startswith('public/portraits/') and file.lower().endswith(('.jpg', '.jpeg'))}
    referenced_jpegs = {file for file in portrait_jpegs if actual_classes.get(file) == 'distributed-referenced'}
    spinola = inventory['definitions'].get('spinola', {})
    spinola_file = public_path(spinola.get('src', ''))
    spinola_count = int(bool(spinola.get('illustration')) and spinola_file in actual_public and actual_classes.get(spinola_file) == 'distributed-referenced')
    manifest_kinds = {}
    for identifier, asset in expected_assets.items():
        if identifier.startswith('portrait-photo:') or identifier.startswith('portrait-illustration:'):
            manifest_kinds[identifier.split(':', 1)[1]] = asset['kind']
    manifest_photo_count = sum(manifest_kinds.get(key) == 'portrait-photo' for key in portraits_manifest)
    manifest_illustration_count = sum(manifest_kinds.get(key) == 'portrait-illustration' for key in portraits_manifest)
    coverage_item = portraits_manifest_coverage_open_item(data)
    inventory_summary = {
        'registerRows': len(expected_assets),
        'distributedReferencedAssets': public_referenced + map_count,
        'distributedUnwiredAssets': public_unwired,
        'alternateUnreferencedFiles': public_alternates,
        'notDistributedRows': len(not_distributed),
        'publicFilesOnDisk': len(actual_public),
        'referencedPublicFiles': public_referenced,
        'unwiredPublicFiles': public_unwired,
        'alternatePublicFiles': public_alternates,
        'referencedMapLayers': map_count,
        'referencedAssetsTotal': public_referenced + map_count,
        'creditRows': len(inventory['credit_portrait_rows']) + len(inventory['credit_place_rows']),
        'currentJpegFiles': len(portrait_jpegs),
        'currentJpegRenderReferenced': len(referenced_jpegs),
        'spinolaSvgIllustrations': spinola_count,
        'portraitsManifestEntries': len(portraits_manifest),
        'portraitsManifestPhotoEntries': manifest_photo_count,
        'portraitsManifestIllustrationEntries': manifest_illustration_count,
        'portraitsManifestCoverageComplete': set(portraits_manifest) >= inventory['photo_ids'],
        'portraitsManifestCoverageOpenItem': coverage_item,
    }
    source_open_assets = {asset['id'] for asset in assets if expected_provenance_by_id[asset['id']] == 'source-open'}
    asset_rights_open = {asset['id'] for asset in assets if asset.get('rightsOpenItemRefs')}
    wide_rights_assets = {asset['id'] for asset in assets if asset.get('registerWideRightsRefs')}
    process_linked_assets = {asset['id'] for asset in assets if asset.get('processRefs')}
    asset_specific_open = {
        asset['id'] for asset in assets
        if asset.get('sourceOpenItemRefs') or asset.get('rightsOpenItemRefs')
    }
    rights_counts = Counter(expected_rights_by_id.values())
    provenance_counts = Counter(expected_provenance_by_id.values())
    item_scope_counts = Counter(scope for scope, domain in item_categories.values())
    item_domain_counts = Counter((scope, domain) for scope, domain in item_categories.values())
    register_public_files = {asset.get('file') for asset in assets if str(asset.get('file') or '').startswith('public/')}
    removed_files = sorted(asset.get('file') for asset in not_distributed if str(asset.get('file') or '').startswith('public/'))
    ids = [asset.get('id') for asset in all_rows]
    duplicate_ids = sorted(key for key, count in Counter(ids).items() if count > 1)
    open_ids = {item.get('id') for item in data.get('openItems', [])}
    bad_refs = []
    for asset in all_rows:
        for field in REF_FIELDS:
            for ref in asset.get(field) or []:
                if ref not in open_ids:
                    bad_refs.append(asset.get('id') + ':' + str(ref))
    for item in data.get('openItems', []) + data.get('resolvedItems', []):
        for ref in item.get('assetRefs') or []:
            if ref not in set(ids):
                bad_refs.append(item.get('id') + ':' + str(ref))
    working = dict(inventory['working'])
    working['source'] = data.get('summary', {}).get('workingTreeDerived', {}).get('source') or 'Derived from current product references, credits, notices, manifests and public files by scripts/qa/visual_rights_register.py.'
    return {
        'inventory': inventory_summary,
        'byKind': dict(Counter(asset['kind'] for asset in expected_assets.values())),
        'byInventoryClass': dict(Counter(asset['inventoryClass'] for asset in expected_assets.values())),
        'byProvenanceStatus': dict(provenance_counts),
        'byRightsStatus': dict(rights_counts),
        'provenance': {
            'sourceCheckedAssets': provenance_counts.get('source-checked', 0),
            'sourceOpenAssets': len(source_open_assets),
            'removedRows': len(not_distributed),
        },
        'rights': {
            'rightsOpenAssets': rights_counts.get('rights-open', 0),
            'licenceRecordedAssets': rights_counts.get('licence-recorded', 0),
            'rightsClearedAssets': rights_counts.get('rights-cleared', 0),
            'assetSpecificRightsOpenAssets': len(asset_rights_open),
            'registerWideRightsCaveatAssets': len(wide_rights_assets),
            'obligationsOpenAssets': sum(obligations_open(asset) for asset in assets),
        },
        'items': {
            'totalOpen': len(data.get('openItems', [])),
            'assetSpecific': item_scope_counts.get('asset-specific', 0),
            'assetSpecificSource': item_domain_counts.get(('asset-specific', 'source'), 0),
            'assetSpecificRights': item_domain_counts.get(('asset-specific', 'rights'), 0),
            'registerWide': item_scope_counts.get('register-wide', 0),
            'process': item_scope_counts.get('process', 0),
            'resolved': len(data.get('resolvedItems', [])),
            'assetSpecificOpenAssets': len(asset_specific_open),
            'processLinkedAssets': len(process_linked_assets),
            'note': 'Item categories are not asset counts. assetSpecificOpenAssets, sourceOpenAssets, rightsOpenAssets, registerWideRightsCaveatAssets and processLinkedAssets overlap and must never be added together.',
        },
        'workingTreeDerived': working,
        'coverageCheck': {
            'missingFromRegister': sorted(actual_public - register_public_files),
            'notOnDisk': sorted(register_public_files - actual_public),
            'expectedNotOnDiskNotDistributed': removed_files,
            'dupIds': duplicate_ids,
            'badRefs': sorted(bad_refs),
        },
    }


def clean(value):
    return str(value).rstrip('.')


def render_markdown(data):
    assets = data['assets']
    open_items = data['openItems']
    resolved = data['resolvedItems']
    not_distributed = data['notDistributed']
    summary = data['summary']
    revision = data.get('revision', 1)
    generated = data.get('generated') or data.get('version') or ''
    lines = []
    write = lines.append

    write(f'# Visual historical & rights register — {generated} (revision {revision})')
    write('')
    write('Authoritative machine-readable source: `research/sources/visual-rights-register.json`. This mirror separates actual inventory, source/provenance checks, rights status/evidence/obligations, and open-item categories. No row is a legal clearance unless its explicit rights evidence and obligations satisfy the schema; no G6 closure is claimed.')
    write('')
    write('**Owner:** ' + data['owner'] + ' · **Version:** ' + data['version'] + ' · **Revision:** ' + str(revision) + ' · **Baseline:** `' + data['baseline']['committedHead'][:7] + '` plus the shared working tree.')
    write('')
    write('**Revision note:** ' + data.get('revisionNote', ''))
    write('')
    write('**Working-tree baseline.** ' + data['baseline']['workingTreeNote'])
    write('')
    write('**Distributed counts.** ' + data['baseline']['distributedCounts'])
    write('')
    write('## Semantic rules')
    write('')
    for key, value in data['provenanceStatusLegend'].items():
        write('- **Provenance `' + key + '`:** ' + clean(value) + '.')
    for key, value in data['rightsStatusLegend'].items():
        write('- **Rights `' + key + '`:** ' + clean(value) + '.')
    for key, value in data['inventoryLegend'].items():
        write('- **Inventory `' + key + '`:** ' + clean(value) + '.')
    for key, value in data['itemCategoryLegend'].items():
        write('- **Items `' + key + '`:** ' + clean(value) + '.')
    write('')
    write('## Derived inventory — files and references, not open-item counts')
    write('')
    write('| Measure | Value |')
    write('|---|---:|')
    for key, value in summary['inventory'].items():
        write('| `' + key + '` | ' + ('—' if value is None else str(value)) + ' |')
    write('')
    write('| Kind | Rows |')
    write('|---|---:|')
    for key, value in sorted(summary['byKind'].items()):
        write('| `' + key + '` | ' + str(value) + ' |')
    write('')
    write('| Inventory class | Rows |')
    write('|---|---:|')
    for key, value in sorted(summary['byInventoryClass'].items()):
        write('| `' + key + '` | ' + str(value) + ' |')
    write('')
    write('## Current-inventory source/provenance and rights totals — distinct and non-additive')
    write('')
    write('| Provenance measure | Value |')
    write('|---|---:|')
    for key, value in summary['provenance'].items():
        write('| `' + key + '` | ' + str(value) + ' |')
    for key, value in sorted(summary['byProvenanceStatus'].items()):
        write('| `byProvenanceStatus.' + key + '` | ' + str(value) + ' |')
    write('')
    write('| Rights measure | Value |')
    write('|---|---:|')
    for key, value in summary['rights'].items():
        write('| `' + key + '` | ' + str(value) + ' |')
    for key, value in sorted(summary['byRightsStatus'].items()):
        write('| `byRightsStatus.' + key + '` | ' + str(value) + ' |')
    write('')
    removed_rights = dict(Counter(asset.get('rightsStatus') for asset in not_distributed))
    write(f'Current-inventory totals above cover {len(assets)} rows. Separate not-distributed traceability rows: {len(not_distributed)} (rights statuses: {removed_rights}); they are excluded from these totals, reported separately below, and are not additional distributed assets.')
    write('')
    write('**No rights-cleared row is inferred from a licence tag.** `licence-recorded` records evidence only; `rights-cleared` requires an explicit verified clearance reference, closed obligations and a matching repo-local JSON clearance record. Source-checked and licence-recorded are not synonyms for rights cleared.')
    write('')
    write('## Open-item categories — items, not assets')
    write('')
    write('| Measure | Value |')
    write('|---|---:|')
    for key, value in summary['items'].items():
        write('| `' + key + '` | ' + str(value) + ' |')
    write('')
    write(summary['items']['note'])
    write('')

    def item_table(title, items):
        write('## ' + title + ' (' + str(len(items)) + ')')
        write('')
        write('| ID | Domain | Owner | Item | Source | Asset refs (traceability) |')
        write('|---|---|---|---|---|---|')
        for item in items:
            refs = item.get('assetRefs') or []
            ref_text = ', '.join(refs) if refs else '—'
            values = [item['id'], item.get('domain', ''), str(item.get('owner', '')), str(item['item']), str(item.get('source', '')), ref_text]
            write('| ' + ' | '.join(str(value).replace('|', '\\|') for value in values) + ' |')
        write('')

    item_table('Asset-specific open items', [item for item in open_items if item.get('scope') == 'asset-specific'])
    item_table('Register-wide open items', [item for item in open_items if item.get('scope') == 'register-wide'])
    item_table('Process open items — excluded from asset status and asset totals', [item for item in open_items if item.get('scope') == 'process'])
    write('## Working-tree source derivation')
    write('')
    write('| Field | Value |')
    write('|---|---|')
    for key, value in summary['workingTreeDerived'].items():
        write('| `' + key + '` | ' + str(value).replace('|', '\\|') + ' |')
    write('')
    write('## Coverage check')
    write('')
    for key, value in summary['coverageCheck'].items():
        write('- **`' + key + '`:** ' + (', '.join(value) if isinstance(value, list) and value else 'none' if isinstance(value, list) else str(value)))
    write('')

    def asset_block(asset):
        write('### ' + asset['id'] + ' — ' + str(asset['subject']))
        write('')
        write('- **File:** `' + str(asset['file']) + '` · **Kind:** ' + str(asset['kind']) + ' · **Subject type:** ' + str(asset['subjectType']) + ' · **Inventory class:** `' + asset['inventoryClass'] + '`')
        write('- **Image date:** ' + str(asset.get('imageDate') or 'not recorded in repo docs') + (' — ' + str(asset['imageDateNote']) if asset.get('imageDateNote') else ''))
        write('- **Period represented:** ' + str(asset['periodRepresented']))
        write('- **Source URL:** ' + ('<' + str(asset['sourceUrl']) + '>' if asset.get('sourceUrl') else '— (original project artwork/data; no external source)'))
        write('- **Recorded licence tag:** ' + str(asset.get('recordedLicence')) + ' · **Recorded licence URL:** ' + ('<' + str(asset['recordedLicenceUrl']) + '>' if asset.get('recordedLicenceUrl') else 'not recorded'))
        write('- **Fact vs interpretation:** ' + str(asset['factVsInterpretation']) + ' — ' + str(asset['factVsInterpretationNote']))
        write('- **Modern reference:** ' + ('yes' if asset.get('modernReference') else 'no') + ' — ' + str(asset.get('modernReferenceNote', '')))
        write('- **Reviewer:** ' + str(asset['reviewer']))
        write('- **Provenance status:** `' + asset['provenanceStatus'] + '` — ' + str(asset['provenanceNote']))
        write('- **Rights status:** `' + asset['rightsStatus'] + '` — ' + str(asset['rightsNote']))
        evidence = asset['rightsEvidence']
        write('- **Rights evidence:** status `' + str(evidence['status']) + '` · reference: ' + str(evidence['reference']) + ' · clearanceReference: ' + str(evidence['clearanceReference']) + ' · clearanceVerified: ' + str(evidence['clearanceVerified']) + ' · clearanceReview: ' + str(evidence.get('clearanceReview')) + ' · externalRecheck: ' + str(evidence['externalRecheck']) + ' — ' + str(evidence['note']))
        obligations = asset['obligations']
        write('- **Obligations:** attribution `' + str(obligations['attribution']) + '` · shareAlike `' + str(obligations['shareAlike']) + '` · changeNotice `' + str(obligations['changeNotice']) + '` · permission `' + str(obligations['permission']) + '` — ' + str(obligations['notes']))
        write('- **Source open refs:** ' + (', '.join(asset['sourceOpenItemRefs']) or 'none') + ' · **Rights open refs:** ' + (', '.join(asset['rightsOpenItemRefs']) or 'none'))
        write('- **Process refs (traceability only; not asset-status inputs):** ' + (', '.join(asset['processRefs']) or 'none'))
        write('- **Register-wide source refs:** ' + (', '.join(asset['registerWideSourceRefs']) or 'none') + ' · **Register-wide rights refs:** ' + (', '.join(asset['registerWideRightsRefs']) or 'none'))
        if asset.get('notes'):
            write('- **Notes:** ' + str(asset['notes']))
        if asset.get('removal'):
            removal = asset['removal']
            removal_line = '- **Removal:** ' + str(removal.get('decision', '')) + ' · integrated by ' + str(removal.get('integratedBy', ''))
            if removal.get('replacedBy'):
                removal_line += ' · replaced by ' + str(removal['replacedBy'])
            if removal.get('preservedAt'):
                removal_line += ' · preserved at `' + str(removal['preservedAt']) + '` (sha256 `' + str(removal.get('sha256', '')) + '`)'
            write(removal_line)
        write('')

    for inventory_class in ['distributed-referenced', 'distributed-unwired', 'alternate-unreferenced']:
        rows = [asset for asset in assets if asset['inventoryClass'] == inventory_class]
        write('## Assets — ' + inventory_class + ' (' + str(len(rows)) + ')')
        write('')
        for asset in rows:
            asset_block(asset)
    write('## Not distributed — traceability only (' + str(len(not_distributed)) + ')')
    write('')
    for asset in not_distributed:
        asset_block(asset)
    write('## Resolved items (' + str(len(resolved)) + ')')
    write('')
    for item in resolved:
        write('### ' + item['id'] + ' — ' + item['status'].upper() + ' (' + item['state'] + ')')
        write('')
        write('- **Owner:** ' + str(item['owner']) + ' · **Resolved:** ' + str(item.get('resolvedDate', '')) + ' · **By:** ' + str(item.get('resolvedBy', '')))
        write('- **Original item:** ' + str(item['item']))
        write('- **Resolution:** ' + str(item['resolution']))
        write('- **Source:** ' + str(item['source']))
        write('- **Asset refs:** ' + (', '.join(item.get('assetRefs') or []) or '—'))
        for evidence in item.get('evidence', []):
            write('  - ' + evidence)
        write('')
    write('## Method and limits')
    write('')
    for method in data['methodAndLimits']:
        write('- ' + method)
    write('')
    write('## Reproduction')
    write('')
    write('`npm run visual-rights:generate` runs `python3 scripts/qa/visual_rights_register.py generate`, synchronising missing portrait-manifest entries and the derived summary before rebuilding this mirror. `npm run visual-rights:check` runs the Python regression tests and the read-only validator. The validator derives inventory and semantic expectations from current product references, credits, notices, manifests and disk, and compares this mirror with an in-memory render.')
    return '\n'.join(lines) + '\n'


def summary_differences(actual, expected, path='summary'):
    differences = []
    if isinstance(expected, dict):
        if not isinstance(actual, dict):
            return [path + ': expected object']
        for key in sorted(set(actual) | set(expected)):
            if key not in actual:
                differences.append(path + '.' + key + ': missing')
            elif key not in expected:
                differences.append(path + '.' + key + ': unexpected')
            else:
                differences.extend(summary_differences(actual[key], expected[key], path + '.' + key))
    elif actual != expected:
        differences.append(path + ': actual=' + repr(actual) + ' expected=' + repr(expected))
    return differences


def validate():
    failures = []

    def check(name, condition, detail=''):
        if condition:
            print('PASS ' + name)
        else:
            failures.append(name)
            print('FAIL ' + name + (f' :: {detail}' if detail else ''))

    try:
        data = read_json(REGISTER_PATH)
        places_manifest = read_json(PLACES_MANIFEST_PATH)
        portraits_manifest = read_json(PORTRAITS_MANIFEST_PATH)
        inventory = derive_inventory(ROOT)
        expected_summary = derive_summary(data, inventory, places_manifest, portraits_manifest)
    except (OSError, ValueError, TypeError, KeyError, IndexError) as error:
        print('FAIL load/derive :: ' + str(error))
        return 1
    assets = data.get('assets', [])
    not_distributed = data.get('notDistributed', [])
    all_rows = assets + not_distributed
    open_items = data.get('openItems', [])
    asset_by_id = {asset.get('id'): asset for asset in all_rows}
    item_by_id = {item.get('id'): item for item in open_items}
    expected_assets = inventory['expected_assets']
    baseline_errors = revision_baseline_errors(data)
    check('revision 6 records the exact cycle-9 product baseline', not baseline_errors, baseline_errors)
    check('no legacy ambiguous summary fields', not ({'totals', 'byStatus', 'byDistribution', 'openItems'} & set(data.get('summary', {}))))
    legacy_asset_fields = {'status', 'statusNote', 'distribution', 'openItemRefs', 'registerWideRefs', 'licence', 'licenceUrl'}
    check('no legacy ambiguous asset fields', not any(legacy_asset_fields & set(asset) for asset in all_rows))
    check('no legacy duplicate item category field', not any('category' in item for item in open_items + data.get('resolvedItems', [])))
    differences = summary_differences(data.get('summary', {}), expected_summary)
    check('summary equals independently derived inventory/rights/items', not differences, differences[:12])
    derived_coverage = expected_summary['coverageCheck']
    coverage_errors = {key: derived_coverage[key] for key in ['missingFromRegister', 'notOnDisk', 'dupIds', 'badRefs'] if derived_coverage[key]}
    check('derived coverage rejects missing/extra files, duplicate IDs and bad refs', not coverage_errors, coverage_errors)

    register_ids = {asset.get('id') for asset in assets}
    expected_ids = set(expected_assets)
    check('inventory IDs exactly match actual product references', register_ids == expected_ids, {'missing': sorted(expected_ids - register_ids), 'extra': sorted(register_ids - expected_ids)})
    inventory_mismatches = []
    for identifier, expected in expected_assets.items():
        asset = asset_by_id.get(identifier)
        if not asset:
            continue
        if source_path(asset.get('file')) != expected['file']:
            inventory_mismatches.append((identifier, 'file', asset.get('file'), expected['file']))
        if asset.get('kind') != expected['kind']:
            inventory_mismatches.append((identifier, 'kind', asset.get('kind'), expected['kind']))
        if asset.get('inventoryClass') != expected['inventoryClass']:
            inventory_mismatches.append((identifier, 'inventoryClass', asset.get('inventoryClass'), expected['inventoryClass']))
    check('inventory file/kind/class values match actual references', not inventory_mismatches, inventory_mismatches[:12])
    alternate_public = alternate_unreferenced_public_files(inventory)
    check('no alternate-unreferenced public media files remain in public/ (OI-10)', not alternate_public, {'count': len(alternate_public), 'files': alternate_public})
    check('notDistributed IDs do not overlap distributed inventory', not (register_ids & {asset.get('id') for asset in not_distributed}))
    check('removed public files are absent from disk', all(not (ROOT / source_path(asset.get('file'))).exists() for asset in not_distributed if str(asset.get('file') or '').startswith('public/')))
    preserved_errors = preservation_errors(not_distributed)
    check('preserved notDistributed rows keep a repo-local research/assets file with matching sha256', not preserved_errors, preserved_errors[:8])

    item_categories, mixed_categories, found_refs = derive_item_categories(data)
    check('open items have one unambiguous category', not mixed_categories, mixed_categories)
    category_mismatches = []
    for item in open_items:
        expected = item_categories.get(item.get('id'))
        actual = (item.get('scope'), item.get('domain'))
        if actual != expected:
            category_mismatches.append((item.get('id'), actual, expected))
    check('item scope/domain match ref-derived categories', not category_mismatches, category_mismatches[:12])
    open_ids = {item.get('id') for item in open_items}
    id_errors = item_id_errors(data)
    open_id_errors = [error for error in id_errors if error[0] == 'openItems']
    resolved_id_errors = [error for error in id_errors if error[0] == 'resolvedItems']
    check('mandated open item IDs remain open', not open_id_errors, open_id_errors)
    check('mandated resolved item IDs remain resolved', not resolved_id_errors, resolved_id_errors)
    gate_evidence_errors = process_commit_errors(data)
    check('resolved process items use exact structured commit anchors and narrative hashes', not gate_evidence_errors, gate_evidence_errors)
    oi11_ref_errors = oi11_asset_ref_errors(data, portraits_manifest)
    check('OI-11 retains exactly 18 unique completed-manifest one-way refs', not oi11_ref_errors, oi11_ref_errors)
    missing_item_links = [item.get('id') for item in open_items if not (item.get('assetRefs') or [])]
    check('open items retain their required asset traceability links', not missing_item_links, missing_item_links)
    rights_link_errors = []
    for identifier, expected_refs in REQUIRED_RIGHTS_LINKS.items():
        actual_refs = set(item_by_id.get(identifier, {}).get('assetRefs') or [])
        if actual_refs != expected_refs:
            rights_link_errors.append((identifier, sorted(actual_refs), sorted(expected_refs)))
    check('asset-specific rights items retain their exact asset links', not rights_link_errors, rights_link_errors)
    wide_ref_errors = []
    for asset in assets:
        actual = set(asset.get('registerWideRightsRefs') or [])
        expected = expected_wide_rights(asset)
        if actual != expected:
            wide_ref_errors.append((asset.get('id'), sorted(actual), sorted(expected)))
    check('OI-21/OI-22 apply to every applicable real-person/original asset', not wide_ref_errors, wide_ref_errors[:12])
    ref_errors = []
    for asset in all_rows:
        for field, category in REF_FIELDS.items():
            for identifier in asset.get(field) or []:
                item = item_by_id.get(identifier)
                if not item:
                    ref_errors.append((asset.get('id'), field, identifier, 'missing item'))
                    continue
                expected_category = item_categories.get(identifier)
                if expected_category != CATEGORY_VALUES[category]:
                    ref_errors.append((asset.get('id'), field, identifier, expected_category))
                if asset.get('id') not in (item.get('assetRefs') or []):
                    ref_errors.append((asset.get('id'), field, identifier, 'missing reciprocal item assetRef'))
    for item in open_items:
        expected_category = item_categories.get(item.get('id'))
        expected_field = next((field for field, category in REF_FIELDS.items() if CATEGORY_VALUES[category] == expected_category), None)
        for identifier in item.get('assetRefs') or []:
            asset = asset_by_id.get(identifier)
            if not asset:
                ref_errors.append((item.get('id'), 'assetRefs', identifier, 'missing asset'))
            elif expected_field and item.get('id') not in (asset.get(expected_field) or []):
                ref_errors.append((item.get('id'), 'assetRefs', identifier, 'missing reciprocal asset ref'))
    check('refs resolve with correct domain and reciprocity', not ref_errors, ref_errors[:12])
    process_leaks = []
    for asset in assets:
        for field in ['sourceOpenItemRefs', 'rightsOpenItemRefs', 'registerWideSourceRefs', 'registerWideRightsRefs']:
            for identifier in asset.get(field) or []:
                if item_categories.get(identifier, ('process', ''))[0] == 'process':
                    process_leaks.append((asset['id'], field, identifier))
    check('process items are never counted as asset source/rights refs', not process_leaks, process_leaks[:12])

    required_asset_fields = {'inventoryClass', 'provenanceStatus', 'provenanceNote', 'rightsStatus', 'rightsNote', 'rightsEvidence', 'obligations', 'sourceOpenItemRefs', 'rightsOpenItemRefs', 'processRefs', 'registerWideSourceRefs', 'registerWideRightsRefs', 'recordedLicence'}
    missing_fields = [(asset.get('id'), sorted(required_asset_fields - set(asset))) for asset in all_rows if required_asset_fields - set(asset)]
    check('every asset has provenance/rights/evidence/obligations fields', not missing_fields, missing_fields[:8])
    provenance_errors = []
    rights_errors = []
    evidence_errors = []
    obligation_errors = []
    for asset in all_rows:
        identifier = asset.get('id')
        if asset.get('provenanceStatus') != expected_provenance(asset):
            provenance_errors.append((identifier, asset.get('provenanceStatus'), expected_provenance(asset)))
        if asset.get('rightsStatus') != expected_rights(asset):
            rights_errors.append((identifier, asset.get('rightsStatus'), expected_rights(asset)))
        evidence = asset.get('rightsEvidence') or {}
        if evidence.get('status') not in {'recorded', 'unverified', 'original-pending'}:
            evidence_errors.append((identifier, 'status', evidence.get('status')))
        if not str(evidence.get('reference') or '').strip():
            evidence_errors.append((identifier, 'reference', 'missing'))
        if not isinstance(evidence.get('clearanceVerified'), bool):
            evidence_errors.append((identifier, 'clearanceVerified', evidence.get('clearanceVerified')))
        if evidence.get('clearanceVerified') and not evidence.get('clearanceReference'):
            evidence_errors.append((identifier, 'clearanceVerified without clearanceReference', evidence.get('clearanceReference')))
        if evidence.get('clearanceReference') and not evidence.get('clearanceVerified'):
            evidence_errors.append((identifier, 'clearanceReference without verification', evidence.get('clearanceReference')))
        if evidence.get('clearanceReview') is not None and not isinstance(evidence.get('clearanceReview'), dict):
            evidence_errors.append((identifier, 'clearanceReview is not an object', evidence.get('clearanceReview')))
        if asset.get('rightsStatus') == 'rights-cleared':
            if not clearance_review_valid(asset):
                evidence_errors.append((identifier, 'rights-cleared without actual verified clearance review/evidence file and closed obligations', evidence))
        elif evidence.get('clearanceReference') or evidence.get('clearanceVerified') or evidence.get('clearanceReview'):
            evidence_errors.append((identifier, 'clearance evidence present without rights-cleared status', evidence))
        obligations = asset.get('obligations') or {}
        for key in ['attribution', 'shareAlike', 'changeNotice']:
            if obligations.get(key) not in {'recorded', 'open', 'not-applicable'}:
                obligation_errors.append((identifier, key, obligations.get(key)))
        if obligations.get('permission') not in {'recorded', 'open', 'not-required'}:
            obligation_errors.append((identifier, 'permission', obligations.get('permission')))
        if not str(obligations.get('notes') or '').strip():
            obligation_errors.append((identifier, 'notes', 'missing'))
    check('provenance status is derived only from source refs', not provenance_errors, provenance_errors[:12])
    check('rights status matches rights refs/evidence/obligations', not rights_errors, rights_errors[:12])
    check('rights clearance requires actual verified evidence', not evidence_errors, evidence_errors[:12])
    check('obligations are present and use valid states', not obligation_errors, obligation_errors[:12])
    check('no current asset is marked rights-cleared without evidence', not any(asset.get('rightsStatus') == 'rights-cleared' and not clearance_review_valid(asset) for asset in all_rows))

    manifest_errors = []
    expected_place_ids = {identifier for identifier in expected_assets if identifier.startswith('place-')}
    actual_place_ids = {'place-photo:' + key if key != 'pide-carimbo' else 'place-document:' + key for key in places_manifest}
    if actual_place_ids != expected_place_ids:
        manifest_errors.append(('places keys', sorted(expected_place_ids - actual_place_ids), sorted(actual_place_ids - expected_place_ids)))
    for key, entry in places_manifest.items():
        identifier = 'place-document:' + key if key == 'pide-carimbo' else 'place-photo:' + key
        asset = asset_by_id.get(identifier)
        if not asset:
            continue
        if any(field in entry for field in ['status', 'statusNote', 'openItemRefs', 'registerWideRefs']):
            manifest_errors.append((identifier, 'legacy manifest fields'))
        for field in MANIFEST_FIELDS:
            if entry.get(field) != asset.get(field):
                manifest_errors.append((identifier, field, entry.get(field), asset.get(field)))
        if public_path(entry.get('file')) != asset.get('file'):
            manifest_errors.append((identifier, 'file', entry.get('file'), asset.get('file')))
    for key, entry in portraits_manifest.items():
        candidates = [asset for asset in all_rows if asset.get('id', '').endswith(':' + key) and asset.get('kind') in ('portrait-photo', 'portrait-illustration') and not asset.get('id', '').startswith('portrait-illustration-alt:')]
        asset = next((candidate for candidate in candidates if candidate in assets), candidates[0] if candidates else None)
        if not asset:
            manifest_errors.append((key, 'no register asset'))
            continue
        if any(field in entry for field in ['status', 'statusNote', 'openItemRefs', 'registerWideRefs']):
            manifest_errors.append((key, 'legacy manifest fields'))
        for field in MANIFEST_FIELDS:
            if entry.get(field) != asset.get(field):
                manifest_errors.append((key, field, entry.get(field), asset.get(field)))
        if public_path(entry.get('file')) != asset.get('file'):
            manifest_errors.append((key, 'file', entry.get('file'), asset.get('file')))
    check('manifests agree with register semantics and files', not manifest_errors, manifest_errors[:12])
    missing_portrait_entries = sorted(inventory['photo_ids'] - set(portraits_manifest))
    check('portrait manifest covers every photo-backed definition', not missing_portrait_entries, missing_portrait_entries)
    portrait_core_errors = []
    for key in sorted(inventory['photo_ids'] & set(portraits_manifest)):
        entry = portraits_manifest[key]
        if not isinstance(entry, dict):
            portrait_core_errors.append((key, 'entry is not an object'))
            continue
        if entry.get('id') != key:
            portrait_core_errors.append((key, 'id', entry.get('id')))
        for field in ('person', 'file', 'sourcePage', 'sourceFile', 'license', 'author'):
            if not str(entry.get(field) or '').strip():
                portrait_core_errors.append((key, field, 'missing'))
    check('portrait manifest photo entries have core source and credit fields', not portrait_core_errors, portrait_core_errors[:12])
    spinola_entry = portraits_manifest.get('spinola')
    spinola_asset = asset_by_id.get('portrait-illustration:spinola')
    spinola_manifest_ok = bool(
        isinstance(spinola_entry, dict)
        and spinola_asset
        and spinola_entry.get('id') == 'spinola'
        and public_path(spinola_entry.get('file')) == spinola_asset.get('file') == 'public/portraits/illus_spinola.svg'
        and all(str(spinola_entry.get(field) or '').strip() for field in ('person', 'license', 'author'))
        and all(spinola_entry.get(field) == spinola_asset.get(field) for field in MANIFEST_FIELDS)
    )
    check('D25 Spínola illustration retains its manifest entry and semantics', spinola_manifest_ok)

    credit_errors = []
    jpeg_ids = {Path(file).stem for file in inventory['actual_public_files'] if file.startswith('public/portraits/') and file.lower().endswith(('.jpg', '.jpeg'))}
    if set(inventory['credit_portrait_rows']) != inventory['photo_ids'] or set(inventory['credit_portrait_rows']) != jpeg_ids:
        credit_errors.append(('portrait credits', sorted(inventory['photo_ids']), sorted(jpeg_ids), inventory['credit_portrait_rows']))
    place_file_ids = {Path(file).stem for file in inventory['actual_public_files'] if file.startswith('public/places/')}
    if set(inventory['credit_place_rows']) != set(inventory['place_definitions']) or set(inventory['credit_place_rows']) != place_file_ids:
        credit_errors.append(('place credits', sorted(inventory['place_definitions']), sorted(place_file_ids), inventory['credit_place_rows']))
    if len(inventory['credit_portrait_rows']) != len(set(inventory['credit_portrait_rows'])) or len(inventory['credit_place_rows']) != len(set(inventory['credit_place_rows'])):
        credit_errors.append(('duplicate credit rows',))
    check('credits match actual photo/place definitions and files', not credit_errors, credit_errors[:8])
    spinola = inventory['definitions'].get('spinola', {})
    spinola_body = spinola.get('body', '')
    spinola_ok = bool(spinola.get('illustration')) and spinola.get('src') == '/portraits/illus_spinola.svg' and not re.search(r'^\s+(credit|sourceUrl|licenseUrl|changeNote):', spinola_body, re.M) and 'spinola' not in inventory['credit_portrait_rows']
    check('Spínola SVG is wired illustration with no photographer credit', spinola_ok)
    actual_svg_files = {Path(file).name for file in inventory['actual_public_files'] if file.startswith('public/portraits/') and file.lower().endswith('.svg')}
    check('notices §5 SVG list matches actual shipped SVGs', inventory['notices_svg_files'] == actual_svg_files, {'missing': sorted(actual_svg_files - inventory['notices_svg_files']), 'extra': sorted(inventory['notices_svg_files'] - actual_svg_files)})
    notices_lower = inventory['notices_text'].lower()
    check('notices state Spínola removal not clearance and no photographer credit', 'resolved by removal, not clearance' in notices_lower and 'no photographer credit' in notices_lower and 'illus_spinola.svg' in inventory['notices_text'])
    check('notices record current JPEG format/count', '700×817' in inventory['notices_text'] or '700x817' in inventory['notices_text'])
    notices_errors = notices_consistency_errors(data, inventory['notices_text'])
    check('notices match register revision/counts/OI-11 closure', not notices_errors, notices_errors)

    try:
        expected_markdown = render_markdown(data).encode('utf-8')
        actual_markdown = MARKDOWN_PATH.read_bytes()
        check('generated MD mirror is byte-for-byte current', actual_markdown == expected_markdown, f'actual {len(actual_markdown)} expected {len(expected_markdown)}')
    except (OSError, ValueError, TypeError, KeyError) as error:
        check('MD mirror can be rendered and read', False, str(error))
    print(f'TOTAL FAILURES: {len(failures)}')
    for failure in failures:
        print(' - ' + failure)
    return 1 if failures else 0


def generate():
    try:
        data = read_json(REGISTER_PATH)
        inventory = derive_inventory(ROOT)
        existing_portraits = read_json(PORTRAITS_MANIFEST_PATH)
        portraits_manifest = extend_portraits_manifest(data, existing_portraits, portrait_credit_authors(inventory['credits_text']))
        places_manifest = read_json(PLACES_MANIFEST_PATH)
        data['summary'] = derive_summary(data, inventory, places_manifest, portraits_manifest)
        output = render_markdown(data)
        write_json_if_changed(PORTRAITS_MANIFEST_PATH, portraits_manifest)
        write_json_if_changed(REGISTER_PATH, data)
    except (OSError, ValueError, TypeError, KeyError, IndexError) as error:
        print('FAIL generate :: ' + str(error))
        return 1
    with MARKDOWN_PATH.open('w', encoding='utf-8', newline='') as handle:
        handle.write(output)
    print('generated ' + str(PORTRAITS_MANIFEST_PATH))
    print('generated ' + str(REGISTER_PATH))
    print('generated ' + str(MARKDOWN_PATH))
    print('lines: ' + str(len(output.splitlines())))
    return 0


def main():
    if len(sys.argv) != 2 or sys.argv[1] not in ('generate', 'validate'):
        print('usage: python3 scripts/qa/visual_rights_register.py generate|validate')
        return 2
    try:
        return generate() if sys.argv[1] == 'generate' else validate()
    except (OSError, ValueError, TypeError, KeyError, IndexError, AttributeError) as error:
        print('FAIL ' + sys.argv[1] + ' :: ' + str(error))
        return 1


if __name__ == '__main__':
    sys.exit(main())
