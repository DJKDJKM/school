import { describe, it, expect } from 'vitest';
import { loadQuestions } from './load.mjs';

const { GEN, TOPICS } = loadQuestions();
const RUNS = 200;
const BAD = /NaN|undefined|Infinity|\[object Object\]/;

// One question must be answerable: the answer is one of the choices, no choice repeats, nothing reads NaN/undefined.
function problems(q) {
  const out = [];
  if (!q || typeof q !== 'object') return ['no question returned'];
  if (q.ans === undefined || q.ans === null || q.ans === '') out.push('no answer');
  if (!Array.isArray(q.choices) || q.choices.length < 2) out.push('fewer than 2 choices');
  else {
    const ch = q.choices.map(String);
    if (!ch.includes(String(q.ans))) out.push(`answer ${q.ans} is not a choice (${ch.join(' | ')})`);
    if (new Set(ch).size !== ch.length) out.push(`repeated choice (${ch.join(' | ')})`);
    if (ch.some(c => BAD.test(c))) out.push(`broken choice (${ch.join(' | ')})`);
  }
  for (const f of ['prompt', 'text', 'story', 'hint', 'explain']) if (typeof q[f] === 'string' && BAD.test(q[f])) out.push(`broken ${f}: ${q[f].slice(0, 80)}`);
  if (!q.prompt) out.push('no prompt');
  if (!q.explain) out.push('no explanation');
  return out;
}

function check(make) {
  const found = new Map();
  for (let k = 0; k < RUNS; k++) {
    let q;
    try { q = make(); } catch (e) { found.set('crash: ' + e.message, (found.get('crash: ' + e.message) || 0) + 1); continue; }
    for (const p of problems(q)) found.set(p, (found.get(p) || 0) + 1);
  }
  return [...found.keys()].slice(0, 3);
}

describe('original question makers (GEN), every level', () => {
  for (const fam of Object.keys(GEN)) for (let L = 1; L <= 5; L++)
    it(`${fam} level ${L}`, () => expect(check(() => GEN[fam](L))).toEqual([]));
});

describe('topic library (topics.js), every grade, topic and difficulty', () => {
  it('has topics for every grade', () => expect(Object.keys(TOPICS).length).toBeGreaterThanOrEqual(9));
  for (const [grade, list] of Object.entries(TOPICS)) for (const t of list) {
    const [, , , name, , id, gen] = t;
    if (typeof gen !== 'function') continue; // the first six reuse GEN, tested above
    for (let d = 1; d <= 3; d++)
      it(`grade ${grade} · ${id} (${name}) · difficulty ${d}`, () => expect(check(() => gen(d))).toEqual([]));
  }
  it('every topic has a name and an id, and ids are unique per grade', () => {
    for (const [grade, list] of Object.entries(TOPICS)) {
      const ids = list.map(t => t[5]);
      expect(list.every(t => t[3] && t[5]), `grade ${grade}`).toBe(true);
      expect(new Set(ids).size, `grade ${grade}`).toBe(ids.length);
    }
  });
});
