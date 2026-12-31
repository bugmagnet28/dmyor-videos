"""Mix narration + sound effects for the sample reel.  python3 mix.py  (needs sfx.json from the renderer)"""
import json, subprocess, pathlib
import numpy as np
D = pathlib.Path(__file__).resolve().parent; V = D.parent.parent; SR = 48000
P = "studio/sfx-library/pixabay/"
# name -> (file, slice start s, slice length s, level, hit s). The hit (loudest moment) lands on the event time.
# "name+N" plays the clip N semitones higher. Pixabay Content License, see studio/sfx-library/pixabay/LICENSES.md
LIB = {"tick": ("tick-universfield", 0, .34, 1.0, 0), "draw": ("underline", 0, 1.4, .8, 0), "write": ("pencil", 0, 1.6, .8, 0),
       "marimba": ("marimba", 0, .9, 1.0, 0), "uipop": ("uipop", .05, .4, .8, 0), "minipop": ("minipop", .15, .5, .8, 0),
       "bubble": ("bubble", .1, .4, .7, 0), "ding": ("ding", .1, 1.6, .8, 0), "success": ("success", 0, 1.3, .9, .25),
       "swoosh": ("swoosh", .2, .8, .6, .3), "windriser": ("windriser", .8, 1.9, .7, .75), "twinkle": ("twinkle", 0, 1.6, .6, .45),
       "descend": ("descend", 0, 1.6, .6, 0), "glassping": ("glassping", 0, 1.0, .8, 0), "softclick": ("softclick", .15, .3, .6, 0),
       "bookpage": ("bookpage", .35, .7, .7, .35), "softimpact": ("softimpact", 0, 1.5, .7, .2), "checkmark": ("checkmark", .1, .45, .9, .2),
       "rewind": ("rewind", .1, 1.1, .8, .85), "stamp": ("stamp", .45, .45, 1.0, .1), "pin": ("thumbtack", 1.5, .4, .9, .15),
       "click": ("mouseclick", .2, .2, .9, .05), "sticky": ("stickynote", 2.25, .4, .8, .2), "slide": ("paperslide2", 0, 1.4, .7, .55), "pen": ("penwrite", 2.0, 1.5, .8, 0)}
def load(path):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(V / path), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    a = np.frombuffer(raw, np.float32).copy(); return a / max(1e-6, np.abs(a).max())
sfx = json.loads((D / "sfx.json").read_text()); dur = sfx["dur"]; OFF = sfx["off"]
out = np.zeros(int((dur + 1) * SR), np.float32)
nar = load(f"reels/{D.name}/narration.wav"); i0 = int(OFF * SR); out[i0:i0 + len(nar)] += nar * .9
cache = {}
def clip(name):
    if name in cache: return cache[name]
    base, _, semi = name.partition("+"); f, st, ln, lvl, hit = LIB[base]
    a = load(P + f + ".mp3")[int(st * SR):int((st + ln) * SR)]
    if semi:   # pitch up by resampling (shorter and higher, like a real higher note)
        r = 2 ** (int(semi) / 12); a = np.interp(np.arange(0, len(a) - 1, r), np.arange(len(a)), a).astype(np.float32); hit /= r
    n = len(a); fade = np.ones(n); k = min(n, int(.06 * SR)); fade[-k:] = np.linspace(1, 0, k); a = a * fade
    rms = np.sqrt((a ** 2).mean()) or 1; cache[name] = (a / rms * .07 * lvl, hit)      # loudness-matched, well under the voice
    return cache[name]
for t, name, g in sfx["events"]:
    a, hit = clip(name); k = max(0, int((t - hit) * SR)); seg = a[:len(out) - k]; out[k:k + len(seg)] += seg * g
out = out / max(1, np.abs(out).max() / .95)
(D / "mix.f32").write_bytes(out.astype(np.float32).tobytes())
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", str(D / "mix.f32"), "-af", "loudnorm=I=-14:TP=-1.5", "-ar", "48000", str(D / "mix.wav")], check=True)
(D / "mix.f32").unlink(); print("mix ok", len(sfx["events"]), "effects")
