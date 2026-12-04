# Questlings 🥚

A giant 3D learning world for a whole school year: an open sea full of islands, maths that adapts to each student, pets, outfits, guardians, monthly events, a class message board, and other explorers sailing around with you.

- **An open sea.** Hatchery Plaza is in the middle; each grade's **home island** (guide + grade boss) lies far out at sea, with its **topic islands** scattered around it. Walk off any beach and you hop into a boat ⛵.
- **🏘️ The village:** Hatchery Plaza is now a big island with two rings of village around it: 18 villagers (baker, gardener, fisher, blacksmith, librarian, beekeeper, musician, inventor, doctor, farmer, chef, painter, tailor, astronomer, toymaker, carpenter, potter, ranger), each with a unique house, a backyard for their job, and a home inside with its own wallpaper and furniture. Walk up to anyone and press 💬 Talk; each villager has a daily question (+30 💎 and a friendship heart).
- **🕳️ Bigger caves with moods:** ✨ party caves (glowing floors, bounce mushrooms), 🕸️ creepy caves (dark, cobwebs, bats, glowing eyes) and 👹 prank-monster caves (answer a question to get in; a wrong answer gets a friendly cartoon BOO! prank). 🎣 You can also fish from your boat anywhere: stop sailing and press Cast. The village has bounce mushrooms and a big zipline tower.
- **⚓ Ships:** bigger boats and docks (with ships moored at them), and a Shipyard on the plaza: rubber duck, sailing yacht, pirate ship, Viking longship, speedboat (up to 80% faster) and a secret golden yacht. Other players see your ship.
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
- **📬 Messages** (needs class logins + the Google Sheet): students read the teacher's 📢 announcements and write privately to the teacher; the teacher replies from `teacher.html`. Students can't message each other (no class board, no messages to classmates), and the Google Sheet refuses them too.
- **⚙️ Settings:** nickname, sound, moves (jump, double-jump flip, landing dust, dance style, trail, 📸 photo), graphics (quality, shadows, effects, day/night, rain and snow, camera distance), world (map, other explorers and their nicknames, plaza movement, simple screen, help line, message pop-ups), caves (scary or silly prank monsters, prank caves on/off, brighter creepy caves), bag (sorting, ask before using), mobile controls and text size. **🛠️ Advanced:** field of view, view distance, camera follow, how many explorers are drawn, FPS counter.
- **Moves:** **Space** jumps (⤴️ on phones). **🤸 Stunts:** press again in the air to flip (hold forward = front flip, back = backflip, left/right = side flip, nothing = tornado spin), a 3rd time for a 💥 ground pound; run + jump = long jump; jump on a bounce mushroom = mega bounce. Landing 2+ stunts in one jump is a combo. Stunts give 1 💎 each (up to 30 a day) and count toward the 🤸 trophy. Other explorers see your stunts, **9** dances (party, robot, super spin or the wave, with music; pets dance too), **P** saves a photo.
- **🏝️ Bigger topic islands** (about 40% wider) with more hills and scenery, and **🦈 sea monsters** (sharks, octopuses, crocodiles, jellyfish, a grumpy whale…) swimming around every island. They chase your boat; answer their question right and they swim away (+5 💎), get it wrong and they splash your boat back. "Sail past" always works and gives you a few seconds to reach the shore.
- **🎭 Mods:** every hour the game turns into a different book or movie world (with the normal game now and then); the teacher can switch one on in `teacher.html` (🎭 Mods). Each mod has landmarks in the village, its own sea monsters, a quest and items you can only get while it's on (you keep them forever):
  - **💍 Lord of the Rings:** Minas Tirith, Bag End, Mount Doom, Barad-dûr with the Eye. Quest: find the One Ring, throw it into Mount Doom → 🏹 Legolas's bow. Items: Sting, Gandalf's staff, Elven cloak of Lórien.
  - **⚡ Harry Potter:** Hogwarts, Quidditch hoops, Hagrid's hut, floating candles. Quest: catch the Golden Snitch (jump!) → 🧹 Firebolt broomstick. Items: Elder Wand, Gryffindor scarf, Sorting Hat.
  - **🌌 Star Wars:** an X-wing, the Millennium Falcon, the Death Star in the sky. Quest: find 3 parts of the Death Star plans, give them to the X-wing pilot → ⚔️ Lightsaber. Item: Jedi robe.
  - **🦖 Jurassic Park:** the park gate, a hatchery lab, a roaring T. rex and a Brachiosaurus. Quest: rescue 5 dinosaur eggs → 🤠 Park ranger hat. Item: Amber cane.
  - **🎩 Alice in Wonderland:** giant mushrooms, the Mad Hatter's tea party, card soldiers. Quest: catch the White Rabbit → 🎩 Mad Hatter's hat. Item: White Rabbit's pocket watch.
  - **And 25 more**, each with 3 landmarks, floating effects, 6 sea monsters, a quest and 2 items (most with a ride): 🦁 The Lion King, ❄️ Frozen, 🧸 Toy Story, 🐠 Finding Nemo, 🕷️ Spider-Man, 🦸 Avengers, 🏴‍☠️ Pirates of the Caribbean, 🍫 Charlie and the Chocolate Factory, 🧜 The Little Mermaid, 🐉 How to Train Your Dragon, 🌪️ The Wizard of Oz, 🐻 The Jungle Book, 🏎️ Cars, 🧅 Shrek, 🤖 WALL-E, 🐼 Kung Fu Panda, 🦣 Ice Age, 🧚 Peter Pan, ⏰ Back to the Future, 🌲 Narnia, 🐻 Paddington, 👽 E.T., 🎈 Up, 🐭 Ratatouille, 🦇 Batman. All 30 take turns, one per hour (with the normal game every few hours).
  - **Mods reach the whole world**, not just the village: themed props stand on every island (about 340 in all), the mod's floating effects (snow, bubbles, bats, stars…) follow you wherever you go, and the sea changes colour (a chocolate sea for the Chocolate Factory, icy for Frozen, dark for Batman…).
  - They are non-commercial fan tributes: names and story ideas only, no text, pictures or music from the books or films.
- **👕 Style:** 20 hairstyles (long wavy, bangs, bob, braids, space buns, top knot, locs, mullet, buzz cut, side swoop…), 8 tops (T-shirt, tank top, hoodie, open jacket, sweater, suit & tie, dress, knight armor) and 3 bottoms (pants, shorts, skirt), on top of colours, patterns, hats, glasses, back items and things to hold.
- **💍 Sky rings:** 40 golden rings float high above the village and the sea. Fly through them on a flying ride for gems; chain them within 4 seconds for a combo. They come back every day. **R** = barrel roll on any ride.
- **🛏️ Beds:** every villager's house has a bed you can climb into, and there's a 🛏️ Nap garden with 3 beds in the village. Sleep in a bed and keep still to dream.
- **🏡 My house:** a cottage door in the village leads to your own room. 🛠️ Decorate it: buy furniture with gems (sofa, TV, fish tank, piano, giant teddy, trophy shelf, robot friend…) and choose where each thing goes. Your own 🛏️ bed is there too.
- **🎆 Fireworks** (F or 🎆): launch a firework that bursts in colour; other explorers see it. **🤳 Selfie** (K): the camera turns round to face you and saves a photo. **💃 3 more dances:** disco, the floss and the chicken dance.
- **🐾 Pet tricks** (T): your pets spin, jump, backflip, dance, roll over or sparkle. **🎪 Pet talent show** in the village: pick 3 tricks, three judges score your act (gems once a day).
- **🤿 Diving:** at sea, press **B** (or 🤿) to dive under the waves: fish, coral and sunken 🧰 treasure (+6 💎, up to 12 a day). You have 40 seconds of 🫧 air.
- **🌈 Rainbows:** after it rains, a rainbow appears over an island for a few minutes. Find the pot of gold at its foot for +30 💎.
- **🌙 Night creatures:** at night, fireflies float around you and shy night animals (owl, fox, hedgehog, frog…) come out. Walk up to them to make friends and fill your night book.
- **🏰 Maths dungeon:** a new dungeon every day (the same for everyone): 7 rooms of doors, traps, key chests and bats, then a boss (3 right in a row). 3 hearts, a timer, gems once a day, and a board of today's fastest runs (by nickname).
- **🍋 Lemonade stand:** serve 6 customers and give the right change (cents for younger grades, dollars and cents from Grade 3). Gems for right answers, up to 12 a day.
- **🏁 Class races:** step on the 🏁 pad to start a race; everyone online gets 10 seconds to join, then you race through 10 gates around the ring road. A podium shows everyone's times.
- **🐲 Raid boss:** every hour from :30 to :40 a giant boss lands on the plaza. Everyone answers questions together to bring its health down (it gets stronger when more explorers are online); everyone who helped gets +30 💎.
- **👀 Hide & seek:** step on the 👀 pad to be the seeker. Everyone gets 20 seconds to hide, then you have 2 minutes to find them (+3 💎 for the seeker and the one found).
- **❄️ Snowball fights** (G or ❄️) in the Frozen, Ice Age and Narnia mods or when it snows: hit other explorers for a SPLAT.
- **🎣 Fishing contest:** every catch has a size; the 5 biggest catches of the day are shown when you fish.
- **🌙 Dreamland:** sleep for 6 seconds and you dream yourself into a cloud world with a rainbow, a giant moon, bouncy pink clouds, 12 ⭐ dream stars to collect (+2 💎 each, once a day), sheep to count and floating dream friends. Press **N** or 😴 to wake up where you fell asleep.
- **😴 Sleep:** tap 😴 (or press **N**) to lie down anywhere, with 💤 and a lullaby; moving wakes you up. A 15-second nap once a day gives pets +5 XP and eggs +1 warmth. Other explorers see you sleeping.
- **🛹 Rides:** a free 🛴 Scooter and a 🪂 Glider (flies, 150 💎) any time, plus mod rides (250 💎, flying ones 350 💎, only sold during their mod but kept forever): 🧹 Firebolt broomstick (win it by catching the Golden Snitch), 🦅 Great Eagle, 🚀 X-wing, 🏍️ Speeder bike, 🚙 Park jeep, ☕ Spinning teacup. Pick one in the 👕 Wardrobe (🛹 Rides) and press **V** to hop on and off. Rides are faster than walking. Flying rides (broom, eagle, X-wing, dragon, balloon…) really fly: hold **Space** or **Q** (or ⬆️) to climb up to 70 high, **C** or **Z** (or ⬇️) to come down (the ride button shows your height); up high you fly over houses and trees, the camera follows you, and ground spots and sea monsters leave you alone. Other explorers see your ride.
- **✋ Nothing pops up by itself:** walking onto a challenge, lesson, cave, shop, troll bridge, cannon or well shows a ✋ button (or press **E**); you start it when you want, and every challenge has a way out again (Not now, Leave it for now, Sail past, ✕). Ziplines, bounce mushrooms, doors and lookouts still work straight away.
- **🎪 Village fun:** 🎈 balloons float around the village; jump into them to pop them (🌟 golden ones are worth more). 🐔 Chase the runaway chickens and bring them back to the coop. 🪩 Dance (key 9) on the disco floor for a dance party. ⛲ One free wish a day at the wishing well (gems, pet XP, egg warmth or a supply, plus a hint about the duck). 🦆 A golden duck hides somewhere new every day: it quacks when you're close. Daily limits stop endless gem farming.
- **🧌 Troll bridges:** a broken bridge (posts, ropes, loose planks) leads to each treasure islet, and a 🔮 magic wall stops boats from sailing round it, until you fix the bridge. Grumble the troll asks 3 riddles; each right answer drops a plank, no mistakes earns a ⭐ bonus, then the bridge builds itself and has 💎 gems to grab on the way across. A 💥 cannon on the islet fires you through the air back to the island.
- **Wardrobe:** 77 items: hats, glasses, back items, things to hold, and walking trails. Many are earned by learning (beat guardians, find treasures, streaks).
- **Multiplayer:** everyone shares one world; no chat, emotes only (9 = dance). Players type a nickname (or build one from word + animal buttons) when they first log in, and can change it in ⚙️ Settings.

Controls: click/tap the ground to walk (or WASD / arrow keys, Shift to run/sail faster), scroll to zoom. On phones and tablets use the joystick. Walk into a glowing spot to start a challenge. Tap the round map (or press M) for the whole sea, then tap a grade to sail straight there. Keys 1–9 and 0 or the 😀 button send emotes (9 = dance).

## Student logins (usernames)

Every student gets a **random username** like `sunny.otter` and a **passcode** like `maple-otter-42`, so no real names are on the cards or in the game:

```bash
python make-codes.py --random 20            # 20 more cards
python make-codes.py --fresh --random 60 --teacher "teacher.owl"   # start over: old logins and progress are left behind
```

Open **`codes-PRIVATE.html`** and print it (Ctrl+P) to get cut-out login cards; the teacher's card comes first. Hand out any card to anyone: the cards don't belong to a particular person until someone uses one. `codes-PRIVATE.csv` has the same list, with room to note who got which card.

| Command | What it does |
|---|---|
| `python make-codes.py --names "Mia Rodriguez, Leo Chen"` | add students |
| `python make-codes.py --newcode "Leo Chen"` | new passcode (old one stops working) |
| `python make-codes.py --remove "Leo Chen"` | remove a student |
| `python make-codes.py --guest on` | also allow "Play as guest" |
| `python make-codes.py --list` | show everyone + passcodes |
| `python make-codes.py --passcodes off` / `on` | username only / username + passcode |
| `python make-codes.py --teacher "teacher.owl"` | this username (with the passcode on its card) opens the teacher view |

- **`accounts.js`** goes on GitHub. It has **no readable names or passcodes**, only scrambled hashes, so the class list stays private even though the site is public.
- **`codes-PRIVATE.csv` / `codes-PRIVATE.html`** stay on your computer. `.gitignore` blocks them from being uploaded.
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
- **Nicknames.** Players choose their own nickname (the picker says not to use a real name). Typed nicknames must be 2–16 letters, numbers and spaces with at most 3 digits, and a rude-word filter checks them in the game and again on the server; a nickname that fails gets a random one like "Brave Otter". The server sees the username only to stop the same login playing in two places at once, and never shows it to anyone.
- **Passcodes are on.** Logging in needs the username and the passcode from the student's card.
- The server only accepts positions, outfit items from the wardrobe list, real pet names, and emote numbers. Anything else is thrown away. Floods get disconnected.
- Only the game's own website can connect (`ALLOWED_ORIGINS`), up to `MAX_PLAYERS` (400) at once. Nothing is stored.
- On Render's free plan the server sleeps after 15 minutes without players; the first player to arrive waits ~30–60 seconds while it wakes up (the game keeps working meanwhile).

To test locally: `cd server && npm install && node server.js`, then open the game with `?server=ws://localhost:8080` at the end of its address.

## Teacher view + saves that follow students (optional, ~10 minutes, free)

This uses a Google Sheet that the **teacher owns**. Each student's game sends its progress there, and saves then follow the student to any computer.

1. Make a new Google Sheet (e.g. "Questlings – Class 5B"). Open **Extensions → Apps Script**.
2. Delete what's there, paste in everything from `google-sheet-sync.gs`, and put the passcodes from the 👩‍🏫 Teacher cards into `TEACHER_KEYS = ['CHANGE-ME']` (for example `['maple-otter-42', 'sunny-fox-17']`). Click 💾 Save. The teacher then just logs in to the game with a Teacher card and the teacher view opens by itself.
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
- **Google Sheet (teacher view):** the Apps Script changed (spawned islands + message center). Paste the new `google-sheet-sync.gs`, keep your `TEACHER_KEYS` (the Teacher card passcodes), then **Deploy → Manage deployments → ✏ Edit → New version → Deploy**. The old "closed islands" setting is replaced: pick islands again in `teacher.html` (until then every grade shows its default 6).

## Good to know

- Without the teacher sync, progress is saved in the browser on each device, so a student who switches computers starts fresh.
- The 3D graphics load from the internet (three.js), so the game needs a connection.
- The login keeps the game for your class, but it's a website with no server, so it's not bank-level security.
