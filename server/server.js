// Questlings multiplayer server: one big shared world.
// Safety first, because players are kids and the world is public:
//  - No chat. Players can only send emotes from a fixed list.
//  - No real names. The server gives every player a fun nickname built from word lists.
//  - Everything a player sends is checked against allow-lists (colours, outfit items, pet ids, numbers).
//  - Nothing is stored. When the server restarts, everyone just reconnects.
const http = require('http');
const { WebSocketServer } = require('ws');

const PORT = process.env.PORT || 8080;
const MAX_PLAYERS = +(process.env.MAX_PLAYERS || 400);
const ORIGINS = (process.env.ALLOWED_ORIGINS || 'https://djkdjkm.github.io,http://localhost,http://127.0.0.1')
  .split(',').map(s => s.trim()).filter(Boolean);
const TICK_MS = 100;           // send positions 10× a second
const WORLD_LIMIT = +(process.env.WORLD_LIMIT || 1100); // players can't be further than this from the centre

const ADJ = ['Brave','Clever','Sunny','Swift','Lucky','Mighty','Cosmic','Fuzzy','Jolly','Sparky','Witty','Bouncy','Zippy','Gentle','Bold',
  'Starry','Misty','Rocket','Pixel','Turbo','Happy','Speedy','Shiny','Cozy','Daring','Epic','Groovy','Mellow','Nifty','Peppy','Quirky','Snazzy'];
const ANIMAL = ['Otter','Fox','Panda','Koala','Falcon','Tiger','Gecko','Owl','Dolphin','Lynx','Puffin','Badger','Llama','Hedgehog','Dragon',
  'Moose','Raven','Bunny','Narwhal','Yeti','Penguin','Turtle','Octopus','Walrus','Beaver','Sloth','Toucan','Quokka','Axolotl','Kiwi','Lemur','Seal'];
const EMOTES = 8;
const PETS = new Set('sealy puffy flora bunbun buzzle prickles foxglove echo gemsnail clacky cavewyrm dune slinky rexie nutty bandit breezy flutter hootsie glimmer cliff tallie prismo waddles otto frosty scorchy ladyspark magmashell blaze antler finn inky splash leviathan bookworm pumpkat gobbles rudy zippy snuggles chirp puddles shelly sunny'.split(' '));
const LOOK_ITEMS = {
  hairStyle: ['short','spiky','long','curly','bun','mohawk','none'],
  hat: ['none','cap','beanie','headphones','cowboy','flower','wizard','pirate','grad','hard','crown','apple','witch','leafcrown','santa','party','bunnyears','sunhat'],
  glasses: ['none','round','sun','star','heart'],
  back: ['none','backpack','scarf','cape','wings','jetpack','umbrella','surfboard'],
  trail: ['none','sparkle','hearts','bubbles','notes','rainbow'],
};
const COLOUR = /^(#[0-9a-fA-F]{6}|hsl\(\d{1,3},\d{1,3}%,\d{1,3}%\))$/;

function cleanLook(l) {
  const out = {};
  if (!l || typeof l !== 'object') return out;
  for (const k of ['skin', 'hair', 'shirt', 'pants', 'shoes']) if (typeof l[k] === 'string' && COLOUR.test(l[k])) out[k] = l[k];
  for (const k in LOOK_ITEMS) if (LOOK_ITEMS[k].includes(l[k])) out[k] = l[k];
  return out;
}
const cleanPets = p => Array.isArray(p) ? p.filter(x => PETS.has(x)).slice(0, 3) : [];
const num = (v, lim) => (typeof v === 'number' && isFinite(v)) ? Math.max(-lim, Math.min(lim, Math.round(v * 10) / 10)) : 0;

function nickFor(seed) {
  let h = 2166136261;
  for (const ch of String(seed).slice(0, 64)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  return `${ADJ[h % ADJ.length]} ${ANIMAL[(h >>> 8) % ANIMAL.length]}`;
}

const players = new Map(); // id → player
let nextId = 1;
const publicInfo = p => ({ id: p.id, nick: p.nick, look: p.look, pets: p.pets, x: p.x, z: p.z, r: p.r });

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'content-type': 'text/plain', 'access-control-allow-origin': '*' });
  res.end(`Questlings server is running. Explorers online: ${players.size}\n`);
});
const wss = new WebSocketServer({ server, maxPayload: 4096 });

function send(ws, m) { if (ws.readyState === 1) ws.send(JSON.stringify(m)); }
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
      let nick = nickFor(m.seed || Math.random()), n = 2;
      const taken = new Set([...players.values()].map(p => p.nick));
      const base = nick; while (taken.has(nick)) nick = `${base} ${n++}`;
      me = { id: nextId++, ws, nick, look: cleanLook(m.look), pets: cleanPets(m.pets), x: num(m.x, WORLD_LIMIT), z: num(m.z, WORLD_LIMIT), r: 0, mv: 0, moved: true };
      players.set(me.id, me);
      send(ws, { t: 'w', id: me.id, nick: me.nick, ps: [...players.values()].filter(p => p !== me).map(publicInfo) });
      broadcast({ t: 'j', p: publicInfo(me) }, ws);
      broadcast({ t: 'c', n: players.size });
      return;
    }
    if (!me) return;
    if (m.t === 'p') { me.x = num(m.x, WORLD_LIMIT); me.z = num(m.z, WORLD_LIMIT); me.r = num(m.r, 7); me.mv = m.m ? 1 : 0; me.moved = true; }
    else if (m.t === 'k') { me.look = cleanLook(m.look); me.pets = cleanPets(m.pets); broadcast({ t: 'k', id: me.id, look: me.look, pets: me.pets }, ws); }
    else if (m.t === 'e' && Number.isInteger(m.e) && m.e >= 0 && m.e < EMOTES) {
      if (now - (me.lastEmote || 0) < 1200) return; me.lastEmote = now;
      broadcast({ t: 'e', id: me.id, e: m.e });
    }
  });
  ws.on('close', () => { if (me) { players.delete(me.id); broadcast({ t: 'l', id: me.id }); broadcast({ t: 'c', n: players.size }); } });
  ws.on('error', () => {});
});

// positions of everyone who moved, 10 times a second
setInterval(() => {
  const d = [];
  for (const p of players.values()) if (p.moved) { d.push([p.id, p.x, p.z, p.r, p.mv]); p.moved = false; }
  if (d.length) broadcast({ t: 's', d });
}, TICK_MS);
// drop dead connections
setInterval(() => { for (const ws of wss.clients) { if (!ws.isAlive) { ws.terminate(); continue; } ws.isAlive = false; ws.ping(); } }, 20000);

server.listen(PORT, () => console.log(`Questlings server on port ${PORT}. Allowed origins: ${ORIGINS.join(', ')}`));
