# Questlings 🥚

A 3D learning game: explore 10 islands, answer math questions that adapt to each student, and hatch pets that help on your adventures.

- **10 islands, 10 topics**, joined to a central plaza by bridges:
  Place Value & Rounding · Add & Subtract · Multiply & Divide · Time & Measurement · Fractions · Geometry · Decimals & Percents · Word Problems · Ratios & Rates · Equations.
  Each island has 12 challenges ending in a boss; beating it opens the next island.
- **On every island:** a landmark, a guide with a topic tip and Khan Academy link, and 5 hidden treasure chests (answer a question to open).
- **36 pets** to hatch, level up and evolve.
- **Level check:** 1–2 questions per topic places each student at the right level (and opens islands they're already good at).
- **Adaptive:** questions get harder as you improve; missed ones come back for review; every mistake shows a worked explanation.
- **🤷 I don't know:** shows how to solve it without guessing, and costs less than a wrong answer.
- Links to the matching **Khan Academy** lessons for each topic.

Controls: click/tap the ground to walk (or WASD / arrow keys, Shift to run), scroll to zoom. Walk into a glowing spot to start a challenge. Click the round map to travel to any open island (M makes the map bigger).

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
2. Upload `index.html`, `teacher.html`, `accounts.js`, `google-sheet-sync.gs`, `make-codes.py`, `.gitignore`, `README.md`.
3. **Settings → Pages → Branch: main → Save.** After a minute it's live at `https://djkdjkm.github.io/school/`.
4. When students are added or removed, upload the new `accounts.js` again.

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

The teacher page shows every student's last play time, minutes practised, questions answered, % right, **level in each topic** (colour-coded), lands and bosses, and **who needs help with what**. It refreshes every minute and can download a CSV. The Sheet's **Progress** tab has the same data.

- Students see **☁️ ✓** at the top when their progress is saved to the class.
- If you give a student a **new passcode**, delete their row in the Sheet's **Saves** tab, or their cloud save stays locked to the old passcode.
- If you change the Apps Script later, use **Deploy → Manage deployments → ✏ Edit → New version** so the URL stays the same.

## Good to know

- Without the teacher sync, progress is saved in the browser on each device, so a student who switches computers starts fresh.
- The 3D graphics load from the internet (three.js), so the game needs a connection.
- The login keeps the game for your class, but it's a website with no server, so it's not bank-level security.
