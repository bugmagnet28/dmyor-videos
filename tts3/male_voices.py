"""Male voices for Chatterbox Turbo: clone synthetic Kokoro male timbres (no real person's voice).

  .venv/bin/python male_voices.py      -> voices/<name>.wav (10 s reference) + out/male-<name>.wav (sample)
"""
import json, pathlib, subprocess
import numpy as np
import soundfile as sf
from mlx_audio.tts.utils import load_model

ROOT = pathlib.Path(__file__).resolve().parent
VID = ROOT.parent
REF_TEXT = ("Every plan starts as a quiet idea. You write it down, you break it into small steps, "
            "and one day you look back and realise how far you have come.")
VOICES = ["am_eric", "am_michael", "am_onyx", "am_adam", "bm_george"]
LINES = json.loads((VID / "reels/bend-reality/lines.json").read_text())
SAMPLE = [l for k in ("H", "A", "B", "C") for l in LINES[k]]   # first ~20 s of the script
(ROOT / "voices").mkdir(exist_ok=True); (ROOT / "out").mkdir(exist_ok=True)

for v in VOICES:   # 1) synthetic reference clip from Kokoro (Apache-2.0)
    ref = ROOT / "voices" / f"{v}.wav"
    if not ref.exists():
        subprocess.run([str(VID / "tts/.venv/bin/python"), "tts/say.py", REF_TEXT, str(ref.with_suffix(".mp3")), "--voice", v],
                       cwd=VID, check=True, capture_output=True)
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(ref.with_suffix(".mp3")), "-ar", "24000", "-ac", "1", str(ref)], check=True)
        ref.with_suffix(".mp3").unlink()

m = load_model("mlx-community/chatterbox-turbo-fp16")
sr = getattr(m, "sample_rate", 24000)
for v in VOICES:   # 2) Turbo speaks the script in that timbre
    chunks = []
    for text, pause in SAMPLE:
        parts = [np.array(r.audio, dtype=np.float32).reshape(-1) for r in m.generate(text=text, ref_audio=str(ROOT / "voices" / f"{v}.wav"), temperature=0.8)]
        chunks += parts + [np.zeros(int(sr * pause), np.float32)]
    a = np.concatenate(chunks); a = a / max(1e-6, np.abs(a).max()) * 0.9
    sf.write(ROOT / "out" / f"male-{v}.wav", a, sr); print(v, f"{len(a) / sr:.1f}s", flush=True)
