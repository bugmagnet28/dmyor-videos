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
# --- hook: real-speed swing, speed ramp into slow motion, snaps back for hit #99 at 2.55, light from the crack, dive inside
put(snd("heavyswing", 0, 1.0, .005, .3), 0.0, .26)
put(snd("warp", 0, 2.4, .01, 1.0), 0.26, .30)
put(snd("subboom", 0, 2.0, .005, 1.0), 0.30, .22)
put(snd("drone", 0, 2.0, .3, .3), 0.35, .20)
put(snd("heartbeat", 0, 1.45, .01, .15), 0.85, .30)
put(snd("heavyswing", 0, .5, .005, .2), 2.2, .24)
put(snd("kick", 0, 1.0, .002, .5), 2.55, .30); put(snd("boulder", 0, 1.2, .002, .5), 2.55, .28); put(snd("rocksmall", 0, .8, .003, .3), 2.6, .18)
put(snd("shimmer", 0, 1.2, .05, .4), 2.62, .18); put(snd("whoosh", 0, 1.0, .05, .3), 2.62, .26)
put(snd("risershort", .4, .7, .05, .2), 2.7, .14)
STEP = lambda t, g=.2: put(snd("steps", .55, .42, .005, .15), t, g)
CHK = lambda t, g=.16: put(snd("check", 0, .5, .003, .1), t, g)
# --- one thing: icons pop in, five fall away, ring draws, he walks in and shakes his head
for i in range(6): POP(HK + .15 + i * .12, .12)
put(snd("whoosh", 0, 1.2, .02, .4), n(2.18), .18)
for i in range(5): put(snd("swipe", 0, .6, .005, .2), n(2.25) + i * .05, .06)
put(snd("risershort", 0, 1.0, .05, .3), n(3.4), .12); put(snd("chime", 0, 1.4, .02, .6), n(4.15), .12); POP(n(3.6), .18)
for k in range(3): STEP(n(4.3) + k * .3, .16)
put(snd("rustle", 0, .9, .01, .3), n(5.0), .12); POP(n(5.0), .16)
# --- graph
WH(n(6.5)); put(snd("risershort", 0, 1.6, .05, .4), n(7.4), .13); POP(n(8.6))
for i in range(6): put(snd("tap", 0, .2, .002, .05), n(8.9) + i * .11, .06)
POP(n(9.2))
# --- guitar room: pick up, play, calendar tears, ouch, bad notes, throw, walk out
WH(n(9.85)); put(snd("rustle", 0, 1.0, .01, .3), n(10.4), .16); put(snd("woodthud", 0, .5, .003, .2), n(11.25), .10)
put(snd("guitar", .4, 1.8, .01, .6), n(11.5), .20); put(snd("guitar", .4, 1.6, .01, .6), n(12.6), .14)
for t0 in [n(14.38), n(17.18)]: put(snd("rip", 0, .9, .003, .2), t0 - .02, .20); put(snd("paperdrop", 0, .5, .003, .15), t0 + .7, .10)
POP(n(13.1)); put(snd("guitarbad", 0, 1.6, .01, .5), n(15.3), .20); put(snd("guitarbad", 2.0, 1.2, .01, .5), n(16.4), .14)
put(snd("rustle", 0, .8, .01, .3), n(18.15), .16); put(snd("swipe", 0, .6, .005, .2), n(18.3), .14)
put(snd("objfall", 0, 1.2, .003, .4), n(18.66), .22); put(snd("woodthud", 0, .5, .003, .2), n(18.67), .24); put(snd("guitarbad", 0, 1.4, .005, .8), n(18.68), .12)
for k in range(5): STEP(n(18.95) + k * .46, .2)
POP(n(18.9), .16)
# --- the mini man on the chart; the boring part; congratulations
WH(n(20.6))
for k in range(6): STEP(n(20.95) + k * .46, .1)
POP(n(22.0)); put(snd("swipe", 0, .9, .005, .2), n(24.0), .12); POP(n(24.08))
for k in range(4): STEP(n(23.6) + k * .46, .08)
put(snd("popper", 0, 1.2, .002, .4), n(25.2), .24); put(snd("popper", 0, 1.2, .002, .4), n(25.26), .18)
put(snd("slowclap", 1.8, 3.2, .02, .8), n(25.45), .16)
# --- five beginnings, each stopped at day 11
WH(n(25.95))
for i in range(5): put(snd("cardflip", .4, .5, .003, .15), n(26.8) + i * .28, .18)
put(snd("stamp", .4, .8, .003, .3), n(28.45), .30); CHK(n(28.85), .14)
# --- lanes: results late, choices every day
WH(n(30.05)); put(snd("risershort", 0, 1.4, .05, .4), n(30.3), .11); POP(n(30.3), .12)
POP(n(32.8), .18); put(snd("chime", 0, 1.6, .02, .7), n(32.85), .14)
for i in range(28): put(snd("tap", 0, .2, .002, .05), n(33.95) + i * .062, .07)
POP(n(33.6), .12); POP(n(34.86))
# --- day 11, ten days you couldn't see
WH(n(35.95))
for i in range(10): put(snd("tap", 0, .2, .002, .05), n(36.5) + i * .05, .06)
put(snd("woodthud", 0, .5, .003, .2), n(36.95), .18); POP(n(36.6))
put(snd("check", 0, .5, .003, .1), n(37.8), .16); put(snd("check", 0, .5, .003, .1), n(38.0), .16)
put(snd("shimmer", 0, 1.4, .1, .6), n(41.2), .10); POP(n(41.3))
# --- in your head
WH(n(43.4))
for k in range(3): put(snd("bubble", 0, .6, .003, .2), n(43.6) + k * .12, .14)
put(snd("typing", 1.0, .6, .02, .08), n(45.5), .14)
# --- on paper
WH(n(46.9))
for i in range(10): CHK(n(48.0) + i * .14, .17)
POP(n(48.9))
# --- measure: bar slams across the gauge, counter flips to 11, the question band
WH(n(49.75)); put(snd("swipe", 0, .6, .005, .2), n(50.4), .14); put(snd("kick", 0, .8, .002, .4), n(50.73), .20); put(snd("woodthud", 0, .5, .003, .2), n(50.74), .22)
POP(n(52.7)); put(snd("cardflip", .4, .5, .003, .15), n(53.15), .18); CHK(n(53.55), .18)
put(snd("whoosh", 0, 1.4, .02, .4), n(53.8), .2); POP(n(54.3))
put(snd("uiclick", 0, .4, .005, .1), n(56.85), .2); put(snd("uiclick", 0, .4, .005, .1), n(58.25), .16)
# --- app
WH(n(58.5)); put(snd("swipe", 0, .9, .005, .2), n(58.95), .14); POP(n(61.0))
put(snd("typing", 1.0, .75, .02, .08), n(61.2), .14)
put(snd("shimmer", 0, 1.4, .1, .6), n(62.5), .12)
for i in range(3): put(snd("swipe", 0, .4, .005, .15), n(63.0) + i * .45, .08); POP(n(63.05) + i * .45, .12)
for i in range(10): CHK(n(65.4) + i * .11, .12)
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
