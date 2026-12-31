"""Dmyor narrator: Chatterbox Turbo in the locked brand voice.

  tts3/.venv/bin/python tts3/narrate.py reels/<slug>/script.json
script.json: {"lines": [[beat, spoken_text, caption_text, pause_after_s, (optional) temperature], ...]}
Expression: "!" lifts a line, "..." adds a beat, "?" rises; temperature 1.0 = livelier (default 0.8).
Turbo also accepts tags like [sigh] [laugh] [gasp] inside the text.
Writes reels/<slug>/vo/NN.wav, reels/<slug>/narration.wav and reels/<slug>/timing.json
(start/end seconds of each line inside narration.wav).
"""
import json, pathlib, sys
import numpy as np
import soundfile as sf
from mlx_audio.tts.utils import load_model

HERE = pathlib.Path(__file__).resolve().parent
REF = HERE / "brand" / "narrator-ref.wav"
script = pathlib.Path(sys.argv[1]).resolve(); d = script.parent
ONLY = {int(x) for x in sys.argv[2].split(",")} if len(sys.argv) > 2 else None   # re-voice only these line numbers
lines = json.loads(script.read_text())["lines"]
(d / "vo").mkdir(exist_ok=True)
m = load_model("mlx-community/chatterbox-turbo-fp16"); sr = getattr(m, "sample_rate", 24000)

def trim(a, thr=0.012):
    idx = np.where(np.abs(a) > thr)[0]
    return a[max(0, idx[0] - int(.03 * sr)): idx[-1] + int(.06 * sr)] if len(idx) else a

out, timing, t = [], [], 0.0
for i, (beat, spoken, caption, pause, *opt) in enumerate(lines):
    temp = opt[0] if opt else 0.8
    f = d / "vo" / f"{i:02d}.wav"
    if ONLY is not None and i not in ONLY and f.exists():
        a = sf.read(f, dtype="float32")[0]
    else:
        a = trim(np.concatenate([np.array(r.audio, dtype=np.float32).reshape(-1) for r in m.generate(text=spoken, ref_audio=str(REF), temperature=temp)]))
        sf.write(f, a, sr)
    dur = len(a) / sr; timing.append({"i": i, "beat": beat, "caption": caption, "start": round(t, 3), "end": round(t + dur, 3)})
    out += [a, np.zeros(int(sr * pause), np.float32)]; t += dur + pause
    print(f"{i:02d} {dur:5.2f}s {spoken[:60]}", flush=True)
audio = np.concatenate(out); audio = audio / max(1e-6, np.abs(audio).max()) * 0.9
sf.write(d / "narration.wav", audio, sr)
(d / "timing.json").write_text(json.dumps({"total": round(t, 3), "lines": timing}, indent=1))
print("total", round(t, 2))
