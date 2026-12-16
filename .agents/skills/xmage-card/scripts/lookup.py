"""Resolve a name or Scryfall printing and check for existing implementations."""
import json
from pathlib import Path
import re
import subprocess
import sys
from urllib.parse import quote
from urllib.request import Request, urlopen

root = Path(__file__).resolve().parents[4]


def get(url):
    request = Request(url, headers={'User-Agent': 'PrismCardAuthor/1.0', 'Accept': 'application/json'})
    with urlopen(request, timeout=25) as response:
        return response.read().decode()


query = sys.argv[1]
match = re.match(r'https://scryfall.com/card/([\w-]+)/([\w-]+)', query)
suffix = '/'.join(match.groups()) if match else 'named?exact=' + quote(query)
card = json.loads(get('https://api.scryfall.com/cards/' + suffix))
print(json.dumps({k: card.get(k) for k in ('name', 'oracle_id', 'set', 'collector_number',
      'rarity', 'mana_cost', 'type_line', 'oracle_text', 'power', 'toughness', 'card_faces',
      'rulings_uri', 'scryfall_uri')}, indent=2))
for manifest in (root / 'patches/cards').glob('*/card.json'):
    if json.loads(manifest.read_text())['oracleId'] == card['oracle_id']:
        print('Existing Prism implementation:', manifest)
        sys.exit(0)
sets = root / 'mage/Mage.Sets/src/mage/sets'
name = '"' + card['name'].split(' // ')[0] + '"'
for path in sets.glob('*.java'):
    text = path.read_text()
    if name in text:
        print('Existing registration:', path)
    if '"' + card['set'].upper() + '"' in text:
        rev = subprocess.check_output(['git', '-C', root / 'mage', 'ls-remote',
                                       'origin', 'refs/heads/master'], text=True).split()[0]
        remote = get(f'https://raw.githubusercontent.com/magefree/mage/{rev}/Mage.Sets/src/mage/sets/{path.name}')
        print('Set:', path.stem, 'upstream:', rev, 'registered:', name in remote)
