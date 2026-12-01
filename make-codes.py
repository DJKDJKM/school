"""Make student logins for Questlings: usernames (+ optional easy-to-type passcodes like maple-otter-42).

Writes next to this script:
  accounts.js              PUBLIC: upload to GitHub. Holds only scrambled (hashed) names + passcodes,
                           so nobody can read your class list or the codes from the website.
  codes-PRIVATE.csv        SECRET: names + passcodes (opens in Excel / Google Sheets).
  codes-PRIVATE.html       SECRET: printable cut-out login cards. Open it and press Ctrl+P.
  (both PRIVATE files are blocked from GitHub by .gitignore)

Examples:
  python make-codes.py --roster names.txt          # one name per line
  python make-codes.py --names "Mia Rodriguez, Leo Chen"
  python make-codes.py --newcode "Leo Chen"        # new passcode (old one stops working)
  python make-codes.py --remove "Leo Chen"         # Leo can't log in any more
  python make-codes.py --url https://you.github.io/questlings/   # printed on the cards
  python make-codes.py --guest on                  # also allow "Play as guest"
  python make-codes.py --sync https://script.google.com/macros/s/.../exec   # teacher view + cloud saves
  python make-codes.py --list                      # show everyone + passcodes
  python make-codes.py --passcodes off             # log in with the username only (no passcodes)
  python make-codes.py --teacher "teacher.owl"      # this username opens the teacher view instead of the game
  python make-codes.py --classgrades 6               # anyone who picks Grade 6 is in the class (messages, saves, leaderboard)
  python make-codes.py --setgrade 6 "sunny.otter, brave.fox"   # these students are in Grade 6 (K = Kindergarten, none = clear);
                                                   # once any grades are set, only those students use the class Google Sheet
  python make-codes.py --passcodes on              # give everyone a passcode again
  python make-codes.py --nocard "my.login"         # keep a private login off the printable cards (still in the CSV)
  python make-codes.py --random 20                 # add 20 random usernames like sunny.otter (no real names on the cards)
  python make-codes.py --fresh --random 60 --teacher "teacher.owl"   # START OVER: every old login stops working,
                                                   # everyone starts the game from scratch, 60 new random cards + a teacher card
After adding or removing students, upload the new accounts.js to GitHub.
"""
import argparse, csv, hashlib, html, json, os, re, secrets, unicodedata

HERE = os.path.dirname(os.path.abspath(__file__))
ACC = os.path.join(HERE, "accounts.js")
CSV = os.path.join(HERE, "codes-PRIVATE.csv")
CARDS = os.path.join(HERE, "codes-PRIVATE.html")
WORDS1 = """amber apple aqua autumn berry blue bold brave breezy bright bubbly calm candy cherry clever cloud cocoa
comet cool cosmic cozy crystal daisy dizzy dream ember fancy fern fizzy frosty funny fuzzy gentle ginger glow golden
happy honey icy jolly jumbo kind lemon lucky magic maple mango merry minty misty noble ocean olive orbit peach pebble
pepper pixel plum polar purple quick rainy rocket rosy ruby rusty sandy shiny silly silver sky snowy solar sparkly
speedy starry sunny super swift tidy tiny turbo velvet violet wavy windy witty zesty zippy""".split()
WORDS2 = """badger bear beaver bee bunny camel cat cheetah chick crab crow deer dingo dolphin dragon duck eagle falcon
ferret finch fox frog gecko giraffe goat goose gopher hamster hare hedgehog heron hippo horse husky iguana jaguar kitten
koala lemur lion llama lynx mole moose mouse narwhal newt octopus otter owl panda parrot penguin pony puffin puppy
rabbit raccoon raven robin salmon seal shark sloth snail sparrow squid swan tiger toucan turtle unicorn walrus whale
wolf wombat yak yeti zebra""".split()


def norm_name(n):
    return " ".join(unicodedata.normalize("NFC", n).split()).lower()


def norm_code(c):
    return re.sub(r"[^a-z0-9]", "", c.lower())


def nice(n):
    return " ".join(w[:1].upper() + w[1:] for w in n.split())


def sha(s):
    return hashlib.sha256(s.encode()).hexdigest()


def name_id(salt, name):
    return sha(f"{salt}:name:{norm_name(name)}")


def code_hash(salt, name, code):
    return sha(f"{salt}:{norm_name(name)}:{norm_code(code)}")


def new_code(taken):
    while True:
        c = f"{secrets.choice(WORDS1)}-{secrets.choice(WORDS2)}-{secrets.randbelow(90) + 10}"
        if c not in taken:
            return c


def load():
    data = {"salt": secrets.token_hex(16), "guest": False, "url": "", "sync": "", "nopass": False, "users": {}}
    if os.path.exists(ACC):
        m = re.search(r"/\*JSON\*/(.*)/\*END\*/", open(ACC, encoding="utf-8").read(), re.S)
        if m:
            data.update(json.loads(m.group(1)))
    people = {}  # normalized name -> (display name, passcode)
    if os.path.exists(CSV):
        with open(CSV, newline="", encoding="utf-8") as f:
            for row in csv.DictReader(f):
                people[norm_name(row["name"])] = (row["name"], row["passcode"])
    return data, people


def save(data, people):
    with open(ACC, "w", encoding="utf-8") as f:
        f.write("// Made by make-codes.py. Safe to publish: names and passcodes are stored only as salted hashes.\n")
        f.write("window.QUEST_ACCOUNTS=/*JSON*/" + json.dumps(data, indent=1) + "/*END*/;\n")
    teach = set(data.get("teachers", []))
    is_t = lambda n: name_id(data["salt"], n) in teach
    rows = sorted(people.values(), key=lambda r: (not is_t(r[0]), r[0].lower()))  # teacher card first
    hidden = set(data.get("nocard", []))
    printed = [r for r in rows if name_id(data["salt"], r[0]) not in hidden]  # private logins stay off the print page
    with open(CSV, "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(["name", "passcode"])
        w.writerows(rows)
    link = html.escape(data.get("url") or "(ask your teacher for the link)")
    cards = "".join(
        f'<div class="card"><div class="t">🥚 Questlings{" · 👩‍🏫 Teacher" if is_t(n) else ""}</div><div class="l">Username</div><div class="v">{html.escape(n)}</div>'
        + (f'<div class="l">Passcode</div><div class="v code">{html.escape(c)}</div>' if c else '') + f'<div class="u">{link}</div></div>'
        for n, c in printed)
    with open(CARDS, "w", encoding="utf-8") as f:
        f.write(f"""<!doctype html><meta charset="utf-8"><title>Questlings login cards (PRIVATE)</title>
<style>body{{font-family:system-ui,sans-serif;margin:16px}}.grid{{display:grid;grid-template-columns:repeat(3,1fr);gap:0}}
.card{{border:1px dashed #999;padding:14px;break-inside:avoid}}.t{{font-weight:700;color:#7b5cff;font-size:18px;margin-bottom:6px}}
.l{{font-size:11px;color:#777;text-transform:uppercase;letter-spacing:1px}}.v{{font-size:18px;font-weight:600;margin-bottom:6px}}
.code{{font-family:monospace;font-size:20px}}.u{{font-size:11px;color:#555;word-break:break-all}}
@media print{{.no{{display:none}}}}</style>
<p class="no"><b>Print this page (Ctrl+P), cut out the cards and hand them out.</b> Keep this file private.</p>
<div class="grid">{cards}</div>""")


def main():
    ap = argparse.ArgumentParser(description="Make student logins for Questlings.")
    ap.add_argument("--roster", help="text file with one student name per line")
    ap.add_argument("--names", help="comma-separated student names")
    ap.add_argument("--remove", help="comma-separated names to remove")
    ap.add_argument("--newcode", help="comma-separated names that get a new passcode")
    ap.add_argument("--url", help="the game's web address, printed on the cards")
    ap.add_argument("--guest", choices=["on", "off"], help="allow 'Play as guest'")
    ap.add_argument("--sync", help="Google Apps Script web app address (teacher view + cloud saves); \"\" turns it off")
    ap.add_argument("--list", action="store_true", help="print everyone and their passcodes")
    ap.add_argument("--passcodes", choices=["on", "off"], help="off = log in with the username only")
    ap.add_argument("--classgrades", help="the class's grades, e.g. \"6\": anyone in them uses the class Google Sheet (\"\" = everyone)")
    ap.add_argument("--setgrade", nargs=2, metavar=("GRADE", "NAMES"), help="put students in a grade: 1-8, K, or none")
    ap.add_argument("--random", type=int, help="add this many random usernames like sunny.otter")
    ap.add_argument("--fresh", action="store_true", help="start over: remove every login (new salt), so everyone starts from scratch")
    ap.add_argument("--nocard", help="comma-separated usernames left off the printable cards (still in the CSV)")
    ap.add_argument("--teacher", help="comma-separated teacher usernames: they open the teacher view (\"\" = none)")
    a = ap.parse_args()

    data, people = load()
    if a.fresh:  # a new salt changes every player id, so every old login and every old save is left behind
        data.update(salt=secrets.token_hex(16), users={}, grades={}, teachers=[])
        people = {}
        print("  fresh start: every old login was removed")
    salt = data["salt"]
    taken = {c for _, c in people.values()}
    changed = []
    if a.passcodes:
        data["nopass"] = a.passcodes == "off"
        for key, (n, c) in list(people.items()):  # switch everyone over
            code = "" if data["nopass"] else (c or new_code(taken))
            taken.add(code)
            data["users"][name_id(salt, n)] = code_hash(salt, n, code)
            people[key] = (n, code)
            changed.append(key)
    nopass = data.get("nopass", False)

    def split(s):
        return [x.strip() for x in (s or "").split(",") if x.strip()]

    to_add = split(a.names)
    for _ in range(a.random or 0):
        while True:
            name = f"{secrets.choice(WORDS1)}.{secrets.choice(WORDS2)}"
            if norm_name(name) not in people and name not in to_add:
                break
        to_add.append(name)
    if a.roster:
        with open(a.roster, encoding="utf-8-sig") as f:
            to_add += [ln.strip() for ln in f if ln.strip() and not ln.startswith("#")]
    for name in to_add:
        key = norm_name(name)
        if not re.fullmatch(r"[^\W\d_][\w .'-]{0,39}", name.strip()):
            print(f"  skipped '{name}': use letters, spaces, - or ' (max 40 characters)")
        elif key == "guest" or name_id(salt, name) in data["users"]:
            print(f"  skipped '{name}': already on the list")
        else:
            code = "" if nopass else new_code(taken)
            taken.add(code)
            data["users"][name_id(salt, name)] = code_hash(salt, name, code)
            people[key] = (name if re.fullmatch(r"[a-z]+\.[a-z]+", name) else nice(name), code)
            changed.append(key)
    for name in split(a.remove):
        nid = name_id(salt, name)
        if nid in data["users"]:
            del data["users"][nid]
            data.get("grades", {}).pop(nid, None)
            people.pop(norm_name(name), None)
            print(f"  removed {nice(name)}")
        else:
            print(f"  nobody called '{name}'")
    for name in split(a.newcode):
        nid, key = name_id(salt, name), norm_name(name)
        if nid in data["users"] and nopass:
            print(f"  '{name}': passcodes are off (turn them on with --passcodes on)")
        elif nid in data["users"]:
            code = new_code(taken)
            taken.add(code)
            data["users"][nid] = code_hash(salt, name, code)
            people[key] = (people.get(key, (nice(name),))[0], code)
            changed.append(key)
        else:
            print(f"  nobody called '{name}'")
    if a.setgrade:
        g = a.setgrade[0].strip().upper()
        grades = data.setdefault("grades", {})
        for name in split(a.setgrade[1]):
            nid = name_id(salt, name)
            if nid not in data["users"]:
                print(f"  nobody called '{name}'")
            elif g == "NONE":
                grades.pop(nid, None)
            elif g == "K" or g.isdigit() and 1 <= int(g) <= 8:
                grades[nid] = 9 if g == "K" else int(g)
            else:
                print("  --setgrade: use 1-8, K or none"); break
        print(f"  {len(grades)} students have a set grade")
    if a.classgrades is not None:
        cg = [9 if g.upper() == "K" else int(g) for g in split(a.classgrades)]
        if cg:
            data["classGrades"] = cg
        else:
            data.pop("classGrades", None)
        print(f"  class grades: {cg or 'everyone'}")
    if a.nocard is not None:
        data["nocard"] = [name_id(salt, n) for n in split(a.nocard)]
        print(f"  left off the printable cards: {', '.join(split(a.nocard)) or 'none'}")
    if a.teacher is not None:
        data["teachers"] = [name_id(salt, n) for n in split(a.teacher)]
        for n in split(a.teacher):  # the teacher logs in with a passcode as well
            if name_id(salt, n) not in data["users"]:
                code = "" if nopass else new_code(taken)
                taken.add(code)
                data["users"][name_id(salt, n)] = code_hash(salt, n, code)
                people[norm_name(n)] = (n, code)
                changed.append(norm_name(n))
        print(f"  teacher usernames: {', '.join(split(a.teacher)) or 'none'}")
    if a.url is not None:
        data["url"] = a.url
    if a.sync is not None:
        data["sync"] = a.sync.strip()
    if a.guest:
        data["guest"] = a.guest == "on"

    save(data, people)
    show = sorted(people) if a.list else changed
    if show:
        print(f"\n  {'USERNAME':<28}{'' if nopass else 'PASSCODE'}")
        for k in show:
            n, c = people[k]
            print(f"  {n:<28}{c}")
    print(f"\n  {len(data['users'])} students, passcodes {'OFF (username only)' if data.get('nopass') else 'ON'}, guest play {'ON' if data['guest'] else 'OFF'}, "
          f"teacher view {'ON' if data.get('sync') else 'OFF'}, {len(data.get('teachers', []))} teacher login(s).")
    print("  Printable cards: codes-PRIVATE.html   List: codes-PRIVATE.csv   (keep both private)")
    print("  Upload the new accounts.js to GitHub so the website knows about the changes.")


if __name__ == "__main__":
    main()
