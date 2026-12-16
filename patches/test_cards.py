"""Run with python3 patches/test_cards.py. No live checkout or network required."""
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest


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

    def bundle(self, name, number):
        path = self.patches / 'cards' / name
        path.mkdir(parents=True)
        manifest = dict(name=name, tests=[name + 'Test'], set='EX', setClass='Example',
                        rarity='COMMON', oracleId=name, source='prism', number=str(number))
        manifest['class'] = 'mage.cards.x.' + name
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

    def test_printing_conflict(self):
        self.bundle('Alpha', 1)
        self.assertIn('Collector number collision', self.run_apply().stderr)

    def test_duplicate_card(self):
        self.bundle('Original', 2)
        self.assertIn('Check upstream registration', self.run_apply().stderr)


if __name__ == '__main__':
    unittest.main()
