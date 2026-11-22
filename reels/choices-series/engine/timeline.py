# python3 timeline.py <reel dir> [HK] [PAY]  -> timeline.js (words, subs), audio.wav (take with HK s of hook in front)
import json, re, subprocess, sys
D = sys.argv[1]; HK = float(sys.argv[2]) if len(sys.argv) > 2 else 3.0; PAY = float(sys.argv[3]) if len(sys.argv) > 3 else 3.0
a = json.load(open(D + "/asr/take.json")); W = []
for s in a["segments"]:
    for w in s["words"]: W.append([w["word"].strip(), round(w["start"] + HK, 3), round(w["end"] + HK, 3)])
out = []; i = 0
while i < len(W):
    w = W[i]; nx = W[i + 1][0] if i + 1 < len(W) else ""
    if re.match(r"^d$", w[0], re.I) and re.match(r"^'?a?m", nx, re.I): out.append(["Dmyor" + re.sub(r"[A-Za-z']", "", nx), w[1], W[i + 1][2]]); i += 2; continue
    if re.match(r"^(d'?amou?r|dimyor|demyor|dmeyer|demure|damor|dmior|dmyr|dymer|dimer|demore|dmore|dimore)([.,!?]*)$", w[0], re.I): w = ["Dmyor" + re.sub(r"[A-Za-z']", "", w[0]), w[1], w[2]]
    m2 = re.match(r"^everyone([.,!?]*)$", w[0], re.I)
    if m2: w = ["every one" + m2.group(1), w[1], w[2]]
    if w[0].lower() == "lincoln": w = ["Link in", w[1], w[2]]
    m = re.match(r"^(weight)(s?)([.,!?]*)$", w[0], re.I)
    if m: w = ["wait" + m.group(2) + m.group(3), w[1], w[2]]
    out.append(w); i += 1
W = out; subs, cur = [], []
def flush():
    if cur: subs.append([cur[0][1], cur[-1][2] + .15, re.sub(r"[^A-Z0-9 .,'?!]", "", " ".join(x[0] for x in cur).upper())])
for w in W:
    txt = " ".join(x[0] for x in cur + [w]); gap = cur and w[1] - cur[-1][2] > .35
    if cur and (len(txt) > 24 or gap): flush(); cur = []
    cur.append(w)
    if re.search(r"[.?!,]$", w[0]) and len(" ".join(x[0] for x in cur)) > 10: flush(); cur = []
flush()
for i in range(len(subs) - 1): subs[i][1] = min(subs[i][1], subs[i + 1][0])
TOT = round(W[-1][2] + .6 + PAY, 2)
open(D + "/timeline.js", "w").write("var TL = " + json.dumps({"hk": HK, "total": TOT, "words": W, "subs": subs}) + ";\n")
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", D + "/take.mp3", "-af", f"adelay={int(HK*1000)},apad", "-t", str(TOT), "-ar", "44100", "-ac", "1", D + "/audio.wav"], check=True)
print("total", TOT, "end of voice", W[-1][2]); print(" ".join(f"{w[0]}@{w[1]-HK:.2f}" for w in W))
