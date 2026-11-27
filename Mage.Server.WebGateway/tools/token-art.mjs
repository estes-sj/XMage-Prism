// Checks uploaded token art on a running gateway: node token-art.mjs [ws://localhost:8080/ws] [docker container]
// Run it against a throw-away stack, not the deployed one: it fills the store up to its cap of 2,000 pictures.
// With a container name it also restarts that server and kills it in the middle of uploads, and measures the disk.
// Each check prints PASS or FAIL. The script exits 1 when any check failed.
import { execFileSync } from 'node:child_process';
import { Bot } from './bot.mjs';

const url = process.argv[2] ?? 'ws://localhost:8080/ws';
const container = process.argv[3];
const http = url.replace(/^ws/, 'http').replace(/\/ws$/, '');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let failed = 0;
const check = (name, ok, detail = '') => { if (!ok) failed++; console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' - ' + String(detail).slice(0, 200) : ''}`); };
const stamp = String(Date.now() % 1e6);

async function client(name) {
  const bot = new Bot(name, url);
  await bot.open();
  const r = await bot.call('connect', { username: name });
  if (!r.connected) throw new Error('could not sign in as ' + name);
  return bot;
}
const tryCall = async (bot, type, payload) => {
  try { return { ok: true, value: await bot.call(type, payload) }; } catch (e) { return { ok: false, message: e.message }; }
};
const docker = (...args) => execFileSync('docker', args, { encoding: 'utf8' }).trim();
async function healthy() {
  for (let i = 0; i < 120; i++) {
    try { if ((await fetch(`${http}/healthz`)).ok) return true; } catch { /* starting */ }
    await sleep(1000);
  }
  return false;
}

// the smallest picture of each kind the gateway accepts (it reads the first bytes)
const PICTURES = {
  png: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64'),
  jpeg: Buffer.from('/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=', 'base64'),
  gif: Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64'),
  webp: Buffer.from('UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEADsD+JaQAA3AAAAAA', 'base64'),
};
const TYPES = { png: 'image/png', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp' };
const put = (bot, name, kind = 'png') => tryCall(bot, 'tokenArtPut', { name, data: PICTURES[kind].toString('base64') });

// ---- 1. the four kinds, the cap of 20, a delete frees a place and its id never comes back ----
let ownerName = 'artcap' + stamp;
{
  const bot = await client(ownerName);
  for (const kind of Object.keys(PICTURES)) {
    const r = await put(bot, 'Goblin', kind);
    const id = r.ok ? r.value.arts.at(-1).id : 0;
    const served = id ? await fetch(`${http}/token-art/${id}`) : null;
    check(`a ${kind.toUpperCase()} uploads and is served as ${TYPES[kind]}`, r.ok && served?.status === 200 && served.headers.get('content-type') === TYPES[kind],
      r.ok ? `${served?.status} ${served?.headers.get('content-type')}` : r.message);
  }
  let last = null;
  for (let i = 4; i < 20; i++) last = await put(bot, 'Soldier ' + i);
  check('the 20th upload works', last?.ok && last.value.arts.length === 20, last?.ok ? `${last.value.arts.length} pictures` : last?.message);
  const over = await put(bot, 'Soldier 21');
  check('the 21st upload is refused with a message', !over.ok && /20 token pictures/.test(over.message), over.ok ? 'accepted' : over.message);
  const before = last.value.arts;
  const gone = before[3];
  const del = await tryCall(bot, 'tokenArtDelete', { id: gone.id });
  check('a delete frees a place', del.ok && del.value.arts.length === 19);
  check('a deleted picture is no longer served', (await fetch(`${http}/token-art/${gone.id}`)).status === 404);
  const again = await put(bot, 'Soldier again');
  const newId = again.ok ? again.value.arts.at(-1).id : 0;
  check('the freed place takes a new upload, under a new id', again.ok && newId > Math.max(...before.map((a) => a.id)), `deleted ${gone.id}, new ${newId}`);
  bot.ws.close();
}

// ---- 2. other players and other tabs ----
{
  const owner = await client(ownerName); // the same name again, as a second tab would
  const list = await tryCall(owner, 'tokenArts', {});
  check('a second connection under the same name sees the same 20 pictures', list.ok && list.value.arts.length === 20, list.ok ? list.value.arts.length : list.message);
  const thief = await client('artthief' + stamp);
  const target = list.value.arts[0].id;
  const del = await tryCall(thief, 'tokenArtDelete', { id: target });
  const still = await tryCall(owner, 'tokenArts', {});
  check("deleting another name's picture does nothing", del.ok && del.value.arts.length === 0 && still.value.arts.some((a) => a.id === target) && (await fetch(`${http}/token-art/${target}`)).status === 200);
  owner.ws.close(); thief.ws.close();
}

// ---- 3. uploads at the same time under one name ----
{
  const bots = await Promise.all([1, 2, 3, 4, 5].map(() => client('artrace' + stamp)));
  const results = await Promise.all(Array.from({ length: 40 }, (_, i) => put(bots[i % bots.length], 'Race ' + i)));
  const ok = results.filter((r) => r.ok).length;
  const list = await tryCall(bots[0], 'tokenArts', {});
  check('40 uploads at once from 5 tabs of one name stop at 20', ok === 20 && list.ok && list.value.arts.length === 20, `${ok} accepted, ${list.ok ? list.value.arts.length : list.message} kept`);
  const ids = list.value.arts.map((a) => a.id);
  check('and every kept id is different', new Set(ids).size === ids.length);
  bots.forEach((b) => b.ws.close());
}

// ---- 4. many guests: the server cap of 2,000 ----
{
  let ok = 0, refusedCap = 0, other = [];
  for (let g = 0; g < 50; g++) {
    const bot = await client(`ag${stamp}x${g}`);
    for (let i = 0; i < 20; i++) {
      const r = await put(bot, 'Zombie');
      if (r.ok) ok++;
      else if (/as many token pictures as it can/.test(r.message)) refusedCap++;
      else other.push(r.message);
    }
    bot.ws.close();
  }
  // 1,000 more from 50 more names: together with the ones above the total passes 2,000
  for (let g = 0; g < 50; g++) {
    const bot = await client(`ab${stamp}x${g}`);
    for (let i = 0; i < 20; i++) {
      const r = await put(bot, 'Zombie');
      if (r.ok) ok++;
      else if (/as many token pictures as it can/.test(r.message)) refusedCap++;
      else other.push(r.message);
    }
    bot.ws.close();
  }
  check('2,000 uploads from 100 guest names stop at the cap of 2,000 with a message', refusedCap > 0 && other.length === 0, `${ok} accepted, ${refusedCap} refused at the cap, ${other.length} other (${other[0] ?? ''})`);
  if (container) {
    const du = docker('exec', container, 'sh', '-c', 'du -sk saved/tokens | cut -f1; ls saved/tokens | wc -l; wc -c < saved/tokens/index.json');
    const [kb, files, indexBytes] = du.split('\n');
    console.log(`INFO disk for a full store of tiny pictures: ${kb} KB, ${files} files, index.json ${indexBytes} bytes (at 2 MB each the cap is about 4 GB)`);
  }
}

// ---- 5. a restart, and a kill in the middle of writes ----
if (container) {
  const bot = await client(ownerName);
  const before = (await tryCall(bot, 'tokenArts', {})).value.arts.map((a) => a.id).sort();
  bot.ws.close();
  docker('restart', container);
  check('the server comes back after a restart', await healthy());
  const after = await client(ownerName);
  const kept = (await tryCall(after, 'tokenArts', {})).value.arts.map((a) => a.id).sort();
  check('pictures survive a restart', JSON.stringify(kept) === JSON.stringify(before) && (await fetch(`${http}/token-art/${kept[0]}`)).status === 200, `${before.length} before, ${kept.length} after`);
  // make room, then upload fast and kill the server while the uploads run
  for (const id of kept.slice(0, 10)) await tryCall(after, 'tokenArtDelete', { id });
  const writers = Array.from({ length: 30 }, (_, i) => put(after, 'Crash ' + i));
  await sleep(60);
  docker('kill', '-s', 'KILL', container);
  // the uploads in flight die with the server and never answer: give them a moment, then go on
  await Promise.race([Promise.allSettled(writers), sleep(3000)]);
  docker('start', container);
  check('the server starts after being killed in the middle of uploads', await healthy());
  const back = await client(ownerName);
  const list = await tryCall(back, 'tokenArts', {});
  const served = list.ok ? await Promise.all(list.value.arts.map(async (a) => (await fetch(`${http}/token-art/${a.id}`)).status)) : [];
  check('after the kill the list loads and every listed picture is served', list.ok && served.every((s) => s === 200), list.ok ? `${list.value.arts.length} listed, statuses ${[...new Set(served)].join(',')}` : list.message);
  const more = await put(back, 'After crash');
  check('and uploads work again', more.ok || /20 token pictures|as many token pictures/.test(more.message), more.ok ? 'ok' : more.message);
  back.ws.close();
}

console.log(failed ? `${failed} check(s) failed` : 'all checks passed');
process.exit(failed ? 1 : 0);
