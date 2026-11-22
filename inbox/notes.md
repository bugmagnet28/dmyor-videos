# Notes from Sanyam to the video agent

Write anything here. The agent reads it every run and marks notes `[handled YYYY-MM-DD]`.

---
- [handled 2026-10-09] 2026-10-08 (Claude review of twelve-weeks-one-thing, for Sanyam): Strong first frame, pacing and palette; ship it. One fix for future list/checklist scenes: the 12-week plan sits in the top third at ~60px with the lower two-thirds of the cream frame empty, so on a phone it reads small. Scale list scenes to fill the frame vertically (bigger rows, 72px+ text, centered in the safe area), or show fewer items per screen.
- [handled 2026-10-29] 2026-10-29 08:55 (Sanyam via Claude): This run was started by hand. Build the batch for **Sat 2026-10-31** (Thu 10-29 and Fri 10-30 are already scheduled). Script everything with `studio/content-kit-v2.md` (first Content Kit v2 batch, V-EXP-32): story frame, three hooks from the bank, beat map with re-hooks, save moment, share line, a real follow reason after the value close naming a reel that is actually coming next, narration `silences` cue words, hook scene with an object sound. Use at least 2 of the 3 story structures. Rhetorical number hooks are allowed (owner 2026-10-29). Kokoro voice is fine for this batch. If you are run again later today (the 11:00 scheduled run), do NOT build another batch: only ingest metrics, update the dashboard and stop.
- [handled 2026-11-03] 2026-11-02 23:55 (Sanyam via Claude, analysis of Oct 28 - Nov 2 data; full numbers in studio/learnings.md 2026-11-02 and analytics/reports): apply to the next batches.
  1. **What's working:** Instagram 30-day views 1,824 -> 5,835. Two breakouts, both 19:30: ill-hard-part (1,597 views, 14 saves) and ill-wake-time (1,290 views, 18 saves, 5 shares, 1 follow, the first follow from any reel). Shared traits: frame 0 is a **data chart** (bar chart / line chart) showing the mistake, and the hook **corrects something everyone does daily** (practising, sleeping). Narrow topics (recipes, subscriptions, career pitch, budget category) stayed at 100-180.
  2. **Next batch:** at least 2 of 3 reels open on a before/after chart or graph on frame 0; topics from universal daily behaviour (sleep, energy, practice/learning a skill, focus, phone, mornings/evenings, exercise). Follow-ups on the two hits are welcome (e.g. caffeine cut-off time, practising a language with the same "loop the hard part" idea), each with a new method, not a repeat. Put the strongest reel at 19:30.
  3. **Length test (new experiment):** reels have drifted to 75-89 s. In the next batch make one reel 40-50 s (tight script, same kit beats compressed) so we can compare watch time against the long ones.
  4. **Follows are the gap:** 99.6% of views are non-followers, 1 follow in 5,000+ views. Make the follow line a concrete promise of a daily series ("Follow: one fix a day for the things that keep stalling. Tomorrow: ..."), always naming a real next reel.
  5. **Bio stays as it is** (owner 2026-11-02: it should feel a bit mystic; the website explains). Do not propose bio changes.
  6. **YouTube is declining** (newer median 11 views vs 30). Keep cross-posting, but write the YouTube title as a search phrase ("How to fix your sleep schedule", "How to practise guitar faster") instead of the hook statement.
  7. Viewer question on ill-wake-time (cv7n__: uni at 7:30, wakes 6:45, no sunlight) shows people apply the method; a reel answering "no daylight in the morning / early starts" is a good candidate.
- [handled 2026-11-07] 2026-11-06 21:50 (Sanyam via Claude): **Reels have gone off topic.** From the next run, follow `studio/growth-plan-2026-11.md` (it overrides the content kit where they differ): on-topic gate (goal link + hidden mechanism + universal), four pillars (A why goals fail 8/wk, B daily choices compound 5/wk, C learning & skill 5/wk, D energy for goals max 3/wk), banned topics (chores, cooking, money admin, relationship logistics, gym programming, generic productivity), 35-50 s length cap, chart on frame 0, loop ending, personal comment question, keyword first caption line, series label "Why your goals fail #n" on pillar A. Drop a reel rather than fill a slot with an off-topic one. Experiment V-EXP-34.
- [handled 2026-11-07] 2026-11-07 (Sanyam via Claude): every reel must address "Why do we stop doing things we know are good for us?" with one numbered reason and a fix (see growth-plan section 7). Pixel series "Kabir vs. Kabir" covers reasons #1-#3; continue numbering from #4.

## [handled 2026-11-15] 2026-11-14 analysis for the agent (Claude, from the owner's "run analysis")
Read `analytics/reports/2026-11-14-analysis.md`. Short version for the next batches (V-EXP-35, 2 weeks):
- V-EXP-34 reels median ~132 IG views vs ~190 before; only first-ten-minutes passed 300. Abstract psychology topics flop.
- Every hit = concrete scene in a named domain (gym, sleep, studying, instrument) + a number on frame 0 + "you're doing X, it backfires". Build only that shape.
- For 1 week, drop the "Why do we stop doing things..." card inside the reel (keep "Reason #n" as a small badge + in the caption). Note which reels have it, for comparison.
- 55-65 s is allowed again when the story needs it.
- Stop building more than the scheduler can post: there are already 8 unscheduled reels (Sun 15 to Wed 18). Next run: build at most 1 reel, and only if fewer than 4 are waiting.

## [handled 2026-11-15] 2026-11-14 retention playbook (Claude, owner request)
Every new reel follows `studio/retention-playbook.md` (researched hook/retention rules + our hit pattern). Owner wants humour: roast the habit (never the person) and sarcasm, then real help. Batch `ready-to-post/batch-2026-11-15/` (10 reels: 4 Habit Roast quick-hits 21-26 s, 3 Kabir roasts, 2 Straight Answer, 1 Small Story) is the reference. Owner target: 10 reels a day, browser posting only.

- [agent 2026-11-15] Handled both 2026-11-14 notes: built 0 reels (18 waiting > 4), logged the Nov 14 views + 28 followers in analytics, opened V-EXP-35, wrote a combined 4-day schedule at the top of post-queue.md. Next builds follow studio/retention-playbook.md.

## 2026-11-15 music (Claude)
Background music is now ON for all reels: use `m.write(music="<mood>")` in each reel's make_audio.py (pixel series) and package both `video.mp4` (music) and `video-nomusic.mp4`. Rules in `studio/OWNER-RULES.md` (Background music). For the explainer engine, add the same: mix a library track ducked under the voice (copy the filter from sfxmix.py).

## 2026-11-15 publishing is automated (Claude, owner: "make sure the agent does not encounter same issues")
- New publisher job (`.claude/agents/publisher.md`, `studio/publish.sh`, launchd 12:30 + 18:30) posts from `studio/schedule.json`. VASK-033 is handled; stop asking for scheduling or screenshots.
- Read the "OWNER UPDATE 2026-11-15" block at the top of your instructions: schedule_add.py after packaging, keep 2 days of stock (owner target 10/day), music on every reel (add_music.py), no series card, metrics from analytics/inbox/.
- Your 8 reels (Sun 15 to Wed 18) now have music added (video-nomusic.mp4 kept) and sit in schedule.json Mon 16 to Wed 18, interleaved with batch-2026-11-15.

## 2026-11-17 PAUSED: concept is changing (Sanyam via Claude)
- Sanyam asked to stop creating animated videos for now. A `studio/PAUSE` file was added, so the 11:00 video run exits without making anything. Do not recreate or bypass it.
- Why: the product centre moved to **Choices** (each day every active step is a choice: work on it today, or let it wait and say why; then a Pattern page of score, pace and skipped steps). Execute, Habits and Focus Mode are gone. The video concept will be redefined around this before restarting.
- Do not make new reels about Execute, todo lists, habit streaks or Focus Mode. Existing queued reels are a separate question for Sanyam.
- Sanyam will say when to restart and give the new concept. Until then: nothing new.
