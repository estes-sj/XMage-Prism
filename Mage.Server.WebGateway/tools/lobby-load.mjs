// Many people in the lobby: node lobby-load.mjs [ws://localhost:8080/ws] [people=200]
// Each connects, joins the room chat and lists the tables. Then one of them speaks and every other one must hear it.
// Prints how long each step took. Run it against a throw-away stack.
const url = process.argv[2] ?? 'ws://localhost:8080/ws';
const people = Number(process.argv[3] ?? 200);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const stamp = String(Date.now() % 1e6);
const percentile = (xs, p) => [...xs].sort((a, b) => a - b)[Math.min(xs.length - 1, Math.floor(xs.length * p))];

class Person {
  constructor(n) { this.name = `L${stamp}x${n}`.slice(0, 14); this.next = 1; this.pending = new Map(); this.heard = []; }
  open() {
    this.ws = new WebSocket(url);
    this.ws.onmessage = (e) => {
      const m = JSON.parse(e.data);
      if (m.id && this.pending.has(m.id)) { this.pending.get(m.id)(m); this.pending.delete(m.id); }
      if (m.type === 'CHATMESSAGE') this.heard.push([Date.now(), m.payload.message]);
    };
    return new Promise((res, rej) => { this.ws.onopen = res; this.ws.onerror = () => rej(new Error('socket')); });
  }
  call(type, payload = {}) {
    const id = 'c' + this.next++;
    return new Promise((res, rej) => {
      const t = setTimeout(() => rej(new Error(`no reply to ${type}`)), 30000);
      this.pending.set(id, (m) => { clearTimeout(t); m.type === 'error' ? rej(new Error(m.payload.message)) : res(m.payload); });
      this.ws.send(JSON.stringify({ id, type, payload }));
    });
  }
}

const timed = async (fn) => { const t = Date.now(); await fn(); return Date.now() - t; };
const folks = Array.from({ length: people }, (_, i) => new Person(i));
const t0 = Date.now();
let failed = 0;
const joinTimes = [];
for (let i = 0; i < folks.length; i += 20) {
  await Promise.all(folks.slice(i, i + 20).map(async (p) => {
    try {
      await p.open();
      joinTimes.push(await timed(async () => {
        await p.call('connect', { username: p.name });
        const { chatId } = await p.call('chatFindByRoom');
        p.chatId = chatId;
        await p.call('chatJoin', { chatId });
      }));
    } catch (e) { failed++; console.log('join failed:', p.name, e.message); }
  }));
}
console.log(`${people - failed} of ${people} people in the lobby after ${Date.now() - t0} ms; join p50 ${percentile(joinTimes, 0.5)} ms, p95 ${percentile(joinTimes, 0.95)} ms`);

const here = folks.filter((p) => p.chatId);
const listTimes = [];
await Promise.all(here.map(async (p) => listTimes.push(await timed(() => p.call('lobby')))));
console.log(`lobby listing for everyone at once: p50 ${percentile(listTimes, 0.5)} ms, p95 ${percentile(listTimes, 0.95)} ms, worst ${Math.max(...listTimes)} ms`);

const word = 'hello-' + stamp;
const sentAt = Date.now();
await here[0].call('chatSend', { chatId: here[0].chatId, message: word });
await sleep(5000);
const delays = here.slice(1).map((p) => p.heard.find(([, m]) => m.includes(word))?.[0]).map((t) => (t ? t - sentAt : null));
const heard = delays.filter((d) => d !== null);
console.log(`a chat line reached ${heard.length} of ${here.length - 1} others; p50 ${percentile(heard, 0.5)} ms, p95 ${percentile(heard, 0.95)} ms, worst ${Math.max(...heard)} ms`);

// everyone chats at once
const burstAt = Date.now();
await Promise.all(here.map((p, i) => p.call('chatSend', { chatId: p.chatId, message: `burst-${stamp}-${i}` }).catch(() => failed++)));
await sleep(8000);
const full = here.filter((p) => p.heard.filter(([, m]) => m.includes(`burst-${stamp}`)).length >= here.length * 0.99).length;
const got = here.map((p) => p.heard.filter(([, m]) => m.includes(`burst-${stamp}`)).length);
console.log(`lines heard by each person in the burst: min ${Math.min(...got)}, median ${percentile(got, 0.5)}, max ${Math.max(...got)} of ${here.length}`);
console.log(`everyone chatting at once: ${full} of ${here.length} people got at least 99% of the ${here.length} lines (${Date.now() - burstAt} ms including the wait)`);
here.forEach((p) => p.ws.close());
await sleep(500);
const health = await fetch(url.replace(/^ws/, 'http').replace(/\/ws$/, '') + '/healthz').then((r) => r.text()).catch(() => 'down');
console.log('healthz after:', health);
process.exit(failed || health !== 'ok' || heard.length < here.length - 1 ? 1 : 0);
