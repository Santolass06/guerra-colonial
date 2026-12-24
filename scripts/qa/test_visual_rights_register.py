import copy
import hashlib
import json
import tempfile
import unittest
from pathlib import Path

import visual_rights_register as rights

ROOT = Path(__file__).resolve().parents[2]


def photo_asset(key, inventory_class='distributed-referenced'):
    return {
        **{field: 'new-' + field for field in rights.MANIFEST_FIELDS},
        'id': 'portrait-photo:' + key,
        'kind': 'portrait-photo',
        'inventoryClass': inventory_class,
        'subject': 'Subject ' + key,
        'file': 'public/portraits/' + key + '.jpg',
        'sourceUrl': 'https://commons.wikimedia.org/wiki/File:' + key + '.jpg',
        'recordedLicence': 'CC0 1.0',
    }


class PortraitManifestCoverageTest(unittest.TestCase):
    def test_current_manifest_covers_every_photo_backed_definition(self):
        register = json.loads((ROOT / 'research/sources/visual-rights-register.json').read_text(encoding='utf-8'))
        manifest = json.loads((ROOT / 'research/sources/portraits-manifest.json').read_text(encoding='utf-8'))
        photo_ids = {
            asset['id'].split(':', 1)[1]
            for asset in register['assets']
            if asset['kind'] == 'portrait-photo'
            and asset['inventoryClass'] in {'distributed-referenced', 'distributed-unwired'}
        }
        self.assertEqual(set(), photo_ids - set(manifest))
        for key in sorted(photo_ids):
            entry = manifest[key]
            self.assertEqual(key, entry.get('id'))
            for field in ('person', 'file', 'sourcePage', 'sourceFile', 'license', 'author'):
                self.assertTrue(str(entry.get(field) or '').strip(), f'{key}.{field}')

    def test_current_manifest_preserves_the_spinola_illustration(self):
        manifest = json.loads((ROOT / 'research/sources/portraits-manifest.json').read_text(encoding='utf-8'))
        entry = manifest.get('spinola')
        self.assertIsInstance(entry, dict)
        self.assertEqual('spinola', entry.get('id'))
        self.assertEqual('/portraits/illus_spinola.svg', entry.get('file'))
        for field in ('person', 'license', 'author'):
            self.assertTrue(str(entry.get(field) or '').strip(), f'spinola.{field}')


class PortraitManifestGeneratorTest(unittest.TestCase):
    def test_extend_adds_missing_photos_and_preserves_existing_core_fields(self):
        existing_asset = photo_asset('existing')
        new_asset = photo_asset('new', 'distributed-unwired')
        new_asset['sourceUrl'] = 'https://commons.wikimedia.org/wiki/File:New%20Person.jpg'
        alternate_asset = photo_asset('alternate', 'alternate-unreferenced')
        illustration_asset = {
            **photo_asset('spinola'),
            'id': 'portrait-illustration:spinola',
            'kind': 'portrait-illustration',
            'file': 'public/portraits/illus_spinola.svg',
        }
        new_illustration = {
            **photo_asset('newillus'),
            'id': 'portrait-illustration:newillus',
            'kind': 'portrait-illustration',
        }
        existing = {
            'existing': {
                'id': 'existing',
                'person': 'Preserved person',
                'file': '/portraits/old.jpg',
                'sourcePage': 'preserved source',
                'sourceFile': 'preserved file',
                'license': 'preserved licence',
                'author': 'preserved author',
                'note': 'preserved note',
                **{field: 'old-' + field for field in rights.MANIFEST_FIELDS},
            },
            'spinola': {
                'id': 'spinola',
                'person': 'Spínola',
                'file': '/portraits/old.svg',
                'sourcePage': None,
                'sourceFile': None,
                'license': 'Original project illustration (SVG)',
                'author': 'Original artist',
                **{field: 'old-' + field for field in rights.MANIFEST_FIELDS},
            },
        }
        authors = {'existing': 'Existing author', 'new': 'New author', 'spinola': 'Original artist'}
        data = {'assets': [existing_asset, new_asset, alternate_asset, illustration_asset, new_illustration]}
        result = rights.extend_portraits_manifest(data, existing, authors)
        self.assertEqual({'existing', 'new', 'spinola'}, set(result))
        self.assertEqual('Preserved person', result['existing']['person'])
        self.assertEqual('preserved source', result['existing']['sourcePage'])
        self.assertEqual('preserved licence', result['existing']['license'])
        self.assertEqual('preserved author', result['existing']['author'])
        self.assertEqual('preserved note', result['existing']['note'])
        self.assertEqual('/portraits/existing.jpg', result['existing']['file'])
        self.assertEqual('distributed-referenced', result['existing']['inventoryClass'])
        self.assertEqual('/portraits/new.jpg', result['new']['file'])
        self.assertEqual('New Person.jpg', result['new']['sourceFile'])
        self.assertEqual('New author', result['new']['author'])
        self.assertEqual('CC0 1.0', result['new']['license'])
        self.assertEqual('new-rightsStatus', result['new']['rightsStatus'])
        self.assertEqual('/portraits/illus_spinola.svg', result['spinola']['file'])
        self.assertEqual('Original artist', result['spinola']['author'])
        self.assertEqual(result, rights.extend_portraits_manifest(data, result, authors))

    def test_extend_rejects_a_photo_without_a_credit_author(self):
        with self.assertRaisesRegex(ValueError, 'missing portrait credit authors: moniz'):
            rights.extend_portraits_manifest({'assets': [photo_asset('moniz')]}, {}, {})

    def test_credit_authors_reads_multiline_rows(self):
        text = """export const PORTRAIT_CREDITS = [
  portraitCreditRow(
    'moniz',
    'Photograph: unknown author · public domain (PD-Portugal-URAA)',
  ),
  portraitCreditRow('nogueira', 'Photograph: Harry Pot / Anefo · CC0'),
];
export const PLACE_CREDITS = [
];
"""
        self.assertEqual(
            {'moniz': 'unknown author', 'nogueira': 'Harry Pot / Anefo'},
            rights.portrait_credit_authors(text),
        )


class AlternateUnreferencedGuardTest(unittest.TestCase):
    def test_reports_each_alternate_unreferenced_public_file(self):
        inventory = {
            'actual_file_classes': {
                'public/portraits/illus_caetano.svg': 'alternate-unreferenced',
                'public/portraits/illus_spinola.svg': 'distributed-referenced',
                'public/portraits/neto.jpg': 'distributed-unwired',
                'public/portraits/illus_moniz.svg': 'alternate-unreferenced',
            }
        }
        self.assertEqual(
            ['public/portraits/illus_caetano.svg', 'public/portraits/illus_moniz.svg'],
            rights.alternate_unreferenced_public_files(inventory),
        )

    def test_clean_inventory_reports_none(self):
        inventory = {
            'actual_file_classes': {
                'public/portraits/illus_spinola.svg': 'distributed-referenced',
                'public/portraits/neto.jpg': 'distributed-unwired',
            }
        }
        self.assertEqual([], rights.alternate_unreferenced_public_files(inventory))


class PreservationGuardTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.root = Path(self.tmp.name)
        self.assets = self.root / 'research/assets/portraits-alternates'
        self.assets.mkdir(parents=True)
        self.payload = b'<svg xmlns="http://www.w3.org/2000/svg"></svg>\n'
        self.preserved = self.assets / 'illus_caetano.svg'
        self.preserved.write_bytes(self.payload)
        self.digest = hashlib.sha256(self.payload).hexdigest()

    def tearDown(self):
        self.tmp.cleanup()

    def row(self, preserved_at, sha256):
        return [{
            'id': 'portrait-illustration-alt:caetano',
            'removal': {'preservedAt': preserved_at, 'sha256': sha256},
        }]

    def test_valid_preservation_row_has_no_errors(self):
        errors = rights.preservation_errors(
            self.row('research/assets/portraits-alternates/illus_caetano.svg', self.digest),
            root=self.root,
        )
        self.assertEqual([], errors)

    def test_row_without_preserved_at_is_exempt(self):
        self.assertEqual([], rights.preservation_errors([{'id': 'x', 'removal': {'decision': 'D25'}}], root=self.root))
        self.assertEqual([], rights.preservation_errors([{'id': 'x'}], root=self.root))

    def test_negative_hash_mismatch_is_rejected(self):
        errors = rights.preservation_errors(
            self.row('research/assets/portraits-alternates/illus_caetano.svg', '0' * 64),
            root=self.root,
        )
        self.assertTrue(any('mismatch' in error[1] for error in errors), errors)

    def test_negative_missing_sha256_is_rejected(self):
        errors = rights.preservation_errors(
            self.row('research/assets/portraits-alternates/illus_caetano.svg', ''),
            root=self.root,
        )
        self.assertTrue(any('sha256 missing' in error[1] for error in errors), errors)

    def test_negative_path_outside_research_assets_is_rejected(self):
        outside = self.root / 'public/portraits'
        outside.mkdir(parents=True)
        (outside / 'illus_caetano.svg').write_bytes(self.payload)
        errors = rights.preservation_errors(
            self.row('public/portraits/illus_caetano.svg', self.digest),
            root=self.root,
        )
        self.assertTrue(any('outside research/assets' in error[1] for error in errors), errors)

    def test_negative_path_traversal_escaping_root_is_rejected(self):
        errors = rights.preservation_errors(
            self.row('../outside.svg', self.digest),
            root=self.root,
        )
        self.assertTrue(any('outside research/assets' in error[1] for error in errors), errors)

    def test_negative_absolute_path_is_rejected(self):
        errors = rights.preservation_errors(
            self.row(str(self.preserved), self.digest),
            root=self.root,
        )
        self.assertTrue(any('repo-local' in error[1] for error in errors), errors)

    def test_negative_missing_file_is_rejected(self):
        errors = rights.preservation_errors(
            self.row('research/assets/portraits-alternates/illus_gone.svg', self.digest),
            root=self.root,
        )
        self.assertTrue(any('file missing' in error[1] for error in errors), errors)


class RevisionSixClosureTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.register = json.loads((ROOT / 'research/sources/visual-rights-register.json').read_text(encoding='utf-8'))
        cls.manifest = json.loads((ROOT / 'research/sources/portraits-manifest.json').read_text(encoding='utf-8'))
        cls.notices = (ROOT / 'THIRD-PARTY-NOTICES.md').read_text(encoding='utf-8')

    def setUp(self):
        self.data = copy.deepcopy(self.register)
        self.portraits = copy.deepcopy(self.manifest)

    def resolved(self, identifier, data=None):
        data = self.data if data is None else data
        return next(item for item in data['resolvedItems'] if item['id'] == identifier)

    def assertCode(self, errors, code, subject=None):
        matches = [error for error in errors if error[1] == code and (subject is None or error[0] == subject)]
        self.assertTrue(matches, errors)
        return matches

    def test_revision_six_valid_control(self):
        self.assertEqual([], rights.revision_baseline_errors(self.data))
        self.assertEqual([], rights.item_id_errors(self.data))
        self.assertEqual([], rights.process_commit_errors(self.data))
        self.assertEqual([], rights.oi11_asset_ref_errors(self.data, self.portraits))
        self.assertEqual([], rights.notices_consistency_errors(self.data, self.notices))
        self.assertEqual([], rights.notices_consistency_errors(self.data, self.notices + '\nOI-11 is resolved and OI-10 remain open.\n'))
        self.assertEqual(16, len(self.data['openItems']))
        self.assertEqual(7, len(self.data['resolvedItems']))
        open_ids = {item['id'] for item in self.data['openItems']}
        self.assertIn('OI-10', open_ids)
        self.assertNotIn('OI-11', open_ids)

    def test_revision_baseline_rejects_wrong_revision_and_commit(self):
        for field, value in (('revision', 5), ('baseline.committedHead', rights.LEGACY_PRODUCT_COMMIT)):
            with self.subTest(field=field):
                data = copy.deepcopy(self.data)
                if field == 'revision':
                    data[field] = value
                else:
                    data['baseline']['committedHead'] = value
                self.assertCode(rights.revision_baseline_errors(data), 'value', field)

    def test_oi11_rejects_wrong_ref(self):
        self.resolved('OI-11')['assetRefs'][0] = 'portrait-photo:spinola'
        errors = rights.oi11_asset_ref_errors(self.data, self.portraits)
        matches = self.assertCode(errors, 'assetRefs.set', 'OI-11')
        self.assertIn('portrait-photo:spinola', matches[0][2]['extra'])

    def test_oi11_rejects_missing_ref(self):
        self.resolved('OI-11')['assetRefs'].pop()
        errors = rights.oi11_asset_ref_errors(self.data, self.portraits)
        self.assertCode(errors, 'assetRefs.count', 'OI-11')
        matches = self.assertCode(errors, 'assetRefs.set', 'OI-11')
        self.assertIn('portrait-illustration:spinola', matches[0][2]['missing'])

    def test_oi11_rejects_extra_ref(self):
        self.resolved('OI-11')['assetRefs'].append('portrait-illustration-alt:caetano')
        errors = rights.oi11_asset_ref_errors(self.data, self.portraits)
        self.assertCode(errors, 'assetRefs.count', 'OI-11')
        matches = self.assertCode(errors, 'assetRefs.set', 'OI-11')
        self.assertIn('portrait-illustration-alt:caetano', matches[0][2]['extra'])

    def test_oi11_rejects_duplicate_ref(self):
        refs = self.resolved('OI-11')['assetRefs']
        refs[-1] = refs[0]
        errors = rights.oi11_asset_ref_errors(self.data, self.portraits)
        matches = self.assertCode(errors, 'assetRefs.duplicate', 'OI-11')
        self.assertIn(refs[0], matches[0][2])

    def test_oi11_rejects_empty_refs(self):
        self.resolved('OI-11')['assetRefs'] = []
        errors = rights.oi11_asset_ref_errors(self.data, self.portraits)
        matches = self.assertCode(errors, 'assetRefs.count', 'OI-11')
        self.assertEqual(0, matches[0][2]['actual'])
        self.assertCode(errors, 'assetRefs.set', 'OI-11')

    def test_oi11_rejects_missing_manifest_coverage(self):
        del self.portraits['salazar']
        errors = rights.oi11_asset_ref_errors(self.data, self.portraits)
        self.assertCode(errors, 'manifestCoverage', 'OI-11')

    def test_oi11_rejects_wrong_commit(self):
        self.resolved('OI-11')['commitEvidence']['productCommit'] = '0' * 40
        errors = rights.process_commit_errors(self.data)
        matches = self.assertCode(errors, 'commitEvidence.productCommit', 'OI-11')
        self.assertEqual(rights.CYCLE9_PRODUCT_COMMIT, matches[0][2]['expected'])

    def test_oi11_rejects_missing_commit(self):
        for mutation in ('field', 'value'):
            with self.subTest(mutation=mutation):
                data = copy.deepcopy(self.data)
                item = self.resolved('OI-11', data)
                if mutation == 'field':
                    del item['commitEvidence']
                else:
                    del item['commitEvidence']['productCommit']
                errors = rights.process_commit_errors(data)
                matches = self.assertCode(errors, 'commitEvidence.productCommit', 'OI-11')
                self.assertIsNone(matches[0][2]['actual'])

    def test_oi11_rejects_legacy_commit(self):
        self.resolved('OI-11')['commitEvidence']['productCommit'] = rights.LEGACY_PRODUCT_COMMIT
        errors = rights.process_commit_errors(self.data)
        matches = self.assertCode(errors, 'commitEvidence.productCommit', 'OI-11')
        self.assertEqual(rights.LEGACY_PRODUCT_COMMIT, matches[0][2]['actual'])

    def test_oi11_requires_full_hash_in_narrative_fields(self):
        for field in ('state', 'resolution', 'evidence'):
            with self.subTest(field=field):
                data = copy.deepcopy(self.data)
                item = self.resolved('OI-11', data)
                if field == 'evidence':
                    item[field] = [value.replace(rights.CYCLE9_PRODUCT_COMMIT, 'eb271f4') for value in item[field]]
                else:
                    item[field] = item[field].replace(rights.CYCLE9_PRODUCT_COMMIT, 'eb271f4')
                self.assertCode(rights.process_commit_errors(data), field, 'OI-11')

    def test_five_legacy_anchors_are_preserved(self):
        for identifier in sorted(rights.LEGACY_PROCESS_ITEMS):
            with self.subTest(identifier=identifier):
                self.assertEqual(
                    rights.LEGACY_PRODUCT_COMMIT,
                    self.resolved(identifier)['commitEvidence']['productCommit'],
                )
                self.assertIn(rights.LEGACY_PRODUCT_COMMIT, rights.item_narrative_text(self.resolved(identifier)))
                data = copy.deepcopy(self.data)
                self.resolved(identifier, data)['commitEvidence']['productCommit'] = rights.CYCLE9_PRODUCT_COMMIT
                self.assertCode(rights.process_commit_errors(data), 'commitEvidence.productCommit', identifier)

    def test_mandated_ids_reject_oi10_closure(self):
        item = next(item for item in self.data['openItems'] if item['id'] == 'OI-10')
        self.data['openItems'].remove(item)
        self.data['resolvedItems'].append(item)
        errors = rights.item_id_errors(self.data)
        self.assertCode(errors, 'ids', 'openItems')
        self.assertCode(errors, 'ids', 'resolvedItems')

    def test_mandated_ids_reject_oi11_reopening(self):
        item = self.resolved('OI-11')
        self.data['resolvedItems'].remove(item)
        self.data['openItems'].append(item)
        errors = rights.item_id_errors(self.data)
        self.assertCode(errors, 'ids', 'openItems')
        self.assertCode(errors, 'ids', 'resolvedItems')

    def test_oi11_reverse_process_refs_are_rejected(self):
        data = copy.deepcopy(self.data)
        data['assets'][0]['processRefs'] = ['OI-11']
        self.assertCode(rights.oi11_asset_ref_errors(data, self.portraits), 'processRefs')
        self.portraits['salazar']['processRefs'] = ['OI-11']
        self.assertCode(rights.oi11_asset_ref_errors(self.data, self.portraits), 'processRefs')

    def test_coverage_null_derives_and_renders_em_dash(self):
        self.assertIsNone(rights.portraits_manifest_coverage_open_item(self.data))
        inventory = rights.derive_inventory(ROOT)
        places = rights.read_json(rights.PLACES_MANIFEST_PATH)
        summary = rights.derive_summary(self.data, inventory, places, self.portraits)
        self.assertIsNone(summary['inventory']['portraitsManifestCoverageOpenItem'])
        markdown = rights.render_markdown(self.data)
        self.assertIn('| `portraitsManifestCoverageOpenItem` | — |', markdown)
        self.assertNotIn('| `portraitsManifestCoverageOpenItem` | None |', markdown)

    def test_notices_reject_stale_revision_count_and_oi11_open(self):
        mutations = {
            'revision': self.notices.replace('revision 6; mixed per-item product commits', 'revision 5; mixed per-item product commits'),
            'counts': self.notices.replace('16 items remain open and 7 are resolved', '17 items remain open and 6 are resolved'),
            'staleOI11Open': self.notices + '\nOI-11 remains open.\n',
        }
        for code, text in mutations.items():
            with self.subTest(code=code):
                self.assertCode(rights.notices_consistency_errors(self.data, text), code)
        self.assertCode(rights.notices_consistency_errors(self.data, self.notices + '\nOI-11 is open.\n'), 'staleOI11Open')


if __name__ == '__main__':
    unittest.main()
