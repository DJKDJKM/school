/**
 * Questlings class sync — paste this into a Google Sheet: Extensions → Apps Script.
 * It stores each student's save (so progress follows them to any computer) and keeps a
 * readable "Progress" tab for the teacher, the teacher's island choices, and the class message center
 * ("Messages" tab). Setup steps are in README.md.
 */
const TEACHER_KEYS = ['CHANGE-ME']; // ← the passcodes from the teacher login cards (make-codes.py fills these in for you)
function teacherOk_(k) {
  const n = String(k || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  return !!n && TEACHER_KEYS.some(x => x !== 'CHANGE-ME' && x.toLowerCase().replace(/[^a-z0-9]/g, '') === n);
}
const CLASS_GRADES = [6];       // only students in these grades are saved here and can use messages (9 = Kindergarten). [] = everyone

const PROGRESS_COLS = ['Name', 'Grade', 'Last played', 'Minutes played', 'Questions answered', '% right',
  'Place Value', 'Add & Subtract', 'Multiply & Divide', 'Time & Measurement', 'Fractions',
  'Geometry', 'Decimals & %', 'Word Problems', 'Ratios & Rates', 'Equations',
  'Lands open', 'Bosses beaten', 'Pets', 'Needs help with'];
const SAVE_COLS = ['id', 'key', 'Name', 'Updated', 'save', 'summary']; // delete a row here to reset a student
const HEX64 = /^[0-9a-f]{64}$/;

function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
function sheet_(name, headers) {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.appendRow(headers);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, headers.length).setFontWeight('bold');
  }
  return sh;
}
function findRow_(sh, col, id) {
  const last = sh.getLastRow();
  if (last < 2) return 0;
  const vals = sh.getRange(2, col, last - 1, 1).getValues();
  for (let i = 0; i < vals.length; i++) if (vals[i][0] === id) return i + 2;
  return 0;
}
function str_(v, max) { return String(v == null ? '' : v).slice(0, max); }

// Students' games send their save + summary here.
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const d = JSON.parse(e.postData.contents);
    if (d.type === 'msg') return out_(postMsg_(d));
    if (d.type === 'report') return out_(reportMsg_(d));
    if (['announce', 'reply', 'hide', 'unhide', 'gimkit', 'mod'].includes(d.type)) {
      if (!teacherOk_(d.key)) return out_({ ok: false, error: 'wrong teacher key' });
      return out_(teacherMsg_(d));
    }
    // teacher.html: which topics are spawned as islands for each grade (up to 10 per grade)
    if (d.type === 'settings') {
      if (!teacherOk_(d.key)) return out_({ ok: false, error: 'wrong teacher key' });
      const spawned = {};
      Object.keys(d.spawned || {}).forEach(g => {
        if (!/^[1-9]$/.test(g) || !Array.isArray(d.spawned[g])) return;
        spawned[g] = d.spawned[g].filter(id => typeof id === 'string' && /^[\w-]{1,24}$/.test(id)).slice(0, 10);
      });
      PropertiesService.getScriptProperties().setProperty('spawned', JSON.stringify(spawned));
      // ⭐ topic of the week: one topic id per grade (double gems on that island)
      const focus = {};
      Object.keys(d.focus || {}).forEach(g => { if (/^[1-9]$/.test(g) && typeof d.focus[g] === 'string' && /^[\w-]{1,24}$/.test(d.focus[g])) focus[g] = d.focus[g]; });
      PropertiesService.getScriptProperties().setProperty('focus', JSON.stringify(focus));
      return out_({ ok: true, spawned, focus });
    }
    if (!HEX64.test(d.id || '') || !HEX64.test(d.k || '')) return out_({ ok: false, error: 'bad request' });
    const save = JSON.stringify(d.save || {});
    if (save.length > 45000) return out_({ ok: false, error: 'save too big' });
    const s = d.summary || {};
    const inClass = !CLASS_GRADES.length || CLASS_GRADES.includes(+s.grade); // everyone's save is kept; only the class shows up in the teacher view
    const name = str_(s.name, 60);
    const sv = sheet_('Saves', SAVE_COLS);
    let r = findRow_(sv, 1, d.id);
    if (r) {
      if (sv.getRange(r, 2).getValue() !== d.k) return out_({ ok: false, error: 'wrong key' });
    } else {
      r = sv.getLastRow() + 1;
      sv.getRange(r, 1, 1, 2).setValues([[d.id, d.k]]);
    }
    sv.getRange(r, 3, 1, 4).setValues([[name, new Date(), save, JSON.stringify(s)]]);

    if (!inClass) return out_({ ok: true });
    const pr = sheet_('Progress', PROGRESS_COLS.concat(['id']));
    const L = s.levels || {};
    const num = v => (typeof v === 'number' && isFinite(v) ? v : '');
    const row = [name, num(s.grade), new Date(), Math.round(num(s.playSec) / 60 || 0), num(s.answered),
      s.answered ? Math.round(100 * s.right / s.answered) : '',
      num(L.place), num(L.addsub), num(L.muldiv), num(L.measure), num(L.frac),
      num(L.geo), num(L.dec), num(L.word), num(L.ratio), num(L.alg),
      num(s.unlocked), num(s.bosses), num(s.pets), (s.help || []).map(h => str_(h, 30)).join(', '), d.id];
    let pr_r = findRow_(pr, row.length, d.id);
    if (!pr_r) pr_r = pr.getLastRow() + 1;
    pr.getRange(pr_r, 1, 1, row.length).setValues([row]);
    pr.hideColumns(row.length);
    return out_({ ok: true });
  } catch (err) {
    return out_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// type=load: a student's game loads its save.  type=class: teacher.html reads the class.
function doGet(e) {
  const p = (e && e.parameter) || {};
  if (p.type === 'leaders') return out_(leaders_(p));
  if (p.type === 'load') {
    if (!HEX64.test(p.id || '')) return out_({ ok: false, error: 'bad request' });
    const sv = sheet_('Saves', SAVE_COLS);
    const r = findRow_(sv, 1, p.id);
    if (!r) return out_({ ok: true, save: null });
    const v = sv.getRange(r, 1, 1, 5).getValues()[0];
    if (v[1] !== p.k) return out_({ ok: false, error: 'wrong key' });
    return out_({ ok: true, save: JSON.parse(v[4] || 'null') });
  }
  if (p.type === 'settings') {
    let spawned = {};
    try { spawned = JSON.parse(PropertiesService.getScriptProperties().getProperty('spawned') || '{}'); } catch (err) {}
    let focus = {};
    try { focus = JSON.parse(PropertiesService.getScriptProperties().getProperty('focus') || '{}'); } catch (err) {}
    let gimkit = null;
    try { const g = JSON.parse(PropertiesService.getScriptProperties().getProperty('gimkit') || '{}'); if (g.code && g.until > Date.now()) gimkit = g; } catch (err) {}
    let mod = null;
    try { const m = JSON.parse(PropertiesService.getScriptProperties().getProperty('mod') || '{}'); if (m.mod && m.until > Date.now()) mod = m; } catch (err) {}
    return out_({ ok: true, spawned, focus, gimkit, mod });
  }
  if (p.type === 'inbox') return out_(inbox_(p));
  if (p.type === 'msgs') {
    if (!teacherOk_(p.key)) return out_({ ok: false, error: 'wrong teacher key' });
    return out_(allMsgs_());
  }
  if (p.type === 'class') {
    if (TEACHER_KEYS.includes('CHANGE-ME')) return out_({ ok: false, error: 'Put the teacher card passcodes into TEACHER_KEYS in the Apps Script first.' });
    if (!teacherOk_(p.key)) return out_({ ok: false, error: 'wrong teacher key' });
    const sv = sheet_('Saves', SAVE_COLS);
    const rows = sv.getLastRow() < 2 ? [] : sv.getRange(2, 3, sv.getLastRow() - 1, 4).getValues();
    return out_({ ok: true, students: rows.map(v => {
      let s = {};
      try { s = JSON.parse(v[3] || '{}'); } catch (err) {}
      return { name: v[0], updated: v[1] instanceof Date ? v[1].getTime() : null, summary: s };
    }) });
  }
  return out_({ ok: true, hello: 'Questlings sync is running ✔' });
}

// ================= messages: class posts, private notes, notes to the teacher, teacher announcements =================
// Safety: only logged-in students of this class can post; every message is visible to the teacher; links, emails and
// phone numbers are removed; rude words are masked; a reported message is hidden until the teacher checks it.
const MSG_COLS = ['mid', 'time', 'fromId', 'fromName', 'grade', 'to', 'text', 'reports', 'hidden'];
const MSG_MAX = 200;
const BAD_WORDS = ['stupid', 'idiot', 'dumb', 'shut up', 'loser', 'hate you', 'ugly', 'fat', 'moron', 'damn', 'crap', 'sucks',
  'shit', 'fuck', 'bitch', 'ass', 'bastard', 'dick', 'piss', 'slut', 'whore', 'retard', 'nazi', 'sex', 'porn'];
// class leaderboard: top 10 by Questling points (only first name + initial, only for logged-in classmates)
function leaders_(p) {
  const st = student_(p.id, p.k);
  if (!st) return { ok: false, error: 'Log in to see the leaderboard.' };
  const cache = CacheService.getScriptCache();
  let all = null; const hit = cache.get('leaders');
  if (hit) all = JSON.parse(hit);
  else {
    const sv = sheet_('Saves', SAVE_COLS), n = sv.getLastRow(); all = [];
    if (n > 1) sv.getRange(2, 1, n - 1, 6).getValues().forEach(v => {
      let s = {}; try { s = JSON.parse(v[5] || '{}'); } catch (err) {}
      if (CLASS_GRADES.length && !CLASS_GRADES.includes(+s.grade)) return;
      all.push({ id: String(v[0]), name: shortName_(v[2]), score: Math.max(0, Math.round(+s.score || 0)), wk: String(s.wk || ''), ws: Math.max(0, Math.round(+s.wscore || 0)) });
    });
    all.sort((a, b) => b.score - a.score);
    cache.put('leaders', JSON.stringify(all), 30);
  }
  const rank = all.findIndex(r => r.id === st.id) + 1;
  // this week's tournament: the newest week anyone has played in, ranked by points earned that week
  const week = all.reduce((m, r) => (r.wk > m ? r.wk : m), '');
  const wall = all.filter(r => r.wk === week).sort((a, b) => b.ws - a.ws), wrank = wall.findIndex(r => r.id === st.id) + 1;
  return { ok: true, rank, top: all.slice(0, 10).map((r, i) => ({ rank: i + 1, name: r.name, score: r.score, me: r.id === st.id })),
    week, wrank, wtop: wall.slice(0, 10).map((r, i) => ({ rank: i + 1, name: r.name, score: r.ws, me: r.id === st.id })) };
}
function student_(id, k) {
  if (!HEX64.test(id || '') || !HEX64.test(k || '')) return null;
  const sv = sheet_('Saves', SAVE_COLS), r = findRow_(sv, 1, id);
  if (!r) return null;
  const v = sv.getRange(r, 1, 1, 6).getValues()[0];
  if (v[1] !== k) return null;
  let s = {}; try { s = JSON.parse(v[5] || '{}'); } catch (err) {}
  return { id, name: String(v[2] || 'Student'), grade: +s.grade || 0 };
}
const shortName_ = n => { const w = String(n || '').trim().split(/\s+/); return w.length > 1 ? `${w[0]} ${w[w.length - 1][0].toUpperCase()}.` : (w[0] || 'Student'); };
function cleanMsg_(t) {
  t = String(t || '').replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, MSG_MAX);
  t = t.replace(/(https?:\/\/|www\.)\S+/gi, '[link removed]').replace(/\S+@\S+\.\S+/g, '[email removed]').replace(/\+?\d[\d\s().-]{6,}\d/g, '[number removed]');
  BAD_WORDS.forEach(w => { t = t.replace(new RegExp('\\b' + w.replace(' ', '\\s+') + '\\b', 'gi'), m => m[0] + '*'.repeat(m.length - 1)); });
  return t;
}
function msgRows_() {
  const sh = sheet_('Messages', MSG_COLS), last = sh.getLastRow();
  if (last < 2) return { sh, rows: [], first: 2 };
  const first = Math.max(2, last - 799);
  return { sh, first, rows: sh.getRange(first, 1, last - first + 1, MSG_COLS.length).getValues() };
}
function addMsg_(fromId, fromName, grade, to, text) {
  const mid = Utilities.getUuid().slice(0, 12);
  sheet_('Messages', MSG_COLS).appendRow([mid, new Date(), fromId, fromName, grade, to, text, 0, '']);
  return mid;
}
function classmates_(grade, me) {
  const sv = sheet_('Saves', SAVE_COLS);
  if (sv.getLastRow() < 2) return [];
  return sv.getRange(2, 1, sv.getLastRow() - 1, 6).getValues().filter(v => {
    if (v[0] === me || !v[2]) return false;
    let s = {}; try { s = JSON.parse(v[5] || '{}'); } catch (err) {}
    return +s.grade === grade;
  }).map(v => ({ id: v[0], name: shortName_(v[2]) })).sort((a, b) => a.name.localeCompare(b.name));
}
// POST {type:'msg', id, k, to:'class'|'teacher'|<classmate id>, text}
function postMsg_(d) {
  const st = student_(d.id, d.k);
  if (!st) return { ok: false, error: 'Log in with your class name and passcode to send messages.' };
  if (!st.grade) return { ok: false, error: 'Pick your grade first.' };
  if (CLASS_GRADES.length && !CLASS_GRADES.includes(st.grade)) return { ok: false, error: 'Messages are only for this class.' };
  const text = cleanMsg_(d.text);
  if (!text) return { ok: false, error: 'Write something first.' };
  const cache = CacheService.getScriptCache(), day = Utilities.formatDate(new Date(), 'UTC', 'yyyyMMdd');
  if (cache.get('m' + st.id)) return { ok: false, error: 'Wait a few seconds before sending another message.' };
  const n = +(cache.get('d' + st.id + day) || 0);
  if (n >= 120) return { ok: false, error: 'That\'s the limit of 120 messages for today. Try again tomorrow!' };
  // students can only write to the teacher (no class board, no messages to classmates)
  if (d.to !== 'teacher') return { ok: false, error: 'You can only send messages to your teacher.' };
  const to = 'teacher';
  cache.put('m' + st.id, '1', 4); cache.put('d' + st.id + day, String(n + 1), 21600);
  return { ok: true, mid: addMsg_(st.id, shortName_(st.name), st.grade, to, text), text };
}
// POST {type:'report', id, k, mid}: hides the message until the teacher looks at it
function reportMsg_(d) {
  const st = student_(d.id, d.k);
  if (!st) return { ok: false, error: 'Log in first.' };
  const { sh, rows, first } = msgRows_();
  const i = rows.findIndex(r => r[0] === d.mid);
  if (i < 0) return { ok: false, error: 'Message not found.' };
  sh.getRange(first + i, 8, 1, 2).setValues([[(+rows[i][7] || 0) + 1, 'reported']]);
  return { ok: true };
}
// GET type=inbox&id&k: everything this student can see + their classmates for the "To" list
function inbox_(p) {
  const st = student_(p.id, p.k);
  if (!st) return { ok: false, error: 'Log in with your class name and passcode to use messages.' };
  const g = st.grade, names = {};
  classmates_(g, st.id).forEach(c => names[c.id] = c.name);
  const msgs = msgRows_().rows.filter(r => {
    const to = String(r[5]), mine = r[2] === st.id;
    if (r[8] && !mine) return false;
    // only announcements and this student's own conversation with the teacher (no class board, no classmates)
    return (mine && to === 'teacher') || to === 'ann:' + g || to === 'ann:0' || (to === 'reply:' + st.id);
  }).slice(-80).reverse().map(r => {
    const to = String(r[5]);
    return { mid: r[0], t: r[1] instanceof Date ? r[1].getTime() : 0, from: r[3], mine: r[2] === st.id,
      kind: to.startsWith('ann:') ? 'ann' : to.startsWith('grade:') ? 'class' : to === 'teacher' ? 'teacher' : to.startsWith('reply:') ? 'reply' : 'private',
      toName: HEX64.test(to) ? (to === st.id ? 'you' : names[to] || 'a classmate') : '', text: r[6], hidden: !!r[8] };
  });
  return { ok: true, me: shortName_(st.name), grade: g, msgs, classmates: [] };
}
// teacher: GET type=msgs&key — every message; POST announce / reply / hide / unhide
function allMsgs_() {
  const sv = sheet_('Saves', SAVE_COLS), names = {};
  if (sv.getLastRow() >= 2) sv.getRange(2, 1, sv.getLastRow() - 1, 3).getValues().forEach(v => names[v[0]] = shortName_(v[2]));
  return { ok: true, msgs: msgRows_().rows.slice(-400).reverse().map(r => ({ mid: r[0], t: r[1] instanceof Date ? r[1].getTime() : 0, from: r[3], fromId: r[2],
    grade: r[4], to: String(r[5]), toName: names[String(r[5]).replace('reply:', '')] || '', text: r[6], reports: +r[7] || 0, hidden: String(r[8] || '') })) };
}
function teacherMsg_(d) {
  // 🎭 mods: the teacher switches one on for everyone (otherwise they take turns every hour)
  if (d.type === 'mod') {
    const P = PropertiesService.getScriptProperties();
    if (!d.mod || d.mod === 'auto') { P.setProperty('mod', '{}'); return { ok: true, mod: null }; }
    if (!/^[a-z]{1,16}$/.test(d.mod)) return { ok: false, error: 'bad mod' };
    const mins = Math.max(10, Math.min(720, +d.mins || 60)), m = { mod: d.mod, until: Date.now() + mins * 60000 };
    P.setProperty('mod', JSON.stringify(m));
    return { ok: true, mod: m };
  }
  // 🎮 Gimkit: the teacher shares a game code; students in that grade see it (and a Join button) until it ends
  if (d.type === 'gimkit') {
    const P = PropertiesService.getScriptProperties();
    if (d.end) { P.setProperty('gimkit', '{}'); return { ok: true, gimkit: null }; }
    const code = String(d.code || '').replace(/\s/g, '');
    if (!/^\d{4,8}$/.test(code)) return { ok: false, error: 'The Gimkit game code should be 4 to 8 digits.' };
    const g = +d.grade; if (!(g >= 0 && g <= 9)) return { ok: false, error: 'bad grade' };
    const mins = Math.max(5, Math.min(180, +d.mins || 30)), gk = { code, grade: g, until: Date.now() + mins * 60000 };
    P.setProperty('gimkit', JSON.stringify(gk));
    addMsg_('teacher', 'Your teacher', g, 'ann:' + g, '🎮 We are playing Gimkit! Go to gimkit.com/join and type the code ' + code);
    return { ok: true, gimkit: gk };
  }
  if (d.type === 'announce') {
    const g = +d.grade; if (!(g >= 0 && g <= 9)) return { ok: false, error: 'bad grade' }; // 0 = everyone, 9 = Kindergarten
    const text = String(d.text || '').replace(/[<>]/g, ' ').trim().slice(0, 400);
    if (!text) return { ok: false, error: 'Write something first.' };
    return { ok: true, mid: addMsg_('teacher', 'Your teacher', g, 'ann:' + g, text) };
  }
  if (d.type === 'reply') {
    if (!HEX64.test(d.to || '')) return { ok: false, error: 'bad student' };
    const text = String(d.text || '').replace(/[<>]/g, ' ').trim().slice(0, 400);
    if (!text) return { ok: false, error: 'Write something first.' };
    return { ok: true, mid: addMsg_('teacher', 'Your teacher', 0, 'reply:' + d.to, text) };
  }
  const { sh, rows, first } = msgRows_(), i = rows.findIndex(r => r[0] === d.mid);
  if (i < 0) return { ok: false, error: 'Message not found.' };
  sh.getRange(first + i, 9).setValue(d.type === 'hide' ? 'teacher' : '');
  if (d.type === 'unhide') sh.getRange(first + i, 8).setValue(0);
  return { ok: true };
}
