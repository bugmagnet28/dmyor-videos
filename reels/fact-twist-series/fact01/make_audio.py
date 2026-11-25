# Fact-twist #1 audio: calm cello + mosquito buzz -> riser -> crash into a synthesized punk-rock loop with desk thuds -> dead stop for the shy bye.
import os, sys, subprocess, numpy as np, soundfile as sf
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "choices-series", "engine"))
import mix
from mix import snd, SR
D = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(D, "..", "..", "..")
TOT = 23.56; TWIST = 6.05; BYE = 21.0; SIGN = 13.22
HITS = [[6.14, 1], [6.92, .8], [7.56, .8], [8.32, .9], [8.98, 1.2], [11.80, .8], [12.44, .9], [15.28, 1.1], [17.64, .7], [18.30, .9], [18.78, .8], [20.10, 1.3]]
N = int(TOT * SR); t_all = np.arange(N) / SR
MUS = np.zeros(N); FX = np.zeros(N)
def add(buf, x, t, g):
    j = int(t * SR); k = min(len(x), len(buf) - j)
    if k > 0 and j >= 0: buf[j:j + k] += x[:k] * g
def lpf(x, fc, order=1):  # one-pole style magnitude response, applied in the frequency domain
    n = len(x); m = 1 << int(np.ceil(np.log2(n + 1024))); X = np.fft.rfft(x, m); f = np.fft.rfftfreq(m, 1 / SR)
    X *= (1 / np.sqrt(1 + (f / fc) ** 2)) ** order; return np.fft.irfft(X, m)[:n]
def hpf(x, fc): return x - lpf(x, fc)
def load(path, start=0, dur=None):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-ss", str(start)] + (["-t", str(dur)] if dur else []) + ["-i", path, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).astype(np.float64)
def env(n, a, r): e = np.ones(n); ai, ri = int(a * SR), int(r * SR); e[:ai] = np.linspace(0, 1, max(ai, 1))[:ai]; e[-ri:] *= np.linspace(1, 0, ri); return e
rng = np.random.default_rng(7)

# ---------- calm part ----------
cello = load(os.path.join(ROOT, "studio/music-library/tracks/mystery-03.mp3"), 2.0, TWIST + .2)
cello = cello / (np.sqrt(np.mean(cello ** 2)) + 1e-9) * env(len(cello), 1.2, .08)
add(MUS, cello, 0, .16)
# mosquito buzz: detuned saws with a wobbling pitch, louder as it comes close
def buzz(dur, f0=560, amp_curve=None):
    n = int(dur * SR); tt = np.arange(n) / SR; f = f0 * (1 + .04 * np.sin(2 * np.pi * 7 * tt) + .02 * np.sin(2 * np.pi * 13.3 * tt)); ph = np.cumsum(f) / SR
    x = sum(((ph * m) % 1 - .5) for m in (1, 1.006, 2.003)); x = hpf(lpf(x, 3200), 300); x /= np.sqrt(np.mean(x ** 2)) + 1e-9
    return x * (amp_curve(tt) if amp_curve else 1)
add(FX, buzz(1.35, 560, lambda tt: np.clip(tt / 1.0, 0, 1) ** 1.5 * np.clip((1.35 - tt) / .2, 0, 1)), 0, .10)
add(FX, buzz(1.3, 600, lambda tt: np.clip(tt / .1, 0, 1) * np.clip(1 - tt / 1.3, 0, 1) ** 1.5), 3.35, .10)
add(FX, snd("pop", 0, .4, .003, .1), 1.2, .05)  # tiny touch-down
# tension riser into the twist
add(FX, snd("riser", 0, 1.8, .4, .05), TWIST - 1.75, .16)

# ---------- punk-rock loop (160 bpm) ----------
BPM = 160; BEAT = 60 / BPM; E8 = BEAT / 2; BAR = 4 * BEAT
ROOTS = [82.41, 65.41, 98.00, 73.42]  # E5 C5 G5 D5
def kick():
    n = int(.32 * SR); tt = np.arange(n) / SR; f = 45 + 110 * np.exp(-tt * 28); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 9); x[:60] += rng.normal(0, .5, 60); return x
def snare():
    n = int(.25 * SR); tt = np.arange(n) / SR; x = rng.normal(0, 1, n) * np.exp(-tt * 16); x = hpf(lpf(x, 7000), 900) * 1.6 + .6 * np.sin(2 * np.pi * 190 * tt) * np.exp(-tt * 22); return x
def hat(o=False):
    n = int((.25 if o else .06) * SR); tt = np.arange(n) / SR; return hpf(rng.normal(0, 1, n), 7000) * np.exp(-tt * (12 if o else 60))
def crash():
    n = int(2.2 * SR); tt = np.arange(n) / SR; return hpf(rng.normal(0, 1, n), 4000) * np.exp(-tt * 2.2) * .8
def chord(f, dur, mute):
    n = int(dur * SR); tt = np.arange(n) / SR; x = np.zeros(n)
    for m, g in ((1, 1), (1.5, .8), (2, .6)):
        for dt in (-.004, .004): x += g * (((f * m * (1 + dt)) * tt) % 1 - .5)
    x = np.tanh(x * 9) * .6; x = lpf(x, 2600 if mute else 4200); x = hpf(x, 90)
    e = np.exp(-tt * (14 if mute else 2.5)) * env(n, .003, .02); return x * e
def bass(f, dur):
    n = int(dur * SR); tt = np.arange(n) / SR; x = np.tanh(3 * ((f / 2 * tt) % 1 - .5)) ; return lpf(x, 700) * env(n, .003, .03)
ROCK0, ROCK1 = TWIST, BYE
rock = np.zeros(N); bar = 0; tb = ROCK0
while tb < ROCK1:
    f = ROOTS[bar % 4]
    for b in range(4):
        tbeat = tb + b * BEAT
        if b in (0, 2): add(rock, kick(), tbeat, .9)
        if b == 2: add(rock, kick(), tbeat + E8, .7)
        if b in (1, 3): add(rock, snare(), tbeat, .8)
        for e8 in range(2):
            te = tbeat + e8 * E8; open_ = (b == 0 and e8 == 0)
            add(rock, chord(f, BEAT * (2 if open_ else .5), not open_), te, .55 if open_ else .42)
            add(rock, bass(f, E8 * .9), te, .5); add(rock, hat(e8 == 1 and b == 3), te, .16)
    if bar % 2 == 0: add(rock, crash(), tb, .35)
    bar += 1; tb += BAR
rock[int(ROCK1 * SR):] = 0
rock[int(ROCK1 * SR) - 200:int(ROCK1 * SR)] *= np.linspace(1, 0, 200)
rock /= np.sqrt(np.mean(rock[int(ROCK0 * SR):int(ROCK1 * SR)] ** 2)) + 1e-9
fade = np.clip(1 - (t_all - ROCK0) / 3.0, 0, 1); rock *= np.where(t_all < ROCK0, 1, fade ** 1.5)   # rock dies out over the first 3 s
MUS += rock * .17
# then an ironic calm piano under all the chaos, right to the end
CALM0 = ROCK0 + 2.2
CALMTRACK = os.environ.get("CALM", os.path.join(ROOT, "studio/music-library/tracks/resolve-01.mp3"))
piano = load(CALMTRACK, float(os.environ.get("CALM_SS", "0")), TOT - CALM0 + .1); piano = piano / (np.sqrt(np.mean(piano ** 2)) + 1e-9)
piano *= env(len(piano), 1.6, 1.2); add(MUS, piano, CALM0, .2)

# ---------- twist: he jumps up, the chair crashes; then everything gets thrown ----------
add(FX, snd("subboom", 0, 1.6, .002, .8), TWIST, .5); add(FX, crash(), TWIST, .35); add(FX, snd("impact", 0, 1.0, .002, .4), TWIST, .4)
add(FX, snd("woodthud", 0, .5, .002, .2), TWIST + .1, .45)                                   # palms on the desk as he jumps up
add(FX, snd("creak", 0, .4, .01, .1), TWIST + .15, .12); add(FX, snd("objfall", 0, 1.0, .005, .4), TWIST + .62, .4)  # chair rolls back, tips over
def shatter(dur=1.0, bright=1.0):
    n = int(dur * SR); tt = np.arange(n) / SR; x = hpf(rng.normal(0, 1, n), 2500) * np.exp(-tt * 14) * 1.2
    for k in range(26):  # tinkles
        t0 = rng.uniform(0, .5); f = rng.uniform(2500, 7000) * bright; j = int(t0 * SR); m = n - j; e = np.exp(-np.arange(m) / SR * rng.uniform(25, 60))
        x[j:] += np.sin(2 * np.pi * f * np.arange(m) / SR) * e * rng.uniform(.15, .4)
    x[:int(.06 * SR)] += lpf(rng.normal(0, 1, int(.06 * SR)), 900) * 2.5; return x / (np.sqrt(np.mean(x ** 2)) + 1e-9)
# throws: [release time, horizontal v, vertical v, kind]; release height about 1.6 m
TH = [[7.56, 3.4, "paper"], [8.32, 2.6, "break"], [8.98, 2.2, "thud"], [11.80, 3.0, "break"], [12.44, 3.6, "crash"], [15.28, 4.6, "pens"], [17.64, 2.6, "break"], [18.30, 2.0, "thud"], [18.78, 3.0, "break"]]
for T, vy, kind in TH:
    add(FX, snd("rustle", 0, .3, .01, .1), T - .45, .12)                                    # grabs it
    add(FX, snd("whoosh", 0, .45, .01, .15), T - .08, .28); add(FX, snd("swipe", 0, .3, .005, .1), T - .02, .14)
    land = T + (vy + np.sqrt(vy * vy + 2 * 9.8 * 1.6)) / 9.8
    if kind == "break": add(FX, shatter(1.1), land, .5); add(FX, snd("woodthud", 0, .3, .002, .1), land, .15)
    elif kind == "crash": add(FX, snd("rocksmash", 0, .8, .002, .3), land, .35); add(FX, shatter(.8, .7), land, .3); add(FX, snd("debris", 0, .8, .01, .3), land + .05, .2)
    elif kind == "paper": add(FX, snd("paperdrop", 0, 1.2, .01, .4), T + .1, .3); add(FX, snd("rustle", 0, 1.0, .05, .4), T + .2, .2)
    elif kind == "pens": add(FX, snd("rocksmall", 0, .5, .003, .2), land, .3); add(FX, snd("rocksmall", 0, .4, .003, .2), land + .12, .2)
    else: add(FX, snd("woodthud", 0, .5, .002, .2), land, .4); add(FX, snd("objfall", 0, .6, .005, .2), land, .2)
# desk flip on FOREVER: grunt-lift creak, then the big crash
FLIP = 20.10
add(FX, snd("creak2", 0, .5, .02, .15), FLIP - .4, .18); add(FX, snd("heavyswing", 0, .5, .01, .15), FLIP - .1, .25)
add(FX, snd("rocksmash", 0, 1.2, .002, .5), FLIP + .38, .55); add(FX, snd("woodthud", 0, .5, .002, .2), FLIP + .38, .6); add(FX, crash(), FLIP + .38, .3); add(FX, snd("subboom", 0, 1.0, .002, .5), FLIP + .38, .35)
# sign lands
add(FX, snd("whoosh", 0, .35, .01, .1), SIGN - .1, .14); add(FX, snd("stamp", 0, .6, .002, .3), SIGN + .22, .45); add(FX, snd("woodthud", 0, .5, .002, .2), SIGN + .22, .4)
add(FX, snd("swipe", 0, .4, .005, .15), 16.7, .12)
# dead stop, then the shy bye: tape-stop squeak, little pop, sparkle
n = int(.35 * SR); tt = np.arange(n) / SR; stop = np.sin(2 * np.pi * np.cumsum(400 * np.exp(-tt * 9) + 40) / SR) * np.exp(-tt * 6) * .5
add(FX, stop, BYE - .02, .25)
add(FX, snd("pop", 0, .4, .003, .1), 21.74, .10); add(FX, snd("shimmer", 0, 1.4, .05, .6), 21.5, .07)

# once the calm music starts, every sound effect goes silent (only voice + calm music) until the bye
mute = np.ones(N); i0, i1, i2 = int(CALM0 * SR), int((CALM0 + .3) * SR), int((BYE - .05) * SR)
mute[i0:i1] = np.linspace(1, 0, i1 - i0); mute[i1:i2] = 0
FX *= mute if os.environ.get("MUTE_FX") else 1
MUS *= 0  # owner 2026-11-26: no music at all, sound effects only
# ---------- mix ----------
v, sr = sf.read(os.path.join(D, "audio.wav")); v = v[:N] if len(v) >= N else np.pad(v, (0, N - len(v)))
vr = np.sqrt(np.mean(v[np.abs(v) > 1e-3] ** 2))
# duck music under the voice (gentle in the calm part, stronger under the screaming)
ve = lpf(np.abs(v), 6) / (vr + 1e-9); duck = 1 / (1 + 1.4 * np.clip(ve, 0, 1.5))
MUS *= np.where(t_all < TWIST, 1, .7 + .3 * duck)
out = v + (MUS + FX * .9) * vr * 2.2
out /= max(1, np.abs(out).max() / .95)
sf.write(os.path.join(D, "audio_mixed.wav"), out.astype(np.float32), SR)
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", os.path.join(D, "audio_mixed.wav"), "-af", "loudnorm=I=-14:TP=-1.5", "-ar", "44100", "-b:a", "192k", os.path.join(D, os.environ.get("OUT", "audio_mixed.mp3"))], check=True)
print("mixed")
