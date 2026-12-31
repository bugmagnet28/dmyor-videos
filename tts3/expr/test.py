"""Expressiveness test for the brand narrator: punctuation, temperature and Turbo's built-in tags."""
import pathlib, numpy as np, soundfile as sf
from mlx_audio.tts.utils import load_model
H = pathlib.Path(__file__).resolve().parent; REF = str(H.parent / "brand" / "narrator-ref.wav")
m = load_model("mlx-community/chatterbox-turbo-fp16"); sr = m.sample_rate
T = [
 ("1a", "Now: plain", .8, "Researchers at Wharton found that Google searches for the word diet jump about eighty percent on January first."),
 ("1b", "Exclamation", .8, "Researchers at Wharton found that Google searches for the word diet jump about eighty percent on January first!"),
 ("1c", "Exclamation + livelier (temp 1.0)", 1.0, "Researchers at Wharton found that Google searches for the word diet jump about eighty percent... on January first!"),
 ("2a", "Now: plain", .8, "But here's the catch. The line fades. By February, most resolutions are gone."),
 ("2b", "With [sigh]", .8, "But here's the catch. [sigh] The line fades. By February, most resolutions are gone."),
 ("2c", "Pauses + emphasis punctuation", .9, "But here's the catch... the line fades. And by February? Most resolutions are gone."),
 ("3a", "Now: plain", .8, "And if you miss a day, that's okay. A fresh start isn't only on January first. You can make the choice again, any time."),
 ("3b", "With [chuckle] + exclamation", .9, "And if you miss a day? [chuckle] That's okay! A fresh start isn't only on January first. You can make the choice again, any time!"),
 ("4a", "Now: plain", .8, "Make that choice enough times, and the dream stops being a wish. It becomes the direction you're walking in."),
 ("4b", "Exclamation + livelier", 1.0, "Make that choice enough times, and the dream stops being a wish. It becomes the direction you're walking in!"),
]
rows = []
for k, label, temp, text in T:
    a = np.concatenate([np.array(r.audio, np.float32).reshape(-1) for r in m.generate(text=text, ref_audio=REF, temperature=temp)])
    sf.write(H / f"{k}.wav", a, sr); print(k, round(len(a) / sr, 2), flush=True)
    rows.append(f"<div class=r><b>{k}</b> <span>{label}</span><p>{text}</p><audio controls src='{k}.wav'></audio></div>")
(H / "index.html").write_text("<meta charset=utf-8><title>Narrator expression test</title><style>body{font:16px system-ui;max-width:760px;margin:30px auto;background:#121417;color:#eee}.r{padding:14px 0;border-bottom:1px solid #333}span{color:#f17501}p{color:#aaa;margin:6px 0}audio{width:100%}</style><h2>Narrator expression test</h2>" + "".join(rows))
