# shared sound helpers: from mix import *; then put(snd(...), t, gain); finish(reel_dir, TOT)
import os, subprocess, numpy as np, soundfile as sf
SR = 44100; SFX = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "sfx"); FX = None
def init(tot):
    global FX; FX = np.zeros(int((tot + 1) * SR))
def snd(name, start=0.0, dur=None, fin=.02, fout=.3, rate=1.0):
    # rate < 1 slows and pitches the sound down (slow-motion version of the real thing); dur is in output seconds
    src_dur = dur * rate if dur else None
    af = ["-af", f"asetrate={int(SR * rate)},aresample={SR}"] if rate != 1.0 else []
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-ss", str(start)] + (["-t", str(src_dur)] if src_dur else []) + ["-i", os.path.join(SFX, name + ".mp3")] + af + ["-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, dtype=np.float32).astype(np.float64); m = len(x); e = np.ones(m); fi, fo = int(fin * SR), int(min(fout, m / SR / 2) * SR); e[:fi] = np.linspace(0, 1, fi); e[m - fo:] *= np.linspace(1, 0, fo); x = x * e
    r = np.sqrt(np.mean(x[np.abs(x) > 1e-4] ** 2)); return x / r
def put(x, t, g):
    j = int(t * SR); k = min(len(x), len(FX) - j)
    if k > 0 and j >= 0: FX[j:j + k] += x[:k] * g
def POP(t, g=.15): put(snd("pop", 0, .5, .003, .15), t, g)
def WH(t, g=.18): put(snd("whoosh2", 0, 1.2, .005, .3), t - .2, g)
def STEP(t, g=.2): put(snd("steps", .55, .42, .005, .15), t, g)
def CHK(t, g=.16): put(snd("check", 0, .5, .003, .1), t, g)
def TAP(t, g=.07): put(snd("tap", 0, .2, .002, .05), t, g)
def finish(D, tot):
    v, sr = sf.read(os.path.join(D, "audio.wav")); vr = np.sqrt(np.mean(v[np.abs(v) > 1e-3] ** 2)); out = np.zeros(max(len(v), len(FX))); out[:len(v)] += v; out[:len(FX)] += FX * vr
    out = out[: int(tot * SR)]; out /= max(1, np.abs(out).max() / .95); sf.write(os.path.join(D, "audio_mixed.wav"), out.astype(np.float32), SR)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", os.path.join(D, "audio_mixed.wav"), "-af", "loudnorm=I=-15:TP=-1.5", "-ar", "44100", "-b:a", "192k", os.path.join(D, "audio_mixed.mp3")], check=True); print("mixed", D)
