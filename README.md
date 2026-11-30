# Hatchlands 🥚

A giant 3D learning world for a whole school year: an open sea full of islands, maths that adapts to each student, pets, outfits, guardians, monthly events, a class message board, and other explorers sailing around with you.

- **An open sea.** Hatchery Plaza is in the middle; each grade's **home island** (guide + grade boss) lies far out at sea, with its **topic islands** scattered around it. Walk off any beach and you hop into a boat ⛵.
- **🏘️ The village:** Hatchery Plaza is now a big island with two rings of village around it: 18 villagers (baker, gardener, fisher, blacksmith, librarian, beekeeper, musician, inventor, doctor, farmer, chef, painter, tailor, astronomer, toymaker, carpenter, potter, ranger), each with a unique house, a backyard for their job, and a home inside with its own wallpaper and furniture. Walk up to anyone and press 💬 Talk; each villager has a daily question (+30 💎 and a friendship heart).
- **🕳️ Bigger caves with moods:** ✨ party caves (glowing floors, bounce mushrooms), 🕸️ creepy caves (dark, cobwebs, bats, glowing eyes) and 👹 prank-monster caves (answer a question to get in; a wrong answer gets a friendly cartoon BOO! prank). 🎣 You can also fish from your boat anywhere: stop sailing and press Cast. The village has bounce mushrooms and a big zipline tower.
- **⚓ Ships:** bigger boats and docks (with ships moored at them), and a Shipyard on the plaza: rubber duck, sailing yacht, pirate ship, Viking longship, speedboat (up to 80% faster) and a secret golden yacht. Other players see your ship.
- **💬 Grade chat** (bottom bar): the class board as a live chat with bubbles (refreshes every few seconds, 🚩 report, the teacher reads everything).
- **🎮 Gimkit:** in `teacher.html`, type a Gimkit game code and pick the grade; students get a pop-up and a banner with the code and a Join button, plus an announcement.
- **🤝 Co-op battles:** start a guardian or boss fight and players nearby get a "Help!" invite; everyone in the fight hits the same boss.
- **⭐ Topic of the week:** the teacher picks one topic per grade in `teacher.html` (under the islands); students get double gems on that island and a Go button.
- **🏆 Weekly class tournament:** the leaderboard has a This week tab that resets every Monday; last week's top 3 get 300/200/100 💎 and a champion badge.
- **📋 Daily bounties + login streak:** 3 new jobs every day on the board by the fountain (fish, ziplines, islanders, races…), a golden egg for finishing all three, and a 7-day login calendar.
- **🏁 Gate race:** start at the buoy off the north side of the plaza; sail through the gate with the right answer, 10 questions against the clock.
- **🌗 Day & night + weather:** a 20-minute day (sunsets, stars, moon), sometimes rain, and snow in December–February. Both can be turned off in ⚙️ Settings.
- **More to do on every topic island:** a 🚡 zipline from the lookout hill to the beach, a 🍄 bounce mushroom, and a 🎣 fishing spot (2 right answers = a catch; 11 kinds of fish from common to legendary).
- **🏆 Hall of Fame** (on the plaza): trophies for everything you do, plus the **class leaderboard** (⭐ Questling points, top 10, needs the class Google Sheet). The top 3 get a secret invitation… (teachers: there is also a secret for students who are patient enough to sail very, very far in one direction).
- **Harder questions, bigger rewards:** questions start one step harder (Kindergarten stays gentle) and most rewards are about double.
- **📜 A story for the whole school year** (`story.js`): a 36-chapter saga, *The Fading Map*, with one new chapter every week from 31 August (students can catch up on missed weeks). Each chapter has a task (right answers, helping islanders, bottles, speed runs, guardians…) and a reward; finishing each of the 4 parts earns a special trail. Every 🍾 bottle holds the next page of **Captain Marlow's logbook** (30 pages, a mystery with a treasure at the end), and every islander has their own **5-chapter story**. The 📜 Story button keeps it all.
- **Kindergarten to Grade 8.** Kindergarten (🧸 Toybox Bay) has picture questions: counting, more/fewer, adding and taking away with pictures, shapes, patterns and more. It's open for everyone.
- **35 topics per grade (315 in all).** The teacher picks up to 10 per grade to **spawn as islands** (`teacher.html`); the first 6 of each grade are the defaults. Topics are in `topics.js`.
- **Every topic island** is big and has: a 📖 lesson stand (explanation, worked examples, practice question), 2 star challenges, an egg nest or treasure chest, a **unique guardian boss**, plus things to explore: a 🕳️ hidden cave with treasure, a 🔭 lookout hill, a 🧩 puzzle bridge (solve 2 maths riddles) to a treasure islet, and 5 collectibles, plus 3 adventures that are all more maths: an **islander** who needs help (5 questions), a daily **message in a bottle** (3 questions), and a **60-second speed run** with medals and a personal best. Beat every guardian and the **grade boss** opens on the home island.
- **Fair rewards:** a spot needs 2 of 3 right; "I don't know" never earns gems. **Hot streaks** (5 in a row) double gems for a minute. Perfect rounds show a maths fun fact.
- **Grade team challenge:** everyone in the same grade adds their right answers together each month for 🥉 / 🥈 / 🥇 rewards (gold gives the Team Trophy).
- **Monthly events (Sep–Jun):** themed decorations and a monthly quest for a limited pet and outfit item.
- **Teacher controls:** spawn topic islands, read and moderate messages, post announcements per grade (`teacher.html`, needs the Google Sheet below).
- **📬 Message center** (needs class logins + the Google Sheet): students post on their grade's class board (public to that grade) or write privately to a classmate in their grade or to the teacher. The teacher sees everything; links, emails and phone numbers are removed, rude words masked, max 200 characters, 120 a day; a reported message is hidden until the teacher checks it.
- **⚙️ Settings:** sound, graphics quality, shadows, effects, camera distance, map, other explorers and their nicknames, message pop-ups, text size, and **mobile controls** (joystick, run and zoom buttons; on automatically on touch screens).
- **Wardrobe:** 77 items: hats, glasses, back items, things to hold, and walking trails. Many are earned by learning (beat guardians, find treasures, streaks).
- **Multiplayer:** everyone shares one world; no chat, emotes only (9 = dance), random nicknames.

Controls: click/tap the ground to walk (or WASD / arrow keys, Shift to run/sail faster), scroll to zoom. On phones and tablets use the joystick. Walk into a glowing spot to start a challenge. Tap the round map (or press M) for the whole sea, then tap a grade to sail straight there. Keys 1–9 and 0 or the 😀 button send emotes (9 = dance).

## Student logins (usernames)

Put your usernames in `class.txt`, one per line (made-up names like `SunnyOtter` keep real names out of the game), then:

```bash
python make-codes.py --passcodes off --roster class.txt --url https://djkdjkm.github.io/school/
```

Students log in by typing just their username (not case-sensitive). Open **`codes-PRIVATE.html`** and print it to get cut-out login cards.

- With `--passcodes off`, anyone who knows a classmate's username could log in as them (and send messages in their name). If that becomes a problem, run `python make-codes.py --passcodes on` to give everyone a passcode like `maple-otter-42` too (then reprint the cards).

| Command | What it does |
|---|---|
| `python make-codes.py --names "Mia Rodriguez, Leo Chen"` | add students |
| `python make-codes.py --newcode "Leo Chen"` | new passcode (old one stops working) |
| `python make-codes.py --remove "Leo Chen"` | remove a student |
| `python make-codes.py --guest on` | also allow "Play as guest" |
| `python make-codes.py --list` | show everyone + passcodes |
| `python make-codes.py --passcodes off` / `on` | username only / username + passcode |
| `python make-codes.py --teacher "ms.mueller"` | this username opens the teacher view (it asks for the teacher key once) |

- **`accounts.js`** goes on GitHub. It has **no readable names or passcodes**, only scrambled hashes, so the class list stays private even though the site is public.
- **`codes-PRIVATE.csv` / `codes-PRIVATE.html` / `class.txt`** stay on your computer. `.gitignore` blocks them from being uploaded.
- No `accounts.js` = anyone can play without logging in.

## Put it online (GitHub Pages)

1. The repository is https://github.com/DJKDJKM/school (public).
2. Everything in this folder goes in the repo except the private files listed in `.gitignore`.
3. **Settings → Pages → Branch: main → Save.** After a minute it's live at `https://djkdjkm.github.io/school/`.
4. When students are added or removed, upload the new `accounts.js` again.

## Multiplayer server (Render, free)

The game works on its own; the server only lets players see each other.

1. On https://render.com click **New + → Blueprint**, pick the `DJKDJKM/school` repository, and click **Apply**. (`render.yaml` sets everything up: it runs `server/server.js`.)
2. When it says **Live**, copy its address, e.g. `https://questlings-server.onrender.com`.
3. Put it in `config.js` with **wss://** in front instead of https:// and push:
   ```js
   window.QUEST_SERVER = 'wss://questlings-server.onrender.com';
   ```
4. Open the game: the top bar shows 🌍 and how many explorers are online.

**Safety (it's a public world with kids in it):**
- **No chat on the server.** (The message center is separate: it only works inside your class, through your own Google Sheet.) Players can only send 8 emotes (👋🎉❤️😂👍🤔⭐🔥), at most one every 1.2 s.
- **No real names.** The server gives every player a random nickname like "Brave Otter". Logins and real names never leave the player's computer.
- The server only accepts positions, outfit items from the wardrobe list, real pet names, and emote numbers. Anything else is thrown away. Floods get disconnected.
- Only the game's own website can connect (`ALLOWED_ORIGINS`), up to `MAX_PLAYERS` (400) at once. Nothing is stored.
- On Render's free plan the server sleeps after 15 minutes without players; the first player to arrive waits ~30–60 seconds while it wakes up (the game keeps working meanwhile).

To test locally: `cd server && npm install && node server.js`, then open the game with `?server=ws://localhost:8080` at the end of its address.

## Teacher view + saves that follow students (optional, ~10 minutes, free)

This uses a Google Sheet that the **teacher owns**. Each student's game sends its progress there, and saves then follow the student to any computer.

1. Make a new Google Sheet (e.g. "Hatchlands – Class 5B"). Open **Extensions → Apps Script**.
2. Delete what's there, paste in everything from `google-sheet-sync.gs`, and change `TEACHER_KEY = 'CHANGE-ME'` to a secret word. Click 💾 Save.
3. Click **Deploy → New deployment → ⚙ Select type: Web app**.
   *Execute as:* **Me**, *Who has access:* **Anyone**. Click **Deploy**, allow the permissions, and copy the **Web app URL** (ends in `/exec`).
4. Connect the game to it, then upload the new `accounts.js`:
   ```bash
   python make-codes.py --sync https://script.google.com/macros/s/XXXX/exec
   ```
5. The teacher opens `https://djkdjkm.github.io/school/teacher.html`, pastes the same URL, and types the teacher key.

The teacher page has: **📬 Messages** (read everything, hide/show, reply to notes sent to you, announcements to one grade or all), **🏝️ Spawn topic islands** (pick up to 10 of the 35 topics per grade), and every student's grade, last play time, minutes practised, questions answered, % right, **level in each topic** (colour-coded), lands and bosses, and **who needs help with what**. It refreshes every minute and can download a CSV. The Sheet's **Progress** tab has the same data.

- Students see **☁️ ✓** at the top when their progress is saved to the class.
- If you give a student a **new passcode**, delete their row in the Sheet's **Saves** tab, or their cloud save stays locked to the old passcode.
- If you change the Apps Script later, use **Deploy → Manage deployments → ✏ Edit → New version** so the URL stays the same.

## Tests (run before every change)

You need [Node.js](https://nodejs.org) 22 once: `npm install`, then `npx playwright install chromium`.

- `npm test` checks every question maker at every level, about 200 questions each: the answer is one of the choices, no choice repeats, and nothing shows `NaN` or `undefined`. It also checks the class message filter.
- `npm run test:e2e` opens the game in a real browser, picks Grade 6, answers a question, reloads, and checks that the progress is still there.
- `npm run lint` looks for typos and undefined names.

GitHub runs all three on every pull request (the `ci` check in `.github/workflows/ci.yml`). The question makers live in `src/questions.js`; the next steps are in `docs/PLAN.md`.

## After updating

- **Render (multiplayer server):** the server changed (much bigger sea, caves). Open the Blueprint on Render and press **Manual sync** (or *Manual Deploy* on the service) so it runs the new code. If you set `WORLD_LIMIT` yourself on Render, change it to `1600` or remove it.
- **Google Sheet (teacher view):** the Apps Script changed (spawned islands + message center). Paste the new `google-sheet-sync.gs`, keep your `TEACHER_KEY`, then **Deploy → Manage deployments → ✏ Edit → New version → Deploy**. The old "closed islands" setting is replaced: pick islands again in `teacher.html` (until then every grade shows its default 6).

## Good to know

- Without the teacher sync, progress is saved in the browser on each device, so a student who switches computers starts fresh.
- The 3D graphics load from the internet (three.js), so the game needs a connection.
- The login keeps the game for your class, but it's a website with no server, so it's not bank-level security.
