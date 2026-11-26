# Preview candidate "sonic boom" break sounds (replacing glass shatter). Each file = 3 hits, 1.4 s apart.
import os, sys, subprocess, numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, "..", "..", "choices-series", "engine"))
from mix import snd, SR
OUT = os.path.join(HERE, "..", "..", "..", "ready-to-post", "break-sound-choices"); rng = np.random.default_rng(3)
def lpf(x, fc):
    n = len(x); m = 1 << int(np.ceil(np.log2(n + 1024))); X = np.fft.rfft(x, m); f = np.fft.rfftfreq(m, 1 / SR); X *= 1 / np.sqrt(1 + (f / fc) ** 2); return np.fft.irfft(X, m)[:n]
def hpf(x, fc): return x - lpf(x, fc)
def S(name, dur, fin=.002, fout=.3): return np.nan_to_num(snd(name, 0, dur, fin, fout))
def norm(x): return x / (np.abs(x).max() + 1e-9)
def tail(x, secs=1.2, decay=3.5):  # cheap reverb: noise-convolved exponential
    n = int(secs * SR); ir = rng.normal(0, 1, n) * np.exp(-np.arange(n) / SR * decay); ir = lpf(ir, 2500)
    m = 1 << int(np.ceil(np.log2(len(x) + n))); y = np.fft.irfft(np.fft.rfft(x, m) * np.fft.rfft(ir, m), m)[:len(x) + n]
    return norm(np.pad(x, (0, n))) + norm(y) * .35
def nwave(dur=.012):  # sharp N-shaped pressure wave = the "crack" of a sonic boom
    n = int(dur * SR); return np.linspace(1, -1, n)
def rumble(secs=1.6, fc=90, k=2.2):
    n = int(secs * SR); tt = np.arange(n) / SR; return lpf(rng.normal(0, 1, n), fc) * np.exp(-tt * k) * (1 - np.exp(-tt * 60))
def place(*parts):
    L = max(len(p) + int(o * SR) for o, p, g in parts); y = np.zeros(L)
    for o, p, g in parts: j = int(o * SR); y[j:j + len(p)] += norm(p) * g
    return y

def A():  # classic double-crack sonic boom: two N-waves + low rumble
    c = np.zeros(int(.2 * SR)); w = nwave(); c[:len(w)] += w; j = int(.13 * SR); c[j:j + len(w)] += w * .9
    c = lpf(c, 5000); return tail(place((0, c, 1), (0, rumble(1.8, 70, 1.8), .9)), 1.0, 4)
def B():  # cinematic boom: sub drop + impact + rumble (library)
    return place((0, S("subboom", 1.8, .002, .8), 1), (0, S("impact", 1.0), .7), (.02, rumble(1.5, 120, 2.5), .5))
def C():  # punchy cannon: gunshot body lowered + subboom
    g = S("gunshot", 1.2); g = lpf(g, 1800)
    return tail(place((0, g, .9), (0, S("subboom", 1.4, .002, .6), .9)), 1.2, 3)
def D():  # jet pass then boom: short whoosh into crack + rumble
    w = S("whoosh2", .5, .05, .02); c = np.zeros(int(.05 * SR)); c[:len(nwave(.008))] = nwave(.008)
    return place((0, w, .5), (.42, tail(place((0, lpf(c, 6000), 1), (0, rumble(1.6, 80, 2), .9)), .8, 4), 1))
def E():  # heavy thud boom: woodthud + rocksmash + sub, no glass
    return place((0, S("rocksmash", 1.2, .002, .5), .8), (0, S("woodthud", .5), .9), (0, S("subboom", 1.4, .002, .6), 1), (.01, rumble(1.2, 150, 3), .4))

for name, fn in [("A-double-crack-sonic-boom", A), ("B-cinematic-sub-boom", B), ("C-cannon-boom", C), ("D-jet-whoosh-into-boom", D), ("E-heavy-thud-boom", E)]:
    one = norm(fn()); tot = np.zeros(int(4.6 * SR))
    for k in range(3): j = int((.2 + k * 1.4) * SR); m = min(len(one), len(tot) - j); tot[j:j + m] += one[:m] * (1, .85, 1)[k]
    tot /= np.abs(tot).max() / .95; wav = os.path.join(OUT, name + ".wav"); sf.write(wav, tot.astype(np.float32), SR)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", wav, "-af", "loudnorm=I=-14:TP=-1", "-b:a", "192k", wav[:-4] + ".mp3"], check=True); os.remove(wav); print(name)
