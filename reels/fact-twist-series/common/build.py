# python3 common/build.py NN  -> factNN/{timeline.js, audio.wav, cfg.js, cfg.json, film.html}
# Reads factNN/asr/take.json + narration-elevenlabs.md; finds the twist, screams, throws, sign, explore, flip and bye times.
import json, os, re, subprocess, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
N = int(sys.argv[1]); D = os.path.join(ROOT, "fact%02d" % N)

# ---------- per-reel content: phone vision + plan, intro sounds ----------
PLANS = {
 2: ("Hit every goal on my list", "Today: 1 goal, 1 step", [["Pick the 3 that matter", ["Cross off the rest", "Write why each matters"]], ["Plan the first month", ["One step per week", "Put it in the calendar"]], ["Check in every Sunday", ["Mark done or waited", "Adjust next week"]]]),
 3: ("Have a real five-year plan", "Today: write year 1", [["Picture year five", ["Where you live", "What you do daily"]], ["Work back to year one", ["3 milestones", "1 skill to learn"]], ["This month", ["First small step", "Tell one person"]]]),
 4: ("Grow my side hustle", "Today: 1 hour on it", [["Wake it back up", ["List what's half-done", "Pick one offer"]], ["First paying customer", ["Message 5 people", "Post it once a week"]], ["Make it steady", ["Same 2 slots a week", "Track every sale"]]]),
 5: ("Work out 4 days a week", "Today: workout #2", [["Show up, not show off", ["20 min is enough", "Lay out clothes tonight"]], ["Build the habit", ["Same days each week", "Log every session"]], ["Level up", ["Add 1 new exercise", "Test yourself in May"]]]),
 6: ("Travel to 10 countries", "Today: open a travel fund", [["Fund it", ["Save a fixed amount monthly", "Cut one expense"]], ["First trip", ["Pick a country", "Book the dates"]], ["Keep going", ["One new country a year", "Plan the next on the flight"]]]),
 7: ("Buy my own house", "Today: check my savings", [["Know the number", ["Price of the house", "Down payment needed"]], ["Save for it", ["Auto-transfer monthly", "Side income to savings"]], ["Get ready", ["Fix credit score", "Talk to a bank"]]]),
 8: ("Build a real emergency fund", "Today: open the account", [["Know your month", ["Add up fixed costs", "That's month 1"]], ["Save 3 months", ["Auto-save on payday", "No-spend weekends"]], ["Make it 6", ["Bonus goes in", "Don't touch it"]]]),
 9: ("Launch my own business", "Today: write the idea down", [["Pick the idea", ["Who it's for", "What problem it solves"]], ["Test it small", ["Talk to 10 people", "Sell one before building"]], ["Launch", ["Set a date", "Tell everyone"]]]),
 10: ("Start my YouTube channel", "Today: script video 1", [["First video", ["Pick 1 topic", "Record on your phone"]], ["Keep posting", ["1 video a week", "Same day, same time"]], ["Grow it", ["Study your top video", "Reply to every comment"]]]),
 11: ("Write my first book", "Today: write 1 page", [["Start the draft", ["Outline 10 chapters", "1 page a day"]], ["Finish the draft", ["Don't edit yet", "Track your pages"]], ["Make it real", ["Edit chapter by chapter", "Find 3 readers"]]]),
 12: ("Run my first 10K", "Today: walk-run 20 min", [["Get moving", ["Walk-run 3x a week", "Buy proper shoes"]], ["Build to 5K", ["Add 5 min a week", "One long run Sunday"]], ["Race day", ["Sign up for a 10K", "Easy week before"]]]),
 13: ("Go full-time on my startup", "Today: 1 hour before work", [["Prove it works", ["Get 10 paying users", "Track revenue weekly"]], ["Build a runway", ["Save 6 months of costs", "Cut what you don't need"]], ["Make the jump", ["Pick a quit date", "Tell your manager"]]]),
 14: ("Learn to play guitar", "Today: practice 15 min", [["Learn the basics", ["4 chords", "15 minutes a day"]], ["Play one full song", ["Pick a song you love", "Record yourself"]], ["Play for someone", ["Learn 5 songs", "Play at a get-together"]]]),
}
INTRO_SFX = {  # [time (s, or "pivot"), sfx name, gain]
 2: [[.6, "woodthud", .12], [1.2, "woodthud", .12], [1.8, "woodthud", .12], [2.4, "woodthud", .12], ["pivot", "bubble", .12]],
 3: [[.3, "pop", .08], ["pivot", "shimmer", .14], ["pivot", "wind", .08]],
 4: [[.4, "shimmer", .06], [2.0, "shimmer", .06], ["pivot", "bubble", .08]],
 5: [[.5, "objfall", .2], [.55, "woodthud", .18], ["pivot", "heartbeat", .12]],
 6: [[.2, "shimmer", .08], ["pivot", "wind", .1]],
 7: [[.2, "bubble", .1], [1.5, "bubble", .08], [3.0, "bubble", .08], ["pivot", "spell", .1]],
 8: [[1.0, "pop", .14], [1.4, "pop", .14], [1.8, "pop", .14], [2.2, "pop", .14], ["pivot", "pop", .14]],
 9: [[.3, "wind", .08], ["pivot", "shimmer", .1]],
 10: [[.3, "heartbeat", .14], [2.3, "heartbeat", .14], ["pivot", "heartbeat", .16]],
 11: [[.8, "subdrop", .12], ["pivot", "subdrop", .14]],
 12: [[1.2, "woodthud", .3], [1.25, "impact", .15], ["pivot", "pop", .1]],
 13: [[.3, "clock", .1], ["pivot", "clock", .1]],
 14: [[.6, "breathing", .1], ["pivot", "pop", .1]],
}

# ---------- narration + transcript ----------
nar = open(os.path.join(ROOT, "narration-elevenlabs.md")).read()
sec = re.split(r"\n## ", nar)[N].split("\n")
calm = [l for l in sec if l.startswith("[calm]")][0][len("[calm] "):]
n_calm = len(calm.split())
subprocess.run([sys.executable, os.path.join(ROOT, "..", "choices-series", "engine", "timeline.py"), D, "0", "0.9"], check=True)
TLd = json.loads(open(os.path.join(D, "timeline.js")).read()[9:-2]); W = TLd["words"]
def norm(w):
    if re.match(r"^(dem[a-z]*|d'?amou?r|dimyor|dmyor|dmeyer|damor|dmior|dymer)([.,!?]*)$", w, re.I): return "Dmyor" + re.sub(r"[A-Za-z']", "", w)
    return w
W = [[norm(w[0]), w[1], w[2]] for w in W]
for i in range(len(W) - 1):
    if W[i + 1][0].startswith('.com') and not W[i][0].startswith('Dmyor'): W[i][0] = 'Dmyor'
TWIST = round(W[n_calm][1] - .04, 2)
low = lambda w: w[0].lower().strip(".,!?")
pivot = next(W[i][1] for i in range(n_calm - 1, 0, -1) if low(W[i]).startswith("what") or low(W[i]) == "it's")
def find(pred, after=0):
    for w in W:
        if w[1] >= after and pred(w): return w
    return None
okay = find(lambda w: low(w).startswith("okay"), TWIST); BYE = round(okay[1] - .04, 2) if okay else round(W[-1][1] - 1.0, 2)
dm = find(lambda w: w[0].startswith("Dmyor"), TWIST); SIGN = round(dm[1] - .06, 2)
oh = find(lambda w: low(w) == "oh", TWIST) or find(lambda w: low(w) == "post", TWIST); EXPLORE = round(oh[1] - (.15 if low(oh) == "oh" else .6), 2)
fe = find(lambda w: low(w).startswith("forever"), TWIST); FLIP = round(min(fe[1] if fe else 99, BYE - .85), 2)
TOT = TLd["total"]

# ---------- loudness: screams the transcript missed ----------
import soundfile as sf
x, sr = sf.read(os.path.join(D, "audio.wav")); h = int(.05 * sr)
db = np.array([20 * np.log10(np.sqrt(np.mean(x[i:i + h] ** 2)) + 1e-9) for i in range(0, len(x) - h, h)])
def inword(t): return any(w[1] - .05 <= t <= w[2] + .05 for w in W)
loud, t = [], TWIST + .5
while t < BYE - .3:
    if db[int(t / .05)] > -16 and not inword(t): loud.append(round(t, 2))
    t += .05
SCREAMS = []
for t0 in loud:
    if SCREAMS and t0 - SCREAMS[-1][1] <= .25: SCREAMS[-1][1] = t0 + .05
    else: SCREAMS.append([t0, t0 + .05])
SCREAMS = [[round(a - .1, 2), round(max(b + .1, a + .7), 2)] for a, b in SCREAMS if b - a >= .3 and a < FLIP - .8]
MG = []
for sc in SCREAMS:
    if MG and sc[0] <= MG[-1][1] + .1: MG[-1][1] = max(MG[-1][1], sc[1])
    else: MG.append(sc)
SCREAMS = MG

# ---------- throws on the loudest stressed words ----------
def peak(w): return db[int(w[1] / .05):int(w[2] / .05) + 1].max()
cands = [w for w in W if TWIST + 1.45 <= w[1] <= FLIP - .75 and not w[0].startswith("Dmyor") and not w[0].startswith(".")
         and not (SIGN - .5 <= w[1] <= SIGN + .7) and not any(a - .45 <= w[1] <= b + .25 for a, b in SCREAMS)]
cands.sort(key=lambda w: -peak(w))
def pick(gap):
    out = []
    for w in cands:
        if all(abs(w[1] - o) >= gap for o in out): out.append(w[1])
        if len(out) == 9: break
    return out
TH = pick(.6)
if len(TH) < 9: TH = pick(.5)
while len(TH) < 9:  # fill the widest free gaps
    pts = sorted([TWIST + 1.2] + TH + [FLIP - .7]); i = max(range(len(pts) - 1), key=lambda i: pts[i + 1] - pts[i]); TH.append(round((pts[i] + pts[i + 1]) / 2, 2))
TH = sorted(round(v, 2) for v in TH)

# ---------- captions ----------
def chunks(ws, mx, upper):
    out, cur = [], []
    for w in ws:
        txt = " ".join(x[0] for x in cur + [w])
        if cur and len(txt) > mx: out.append(cur); cur = []
        cur.append(w)
        if re.search(r"[.?!,]$", w[0]) and len(" ".join(x[0] for x in cur)) > 9: out.append(cur); cur = []
    if cur: out.append(cur)
    res = []
    for c in out:
        s = " ".join(x[0] for x in c).replace(" .com", ".com").replace("Dmyor", "dmyor" if not upper else "DMYOR")
        s = s.replace(" -", "-")
        res.append([c[0][1], c[-1][2] + .2, s.upper() if upper else s])
    for i in range(len(res) - 1): res[i][1] = min(res[i][1], res[i + 1][0])
    return res
calmW = W[:n_calm]; scrW = [w for w in W[n_calm:] if w[1] < BYE]
cs = chunks(calmW, 26, False); cs[-1][2] = re.sub(r"[.,]+$", "", cs[-1][2]) + "..."; cs[-1][1] = TWIST
ss = chunks(scrW, 22, True)
SUBS = [c + ["calm"] for c in cs]
for c in ss:
    for a, b in SCREAMS:
        if c[0] < a < c[1]: c[1] = a
        if a <= c[0] < b: c[0] = b
    if c[1] - c[0] > .15: SUBS.append(c + ["s"])
SUBS += [[a, b, "AAAAAAH!", "s"] for a, b in SCREAMS]
SUBS.append([BYE, TOT, "okay, bye-bye!", "bye"])
SUBS.sort(key=lambda s: s[0])

vision, today, ms = PLANS[N]
P = {"in0": round(TWIST + .7, 2), "type0": round(TWIST + .95, 2), "type1": round(TWIST + 2.25, 2), "btn": round(TWIST + 2.4, 2), "tree0": round(TWIST + 3.05, 2), "explore": EXPLORE}
P["chip"] = round(min(P["tree0"] + 5.15, EXPLORE - .7), 2); P["treeK"] = round(max(.45, min(1, (P["chip"] - P["tree0"]) / 5.15)), 2)
P["glow"] = round(FLIP - .7, 2); P["out0"] = round(BYE - .25, 2)
CFG = {"n": N, "twist": TWIST, "pivot": pivot, "bye": BYE, "sign": SIGN, "signoff": round(EXPLORE - .05, 2), "flip": FLIP, "screams": SCREAMS, "throws": TH, "tot": TOT,
       "subs": SUBS, "vision": vision, "today": today, "ms": [["MILESTONE %d" % (i + 1), m[0], m[1]] for i, m in enumerate(ms)], "phone": P, "intro_sfx": INTRO_SFX.get(N, [])}
json.dump(CFG, open(os.path.join(D, "cfg.json"), "w"), indent=1)
open(os.path.join(D, "cfg.js"), "w").write("var CFG = " + json.dumps(CFG) + ";\n")
open(os.path.join(D, "film.html"), "w").write(open(os.path.join(HERE, "template.html")).read())
print(json.dumps({k: CFG[k] for k in ["twist", "pivot", "sign", "signoff", "flip", "bye", "screams", "throws", "tot"]}))
for s in SUBS: print("   %.2f-%.2f %s %s" % (s[0], s[1], s[3], s[2]))
