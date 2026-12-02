// Questlings multiplayer server: one big shared world.
// Safety first, because players are kids and the world is public:
//  - No chat. Players can only send emotes from a fixed list.
//  - No real names. Everyone gets a fun nickname built from word lists. A logged-in username (checked against
//    accounts.js) is used only so the same login can't be in the world twice; it is never shown.
//  - Everything a player sends is checked against allow-lists (colours, outfit items, pet ids, numbers).
//  - Nothing is stored. When the server restarts, everyone just reconnects.
const http = require('http');
const https = require('https');
const crypto = require('crypto');
const { WebSocketServer } = require('ws');

const PORT = process.env.PORT || 8080;
const MAX_PLAYERS = +(process.env.MAX_PLAYERS || 400);
const ORIGINS = (process.env.ALLOWED_ORIGINS || 'https://djkdjkm.github.io,http://localhost,http://127.0.0.1')
  .split(',').map(s => s.trim()).filter(Boolean);
const TICK_MS = 100;           // send positions 10× a second
const WORLD_LIMIT = +(process.env.WORLD_LIMIT || 6000); // players can't be further than this from the centre

const ADJ = ['Brave','Clever','Sunny','Swift','Lucky','Mighty','Cosmic','Fuzzy','Jolly','Sparky','Witty','Bouncy','Zippy','Gentle','Bold',
  'Starry','Misty','Rocket','Pixel','Turbo','Happy','Speedy','Shiny','Cozy','Daring','Epic','Groovy','Mellow','Nifty','Peppy','Quirky','Snazzy'];
const ANIMAL = ['Otter','Fox','Panda','Koala','Falcon','Tiger','Gecko','Owl','Dolphin','Lynx','Puffin','Badger','Llama','Hedgehog','Dragon',
  'Moose','Raven','Bunny','Narwhal','Yeti','Penguin','Turtle','Octopus','Walrus','Beaver','Sloth','Toucan','Quokka','Axolotl','Kiwi','Lemur','Seal'];
const EMOTES = 10;
const PETS = new Set('sealy puffy flora bunbun buzzle prickles foxglove echo gemsnail clacky cavewyrm dune slinky rexie nutty bandit breezy flutter hootsie glimmer cliff tallie prismo waddles otto frosty scorchy ladyspark magmashell blaze antler finn inky splash leviathan bookworm pumpkat gobbles rudy zippy snuggles chirp puddles shelly sunny chickpea piglet whiskers bamboo goldie'.split(' '));
const LOOK_ITEMS = {
  hairStyle: ['short','spiky','long','curly','bun','mohawk','afro','pigtails','ponytail','none','wavy','bangs','bob','spacebuns','topknot','braids','dreads','sidepart','mullet','buzz'],
  top: ['tee','tank','hoodie','jacket','sweater','suit','dress','armor'], bottom: ['pants','shorts','skirt'],
  ride: ['none','scooter','glider','broom','eagle','xwing','speeder','jeep','teacup'],
  mouth: ['smile','grin','open','tongue','cool'], cheeks: ['none','blush','freckles'], height: ['small','normal','tall'], pattern: ['none','stripes','dots','star','heart'],
  hat: ['none','cap','beanie','headphones','cowboy','flower','wizard','pirate','grad','hard','crown','apple','witch','leafcrown','santa','party','bunnyears','sunhat','bandana','beret','catears','mushroom','chef','antlerband','tophat','tiara','propeller','viking','halo','astronaut','madhat','sortinghat','safarihat'],
  glasses: ['none','round','sun','star','heart','nerd','goggles','monocle','aviator','pixel'],
  back: ['none','backpack','scarf','cape','wings','jetpack','umbrella','surfboard','shell','kite','balloons','butterfly','dragonwings','angel','elfcloak','broom','gryffscarf','jedirobe'],
  ship: ['dinghy','duck','sail','pirate','viking','speed','yacht'],
  trail: ['none','sparkle','hearts','bubbles','notes','rainbow','paws','leaves','snow','stars','confetti','zap','mapdust','compass','lanterns','goldstar','shells','vipgold'],
  hand: ['none','book','icecream','flowerhand','flag','balloon','paintbrush','lantern','telescope','wand','trophy','elfbow','glowsword','crystalstaff','elderwand','lightsaber','ambercane','pocketwatch'],
};
// the class list (only salted hashes) from the website, refreshed every 10 minutes
const ACC_URL = process.env.ACCOUNTS_URL || 'https://djkdjkm.github.io/school/accounts.js';
let ACC = null;
function loadAccounts() {
  (ACC_URL.startsWith('https') ? https : http).get(ACC_URL + '?t=' + Date.now(), res => {
    let b = ''; res.on('data', d => { if (b.length < 2e6) b += d; });
    res.on('end', () => { const m = /\/\*JSON\*\/([\s\S]*)\/\*END\*\//.exec(b); if (m) try { ACC = JSON.parse(m[1]); } catch {} });
  }).on('error', () => {});
}
loadAccounts(); setInterval(loadAccounts, 10 * 60 * 1000);
// keep the free server awake: Render puts it to sleep after 15 minutes without visitors, so it visits itself every 10 minutes
const SELF = process.env.RENDER_EXTERNAL_URL;
if (SELF) setInterval(() => { https.get(SELF + '/?ping=' + Date.now(), r => r.resume()).on('error', () => {}); }, 10 * 60 * 1000);
const sha = s => crypto.createHash('sha256').update(s).digest('hex');
// "sunny.otter" → "Sunny", but only if that username is a real login
function realFirstName(u) {
  if (!ACC || !ACC.users || typeof u !== 'string' || u.length > 60) return null;
  const n = u.normalize('NFC').trim().replace(/\s+/g, ' ').toLowerCase();
  if (!ACC.users[sha(`${ACC.salt}:name:${n}`)]) return null;
  const f = n.split(/[.\s_-]/)[0].replace(/[^a-zà-ÿ]/g, '').slice(0, 12);
  return f ? f[0].toUpperCase() + f.slice(1) : null;
}
const COLOUR = /^(#[0-9a-fA-F]{6}|hsl\(\d{1,3},\d{1,3}%,\d{1,3}%\))$/;

function cleanLook(l) {
  const out = {};
  if (!l || typeof l !== 'object') return out;
  for (const k of ['skin', 'hair', 'shirt', 'pants', 'shoes', 'eyeColor', 'patternColor']) if (typeof l[k] === 'string' && COLOUR.test(l[k])) out[k] = l[k];
  for (const k in LOOK_ITEMS) if (LOOK_ITEMS[k].includes(l[k])) out[k] = l[k];
  // mod items and rides (m_xx_name): just an id the game turns into an emoji, never shown as text
  for (const k of ['hat', 'back', 'hand', 'ride']) if (typeof l[k] === 'string' && /^m_[a-z]{2}_[a-z0-9]{1,12}$/.test(l[k])) out[k] = l[k];
  return out;
}
const cleanPets = p => Array.isArray(p) ? p.filter(x => PETS.has(x)).slice(0, 3) : [];
const num = (v, lim) => (typeof v === 'number' && isFinite(v)) ? Math.max(-lim, Math.min(lim, Math.round(v * 10) / 10)) : 0;

// typed nicknames: 2-16 letters, numbers and spaces, at most 3 digits, no rude words (same rule as index.html)
const NICK_BAD = ['anal','anus','arse','ass','*asshole','*bastard','*bitch','*boner','boob','butt','cock','crap','cuck','cum','*cunt','damn','dead','*dick','die','*dildo','drug','dumb','fag','fat','*fck','*fuck','*fuk','gay','hate','hell','*hitler','hoe','*horny','idiot','*jizz','kill','kkk','loser','naked','*nazi','*nigg','nigga','nude','*pedo','*penis','piss','poop','*porn','*pussy','*rape','*retard','sex','*shit','simp','*slut','stfu','stupid','suck','tit','*twat','ugly','*vagina','*wank','weed','*whore','wtf'];
function nickOk(raw) {
  if (typeof raw !== 'string') return null;
  const n = raw.trim().replace(/\s+/g, ' ');
  if (n.length < 2 || n.length > 16 || !/^[A-Za-zÀ-ÿ0-9 ]+$/.test(n) || (n.match(/\d/g) || []).length > 3) return null;
  const flat = n.toLowerCase().replace(/[0134578@$]/g, c => ({ '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '8': 'b', '@': 'a', '$': 's' }[c])).replace(/[^a-zà-ÿ]/g, '');
  const words = n.toLowerCase().split(' ');
  if (NICK_BAD.some(w => w[0] === '*' ? flat.includes(w.slice(1)) : words.includes(w) || flat === w)) return null;
  return n;
}

function nickFor(seed) {
  let h = 2166136261;
  for (const ch of String(seed).slice(0, 64)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  return `${ADJ[h % ADJ.length]} ${ANIMAL[(h >>> 8) % ANIMAL.length]}`;
}

const players = new Map(); // id → player
const DUNGEON = { day: '', runs: new Map() };
// 🏁 class races, 🐲 raid boss, 👀 hide & seek, 🎣 fishing contest (all in memory, nicknames only)
let RACE = null, raceSeq = 0, HSR = null;
let RAID = { key: '', hp: 0, max: 0, hitters: new Set(), won: false };
const FISHC = { day: '', best: new Map() };
const raidKeyNow = () => { const d = new Date(); return d.getMinutes() >= 30 && d.getMinutes() < 40 ? d.toISOString().slice(0, 13) : ''; };
const raidMax = () => 40 + 20 * Math.min(30, players.size);
function fishTop() { const day = new Date().toISOString().slice(0, 10); if (FISHC.day !== day) return []; return [...FISHC.best].sort((a, b) => b[1].cm - a[1].cm).slice(0, 5).map(([n, f]) => ({ n, cm: f.cm, e: f.e })); }
const EMOJI = /^[\p{Extended_Pictographic}‍️]{1,8}$/u;
function dungeonTop() { const day = new Date().toISOString().slice(0, 10); if (DUNGEON.day !== day) return []; return [...DUNGEON.runs].sort((a, b) => a[1] - b[1]).slice(0, 5).map(([n, ms]) => ({ n, ms })); }
// Grade team challenge: each device reports its own right answers this month for its grade.
// Stored in memory by a hashed device id (never a name). Growth is limited so nobody can fake big numbers.
const CONTRIB = new Map();
function setContrib(seedHash, gc) {
  if (!gc || typeof gc !== 'object') return;
  const g = gc.g, id = gc.id; let c = Math.floor(+gc.c || 0);
  if (!Number.isInteger(g) || g < 1 || g > 9 || typeof id !== 'string' || !/^\d{4}-\d{1,2}$/.test(id)) return;
  c = Math.max(0, Math.min(1500, c));
  const now = Date.now(), old = CONTRIB.get(seedHash);
  if (old && old.id === id && old.g === g) c = Math.max(old.c, Math.min(c, old.c + Math.floor((now - old.t) / 2000) + 5));
  else c = Math.min(c, 400); // a device we haven't seen this month can't start above 400
  CONTRIB.set(seedHash, { g, id, c, t: now });
}
function teamTotals() { const tot = {}; for (const v of CONTRIB.values()) { (tot[v.id] = tot[v.id] || [0,0,0,0,0,0,0,0,0])[v.g - 1] += v.c; } return tot; }
let nextId = 1;
const publicInfo = p => ({ id: p.id, nick: p.nick, look: p.look, pets: p.pets, x: p.x, z: p.z, r: p.r });

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'content-type': 'text/plain', 'access-control-allow-origin': '*' });
  res.end(`Questlings server is running. Explorers online: ${players.size}\n`);
});
const wss = new WebSocketServer({ server, maxPayload: 4096 });

function send(ws, m) { if (ws.readyState === 1) ws.send(JSON.stringify(m)); }
// co-op battles: players fighting the same guardian/boss share a room; a right answer hits the boss for everyone in it
const ROOMS = new Map();
function roomInfo(k) { const r = ROOMS.get(k); if (!r) return; const n = [...r].map(p => p.nick); for (const p of r) send(p.ws, { t: 'bm', k, n }); }
function leaveRoom(me) { if (!me.room) return; const k = me.room, r = ROOMS.get(k); me.room = null; if (r) { r.delete(me); if (!r.size) ROOMS.delete(k); else roomInfo(k); } }
function broadcast(m, except) { const s = JSON.stringify(m); for (const p of players.values()) if (p.ws !== except && p.ws.readyState === 1) p.ws.send(s); }

wss.on('connection', (ws, req) => {
  const origin = req.headers.origin || '';
  if (ORIGINS.length && !ORIGINS.some(o => origin === o || origin.startsWith(o + ':'))) { ws.close(1008, 'origin'); return; }
  if (players.size >= MAX_PLAYERS) { send(ws, { t: 'full' }); ws.close(1013, 'full'); return; }
  let me = null, tokens = 30, last = Date.now();
  ws.isAlive = true;
  ws.on('pong', () => { ws.isAlive = true; });
  ws.on('message', raw => {
    // rate limit: ~30 messages per second, refilled continuously; badly behaved clients get disconnected
    const now = Date.now(); tokens = Math.min(30, tokens + (now - last) * 0.03); last = now;
    if (tokens < 1) { if (tokens < -60) ws.close(1008, 'slow down'); tokens -= 1; return; }
    tokens -= 1;
    let m; try { m = JSON.parse(raw); } catch { return; }
    if (!m || typeof m !== 'object') return;
    if (m.t === 'hi' && !me) {
      const real = realFirstName(m.who), acct = real ? String(m.who).trim().toLowerCase() : '';
      // one place per login: if this username is already in the world (another tab or device), that older one leaves
      if (acct) for (const p of players.values()) if (p.acct === acct) { send(p.ws, { t: 'dup' }); try { p.ws.close(4001, 'playing somewhere else'); } catch {} players.delete(p.id); broadcast({ t: 'l', id: p.id }); }
      // players choose or type a nickname; one that breaks the rules (see nickOk) gets a random one instead.
      // The login is only used to stop the same student playing twice.
      let nick = nickOk(m.nick) || nickFor(m.seed || Math.random()), n = 2;
      const taken = new Set([...players.values()].map(p => p.nick));
      const base = nick; while (taken.has(nick)) nick = `${base} ${n++}`;
      me = { id: nextId++, ws, nick, seedHash: 'h' + nickFor(m.seed || '') + ':' + String(m.seed || '').length + ':' + [...String(m.seed || '')].reduce((h, ch) => (h * 33 + ch.charCodeAt(0)) >>> 0, 5381), look: cleanLook(m.look), pets: cleanPets(m.pets), x: num(m.x, WORLD_LIMIT), z: num(m.z, WORLD_LIMIT), r: 0, mv: 0, moved: true };
      me.acct = acct;
      players.set(me.id, me);
      setContrib(me.seedHash, m.gc);
      send(ws, { t: 'w', id: me.id, nick: me.nick, ps: [...players.values()].filter(p => p !== me).map(publicInfo) });
      send(ws, { t: 'gt', tot: teamTotals() });
      broadcast({ t: 'j', p: publicInfo(me) }, ws);
      broadcast({ t: 'c', n: players.size });
      return;
    }
    if (!me) return;
    if (m.t === 'p') { me.x = num(m.x, WORLD_LIMIT); me.z = num(m.z, WORLD_LIMIT); me.r = num(m.r, 7); me.mv = (m.m | 0) & 3; /* bit 1: walking, bit 2: inside a cave */ me.moved = true; }
    else if (m.t === 'gc') { setContrib(me.seedHash, m); }
    else if (m.t === 'bj' && typeof m.k === 'string' && /^\d{1,2}:\d{1,3}$/.test(m.k)) {
      leaveRoom(me); me.room = m.k; if (!ROOMS.has(m.k)) ROOMS.set(m.k, new Set()); ROOMS.get(m.k).add(me); roomInfo(m.k);
      const b = String(m.b || '').replace(/[^\w .'!-]/g, '').slice(0, 40);
      for (const p of players.values()) if (p !== me && !p.room && Math.hypot(p.x - me.x, p.z - me.z) < 60) send(p.ws, { t: 'binv', k: m.k, from: me.nick, b });
    }
    else if (m.t === 'bl') leaveRoom(me);
    else if (m.t === 'bh' && me.room) { const now = Date.now(); if (now - (me.bhT || 0) < 1200) return; me.bhT = now;
      const r = ROOMS.get(me.room); if (r) for (const p of r) if (p !== me) send(p.ws, { t: 'bh', k: me.room, from: me.nick, c: !!m.c }); }
    else if (m.t === 'k') { me.look = cleanLook(m.look); me.pets = cleanPets(m.pets); broadcast({ t: 'k', id: me.id, look: me.look, pets: me.pets }, ws); }
    // jumps and stunts (f = which stunt, 0-7): only shown, never trusted for anything. ('j' means someone joined.)
    // 🏰 maths dungeon: today's fastest runs (kept in memory, by nickname only)
    else if (m.t === 'dg') { const ms = Math.round(+m.ms); if (!(ms >= 15000 && ms <= 3600000)) return; const day = new Date().toISOString().slice(0, 10);
      if (DUNGEON.day !== day) { DUNGEON.day = day; DUNGEON.runs = new Map(); } const old = DUNGEON.runs.get(me.nick); if (!old || ms < old) DUNGEON.runs.set(me.nick, ms); send(ws, { t: 'dgl', top: dungeonTop() }); }
    else if (m.t === 'rq') { const now = Date.now();
      if (RACE && now < RACE.at + 120000) { send(ws, { t: 'rs', id: RACE.id, at: RACE.at, from: RACE.from }); return; }
      RACE = { id: ++raceSeq, at: now + 10000, from: me.nick, joined: new Set([me.id]), res: [] };
      broadcast({ t: 'rs', id: RACE.id, at: RACE.at, from: me.nick, starter: me.id }); }
    else if (m.t === 'rj') { if (RACE && m.id === RACE.id && Date.now() < RACE.at) RACE.joined.add(me.id); }
    else if (m.t === 'rf') { const now = Date.now(), ms = Math.round(+m.ms);
      if (!RACE || m.id !== RACE.id || !RACE.joined.has(me.id) || RACE.res.some(r => r.id === me.id)) return;
      if (!(ms >= 2500 && Math.abs(ms - (now - RACE.at)) < 4000)) return;
      RACE.res.push({ id: me.id, n: me.nick, ms }); RACE.res.sort((a, b) => a.ms - b.ms);
      const out = { t: 'rr', id: RACE.id, res: RACE.res.map(r => ({ n: r.n, ms: r.ms })) };
      for (const p of players.values()) if (RACE.joined.has(p.id)) send(p.ws, out); }
    else if (m.t === 'rh') { const now = Date.now(); if (now - (me.lastRh || 0) < 1200) return; me.lastRh = now;
      const key = raidKeyNow(); if (!key) return;
      if (RAID.key !== key) RAID = { key, max: raidMax(), hp: raidMax(), hitters: new Set(), won: false };
      if (RAID.won) return; RAID.hp -= 2; RAID.hitters.add(me.nick);
      broadcast({ t: 'rhp', hp: Math.max(0, RAID.hp), max: RAID.max });
      if (RAID.hp <= 0) { RAID.won = true; broadcast({ t: 'rwin', hitters: [...RAID.hitters].slice(0, 40) }); } }
    else if (m.t === 'rhq') { const key = raidKeyNow(); if (!key) return;
      if (RAID.key === key) send(ws, RAID.won ? { t: 'rwin', hitters: [...RAID.hitters].slice(0, 40) } : { t: 'rhp', hp: RAID.hp, max: RAID.max });
      else send(ws, { t: 'rhp', hp: raidMax(), max: raidMax() }); }
    else if (m.t === 'hq') { const now = Date.now(); if (HSR && now < HSR.end) return;
      HSR = { seeker: me.id, nick: me.nick, at: now + 20000, end: now + 140000, found: new Set() };
      broadcast({ t: 'hs', seeker: me.id, nick: me.nick, at: HSR.at, end: HSR.end }); }
    else if (m.t === 'hf') { const now = Date.now(), tg = players.get(m.target);
      if (!HSR || me.id !== HSR.seeker || now < HSR.at || now > HSR.end || !tg || HSR.found.has(tg.id)) return;
      if (Math.hypot(tg.x - me.x, tg.z - me.z) > 8) return;
      HSR.found.add(tg.id); broadcast({ t: 'hfd', target: tg.id, tnick: tg.nick, seeker: me.id, snick: me.nick }); }
    else if (m.t === 'sb') { const now = Date.now(); if (now - (me.lastSb || 0) < 500) return; me.lastSb = now;
      broadcast({ t: 'sb', x: num(m.x, WORLD_LIMIT), z: num(m.z, WORLD_LIMIT), r: num(m.r, 7) }, ws); }
    else if (m.t === 'sh') { const now = Date.now(), tg = players.get(m.target); if (now - (me.lastSh || 0) < 400 || !tg) return; me.lastSh = now;
      if (Math.hypot(tg.x - me.x, tg.z - me.z) > 35) return; broadcast({ t: 'shit', target: tg.id, from: me.nick }); }
    else if (m.t === 'fc') { const cm = Math.round(+m.cm); if (!(cm >= 5 && cm <= 400) || typeof m.e !== 'string' || !EMOJI.test(m.e)) return;
      const day = new Date().toISOString().slice(0, 10); if (FISHC.day !== day) { FISHC.day = day; FISHC.best = new Map(); }
      const old = FISHC.best.get(me.nick); if (!old || cm > old.cm) FISHC.best.set(me.nick, { cm, e: m.e }); send(ws, { t: 'fcl', top: fishTop() }); }
    else if (m.t === 'fcq') { send(ws, { t: 'fcl', top: fishTop() }); }
    else if (m.t === 'dgq') { send(ws, { t: 'dgl', top: dungeonTop() }); }
    else if (m.t === 'fw') { const now = Date.now(); if (now - (me.lastFw || 0) < 2000) return; me.lastFw = now; broadcast({ t: 'fw', x: num(m.x, WORLD_LIMIT), z: num(m.z, WORLD_LIMIT), s: (m.s | 0) & 0x3fffffff }, ws); }
    else if (m.t === 'sl') { const now = Date.now(); if (now - (me.lastSleep || 0) < 500) return; me.lastSleep = now; broadcast({ t: 'sl', id: me.id, on: m.on ? 1 : 0 }, ws); }
    else if (m.t === 'jp') { const now = Date.now(); if (now - (me.lastJump || 0) < 100) return; me.lastJump = now; broadcast({ t: 'jp', id: me.id, f: Math.max(0, Math.min(7, m.f | 0)) }, ws); }
    else if (m.t === 'e' && Number.isInteger(m.e) && m.e >= 0 && m.e < EMOTES) {
      if (now - (me.lastEmote || 0) < 1200) return; me.lastEmote = now;
      broadcast({ t: 'e', id: me.id, e: m.e });
    }
  });
  ws.on('close', () => { if (me) { leaveRoom(me); players.delete(me.id); broadcast({ t: 'l', id: me.id }); broadcast({ t: 'c', n: players.size }); } });
  ws.on('error', () => {});
});

// positions of everyone who moved, 10 times a second
setInterval(() => {
  const d = [];
  for (const p of players.values()) if (p.moved) { d.push([p.id, p.x, p.z, p.r, p.mv]); p.moved = false; }
  if (d.length) broadcast({ t: 's', d });
}, TICK_MS);
// grade team totals every 10 seconds
setInterval(() => { if (players.size) broadcast({ t: 'gt', tot: teamTotals() }); }, 10000);
// drop dead connections
setInterval(() => { for (const ws of wss.clients) { if (!ws.isAlive) { ws.terminate(); continue; } ws.isAlive = false; ws.ping(); } }, 20000);

server.listen(PORT, () => console.log(`Questlings server on port ${PORT}. Allowed origins: ${ORIGINS.join(', ')}`));
