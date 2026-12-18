"""Materialize reviewed Prism sources into a patched mage checkout."""
import json
import re
import subprocess
import sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
mage = root / 'mage'
sets = mage / 'Mage.Sets/src'
resource = root / 'Mage.Server.WebGateway/src/main/resources/prism-cards.txt'



def uncommented(src):
    return '\n'.join(l for l in src.splitlines() if not l.lstrip().startswith('//'))

def put(path, content):
    if path.exists() and path.read_text() != content:
        raise SystemExit(f'Conflicting source: {path}')
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content)


def apply(check=False):
    retired = []
    tests = []
    names = []
    identities = set()
    printings = set()
    for manifest in sorted((root / 'patches/cards').glob('*/card.json')):
        c = json.loads(manifest.read_text())
        name, cls = c['name'], c['class']
        # a lettered collector number (Alliances "100a") is registered as a string, the way upstream does
        num = str(int(c['number'])) if c['number'].isdigit() else '"' + c['number'] + '"'
        printing = (c['set'], num)
        if not c['tests'] or not c['oracleId'] or c['source'] != 'prism':
            raise SystemExit(f'Incomplete manifest: {manifest}')
        if name in names or c['oracleId'] in identities or printing in printings:
            raise SystemExit(f'Duplicate: {name}')
        for patch in c.get('enginePatches', []):
            # Cards that need an engine change name the patch files in this folder they depend on.
            if not patch.endswith('.patch') or not (root / 'patches' / patch).is_file():
                raise SystemExit(f'Missing engine patch {patch} for {name}')
        identities.add(c['oracleId'])
        printings.add(printing)
        names.append(name)
        path = sets / (cls.replace('.', '/') + '.java')
        tests.extend(c["tests"])
        for test in c['tests']:
            file = test + '.java'
            put(mage / 'Mage.Tests/src/test/java/org/mage/test/cards/single/prism' / file,
                manifest.with_name(file).read_text())
        reg = sets / 'mage/sets' / (c['setClass'] + '.java')
        src = reg.read_text()
        live = uncommented(src)  # upstream keeps unimplemented printings as commented-out lines
        line = f'        cards.add(new SetCardInfo("{name.replace(chr(34), chr(92) + chr(34))}", {num}, Rarity.{c["rarity"]}, {cls}.class)); // Prism'
        if check:
            # Only an exact printing registered in the clean candidate is eligible.
            pattern = r'SetCardInfo\("' + re.escape(name.replace('"', '\\"')) + r'",\s*' + re.escape(num) + r','
            if re.search(pattern, live) and f'"{c["set"]}"' in src:
                retired.append(manifest.parent)
                continue
            if any(f'"{name}"' in uncommented(f.read_text()) for f in (sets / 'mage/sets').glob('*.java')):
                raise SystemExit(f'Possible upstream printing, review {name}')
        if check and path.exists():
            raise SystemExit(f'Upstream class collision: {path}')
        if line not in src and re.search(r'SetCardInfo\(".*?",\s*' + re.escape(num) + r',', live):
            raise SystemExit(f'Collector number collision: {printing}')
        put(path, manifest.with_name(path.name).read_text())
        if line in src:
            continue
        if f'"{name}"' in live or f'"{c["set"]}"' not in src:
            raise SystemExit(f'Check upstream registration for {name}')
        pos = src.index('        cards.add(new SetCardInfo(')
        reg.write_text(src[:pos] + line + '\n' + src[pos:])
    if check:
        return retired, tests
    resource.parent.mkdir(parents=True, exist_ok=True)
    resource.write_text(''.join(n + '\n' for n in names))



def verify(candidate, retire=False):
    """Candidate is a disposable, clean submodule worktree with patches applied."""
    global mage, sets
    mage = candidate.resolve()
    sets = mage / 'Mage.Sets/src'
    if retire and mage == (root / 'mage').resolve():
        raise SystemExit('Retirement requires a separate upstream worktree')
    retired, tests = apply(check=True)
    if not tests:
        return
    # Java 8 profile excludes the sibling web gateway. Use JDK 17 with a
    # temporary sibling instead so tests run on the same JDK as the server.
    import shutil
    import tempfile
    import xml.etree.ElementTree as ET
    with tempfile.TemporaryDirectory() as temp:
        gateway = Path(temp) / 'Mage.Server.WebGateway'
        shutil.copytree(root / gateway.name, gateway, ignore=shutil.ignore_patterns('target'))
        subprocess.run(['docker', 'run', '--rm', '-v', f'{mage}:/src/mage',
                        '-v', f'{gateway}:/src/Mage.Server.WebGateway',
                        '-v', 'xmage-m2:/root/.m2', '-w', '/src/mage',
                        'maven:3.9-eclipse-temurin-17', 'mvn', '-B', '-q',
                        '-pl', ':mage-tests', '-am', 'test', '-Dtest=' + ','.join(tests),
                        '-Dsurefire.failIfNoSpecifiedTests=false', '-DfailIfNoTests=false'], check=True, stdout=sys.stderr)
    for test in tests:
        report = mage / f'Mage.Tests/target/surefire-reports/TEST-org.mage.test.cards.single.prism.{test}.xml'
        counts = ET.parse(report).getroot().attrib
        if int(counts['tests']) < 1 or any(int(counts[k]) for k in ('skipped', 'errors', 'failures')):
            raise SystemExit(f'Incomplete tests: {test}')
    for bundle in retired:
        c = json.loads((bundle / 'card.json').read_text())
        print(c['name'])
        if retire:
            # Remove only owned, unchanged copies. Git checkout handles tracked set files.
            paths = [root / 'mage/Mage.Sets/src' / (c['class'].replace('.', '/') + '.java')]
            paths.extend(root / 'mage/Mage.Tests/src/test/java/org/mage/test/cards/single/prism' /
                         (t + '.java') for t in c['tests'])
            for path in paths:
                if path.exists() and path.read_bytes() != (bundle / path.name).read_bytes():
                    raise SystemExit(f'Modified local source: {path}')
            for path in paths:
                path.unlink(missing_ok=True)
            subprocess.run(['git', 'rm', '-qr', '--', str(bundle)], cwd=root, check=True)


if __name__ == '__main__':
    import argparse
    parser = argparse.ArgumentParser()
    parser.add_argument('--verify', type=Path)
    parser.add_argument('--retire', action='store_true')
    args = parser.parse_args()
    if args.verify:
        verify(args.verify, args.retire)
    else:
        apply()
