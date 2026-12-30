"""Mix narration + sound effects for the sample reel.  python3 mix.py  (needs sfx.json from the renderer)"""
import json, subprocess, pathlib
import numpy as np
D = pathlib.Path(__file__).resolve().parent; V = D.parent.parent; SR = 48000
P = "studio/sfx-library/pixabay/"
# name -> (file, slice start s, slice length s or None, level). Pixabay Content License, see studio/sfx-library/pixabay/LICENSES.md
LIB = {"tick": (P + "tick-universfield.mp3", 0.0, .34, 1.0), "tone": (P + "softwhoosh.mp3", 0, None, .8),
       "draw": (P + "underline.mp3", 0, 1.4, .9), "pop": (P + "paperfoley.mp3", 0, None, .8), "swipe": (P + "thinswoosh.mp3", 0, None, .7),
       "tap": (P + "penclick.mp3", .2, .3, .7), "riser": (P + "marker.mp3", 0, 1.1, .8), "whoosh": (P + "softwhoosh.mp3", 0, None, .7),
       "stamp": (P + "woodblocks.mp3", .13, .25, .9), "toggle": (P + "scribble.mp3", 0, None, .8), "typing": (P + "pencil.mp3", 0, None, .9),
       "chime": (P + "chime.mp3", 0, 2.4, .7)}
def load(path):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(V / path), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    a = np.frombuffer(raw, np.float32).copy(); return a / max(1e-6, np.abs(a).max())
def _unused_tick():   # soft watch tick: short filtered click with a woody decay
    n = int(.05 * SR); t = np.arange(n) / SR; rng = np.random.default_rng(3)
    a = (np.sin(2 * np.pi * 2300 * t) * .6 + rng.normal(0, .4, n)) * np.exp(-t * 140); return a / np.abs(a).max()
def _unused_tone():   # quiet low tone as the opener fades into the lesson
    t = np.arange(int(1.6 * SR)) / SR; a = (np.sin(2 * np.pi * 196 * t) + .4 * np.sin(2 * np.pi * 294 * t)) * np.minimum(1, t / .25) * np.exp(-t * 1.8); return a / np.abs(a).max()
sfx = json.loads((D / "sfx.json").read_text()); dur = sfx["dur"]; OFF = sfx["off"]
out = np.zeros(int((dur + 1) * SR), np.float32)
nar = load(f"reels/{D.name}/narration.wav"); i0 = int(OFF * SR); out[i0:i0 + len(nar)] += nar * .9
cache = {}
for t, name, g in sfx["events"]:
    if name not in cache:
        f, st, ln, lvl = LIB[name]; a = load(f)[int(st * SR):]
        if ln: a = a[:int(ln * SR)]
        n = len(a); fade = np.ones(n); k = min(n, int(.06 * SR)); fade[-k:] = np.linspace(1, 0, k); a = a * fade
        rms = np.sqrt((a ** 2).mean()) or 1; cache[name] = a / rms * .045 * lvl     # loudness-matched, well under the voice
    a = cache[name]; k = int(t * SR); seg = a[:len(out) - k]; out[k:k + len(seg)] += seg * g
out = out / max(1, np.abs(out).max() / .95)
(D / "mix.f32").write_bytes(out.astype(np.float32).tobytes())
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", str(D / "mix.f32"), "-af", "loudnorm=I=-14:TP=-1.5", "-ar", "48000", str(D / "mix.wav")], check=True)
(D / "mix.f32").unlink(); print("mix ok", len(sfx["events"]), "effects")
