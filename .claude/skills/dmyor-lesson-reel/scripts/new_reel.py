"""Scaffold a new house-format reel from the approved samples.

  python3 .claude/skills/dmyor-lesson-reel/scripts/new_reel.py <slug> paper|night

Copies film.html, render.js and mix.py from reels/choose-to-do (paper, hand-made look) or reels/sample-abstract (night),
points them at the new reel's own narration and timing, and writes a script.json skeleton with the approved beats.
Then: write script.json, voice it with tts3/narrate.py, and replace the scene blocks in film.html.
"""
import json, pathlib, shutil, sys

ROOT = pathlib.Path(__file__).resolve().parents[4]
slug, style = sys.argv[1], sys.argv[2]
src = ROOT / "reels" / {"paper": "choose-to-do", "night": "sample-abstract"}[style]
dst = ROOT / "reels" / slug
if dst.exists():
    sys.exit(f"{dst} already exists")
dst.mkdir(parents=True)
for f in ("film.html", "render.js", "mix.py"):
    shutil.copy(src / f, dst / f)

film = (dst / "film.html").read_text().replace("../sample-fresh-start/timing.js", "timing.js")
(dst / "film.html").write_text(film)
mix = (dst / "mix.py").read_text().replace('load("reels/sample-fresh-start/narration.wav")', 'load(f"reels/{D.name}/narration.wav")')
(dst / "mix.py").write_text(mix)
# both styles mux with x264 CRF 21 so final.mp4 stays under 10 MB
rj = (dst / "render.js").read_text().replace('path.join(D, "mix.wav"), "-c:v", "copy",',
    'path.join(D, "mix.wav"), "-c:v", "libx264", "-crf", "21", "-preset", "slow", "-pix_fmt", "yuv420p", "-movflags", "+faststart",')
(dst / "render.js").write_text(rj)

beats = [("proof", "<the research finding, energetic, ends with !>", 0.3, 1.0), ("proof", "<a second smaller fact>", 0.5),
         ("why", "So why does that happen? <name of the mechanism>.", 0.45), ("idea", "<one concrete sentence on how it works>", 0.5),
         ("mirror", "<the viewer's present moment>", 0.45), ("turn", "But here's the catch... <the concrete reason it fails>. And by <when>? <result>.", 0.5, 0.9),
         ("wish", "And it's not because people are lazy. It's because <real reason>. <wish line>.", 0.45),
         ("choices", "So what if, instead of a wish, you turned your goal into choices?", 0.5),
         ("example", "Let's say <small believable goal>. <the dream>.", 0.3), ("example", "But what actually gets you there is a small choice you make tonight. <option A>, or <option B>.", 0.45),
         ("steps", "Make that choice enough times, and <compounding line>!", 0.45, 1.0),
         ("again", "And if you miss a day? That's okay! <restart line, never 'wait for Monday'>!", 0.45, 0.9),
         ("try", "So here's something you can try today. <prompt 1>.", 0.35), ("try", "Then ask yourself, <prompt 2>?", 0.5),
         ("cta", "If you want to see how to break your goal down into choices and small steps, type start in the comments, and I'll send you the details.", 0.6)]
lines = [[b[0], b[1], "<caption: same words, digits for numbers>", b[2]] + ([b[3]] if len(b) > 3 else []) for b in beats]
lines[-1][2] = "Want to see how to break your goal into choices and small steps? Type START in the comments."
(dst / "script.json").write_text(json.dumps({"title": "<title>", "style": style, "source": "<study, authors, institution, year>", "lines": lines}, indent=1))
print(f"scaffolded reels/{slug} ({style}) from {src.name}. Next: write script.json, then tts3/narrate.py")
