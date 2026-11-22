# "One thing": owner's ElevenLabs voice (audio.wav, hook gap in front) + real Pixabay effects -> audio_mixed.mp3. No music.
import os, subprocess, numpy as np, soundfile as sf
D = os.path.dirname(os.path.abspath(__file__)); SR = 44100; HK = 3.0; TOT = 76.0
def n(x): return x + HK
fx = np.zeros(int((TOT + 1) * SR))
def snd(name, start=0.0, dur=None, fin=.02, fout=.3):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-ss", str(start)] + (["-t", str(dur)] if dur else []) + ["-i", os.path.join(D, "sfx", name + ".mp3"), "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, dtype=np.float32).astype(np.float64); m = len(x)
    e = np.ones(m); fi, fo = int(fin * SR), int(min(fout, m / SR / 2) * SR); e[:fi] = np.linspace(0, 1, fi); e[m - fo:] *= np.linspace(1, 0, fo); x = x * e
    r = np.sqrt(np.mean(x[np.abs(x) > 1e-4] ** 2)); return x / r
def put(x, t, g):
    j = int(t * SR); k = min(len(x), len(fx) - j)
    if k > 0: fx[j:j + k] += x[:k] * g
POP = lambda t, g=.15: put(snd("pop", 0, .5, .003, .15), t, g)
WH = lambda t: put(snd("whoosh2", 0, 1.2, .005, .3), t - .2, .18)
# --- hook: real-speed swing, speed ramp into slow motion (0.30-0.64), heartbeat, freeze at 2.85, smash at 3.0
put(snd("heavyswing", 0, 1.0, .005, .3), 0.0, .26)
put(snd("warp", 0, 2.6, .01, 1.0), 0.26, .30)
put(snd("subboom", 0, 2.5, .005, 1.2), 0.30, .22)
put(snd("drone", 0, 2.5, .3, .25), 0.35, .20)
put(snd("heartbeat", 0, 2.0, .01, .15), 0.85, .30)
put(snd("slowwhoosh", 0, 2.2, .3, .4), 0.6, .10)
put(snd("kick", 0, 1.2, .002, .6), 3.0, .30); put(snd("boulder", 0, 1.6, .002, .6), 3.0, .26)
# --- one thing
for i in range(6): POP(HK + .15 + i * .12, .12)
put(snd("swipe", 0, .9, .005, .2), n(2.2), .14); put(snd("risershort", 0, 1.0, .05, .3), n(3.4), .12); POP(n(3.6), .18)
POP(n(5.0), .16)
# --- graph
WH(n(6.5)); put(snd("risershort", 0, 1.6, .05, .4), n(7.4), .13); POP(n(8.6)); POP(n(9.2))
# --- guitar
WH(n(9.85)); put(snd("swipe", 0, .9, .005, .2), n(10.5), .12)
for t0 in [n(12.0), n(14.38), n(17.18)]: put(snd("paperdrop", 0, .5, .003, .15), t0, .16)
put(snd("guitar", .4, 1.8, .01, .6), n(11.5), .20)
put(snd("guitarbad", 0, 1.6, .01, .5), n(15.3), .20); POP(n(13.1))
put(snd("rocksmall", 0, .6, .003, .2), n(18.35), .18)   # guitar dropped on the floor
POP(n(18.9), .16)
# --- sarcasm
WH(n(20.6)); POP(n(22.0)); put(snd("swipe", 0, .9, .005, .2), n(23.5), .12); POP(n(24.08))
for k in range(4): POP(n(25.2) + k * .07, .13)
put(snd("chime", 0, 1.8, .02, .8), n(25.3), .16)
put(snd("whoosh", 0, 1.2, .02, .4), n(26.0), .16)
for i in range(5): POP(n(26.8) + i * .28, .14)
put(snd("paperdrop", 0, .52, .003, .15), n(28.5), .26)   # rubber stamp
# --- time
WH(n(30.05)); put(snd("risershort", 0, 1.4, .05, .4), n(30.3), .11); POP(n(32.8), .18)
for i in range(28): put(snd("tap", 0, .2, .002, .05), n(33.95) + i * .062, .07)
POP(n(34.86))
# --- head vs paper
WH(n(35.95)); put(snd("paperdrop", 0, .4, .003, .1), n(37.8), .14); POP(n(36.6)); POP(n(41.3))
put(snd("whoosh", 0, 1.2, .02, .4), n(43.4), .16)
put(snd("typing", 1.0, .6, .02, .08), n(45.5), .14)
put(snd("swipe", 0, .9, .005, .2), n(46.85), .14)
for i in range(10): put(snd("check", 0, .5, .003, .1), n(48.0) + i * .14, .16)
POP(n(48.9))
# --- measure + question band
WH(n(49.75)); put(snd("paperdrop", 0, .4, .003, .1), n(50.5), .16)
POP(n(52.7)); put(snd("check", 0, .5, .003, .1), n(53.3), .18)
put(snd("whoosh", 0, 1.4, .02, .4), n(53.8), .2); POP(n(54.3))
put(snd("uiclick", 0, .4, .005, .1), n(56.85), .2); put(snd("uiclick", 0, .4, .005, .1), n(58.25), .16)
# --- app
WH(n(58.5)); put(snd("swipe", 0, .9, .005, .2), n(58.9), .12); POP(n(61.0))
put(snd("typing", 1.0, .75, .02, .08), n(61.2), .14)
put(snd("shimmer", 0, 1.4, .1, .6), n(62.5), .12)
for i in range(3): POP(n(63.0) + i * .45, .14)
for i in range(10): put(snd("check", 0, .5, .003, .1), n(65.4) + i * .11, .12)
# --- CTA
WH(n(66.85)); put(snd("typing", 1.0, .45, .02, .08), n(67.56), .16); put(snd("send", 0, 1.1, .01, .3), n(68.12), .24)
# --- payoff: slow-mo resumes, ramps to real time, hit #100 at P0 + 0.42, the boulder splits
P0 = n(69.95); HIT = P0 + .42
put(snd("heavyswing", 0, .8, .005, .3), HIT - .38, .22)
put(snd("kick", 0, 1.2, .002, .6), HIT, .30); put(snd("boulder", 0, 2.0, .002, .8), HIT, .30)
put(snd("rocksmash", 3.95, 2.4, .002, 1.0), HIT, .26); put(snd("subboom", 0, 2.6, .002, 1.2), HIT, .24)
put(snd("debris", 1.0, 2.4, .002, 1.0), HIT + .05, .16)
v, sr = sf.read(os.path.join(D, "audio.wav")); assert sr == SR
vr = np.sqrt(np.mean(v[np.abs(v) > 1e-3] ** 2)); out = np.zeros(max(len(v), len(fx))); out[:len(v)] += v; out[:len(fx)] += fx * vr
out = out[: int(TOT * SR)]; out /= max(1, np.abs(out).max() / .95)
sf.write(os.path.join(D, "audio_mixed.wav"), out.astype(np.float32), SR)
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", os.path.join(D, "audio_mixed.wav"), "-af", "loudnorm=I=-15:TP=-1.5", "-ar", "44100", "-b:a", "192k", os.path.join(D, "audio_mixed.mp3")], check=True)
print("ok")
