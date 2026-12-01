# Questlings: the big move (plan)

*Written 30 Nov 2026, from `questlings-guide.md`, at commit `908f3ef`.*

This plan covers four things: tests first, then splitting `index.html`, then a real backend on the family server, then switching the class over. Each step is small enough for one Claude Code session. Each one ends in a pull request, and the game keeps working after every step.

**Where we start:**
- `index.html` has 3,726 lines, 482 KB of JavaScript and 243 functions.
- `topics.js` and `story.js` hold the content.
- `server/server.js` is the multiplayer server: 170 lines, using `ws`, running on Render.
- `google-sheet-sync.gs` handles saves and messages. It was never connected.
- `accounts.js` holds salted hashes and is public.
- This PC has Node 22.16.

---

## Phase 0: safety net (one afternoon)

You can't refactor safely without tests. So this phase adds them, and changes nothing a player can see.

1. **GitHub (Daniel does these on the website):**
   - Turn on two-factor sign-in.
   - Add a rule for `main`: changes only by pull request, and the `ci` check must pass.
   - From now on, every change gets its own branch.
2. **`package.json` at the repo root**, with `vite`, `vitest`, `@playwright/test`, `eslint` and `prettier`.
3. **Pull out the question generators.** They are in `index.html` lines 610–979: plain functions with levels 1–5. Move them to `src/questions/*.js` as ES modules, and have `index.html` import them with `<script type="module">`. That is the first cut and the least risky one.
4. **Unit tests (Vitest):**
   - For every topic and every level, about 200 random seeds each:
     - the answer is one of the choices;
     - no choice is repeated;
     - nothing reads `NaN`, `undefined` or `Infinity`;
     - the `hint` and `explain` text is there.
   - The save: `fresh()` → `fixSave()` → `JSON` gives back the same save, and old saves load without errors.
   - The message filter: links, emails and phone numbers are removed, and long messages are cut at 200 characters.
5. **One Playwright test:**
   1. Open the page.
   2. Pick Grade 6.
   3. Answer a question.
   4. Reload; the gems are still there.
6. **`.github/workflows/ci.yml`**, with a job named exactly `ci` that runs lint, Vitest, Playwright and `vite build`.

**Done when:** the PR is green, the game plays exactly as before, and `main` is protected.

## Phase 1: split `index.html` and build with Vite (about 4–6 sessions)

Move one section at a time. Each section becomes its own PR, and the Playwright test must pass after each one. The section markers (`// ===== … =====`) already show where to cut:

| Module | From `index.html` (line numbers today) |
| --- | --- |
| `src/core/` (helpers, state, save, settings) | 265–281, 979–997, 3019–3059 |
| `src/content/` (grades, lessons, events, plus `topics.js` and `story.js`) | 281–610 |
| `src/questions/` | 610–979 (done in phase 0) |
| `src/net/` (class sync, multiplayer, messages, chat) | 997–1088, 1264–1337, 2941–3019 |
| `src/ui/` (header, panels, wardrobe, quiz, adventures, bounties) | 1100–1264, 2722–2941, 3059–3237 |
| `src/world/` (models, world, village, supplies, caves, uses, life, weather) | 1337–2722, 3237–3664 |
| `src/main.js` (login and boot) | 3664–end |

Along the way:
- **three.js:** install it with `npm i three@0.128.0` and bundle it, so there is no CDN at school. Upgrade it only after the split is finished, as its own PR.
- **Save versioning:** keep the save key `questlings.v4`, but add a `v:` field inside the save and a `migrations[]` list. Check the save's shape on load, so a broken save falls back to `fresh()` and doesn't crash the game.
- **Types:** add `// @ts-check` and JSDoc to `core/` and `questions/` first.
- **Size rule:** no file over about 600 lines, and no lines longer than 120 characters (Prettier handles that).
- **Deploy:** GitHub Pages publishes the built `dist/` from an Actions job, not the raw repo.

**Done when:** `index.html` is a short shell and the game runs from `dist/`. The site on GitHub Pages still works, and the tests pass.

## Phase 2: the backend (about 3–4 sessions)

The backend is one Node server: it serves the site, the API and multiplayer on port 8080. It replaces Render, the Google Sheet and `accounts.js`. It is built and tested locally; it doesn't need the family server yet.

- **Stack:**
  - Node 22's built-in HTTP server plus `ws`, so the existing `server.js` logic moves in as it is.
  - SQLite through `better-sqlite3`.
  - Passwords hashed with `crypto.scrypt`.
- **Tables:** `users` (username, display name, grade, role, password hash), `sessions`, `saves` (one JSON save per user plus a version), `messages`, `reports`, `settings` (topic of the week, Gimkit code) and `login_attempts`.
- **Login:**
  - Word passwords like `maple-otter-42`, printed on cards (read `server/accounts.ts` in hemulin/wildbrew as a model).
  - The session lives in an `HttpOnly; SameSite=Lax; Secure` cookie.
  - At most 5 tries per username and IP address every 15 minutes.
- **API:** the same jobs the Sheet does today (`load`, `save`, `class`, `inbox`, `leaders`, `msg`, `msgs`, `report`, `settings`). The difference is that the **server** takes the name, grade and role from the session, never from the request.
- **Teacher:**
  - The teacher gets a teacher account with a password, and `teacher.html` uses its session.
  - The `?key=` parameter is removed.
- **Multiplayer:**
  - The WebSocket `hi` reads the session cookie.
  - Players who are signed in see first names; everyone else sees random nicknames.
  - The allow-lists, rate limits and one-connection-per-login rule stay as they are.
- **Scores:** at first the server just stores them, and the prizes stay cosmetic. Server-counted answers come later, if cheating actually happens.
- **Tools:**
  - `node server/accounts.js add|reset|list|cards` prints login cards as HTML/PDF. That replaces `make-codes.py`.
  - `GET /healthz` returns `{ok, commit}`.
  - `Dockerfile`, with settings taken from `PUBLIC_ORIGIN` and `DATA_DIR=/data`.
- **Tests:**
  - API tests in Vitest against a temporary database:
    - you can't read someone else's save;
    - a wrong password is limited;
    - a student can't post as the teacher;
    - a message is filtered.
  - The `ci` workflow also builds the Docker image.

**Done when:** `docker run` locally gives the whole game working end to end at `localhost:8080`, with login, saves, chat, the teacher view and multiplayer.

## Phase 3: the family server and switching over (Dad and Daniel, about a week)

1. **Dad** does the one-time setup from section 3 of the guide:
   - the DNS record;
   - the `questlings` user with rootless Docker;
   - the Caddy block to `127.0.0.1:8201`;
   - the deploy timer every 5 minutes, which deploys only commits that passed `ci`;
   - nightly backups.
2. **Daniel** creates the accounts inside the container and prints the cards.
3. Run the new address **next to the old ones for a week**, with 2–3 classmates.
4. Hand out the cards to the whole class.
5. Then:
   - point GitHub Pages at the new address, or turn it off;
   - delete the Render service;
   - delete `accounts.js`, `google-sheet-sync.gs`, `render.yaml` and `make-codes.py`;
   - update the README's safety section.

## Phase 4: then the game

Do these in order:
1. **Typed number answers** with an on-screen number pad.
2. **A walk-through after a wrong answer**, then a similar question.
3. **A short level check:** 8–10 questions, starting at the student's grade.
4. **A simpler first five minutes**, with fewer things on screen.
5. **Accessibility:** `aria-label`s, keeping focus inside pop-ups, and reduced motion.
6. **Read-aloud in every grade.**
7. **Watch three classmates play**, then choose the core loop and trim the rest.

---

## Decisions still needed

- **The address:** `questlings.vajra.nexus` or another name (with Dad).
- **Permission:** whether the school agrees to student progress being stored on the family server (the teacher asks the school, with Dad). Until then, saves stay on each computer.
- **Until phase 3, the old public logins still work by name alone.** Turning passcodes on (`python make-codes.py --passcodes on` and new cards) would close that gap now. It is one command, if you want it before the move.
