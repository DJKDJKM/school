// Loads the game's plain (non-module) scripts into a sandbox, the way the browser would, and hands back what they define.
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

export function loadQuestions() {
  const ctx = vm.createContext({ console, Math, String, Number, Set, Array, Object, JSON });
  ctx.window = ctx;
  // top-level const/function in classic scripts share one global scope, like <script> tags do
  vm.runInContext(read('src/questions.js') + '\n' + read('topics.js') + '\n;globalThis.__q={GEN,mc,shuffle,ri,pick,f3}', ctx, { filename: 'questions.js' });
  return { ...ctx.__q, TOPICS: ctx.QUEST_TOPICS };
}

export function loadSheetScript() {
  const ctx = vm.createContext({ console });
  vm.runInContext(read('google-sheet-sync.gs') + '\n;globalThis.__s={cleanMsg_}', ctx, { filename: 'google-sheet-sync.gs' });
  return ctx.__s;
}
