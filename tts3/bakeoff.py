"""Voice bake-off: render the Bend reality script with free local TTS models.

  .venv/bin/python bakeoff.py <candidate> [<candidate> ...]
Candidates: chatterbox, turbo, qwen_design, qwen_custom.  Output: out/<candidate>.wav
Lines and pauses come from reels/bend-reality/lines.json (same beats as the ElevenLabs take).
"""
import json, pathlib, sys, time
import numpy as np
import soundfile as sf
from mlx_audio.tts.utils import load_model

ROOT = pathlib.Path(__file__).resolve().parent
LINES = json.loads((ROOT.parent / "reels/bend-reality/lines.json").read_text())
OUT = ROOT / "out"; OUT.mkdir(exist_ok=True)
SR_OUT = 24000
NARRATOR = ("A warm, deep male narrator in his thirties. Calm, cinematic and curious, like a documentary "
            "storyteller asking the listener a big question. Natural conversational pace, clear diction, "
            "slight wonder in the voice, never shouty.")

CANDS = {
    "chatterbox": ("mlx-community/chatterbox-fp16", lambda m, t: m.generate(text=t, exaggeration=0.6, cfg_weight=0.4, temperature=0.8)),
    "turbo": ("mlx-community/chatterbox-turbo-fp16", lambda m, t: m.generate(text=t, temperature=0.8)),
    "qwen_design": ("mlx-community/Qwen3-TTS-12Hz-1.7B-VoiceDesign-8bit",
                    lambda m, t: m.generate_voice_design(text=t, language="English", instruct=NARRATOR)),
    "qwen_custom": ("mlx-community/Qwen3-TTS-12Hz-1.7B-CustomVoice-8bit",
                    lambda m, t: m.generate_custom_voice(text=t, speaker="Ryan", language="English",
                                                         instruct="Calm, curious documentary narration with a sense of wonder.")),
}


def to_np(a):
    return np.array(a, dtype=np.float32).reshape(-1)


def run(name):
    repo, gen = CANDS[name]
    t0 = time.time(); m = load_model(repo)
    sr = getattr(m, "sample_rate", SR_OUT)
    chunks, n = [], 0
    for beat in LINES.values():
        for text, pause in beat:
            parts = [to_np(r.audio) for r in gen(m, text)]
            a = np.concatenate(parts) if parts else np.zeros(1, np.float32)
            chunks += [a, np.zeros(int(sr * pause), np.float32)]; n += 1
    audio = np.concatenate(chunks)
    audio = audio / max(1e-6, np.abs(audio).max()) * 0.9
    sf.write(OUT / f"{name}.wav", audio, sr)
    print(f"{name}: {n} lines, {len(audio) / sr:.1f}s audio, {time.time() - t0:.0f}s wall", flush=True)
    del m


if __name__ == "__main__":
    for c in sys.argv[1:] or CANDS:
        try:
            run(c)
        except Exception as e:  # keep going with the other candidates
            print(f"{c}: FAILED {type(e).__name__}: {e}", flush=True)
