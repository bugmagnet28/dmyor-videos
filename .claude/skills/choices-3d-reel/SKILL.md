---
name: choices-3d-reel
description: Fully 3D (three.js) narrated reel in the style of the Dmyor "choices series" (reels/one-thing, the-hack ... replay). Cinematic slow-mo anticipation hook with a zoom-and-portal transition, realistic CC0 human characters that move, one electric-blue background, real-world object colours, a real sound effect on every action, and a payoff that loops back to the hook. Use when Sanyam gives an ElevenLabs narration (or a script) for a choices, habits or goals reel and wants "the same style as the choices videos", or asks for a 3D animated reel.
---

# Choices 3D reel

**Reference builds:**
- `reels/one-thing/` is the first reel. It has its own `hook3d.js` and `world3d.js`.
- `reels/the-hack/` through `reels/replay/` use the shared engine and are the template to copy.

**Engine** (`reels/choices-series/`):

| Path | What it does |
|---|---|
| `engine/lib3d.js` | Renderer, `stage()`, props, humans, `pose()`, IK, chart, confetti, phone and app UI, cloud, hole, sign, bulb, plank, card |
| `engine/film-base.js` | 2D compositor: hook zoom and portal, payoff, whip transitions, chips, the question `band()`, captions, CTA, grade |
| `engine/timeline.py` | Whisper words → `timeline.js` and `audio.wav`, with the hook gap in front and spelling fixes |
| `engine/mix.py` | Sound helpers: `snd(name, start, dur, fin, fout, rate)`, `put(x, t, gain)`, POP/WH/STEP/CHK/TAP, `finish()` |
| `render.sh <slug>` | Waits for the render lock and any deploy, records, encodes to `ready-to-post/<slug>/video.mp4` |
| `sfx/` | Pixabay effects; every file is credited in `LICENSES.md` |
| `chars/*.glb` | CC0 Grab3D rigged humans (gitignored) |

`scripts.md` and `narration-elevenlabs.md` hold the ten scripts and the ElevenLabs text with v3 emotion tags.

## Owner rules (Sanyam, 2026-11-22). These override older style rules.

1. **Fully 3D.** No stick figures, no line art.

2. **Characters:**
   - Real humans, a different one per reel. Set `window.CHARS = ["man"]`, choosing from `man, woman, businessman, hoodie-teen, female-athlete, elderly-man, doctor, teen-character`.
   - Two people on screen: `NCHARS = 2` plus two names. Match the script's pronouns (a "she" means a female model).
   - **They must move.** `pose()` adds head turns, weight shift and talking-hand gestures automatically. Also give them walks, nods (`agree`), head shakes (`shake`) and `sad` where the line fits. Pass `still: true` only when IK holds a prop.

3. **Colour:**
   - **One background for the whole reel:** the hook's electric blue `#3A86FF` (gradient `#1F5FE0` → `#8DB9FF`). Use `L.BLUE` or tiny shade shifts (`0x3683FA`, `0x3F8BFF`), never other background colours.
   - Floors are a deep shade of the blue. Never put light objects on a light background.
   - Objects keep their real-world colours: brown wooden guitar, black camera, red book, silver laptop, yellow pencil.
   - Accents: `#FFBE0B`, `#FB5607`, `#FF006E`, `#06D6A0` (the Dmyor green).
   - Material colours go through `lin()` (sRGB → linear), or they render pastel. `L.M()` already does this.

4. **Hook (0 to HK = 3.0 s):**
   - **Anticipation:** something is about to happen.
   - **Motion:** real speed, then a speed ramp into deep slow-mo (`speed(t)` integrated into `tauAt`) with a big crash zoom and motion blur (`REEL.blur`, `REEL.zoomBlur`).
   - **Impact moment (`HITT`):** the action lands or freezes. Then the camera does a **straight 2D zoom into a focal point**: no camera swing, no roll. The focal point is `A.focal`; call `S.updateMatrixWorld()` before projecting anything that moves. A glowing portal opens from that point into the first scene.
   - **Framing:** both subjects of the hook stay in frame during the slow-mo (for example the hammer and the rock).
   - **Text:** the hook text sits on screen from frame 0 in `REEL.hookLines`; words in `*stars*` are yellow.

5. **Payoff:** the `pay` scene from `P0` (just after the CTA) completes the hook's action, so the reel loops.

6. **Hook sound:**
   - Design it from the hook's own action (crowd, bow release, gunshot whizz, rocket roar, wood creaks, footsteps).
   - During the slow-mo, play a pitched-down version of the real sound with `snd(..., rate=.3-.6)`.
   - **Never reuse one warp, drone and heartbeat template across reels.**

7. **Sound everywhere:**
   - a whoosh on every transition (WH) and a pop on every chip;
   - footsteps on every walk;
   - a real sound for every object action (rip, card flip, stamp, wood thud, check, typing, send).
   - **No music**: Sanyam adds Instagram audio.
   - Levels: effects at 0.1-0.3 of the voice, mixed to about -16 dB mean and -1.5 dB peak (`finish()` does loudnorm).

8. **Every line gets its own visual** that lands on its word, using times from `timeline.js`. Sarcastic lines get a deadpan visual gag, for example "SUBSCRIPTION RENEWED: Same Hole" or a "BOLD STRATEGY" stamp.

9. **Overlays (2D):**
   - **Chips:** white with a navy outline and navy text, placed with `popChip` at projected 3D anchors.
   - **Question line** ("did I do it today, or let it wait?"): the plain `band()`, a white band with navy lines.
   - **Captions:** a navy pill at y 1497, hidden during the band.
   - **CTA:** `cta.word` for "Comment X", or no `word` for "LINK IN BIO".
   - **Never put light text on a light background.**

10. **Dmyor product beats:** the phone (`L.phone()` with a rounded screen, plus `L.appUI`) shows vision → AI-split daily choices with TODAY / LET IT WAIT → pattern or record. Use only these real product features.

## Acting: 32 Mixamo clips
Characters can act any of these clips, retargeted onto every character. The clips live in `reels/choices-series/anims/*.json`.

| Group | Clips |
|---|---|
| Sitting and desk | `sit_idle`, `sit_talk`, `typing`, `write`, `talk` (seated), `stand_up` |
| Phone | `phone_talk`, `texting` |
| Positive | `cheer`, `victory`, `clap`, `excited`, `happy_idle`, `nod`, `wave` |
| Negative | `sad_idle`, `sad_walk`, `cry`, `angry`, `defeated`, `dismiss`, `shrug`, `tired` (yawn) |
| Thinking and looking | `think`, `look_around`, `point`, `stretch` |
| Action | `throw`, `pick_up`, `jump`, `climb`, `sleep` (lying down) |

**Usage:**
- Declare the clips the page needs with `window.ANIMS = ["typing", "cheer"]`. Each one loads a JSON file, so keep the list short.
- In a scene: `L.pose(C, { t: t, act: ["typing", 1, t - t0] })`. Blend with a weight below 1, and pass `loop: false` for one-shots such as `stand_up`.
- The hips curve (sitting, sleeping) lowers the character automatically. Add `hipsXZ: true` for clips that travel, such as `climb` or `jump`.
- **The scene supplies the props:** a chair under `sit_*`, `typing` and `write`, a desk and laptop for `typing`, a phone attached to the hand bone for `phone_talk` and `texting`.

**Adding more clips:**
- Mixamo export settings: X Bot, FBX, without skin, 30 fps. The export API works from a logged-in mixamo.com tab; see the 2026-11-23 session.
- If Chrome blocks the second download, Sanyam allows "multiple downloads" for mixamo.com.
- Convert each file: `node reels/choices-series/engine/fbx2clip.mjs <in.fbx> reels/choices-series/anims/<name>.json`. It re-bakes the clip onto `engine/Xbot.glb`, because the FBX and GLB bone frames differ. Raw quaternions look broken.

## Build steps

1. **Script and voice:**
   - Script: Sanyam's wording (see the `idea-film` skill for voice rules).
   - Narration: he generates it in ElevenLabs v3 from `narration-elevenlabs.md`.
   - Copy his take to `reels/<slug>/take.mp3`, then run `whisper take.mp3 --model small.en --word_timestamps True --output_format json --output_dir asr`.
   - Then `python3 reels/choices-series/engine/timeline.py reels/<slug> 3.0 3.0`. Check the printed words for misheard ones (Dmyor, "link in bio", "waits") and add fixes to `timeline.py`.

2. **Film:** copy `reels/the-hack/film.html`. Then:
   - Set `NCHARS` and `CHARS`.
   - Write `SCENES`: a `hook` scene, a `pay` scene, one scene per beat, plus `app` and `cta`. Each scene is `SC.name = { S, c, u(t, A) }`; set anchors on `A`.
   - Write the `REEL` config: `hookLines`, `HITT`, `P0`, `SC` timings with a 0.35 s overlap for whip transitions, `OV` overlays, `cta`, `capHide`.
   - Use `n(x)` = narration time + HK.

3. **Check before rendering:**
   - Snapshot with `PAGE=../<slug>/film.html node reels/one-thing/snap3d.js <times...>`, then make a contact sheet.
   - Check frame 0, the hook zoom (the focal point must land on the subject, not the sky), framing (nothing cut at the edges), and the character visible and moving.
   - **Never run snapshots while a render is running.** Two Chromiums have crashed this Mac.

4. **Sound:** copy a `make_audio.py`. Write the hook cues per rule 6, then cues for every action, then run it with `tts/.venv/bin/python make_audio.py`.

5. **Render:** run `reels/choices-series/render.sh <slug>` in the background, about 8 minutes per reel. It skips while `deploy.sh` or `react-snap` runs. `record.js` needs `--allow-file-access-from-files` so the `.glb` characters load; it's already set.

6. **Finish:** spot-check frames from the encoded mp4 and commit the sources (`film.html`, `make_audio.py`, `timeline.js`). Media and `.glb` files are gitignored. Don't schedule a post until Sanyam says so.

## Gotchas found while building

- **Rest-pose mismatch:** Grab3D models are in A-pose and the X Bot is in T-pose. `parseChar` aligns arm and leg rest directions before retargeting; without that the arms go through the body.
- **Stale matrices:** anchors computed in `u()` use the previous frame's matrices unless `look()` (already updates the camera) or `S.updateMatrixWorld()` runs first. On a cold seek the hook zoom flies to the sky.
- **Draw range:** `TubeGeometry.setDrawRange` steps are `radialSegments * 6` indices per segment.
- **File size:** the 4K-texture characters make pages heavy; keep `NCHARS` at 1-2.
- **Re-parenting:** characters move between scenes each frame (`S.add(C.root)` in `put()`), so every scene must set position, rotation, scale and pose itself.
