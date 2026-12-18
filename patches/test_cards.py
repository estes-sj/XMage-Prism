"""Run with python3 patches/test_cards.py. No live checkout or network required."""
import json
import re
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unicodedata
import unittest


PATCH_URL = 'https://github.com/estes-sj/xmage-prism/blob/master/patches/'


def fold(name):
    return unicodedata.normalize('NFKD', name).encode('ascii', 'ignore').decode()


class CardsTest(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.patches = self.root / 'patches'
        self.patches.mkdir()
        shutil.copy(Path(__file__).with_name('cards.py'), self.patches)
        self.reg = self.root / 'mage/Mage.Sets/src/mage/sets/Example.java'
        self.reg.parent.mkdir(parents=True)
        self.reg.write_text('super("Example", "EX");\n        cards.add(new SetCardInfo("Original", 1, ...));\n')

    def bundle(self, name, number, patches=None):
        path = self.patches / 'cards' / name
        path.mkdir(parents=True)
        manifest = dict(name=name, tests=[name + 'Test'], set='EX', setClass='Example',
                        rarity='COMMON', oracleId=name, source='prism', number=str(number))
        manifest['class'] = 'mage.cards.x.' + name
        if patches is not None:
            manifest['enginePatches'] = patches
        (path / 'card.json').write_text(json.dumps(manifest))
        (path / (name + '.java')).write_text(name)
        (path / (name + 'Test.java')).write_text(name)

    def run_apply(self):
        return subprocess.run([sys.executable, self.patches / 'cards.py'],
                              capture_output=True, text=True)

    def test_shared_set_and_reapplication(self):
        self.bundle('Beta', 3)
        self.bundle('Alpha', 2)
        self.run_apply().check_returncode()
        before = self.reg.read_text()
        self.run_apply().check_returncode()
        self.assertEqual(before, self.reg.read_text())
        self.assertEqual(before.count('// Prism'), 2)
        resource = self.root / 'Mage.Server.WebGateway/src/main/resources/prism-cards.txt'
        self.assertEqual(resource.read_text(), 'Alpha\nBeta\n')

    def test_lettered_number_is_a_string(self):
        self.bundle('Alpha', '7a')
        self.run_apply().check_returncode()
        self.assertIn('SetCardInfo("Alpha", "7a", Rarity.COMMON', self.reg.read_text())

    def test_printing_conflict(self):
        self.bundle('Alpha', 1)
        self.assertIn('Collector number collision', self.run_apply().stderr)

    def test_commented_out_upstream_printing_is_not_a_collision(self):
        self.reg.write_text(self.reg.read_text() + '//        cards.add(new SetCardInfo("Alpha", 2, Rarity.RARE, mage.cards.a.Alpha.class));\n')
        self.bundle('Alpha', 2)
        self.run_apply().check_returncode()
        self.assertIn('SetCardInfo("Alpha", 2, Rarity.COMMON', self.reg.read_text())

    def test_duplicate_card(self):
        self.bundle('Original', 2)
        self.assertIn('Check upstream registration', self.run_apply().stderr)

    def test_engine_patch_must_exist(self):
        self.bundle('Alpha', 2, ['Missing.patch'])
        self.assertIn('Missing engine patch Missing.patch', self.run_apply().stderr)
        (self.patches / 'Missing.patch').write_text('')
        self.run_apply().check_returncode()

    def test_guide_lists_every_card_and_its_engine_patches(self):
        # The guide's Engine patch column must match each manifest, so readers see which cards need a patched engine.
        repo = Path(__file__).resolve().parents[1]
        rows = {}
        for line in (repo / 'docs/Guide-Prism-Cards.md').read_text().splitlines():
            cells = [c.strip() for c in line.strip().strip('|').split('|')]
            if line.startswith('| [') and len(cells) == 4:
                rows[fold(cells[0][1:cells[0].index('](')])] = cells[3]
        for manifest in sorted((repo / 'patches/cards').glob('*/card.json')):
            c = json.loads(manifest.read_text())
            # XMage spells names in ASCII (Vox), the guide uses the printed name (Võx)
            self.assertIn(fold(c['name']), rows, f"{c['name']} is missing from the guide table")
            patches = c.get('enginePatches', [])
            cell = rows[fold(c['name'])]
            if not patches:
                self.assertEqual('—', cell, f"Engine patch column for {c['name']}")
                continue
            # each patch: [`X.patch`](repo link) and a few words on what it is for, one per line
            parts = cell.split('<br>')
            self.assertEqual(len(patches), len(parts), f"Engine patch column for {c['name']}")
            for p, part in zip(patches, parts):
                m = re.fullmatch(r'\[`([^`]+)`\]\(' + re.escape(PATCH_URL) + r'([^)]+)\) (\S.*)', part)
                self.assertTrue(m and m.group(1) == p == m.group(2), f"{c['name']}: {part!r} should link {p} with a short summary")

    def test_guide_card_counts_match_the_tables(self):
        # Each set heading ("### Star Trek (TRK): 63 cards") and the total line count the rows below them.
        repo = Path(__file__).resolve().parents[1]
        text = (repo / 'docs/Guide-Prism-Cards.md').read_text()
        rows = [line for line in text.splitlines() if line.startswith('| [')]
        self.assertIn(f'Prism implements **{len(rows)} cards**.', text)
        for section in text.split('\n### ')[1:]:
            heading = section.splitlines()[0]
            count = sum(line.startswith('| [') for line in section.split('\n## ')[0].splitlines())
            if count:
                self.assertTrue(heading.endswith(f": {count} card{'s' if count != 1 else ''}"), heading)


if __name__ == '__main__':
    unittest.main()
