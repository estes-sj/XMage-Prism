"""List sets with printed cards that neither upstream XMage master nor a Prism bundle implements.

Run from the xmage-web root: python3 .agents/skills/xmage-card/scripts/coverage.py [--names] [CACHE_DIR]
Prints "Set progress" rows for docs/Guide-Prism-Cards.md, newest set first. --names lists the missing cards.
A set with nothing missing that Prism bundles helped finish prints as "0 (X of Y added)": X Prism cards of Y.
"""
import glob
import gzip
import json
import re
from pathlib import Path
import subprocess
import sys
import unicodedata
from urllib.request import Request, urlopen

root = Path(__file__).resolve().parents[4]
args = [a for a in sys.argv[1:] if a != '--names']
cache = Path(args[0] if args else '/var/tmp/prism-coverage')
cache.mkdir(parents=True, exist_ok=True)


def get(url):
    request = Request(url, headers={'User-Agent': 'PrismCardAuthor/1.0', 'Accept': 'application/json'})
    with urlopen(request, timeout=120) as response:
        return response.read()


def fold(name):
    # XMage spells names in ASCII (Vox, Ratonhnhaketon), Scryfall prints them (Võx, Ratonhnhaké꞉ton)
    return ''.join(c for c in unicodedata.normalize('NFKD', name) if c.isalnum() or c in ' ,/').lower()


bulk = json.loads(get('https://api.scryfall.com/bulk-data/default-cards'))
cards_file = cache / Path(bulk['jsonl_download_uri']).name
if not cards_file.exists():
    cards_file.write_bytes(get(bulk['jsonl_download_uri']))
sets = {s['code']: s for s in json.loads(get('https://api.scryfall.com/sets'))['data']}

subprocess.run(['git', '-C', root / 'mage', 'fetch', '-q', 'origin', 'master'], check=True)
listing = subprocess.check_output(['git', '-C', root / 'mage', 'grep', '-h', 'SetCardInfo("',
                                   'FETCH_HEAD', '--', 'Mage.Sets/src/mage/sets'], text=True)
# names can hold escaped quotes: Henzie \"Toolbox\" Torre
have = {fold(m.replace('\\"', '"')) for m in re.findall(r'SetCardInfo\("((?:[^"\\]|\\.)*)"', listing)}
prism = {fold(json.load(open(m))['name']) for m in glob.glob(str(root / 'patches/cards/*/card.json'))}
have |= prism

skip_sets = {'token', 'memorabilia', 'alchemy', 'minigame', 'treasure_chest', 'vanguard', 'funny'}
skip_layouts = {'token', 'double_faced_token', 'emblem', 'art_series', 'scheme', 'planar', 'vanguard',
                'augment', 'host', 'reversible_card'}
printed, missing = {}, {}
for line in gzip.open(cards_file, 'rt'):
    c = json.loads(line)
    s = sets[c['set']]
    if (c.get('digital') or 'paper' not in c.get('games', []) or c['layout'] in skip_layouts
            or s['set_type'] in skip_sets or c.get('legalities', {}).get('commander') == 'not_legal'
            or c.get('security_stamp') == 'acorn' or 'playtest' in c.get('promo_types', [])):
        continue
    printed.setdefault(c['set'], set()).add(c['name'])
    if fold(c['name']) not in have and fold(c['name'].split(' // ')[0]) not in have:
        missing.setdefault(c['set'], set()).add(c['name'])

added = {code: sum(fold(n) in prism or fold(n.split(' // ')[0]) in prism for n in names)
         for code, names in printed.items()}
rows = set(missing) | {code for code, n in added.items() if n}
for code in sorted(rows, key=lambda k: sets[k]['released_at'], reverse=True):
    s = sets[code]
    if code not in missing:
        print(f"| {s['name']} | {code.upper()} | {s['released_at']} | 0 ({added[code]} of {len(printed[code])} added) | Done |")
        continue
    print(f"| {s['name']} | {code.upper()} | {s['released_at']} | {len(missing[code])} of {len(printed[code])} | |")
    if '--names' in sys.argv:
        print('  ', '; '.join(sorted(missing[code])))
