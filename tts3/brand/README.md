# Dmyor narrator voice (locked 2026-12-30)

- Model: Chatterbox Turbo, `mlx-community/chatterbox-turbo-fp16` (MIT), run via mlx-audio in `tts3/.venv`.
- Voice: `narrator-ref.wav`, a 10 s synthetic reference made with Kokoro `am_eric` (Apache-2.0; no real person's voice). Turbo clones this timbre.
- Chosen by owner in two blind tests: ElevenLabs > Turbo > others; then among male Turbo timbres, Eric was best.
- Use the same reference for every reel. Do not swap voices per reel.

```python
from mlx_audio.tts.utils import load_model
m = load_model("mlx-community/chatterbox-turbo-fp16")
for r in m.generate(text="...", ref_audio="tts3/brand/narrator-ref.wav", temperature=0.8): ...
```
