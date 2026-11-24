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
TOT = 29.0
LAUGH0, Z0, Z1, END0, HELP0 = 8.6, 9.2, 19.5, 19.2, 24.0
VO = [(0.6, 1), (2.7, 2), (6.3, 3), (10.4, 4), (13.8, 5), (19.4, 6), (24.0, 7)]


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

# sound effects
def sfx(name, t, g, r=1.0):
    p = f"{SFX}/{name}.mp3"
    if os.path.exists(p):
        put(fx, rate(norm(load(p)), r), t, g)

sfx("steps", 6.3, .35)
sfx("impact", LAUGH0, .5)
sfx("pop", LAUGH0 + .05, .6)
sfx("slowwhoosh", Z0, .45)
sfx("riser", Z0 + 1.0, .25)
sfx("subdrop", 16.6, .5)
sfx("pop", END0 + .3, .6)
sfx("pop", END0 + 2.3, .6)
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
