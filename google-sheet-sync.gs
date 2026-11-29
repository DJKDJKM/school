/**
 * Questlings class sync — paste this into a Google Sheet: Extensions → Apps Script.
 * It stores each student's save (so progress follows them to any computer) and keeps a
 * readable "Progress" tab for the teacher. Setup steps are in README.md.
 */
const TEACHER_KEY = 'CHANGE-ME'; // ← pick a secret word. You type it into teacher.html to see the class.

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
    // teacher.html: which topics are spawned as islands for each grade (up to 10 per grade)
    if (d.type === 'settings') {
      if (TEACHER_KEY === 'CHANGE-ME' || d.key !== TEACHER_KEY) return out_({ ok: false, error: 'wrong teacher key' });
      const spawned = {};
      Object.keys(d.spawned || {}).forEach(g => {
        if (!/^[1-8]$/.test(g) || !Array.isArray(d.spawned[g])) return;
        spawned[g] = d.spawned[g].filter(id => typeof id === 'string' && /^[\w-]{1,24}$/.test(id)).slice(0, 10);
      });
      PropertiesService.getScriptProperties().setProperty('spawned', JSON.stringify(spawned));
      return out_({ ok: true, spawned });
    }
    if (!HEX64.test(d.id || '') || !HEX64.test(d.k || '')) return out_({ ok: false, error: 'bad request' });
    const save = JSON.stringify(d.save || {});
    if (save.length > 45000) return out_({ ok: false, error: 'save too big' });
    const s = d.summary || {};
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
    return out_({ ok: true, spawned });
  }
  if (p.type === 'class') {
    if (TEACHER_KEY === 'CHANGE-ME') return out_({ ok: false, error: 'Set TEACHER_KEY in the Apps Script first.' });
    if (p.key !== TEACHER_KEY) return out_({ ok: false, error: 'wrong teacher key' });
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
