"""Peter ep 1 audio on Sanyam's ElevenLabs take (take1.mp3): layered CC0 laughs that grow into a roar,
synthesized bass for the zoom, cartoon sounds for Peter's moves, and an effect on almost every word.
Run from dmyor-videos: tts/.venv/bin/python story-account/ep01/make_audio.py
"""
import glob, os, random, subprocess, wave
import numpy as np

SR = 44100
ROOT = os.getcwd()
EP = os.path.join(ROOT, "story-account/ep01")
LIB = os.path.join(ROOT, "studio/sfx-library")
SFX = os.path.join(ROOT, "reels/choices-series/sfx")
TOT = 69.0
LAUGH0, Z0, Z1, ZIN0, ZIN1, END0, HELP0 = 22.5, 31.9, 37.6, 44.2, 46.3, 61.15, 63.4
SHUT = 64.6
VIC1 = (49.1, 51.5)
VIC5 = [(53.5 + j * .07, 54.84 + j * .13) for j in range(5)]
N = int(TOT * SR)
rng = np.random.RandomState(11)
random.seed(7)


def load(p):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()


def rate(x, r):
    if abs(r - 1) < 1e-3:
        return x
    idx = np.arange(int(len(x) / r)) * r
    return np.stack([np.interp(idx, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1).astype(np.float32)


def norm(x):
    return x / (np.sqrt(np.mean(x ** 2)) + 1e-9) * 0.1


def st(x):
    return np.stack([x, x], 1).astype(np.float32)


voice = np.zeros((N, 2), np.float32); laugh = np.zeros((N, 2), np.float32); fx = np.zeros((N, 2), np.float32)


def put(buf, x, t, g=1.0, pan=0.0):
    i = int(t * SR)
    if i >= N or i < 0:
        return
    x = x[: N - i] * g
    l, r = np.cos((pan + 1) * np.pi / 4) * 1.414, np.sin((pan + 1) * np.pi / 4) * 1.414
    buf[i:i + len(x), 0] += x[:, 0] * l
    buf[i:i + len(x), 1] += x[:, 1] * r


put(voice, load(f"{EP}/take1.mp3"), 0.0)

# ---------------- synth helpers
def lowpass(x, fc):
    a = np.exp(-2 * np.pi * fc / SR); y = np.empty_like(x); s = np.zeros(x.shape[1])
    for i in range(len(x)):
        s = a * s + (1 - a) * x[i]; y[i] = s
    return y

def tone(f0, f1, dur, harm=(1, .5, .25), drive=2.5):
    n = int(dur * SR); tt = np.arange(n) / SR; f = f0 * (f1 / f0) ** (tt / dur); ph = 2 * np.pi * np.cumsum(f) / SR
    x = sum(a * np.sin(ph * (i + 1)) for i, a in enumerate(harm)); return st(np.tanh(drive * x) / np.tanh(drive))

def env(n, a, d=None, curve=1.0):
    e = np.ones(n); na = max(1, int(a * SR)); e[:na] = np.linspace(0, 1, na) ** curve
    if d: nd = int(d * SR); e[-nd:] *= np.linspace(1, 0, nd) ** 2
    return e[:, None]

def boom(f0=55, f1=28, dur=2.2, dec=2.2):
    x = tone(f0, f1, dur, (1, .35), 3.0); e = np.exp(-np.arange(len(x)) / SR * dec)[:, None]; e[:260] *= np.linspace(0, 1, 260)[:, None]; return x * e

def whoosh(dur, rise=True, seed=3):
    n = int(dur * SR); w = np.random.RandomState(seed).randn(n, 2).astype(np.float32)
    lo, hi = lowpass(w, 300), lowpass(w, 3000); k = np.linspace(0, 1, n)[:, None]
    if not rise: k = k[::-1]
    return (lo * (1 - k) + hi * k) * np.sin(np.pi * np.linspace(0, 1, n))[:, None] ** (1.5 if rise else .8) * 3

def boing(f=190, dur=.55):
    tt = np.arange(int(dur * SR)) / SR; fr = f * (1 + .35 * np.sin(2 * np.pi * 14 * tt) * np.exp(-tt * 5)) * (1 + .6 * np.exp(-tt * 18))
    x = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-tt * 5.5); return st(x)

def slide(f0, f1, dur=.6):
    tt = np.arange(int(dur * SR)) / SR; fr = (f0 * (f1 / f0) ** (tt / dur)) * (1 + .03 * np.sin(2 * np.pi * 7 * tt))
    x = (np.sin(2 * np.pi * np.cumsum(fr) / SR) + .15 * np.sin(4 * np.pi * np.cumsum(fr) / SR)) * env(len(tt), .03, .12)[:, 0]; return st(x * .8)

def scratch(dur=.45):
    n = int(dur * SR); tt = np.arange(n) / SR; w = rng.randn(n)
    w = lowpass(st(w), 2500)[:, 0] - lowpass(st(w), 400)[:, 0]
    am = np.abs(np.sin(2 * np.pi * (6 + 10 * tt) * tt)) ** 2; return st(w * am * np.exp(-tt * 2) * 6)

def ding(f=1320, dur=1.2):
    tt = np.arange(int(dur * SR)) / SR; x = sum(a * np.sin(2 * np.pi * f * m * tt) * np.exp(-tt * d) for m, a, d in [(1, 1, 3), (2.76, .4, 6), (5.4, .2, 9)]); return st(x * .5)

def dust(dur=1.2, seed=1):
    r = np.random.RandomState(seed); n = int(dur * SR); x = r.randn(n, 2).astype(np.float32); x = x - lowpass(x, 1800)
    g = np.convolve((r.rand(n) < .004).astype(np.float32), np.hanning(400), "same")[:, None]
    return x * (g * 3 + .15) * np.exp(-np.arange(n) / SR * 2.6)[:, None]

def heartbeat(t0, t1, bpm=118, g=.9):
    t = t0
    while t < t1:
        for o, a in [(0, 1), (.16, .7)]:
            put(fx, boom(62, 40, .22, 14), t + o, g * a)
        t += 60 / bpm

LIBX = {}
def sfx(name, t, g=.5, r=1.0, pan=0.0):
    p = f"{SFX}/{name}.mp3"
    if not os.path.exists(p):
        p = f"{LIB}/{name}.wav"
    if name not in LIBX:
        LIBX[name] = norm(load(p))
    put(fx, rate(LIBX[name], r), t, g, pan)

# ---------------- laughs
L = {os.path.basename(p)[:-4]: norm(load(p)) for p in glob.glob(f"{LIB}/laugh-*.wav") if "ond2" not in p}
singles = [k for k in L if "crowd" not in k]; crowds = [k for k in L if "crowd" in k]
for j, k in enumerate(random.sample(singles, 7)):          # first burst, close
    put(laugh, rate(L[k], random.uniform(.92, 1.1)), LAUGH0 + j * .06, 1.0, random.uniform(-.8, .8))
for j, k in enumerate(random.sample(singles, 6)):          # the mocking "HAHA, look at him"
    put(laugh, rate(L[k], random.uniform(.95, 1.15)), 24.1 + j * .1, .8, random.uniform(-.8, .8))
t = LAUGH0 + .6
while t < SHUT + .3:
    zoom = min(1, max(0, (t - Z0) / (Z1 - Z0)))
    dens, g = 3 + 30 * zoom, .55 * (1 - .55 * zoom)
    if t > ZIN0: dens, g = 9, .5
    if t > VIC5[-1][1]: dens, g = 6, .4                     # fewer voices after the five vanish
    if t > END0: g *= .8
    put(laugh, rate(L[random.choice(singles)], random.uniform(.85, 1.18)), t, g * random.uniform(.6, 1.0), random.uniform(-1, 1))
    t += random.expovariate(dens)
for k in crowds:
    for s in np.arange(LAUGH0 + .2, SHUT, len(L[k]) / SR * .8):
        zoom = min(1, max(0, (s - Z0) / (Z1 - Z0)))
        put(laugh, rate(L[k], random.uniform(.9, 1.05)), s, .25 + .5 * zoom, random.uniform(-.5, .5))
tt = np.arange(N) / SR
laugh *= np.clip(1 - (tt - SHUT) / .35, 0, 1)[:, None]      # "shut this crowd up": laughter cuts out

# ---------------- sound design, word by word
sfx("whoosh2", 0.0, .5); sfx("pop", .05, .6); sfx("swipe", .45, .3)          # Meet Peter (wave)
sfx("tap", 1.34, .4); sfx("cardflip", 2.74, .35)                               # just a normal guy
put(fx, slide(1400, 380, .75), 4.0, .32); put(fx, boing(150), 4.85, .45)      # skinny (squash thin)
sfx("bubble", 4.9, .45)                                                         # shy
sfx("whoosh", 6.7, .45, pan=-.4)                                                # walk right past
sfx("risershort", 8.2, .35)                                                     # But Peter
put(fx, ding(1320), 9.42, .35); sfx("shimmer", 9.45, .35)                      # big dream
put(fx, slide(300, 1200, .55), 10.6, .3); put(fx, boing(170, .7), 11.06, .55) # grow (swells)
sfx("kick", 11.9, .45); put(fx, boom(90, 50, .4, 8), 11.9, .5)                # stronger
sfx("pop", 13.0, .5)                                                            # braver
sfx("popper", 13.7, .45); sfx("slowclap", 15.1, .3)                            # become someone... proud
put(fx, ding(1760, 1.5), 16.3, .25)                                             # one morning
sfx("swipe", 17.84, .3)                                                         # does it
sfx("steps", 18.5, .5); sfx("stamp", 19.4, .5)                                 # takes the first step
put(fx, scratch(.5), 20.35, .55)                                                # and the second he does...
sfx("impact", LAUGH0, .6); put(fx, boom(70, 30, 1.8), LAUGH0, 1.4); sfx("pop", LAUGH0 + .05, .5)   # crowd appears
heartbeat(27.9, 31.6)                                                           # nervous, scared
sfx("subdrop", 28.92, .35)
# zoom-out: bass hit, rising drone, whoosh, landing boom on "100 million"
put(fx, boom(70, 30, 2.6), Z0, 1.8)
dur = Z1 - Z0 + .2
put(fx, tone(34, 62, dur, (1, .6, .3, .15), 3.2) * env(int(dur * SR), dur * .9, .25, 2.0), Z0, 1.6)
put(fx, whoosh(dur - .2), Z0 + .2, 1.0)
for w, tw in [("pop", 33.88), ("pop", 34.62), ("pop", 35.82), ("uiclick", 36.22)]:  # neighbours, friends, strangers, internet
    sfx(w, tw, .5, r=random.uniform(.9, 1.2))
put(fx, boom(60, 26, 3.0), 37.04, 2.2); sfx("subboom", 37.04, .5)              # ONE HUNDRED MILLION
sfx("warp", 40.4, .35)                                                          # Wow
put(fx, scratch(.4), 44.2, .45); sfx("risershort", 44.3, .35)                 # But here's the twist
put(fx, whoosh(ZIN1 - ZIN0, rise=False, seed=5), ZIN0, .9)                    # dive back in
put(fx, tone(30, 70, ZIN1 - ZIN0, (1, .5), 2.5) * env(int((ZIN1 - ZIN0) * SR), ZIN1 - ZIN0 - .1, .1, 2.0), ZIN0, 1.2)
put(fx, boom(80, 40, 1.2), ZIN1, 1.4)
put(fx, boom(100, 55, .5, 6), 45.64, .5)                                        # YOU
sfx("swipe", 46.46, .55); sfx("whoosh2", 47.84, .4)                            # wipe... existence
# the like: red lock-on, then the dissolve on "gone"
sfx("switch", VIC1[0], .55); put(fx, tone(98, 98, .6, (1, .5), 1.5) * env(int(.6 * SR), .01, .45), VIC1[0], .5)
sfx("tap", 49.64, .3)                                                           # video
put(fx, dust(1.3, 1), VIC1[1], 1.0); put(fx, boom(110, 60, .6), VIC1[1], .55); sfx("shimmer", VIC1[1], .5)
sfx("check", 52.2, .45); put(fx, ding(1568, .9), 52.6, .3)                     # just like that
# the comment: five lock-ons, five dissolves
for j, (h, g0) in enumerate(VIC5):
    sfx("switch", h, .35, r=1 + j * .06)
    put(fx, dust(1.2, j + 2), g0, .6, pan=(j - 2) * .3); put(fx, boom(120 + j * 8, 60, .5), g0, .3)
sfx("shimmer", VIC5[0][1], .45)
sfx("slowclap", 54.7, .35)                                                      # Peter claps
put(fx, ding(1320, 1.2), 55.96, .35); sfx("popper", 56.1, .45)                # five fewer voices
sfx("slowwhoosh", 57.4, .5)                                                     # camera swings round
sfx("tap", 60.26, .35)                                                          # nobody can
sfx("risershort", 60.9, .45); sfx("kick", 61.6, .45)                           # so let's go
sfx("pop", 62.34, .6); sfx("pop", 62.84, .6, r=1.15)                           # like, comment
sfx("impact", HELP0, .55); sfx("popper", HELP0 + .05, .4)                      # help Peter
sfx("stamp", SHUT, .55); put(fx, boom(90, 45, .7, 5), SHUT, .6)                 # shut this crowd up
sfx("laugh-ond2", 65.3, .45)                                                    # the crowd turns to cheering
put(fx, ding(1760, 1.6), 67.2, .35); sfx("shimmer", 67.2, .5)                  # dream

# ---------------- mix: duck laughs and busy effects under the voice
e = np.convolve(np.abs(voice).max(1), np.ones(int(.12 * SR)) / int(.12 * SR), "same"); e = np.clip(e / (e.max() + 1e-9) * 4, 0, 1)
laugh *= (1 - .55 * e)[:, None] * .35
fx *= (1 - .25 * e)[:, None]
fade = np.clip((TOT - tt) / 1.2, 0, 1)[:, None]
mix = (voice * 1.0 + laugh + fx * .25) * fade
mix /= np.abs(mix).max() + 1e-9
tmp = f"{EP}/audio_pre.wav"
with wave.open(tmp, "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32000).astype(np.int16).tobytes())
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", tmp, "-af", "loudnorm=I=-15:TP=-1.5:LRA=11", "-ar", str(SR), "-b:a", "192k", f"{EP}/audio_mixed.mp3"], check=True)
os.remove(tmp)
print("wrote", f"{EP}/audio_mixed.mp3")
