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


if __name__ == '__main__':
    unittest.main()
