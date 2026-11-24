"""Peter ep 1 audio: narration + many CC0 laughs layered into a growing crowd, ducked under the voice.
Run from dmyor-videos: python3 story-account/ep01/make_audio.py
"""
import glob, os, random, subprocess
import numpy as np

SR = 44100
ROOT = os.getcwd()
EP = os.path.join(ROOT, "story-account/ep01")
LIB = os.path.join(ROOT, "studio/sfx-library")
SFX = os.path.join(ROOT, "reels/choices-series/sfx")
TOT = 34.5
LAUGH0, Z0, Z1, ZIN0, ZIN1, END0, HELP0 = 8.6, 9.2, 19.5, 21.0, 23.6, 30.4, 31.2
VIC1 = (24.6, 25.8)
VIC5 = [(27.9 + j * .07, 29.0 + j * .13) for j in range(5)]
VO = [(0.6, "1"), (2.7, "2"), (6.3, "3"), (10.4, "4"), (13.8, "5"), (24.2, "6a"), (27.4, "6b"), (30.6, "7")]


def load(p):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()


def rate(x, r):  # pitch+speed change by resampling
    if abs(r - 1) < 1e-3:
        return x
    n = int(len(x) / r)
    idx = np.arange(n) * r
    return np.stack([np.interp(idx, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1).astype(np.float32)


def norm(x):
    rms = np.sqrt(np.mean(x ** 2)) + 1e-9
    return x / rms * 0.1


N = int(TOT * SR)
voice = np.zeros((N, 2), np.float32)
laugh = np.zeros((N, 2), np.float32)
fx = np.zeros((N, 2), np.float32)


def put(buf, x, t, g=1.0, pan=0.0):
    i = int(t * SR)
    if i >= N:
        return
    x = x[: N - i] * g
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    buf[i:i + len(x), 0] += x[:, 0] * l * 1.414
    buf[i:i + len(x), 1] += x[:, 1] * r * 1.414


for t, i in VO:
    put(voice, load(f"{EP}/vo/l{i}.mp3"), t)

random.seed(7)
L = {os.path.basename(p)[:-4]: norm(load(p)) for p in glob.glob(f"{LIB}/laugh-*.wav") if "ond2" not in p}
singles = [k for k in L if "crowd" not in k]
crowds = [k for k in L if "crowd" in k]

# first burst: a handful of distinct people laughing at once, close
for j, k in enumerate(random.sample(singles, 6)):
    put(laugh, rate(L[k], random.uniform(.92, 1.1)), LAUGH0 + j * .07, 1.0, random.uniform(-.7, .7))
# then more and more voices pile up as the camera pulls out (each quieter, many more)
t = LAUGH0 + .6
while t < TOT:
    zoom = min(1, max(0, (t - Z0) / (Z1 - Z0)))
    dens = 3 + 30 * zoom
    g = 0.55 * (1 - .6 * zoom)
    if t > ZIN0:
        g = .5
    if t > END0:
        g *= .6
    k = random.choice(singles)
    put(laugh, rate(L[k], random.uniform(.85, 1.18)), t, g * random.uniform(.6, 1.0), random.uniform(-1, 1))
    t += random.expovariate(dens)
# crowd beds, looped and stacked, rising with the zoom
for k in crowds:
    for s in np.arange(LAUGH0 + .2, TOT, len(L[k]) / SR * .8):
        zoom = min(1, max(0, (s - Z0) / (Z1 - Z0)))
        put(laugh, rate(L[k], random.uniform(.9, 1.05)), s, .25 + .5 * zoom, random.uniform(-.5, .5))

# ---- synthesized bass design
def tone(f0, f1, dur, harm=(1, .5, .25), drive=2.5):
    n = int(dur * SR); tt = np.arange(n) / SR; f = f0 * (f1 / f0) ** (tt / dur); ph = 2 * np.pi * np.cumsum(f) / SR
    x = sum(a * np.sin(ph * (i + 1)) for i, a in enumerate(harm)); x = np.tanh(drive * x) / np.tanh(drive)
    return np.stack([x, x], 1).astype(np.float32)

def env(n, a, d=None, curve=1.0):
    e = np.ones(n); na = max(1, int(a * SR)); e[:na] = np.linspace(0, 1, na) ** curve
    if d: nd = int(d * SR); e[-nd:] *= np.linspace(1, 0, nd) ** 2
    return e[:, None]

def lowpass(x, fc):
    a = np.exp(-2 * np.pi * fc / SR); y = np.zeros_like(x); s = np.zeros(2)
    for i in range(0, len(x), 64):  # block one-pole (fast enough for short sounds)
        blk = x[i:i + 64]
        for j in range(len(blk)):
            s = a * s + (1 - a) * blk[j]; y[i + j] = s
    return y

def noise_whoosh(dur, rise=True):
    n = int(dur * SR); w = np.random.RandomState(3).randn(n, 2).astype(np.float32)
    # crude moving band: mix of lowpassed noise with cutoff sweeping via crossfade of two lowpasses
    lo, hi = lowpass(w, 300), lowpass(w, 3000); k = np.linspace(0, 1, n)[:, None] if rise else np.linspace(1, 0, n)[:, None]
    return (lo * (1 - k) + hi * k) * (k ** 1.5 if rise else (1 - k) ** .5 + .2)

def boom(f0=55, f1=28, dur=2.2):
    x = tone(f0, f1, dur, (1, .35), 3.0); n = len(x); e = np.exp(-np.arange(n) / SR * 2.2)[:, None]; e[:int(.006 * SR)] *= np.linspace(0, 1, int(.006 * SR))[:, None]
    return x * e

drone = tone(34, 62, Z1 - Z0, (1, .6, .3, .15), 3.2) * env(int((Z1 - Z0) * SR), (Z1 - Z0) * .9, .25, 2.0)
put(fx, drone, Z0, 1.6)
put(fx, noise_whoosh(Z1 - Z0 - .2) * 4.0, Z0 + .2, 1.0)
put(fx, boom(70, 30, 2.6), Z0, 1.8)          # bass hit as the pull-out starts
put(fx, boom(60, 26, 3.0), Z1 - .05, 2.2)    # landing at full zoom
put(fx, noise_whoosh(ZIN1 - ZIN0, rise=False)[::-1].copy() * 4.0, ZIN0, .9)  # reverse whoosh into the zoom-in
put(fx, tone(30, 70, ZIN1 - ZIN0, (1, .5), 2.5) * env(int((ZIN1 - ZIN0) * SR), ZIN1 - ZIN0 - .1, .1, 2.0), ZIN0, 1.2)
put(fx, boom(80, 40, 1.2), ZIN1, 1.5)

def dust(dur=1.1, seed=1):
    r = np.random.RandomState(seed); n = int(dur * SR); x = r.randn(n, 2).astype(np.float32); x = x - lowpass(x, 1800)
    grains = (r.rand(n) < .004).astype(np.float32); grains = np.convolve(grains, np.hanning(400), "same")[:, None]
    return x * (grains * 3 + .15) * np.exp(-np.arange(n) / SR * 2.6)[:, None]

for hl, go in [VIC1] + VIC5[:1]:
    put(fx, tone(98, 98, .5, (1, .5), 1.5) * env(int(.5 * SR), .01, .4), hl, .5)   # low red "lock-on" tone
for j, (hl, go) in enumerate([VIC1] + VIC5):
    put(fx, dust(1.2, j + 1), go, .9 if j == 0 else .55)
    put(fx, boom(110, 60, .5), go, .5 if j == 0 else .3)

# sound effects
def sfx(name, t, g, r=1.0):
    p = f"{SFX}/{name}.mp3"
    if os.path.exists(p):
        put(fx, rate(norm(load(p)), r), t, g)

sfx("steps", 6.3, .35)
sfx("impact", LAUGH0, .5)
sfx("pop", LAUGH0 + .05, .6)
sfx("slowwhoosh", Z0, .45)
sfx("subdrop", 16.6, .5)
sfx("switch", VIC1[0], .5)
for hl, go in VIC5:
    sfx("switch", hl, .3)
sfx("shimmer", VIC1[1], .45)
sfx("shimmer", VIC5[0][1], .45)
sfx("tap", VIC1[1] + .2, .5)
sfx("tap", VIC5[-1][1] + .2, .5)
sfx("pop", END0 + .2, .6)
sfx("pop", END0 + .6, .6)
sfx("impact", HELP0, .55)

# duck the laughs under the voice
env = np.abs(voice).max(1)
win = int(.12 * SR)
env = np.convolve(env, np.ones(win) / win, "same")
env = np.clip(env / (env.max() + 1e-9) * 4, 0, 1)
duck = 1 - .55 * env
# laughs fade a bit at the end card and out at the end
tt = np.arange(N) / SR
lev = np.where(tt > END0, 1 - .45 * np.clip((tt - END0) / .6, 0, 1), 1) * np.clip((TOT - tt) / 1.5, 0, 1)
laugh *= (duck * lev)[:, None] * .35

mix = voice * 1.0 + laugh + fx * .25
mix /= np.abs(mix).max() + 1e-9
tmp = f"{EP}/audio_pre.wav"
import wave
with wave.open(tmp, "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix * 32000).astype(np.int16).tobytes())
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", tmp, "-af", "loudnorm=I=-15:TP=-1.5:LRA=11", "-ar", str(SR), "-b:a", "192k", f"{EP}/audio_mixed.mp3"], check=True)
os.remove(tmp)
print("wrote", f"{EP}/audio_mixed.mp3")
