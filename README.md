# Questlings 🥚

A giant 3D learning world: one island per grade, maths that adapts to each student, pets that help you, and other explorers walking around with you.

- **8 grade islands (Grades 1–8) linked in a chain**: the lively main plaza (fountain, shops, townsfolk) → Grade 1 → Grade 2 → … → Grade 8, each joined by a bridge to the next. Each island has **its own plaza in the middle**, and its **4 topic zones** spread out from it like a star
  (e.g. Grade 4: time & conversions, rounding big numbers, what fractions mean, equal-groups word problems). 12 challenge spots per island, then the boss appears in the island's plaza. A spot needs 2 of 3 right to clear; "I don't know" never earns rewards.
- **Pick your grade** at the start: your grade's island and every grade below it open right away; beating a boss opens the next grade up.
- **A guide in the middle of every island** gives a full lesson: an overview of the island, then for each zone the key words, a step-by-step method, live worked examples, common mistakes, and a practice question.
- **Multiplayer:** everyone shares one big world. You see other explorers, their outfits and pets, and can send emotes.
- **36 pets** to hatch, level up and evolve, plus a **Wardrobe** with items you buy or earn by learning.
- **Adaptive:** questions get harder as you improve; missed ones come back for review; every mistake shows a worked explanation. **🤷 I don't know** shows how to solve it without guessing.
- Optional **student logins**, **cloud saves** and a **teacher dashboard** (below).

Controls: click/tap the ground to walk (or WASD / arrow keys, Shift to run), scroll to zoom. Walk into a glowing spot to start a challenge. Click the round map to travel to any open island (M makes the map bigger). Keys 1–8 or the 😀 button send emotes.

## Student logins (names + passcodes)

Put your class list in `class.txt`, one name per line, then:

```bash
python make-codes.py --roster class.txt --url https://djkdjkm.github.io/school/
```

Each student gets a passcode like `maple-otter-42`. Open **`codes-PRIVATE.html`** and print it to get cut-out login cards.

| Command | What it does |
|---|---|
| `python make-codes.py --names "Mia Rodriguez, Leo Chen"` | add students |
| `python make-codes.py --newcode "Leo Chen"` | new passcode (old one stops working) |
| `python make-codes.py --remove "Leo Chen"` | remove a student |
| `python make-codes.py --guest on` | also allow "Play as guest" |
| `python make-codes.py --list` | show everyone + passcodes |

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
- **No chat.** Players can only send 8 emotes (👋🎉❤️😂👍🤔⭐🔥), at most one every 1.2 s.
- **No real names.** The server gives every player a random nickname like "Brave Otter". Logins and real names never leave the player's computer.
- The server only accepts positions, outfit items from the wardrobe list, real pet names, and emote numbers. Anything else is thrown away. Floods get disconnected.
- Only the game's own website can connect (`ALLOWED_ORIGINS`), up to `MAX_PLAYERS` (400) at once. Nothing is stored.
- On Render's free plan the server sleeps after 15 minutes without players; the first player to arrive waits ~30–60 seconds while it wakes up (the game keeps working meanwhile).

To test locally: `cd server && npm install && node server.js`, then open the game with `?server=ws://localhost:8080` at the end of its address.

## Teacher view + saves that follow students (optional, ~10 minutes, free)

This uses a Google Sheet that the **teacher owns**. Each student's game sends its progress there, and saves then follow the student to any computer.

1. Make a new Google Sheet (e.g. "Questlings – Class 5B"). Open **Extensions → Apps Script**.
2. Delete what's there, paste in everything from `google-sheet-sync.gs`, and change `TEACHER_KEY = 'CHANGE-ME'` to a secret word. Click 💾 Save.
3. Click **Deploy → New deployment → ⚙ Select type: Web app**.
   *Execute as:* **Me**, *Who has access:* **Anyone**. Click **Deploy**, allow the permissions, and copy the **Web app URL** (ends in `/exec`).
4. Connect the game to it, then upload the new `accounts.js`:
   ```bash
   python make-codes.py --sync https://script.google.com/macros/s/XXXX/exec
   ```
5. The teacher opens `https://djkdjkm.github.io/school/teacher.html`, pastes the same URL, and types the teacher key.

The teacher page shows every student's grade, last play time, minutes practised, questions answered, % right, **level in each topic** (colour-coded), lands and bosses, and **who needs help with what**. It refreshes every minute and can download a CSV. The Sheet's **Progress** tab has the same data.

- Students see **☁️ ✓** at the top when their progress is saved to the class.
- If you give a student a **new passcode**, delete their row in the Sheet's **Saves** tab, or their cloud save stays locked to the old passcode.
- If you change the Apps Script later, use **Deploy → Manage deployments → ✏ Edit → New version** so the URL stays the same.

## Good to know

- Without the teacher sync, progress is saved in the browser on each device, so a student who switches computers starts fresh.
- The 3D graphics load from the internet (three.js), so the game needs a connection.
- The login keeps the game for your class, but it's a website with no server, so it's not bank-level security.
