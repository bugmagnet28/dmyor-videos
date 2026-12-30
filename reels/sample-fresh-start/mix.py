"""Mix narration + sound effects for the sample reel.  python3 mix.py  (needs sfx.json from the renderer)"""
import json, subprocess, pathlib
import numpy as np
D = pathlib.Path(__file__).resolve().parent; V = D.parent.parent; SR = 48000
LIB = {"pop": "reels/bend-reality/sfx/pop.mp3", "swipe": "reels/bend-reality/sfx/swipe.mp3", "tap": "reels/bend-reality/sfx/tap.mp3",
       "riser": "reels/bend-reality/sfx/risershort.mp3", "whoosh": "reels/bend-reality/sfx/whoosh.mp3", "draw": "reels/bend-reality/sfx/whoosh2.mp3",
       "stamp": "studio/sfx-library/real/stamp.wav", "toggle": "studio/sfx-library/real/toggle.wav", "typing": "reels/bend-reality/sfx/typing.mp3",
       "chime": "reels/bend-reality/sfx/chime.mp3"}
MAXLEN = {"typing": 1.4, "riser": 1.2, "whoosh": .9, "draw": .8, "chime": 2.0}
def load(path):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(V / path), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    a = np.frombuffer(raw, np.float32).copy(); return a / max(1e-6, np.abs(a).max())
def tick():   # soft watch tick: short filtered click with a woody decay
    n = int(.05 * SR); t = np.arange(n) / SR; rng = np.random.default_rng(3)
    a = (np.sin(2 * np.pi * 2300 * t) * .6 + rng.normal(0, .4, n)) * np.exp(-t * 140); return a / np.abs(a).max()
def tone():   # quiet low tone as the opener fades into the lesson
    t = np.arange(int(1.6 * SR)) / SR; a = (np.sin(2 * np.pi * 196 * t) + .4 * np.sin(2 * np.pi * 294 * t)) * np.minimum(1, t / .25) * np.exp(-t * 1.8); return a / np.abs(a).max()
sfx = json.loads((D / "sfx.json").read_text()); dur = sfx["dur"]; OFF = sfx["off"]
out = np.zeros(int((dur + 1) * SR), np.float32)
nar = load(f"reels/{D.name}/narration.wav"); i0 = int(OFF * SR); out[i0:i0 + len(nar)] += nar * .9
cache = {}
for t, name, g in sfx["events"]:
    if name not in cache:
        a = tick() if name == "tick" else tone() if name == "tone" else load(LIB[name])
        if name in MAXLEN: a = a[:int(MAXLEN[name] * SR)] * np.linspace(1, 0, int(min(len(a), MAXLEN[name] * SR))) ** .5
        cache[name] = a
    a = cache[name]; base = .5 if name in ("tick", "tone") else .22   # effects sit well under the voice
    k = int(t * SR); seg = a[:len(out) - k]; out[k:k + len(seg)] += seg * base * g
out = out / max(1, np.abs(out).max() / .95)
(D / "mix.f32").write_bytes(out.astype(np.float32).tobytes())
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", str(D / "mix.f32"), "-af", "loudnorm=I=-14:TP=-1.5", "-ar", "48000", str(D / "mix.wav")], check=True)
(D / "mix.f32").unlink(); print("mix ok", len(sfx["events"]), "effects")
