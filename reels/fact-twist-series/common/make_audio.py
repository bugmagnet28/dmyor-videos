# tts/.venv/bin/python common/make_audio.py NN -> factNN/audio_mixed.mp3
# Voice + sound effects only (owner 2026-11-26: no music). Timings come from factNN/cfg.json.
import os, sys, json, subprocess, numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
sys.path.insert(0, os.path.join(ROOT, "..", "choices-series", "engine"))
from mix import snd, SR
D = os.path.join(ROOT, "fact%02d" % int(sys.argv[1])); C = json.load(open(os.path.join(D, "cfg.json")))
TOT, TWIST, BYE, SIGN, FLIP = C["tot"], C["twist"], C["bye"], C["sign"], C["flip"]
N = int(TOT * SR); FX = np.zeros(N); rng = np.random.default_rng(7)
def add(buf, x, t, g):
    j = int(t * SR); k = min(len(x), len(buf) - j)
    if k > 0 and j >= 0: buf[j:j + k] += x[:k] * g
def lpf(x, fc):
    n = len(x); m = 1 << int(np.ceil(np.log2(n + 1024))); X = np.fft.rfft(x, m); f = np.fft.rfftfreq(m, 1 / SR); X *= 1 / np.sqrt(1 + (f / fc) ** 2); return np.fft.irfft(X, m)[:n]
def hpf(x, fc): return x - lpf(x, fc)
def S(name, dur, fin=.005, fout=.2, start=0):
    x = snd(name, start, dur, fin, fout); return np.nan_to_num(x)
def crash():
    n = int(2.2 * SR); tt = np.arange(n) / SR; return hpf(rng.normal(0, 1, n), 4000) * np.exp(-tt * 2.2) * .8
def shatter(dur=1.0, bright=1.0):
    n = int(dur * SR); tt = np.arange(n) / SR; x = hpf(rng.normal(0, 1, n), 2500) * np.exp(-tt * 14) * 1.2
    for k in range(26):
        t0 = rng.uniform(0, .5); f = rng.uniform(2500, 7000) * bright; j = int(t0 * SR); m = n - j; e = np.exp(-np.arange(m) / SR * rng.uniform(25, 60))
        x[j:] += np.sin(2 * np.pi * f * np.arange(m) / SR) * e * rng.uniform(.15, .4)
    x[:int(.06 * SR)] += lpf(rng.normal(0, 1, int(.06 * SR)), 900) * 2.5; return x / (np.sqrt(np.mean(x ** 2)) + 1e-9)

# intro: per-reel effects, then a riser into the twist
for t, name, g in C["intro_sfx"]:
    t = C["pivot"] if t == "pivot" else t
    try: add(FX, S(name, 1.2, .01, .3), t, g)
    except Exception as e: print("skip", name, e)
add(FX, S("riser", 1.8, .4, .05), TWIST - 1.75, .16)
# twist: boom, he jumps up, chair crashes
add(FX, S("subboom", 1.6, .002, .8), TWIST, .5); add(FX, crash(), TWIST, .35); add(FX, S("impact", 1.0, .002, .4), TWIST, .4)
add(FX, S("woodthud", .5, .002, .2), TWIST + .1, .45); add(FX, S("creak", .4, .01, .1), TWIST + .15, .12); add(FX, S("objfall", 1.0, .005, .4), TWIST + .62, .4)
# throws (same object order as the film)
KIND = ["paper", "break", "thud", "break", "crash", "pens", "break", "thud", "break"]; VY = [3.4, 2.6, 2.2, 3.0, 3.6, 4.6, 2.6, 2.0, 3.0]
for T, kind, vy in zip(C["throws"], KIND, VY):
    add(FX, S("rustle", .3, .01, .1), T - .45, .12); add(FX, S("whoosh", .45, .01, .15), T - .08, .28); add(FX, S("swipe", .3, .005, .1), T - .02, .14)
    land = T + (vy + np.sqrt(vy * vy + 2 * 9.8 * 1.6)) / 9.8
    if kind == "break": add(FX, shatter(1.1), land, .5); add(FX, S("woodthud", .3, .002, .1), land, .15)
    elif kind == "crash": add(FX, S("rocksmash", .8, .002, .3), land, .35); add(FX, shatter(.8, .7), land, .3); add(FX, S("debris", .8, .01, .3), land + .05, .2)
    elif kind == "paper": add(FX, S("paperdrop", 1.2, .01, .4), T + .1, .3); add(FX, S("rustle", 1.0, .05, .4), T + .2, .2)
    elif kind == "pens": add(FX, S("rocksmall", .5, .003, .2), land, .3); add(FX, S("rocksmall", .4, .003, .2), land + .12, .2)
    else: add(FX, S("woodthud", .5, .002, .2), land, .4); add(FX, S("objfall", .6, .005, .2), land, .2)
# sign lands, leaves
add(FX, S("whoosh", .35, .01, .1), SIGN - .1, .14); add(FX, S("stamp", .6, .002, .3), SIGN + .22, .45); add(FX, S("woodthud", .5, .002, .2), SIGN + .22, .4); add(FX, S("swipe", .4, .005, .15), C["signoff"], .12)
# screams: whoosh as the camera dives into the mouth
for a, b in C["screams"]: add(FX, S("whoosh", .5, .01, .2), a - .05, .2)
# desk flip
add(FX, S("creak2", .5, .02, .15), FLIP - .4, .18); add(FX, S("heavyswing", .5, .01, .15), FLIP - .1, .25)
add(FX, S("rocksmash", 1.2, .002, .5), FLIP + .38, .55); add(FX, S("woodthud", .5, .002, .2), FLIP + .38, .6); add(FX, crash(), FLIP + .38, .3); add(FX, S("subboom", 1.0, .002, .5), FLIP + .38, .35)
# bye: tape-stop squeak, pop, sparkle
n = int(.35 * SR); tt = np.arange(n) / SR; add(FX, np.sin(2 * np.pi * np.cumsum(400 * np.exp(-tt * 9) + 40) / SR) * np.exp(-tt * 6) * .5, BYE - .02, .25)
add(FX, S("pop", .4, .003, .1), BYE + .7, .10); add(FX, S("shimmer", 1.4, .05, .6), BYE + .5, .07)

v, sr = sf.read(os.path.join(D, "audio.wav")); v = v[:N] if len(v) >= N else np.pad(v, (0, N - len(v)))
vr = np.sqrt(np.mean(v[np.abs(v) > 1e-3] ** 2)); out = v + FX * .9 * vr * 2.2; out /= max(1, np.abs(out).max() / .95)
assert not np.isnan(out).any()
sf.write(os.path.join(D, "audio_mixed.wav"), out.astype(np.float32), SR)
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", os.path.join(D, "audio_mixed.wav"), "-af", "loudnorm=I=-14:TP=-1.5", "-ar", "44100", "-b:a", "192k", os.path.join(D, "audio_mixed.mp3")], check=True)
print("mixed", D)
