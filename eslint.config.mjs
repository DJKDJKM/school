import js from '@eslint/js';
import globals from 'globals';

// Catches real mistakes (undefined names, typos, unreachable code) without fighting the game's compact style.
const gameShared = { mc: 'readonly', shuffle: 'readonly', ri: 'readonly', pick: 'readonly', f3: 'readonly', GEN: 'writable', THREE: 'readonly' };
export default [
  { ignores: ['node_modules/', 'test-results/', 'playwright-report/', 'dist/'] },
  js.configs.recommended,
  { rules: { 'no-unused-vars': ['warn', { args: 'none', varsIgnorePattern: '^_|^(GEN|ri|pick|f3|mc)$' }], 'no-empty': 'off', 'no-cond-assign': 'off', 'no-sparse-arrays': 'off' } },
  { files: ['src/**/*.js'], languageOptions: { sourceType: 'script', globals: { ...globals.browser, THREE: 'readonly' } } },
  { files: ['topics.js', 'story.js', 'config.js', 'accounts.js'], languageOptions: { sourceType: 'script', globals: { ...globals.browser, ...gameShared } } },
  { files: ['server/**/*.js'], languageOptions: { sourceType: 'commonjs', globals: globals.node } },
  { files: ['tests/**/*.mjs', '*.config.mjs'], languageOptions: { sourceType: 'module', globals: { ...globals.node, ...globals.browser, S: 'readonly', Q: 'readonly', save: 'readonly', startQuiz: 'readonly' } } },
];
