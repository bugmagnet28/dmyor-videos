# word timings from the owner's ElevenLabs take -> timeline.js (W words, subs), audio.wav with HK s of hook silence in front
import json, re, subprocess
HK = 3.0
a = json.load(open("asr/take.json"))
W = []
for s in a["segments"]:
    for w in s["words"]:
        W.append([w["word"].strip(), round(w["start"] + HK, 3), round(w["end"] + HK, 3)])
# fix whisper spellings for captions
out = []
for i, w in enumerate(W):
    if w[0] == "D" and i + 1 < len(W) and W[i + 1][0].startswith("'amour"): w = ["Dmyor", w[1], W[i + 1][2]]
    elif w[0].startswith("'amour"): continue
    if w[0].lower() == "everyone": w = ["every one", w[1], w[2]]
    out.append(w)
W = out
subs, cur = [], []
def flush():
    if cur: subs.append([cur[0][1], cur[-1][2] + .15, re.sub(r"[^A-Z0-9 .,'?!]", "", " ".join(x[0] for x in cur).upper())])
for w in W:
    txt = " ".join(x[0] for x in cur + [w])
    gap = cur and w[1] - cur[-1][2] > .35
    if cur and (len(txt) > 24 or gap): flush(); cur = []
    cur.append(w)
    if re.search(r"[.?!,]$", w[0]) and len(" ".join(x[0] for x in cur)) > 10: flush(); cur = []
flush()
for i in range(len(subs) - 1): subs[i][1] = min(subs[i][1], subs[i + 1][0])
TOT = 76.0
open("timeline.js", "w").write("var TL = " + json.dumps({"hk": HK, "total": TOT, "words": W, "subs": subs}) + ";\n")
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", "take.mp3", "-af", f"adelay={int(HK*1000)},apad", "-t", str(TOT), "-ar", "44100", "-ac", "1", "audio.wav"], check=True)
print(len(W), "words", len(subs), "subs"); [print(s) for s in subs]
