#!/usr/bin/env python3
"""Pipeline watchdog: make sure the content pipeline can never stop silently.

Called at the top of run.sh and publish.sh (before the PAUSE check), so it runs
even while paused. Emails Sanyam at most once per day when something is wrong:

  - studio/PAUSE exists (says for how long). If the file contains a line
    `until: YYYY-MM-DD` and that date has passed, PAUSE is removed (auto-resume).
  - fewer than MIN_BUFFER_DAYS of Instagram posts are queued ahead.
  - nothing has been posted or scheduled on Instagram for STALE_HOURS.

  python3 studio/tools/watchdog.py          # check + maybe email
  python3 studio/tools/watchdog.py --dry    # print findings, no email, no changes
"""
import datetime as dt
import json
import pathlib
import re
import subprocess
import sys

STUDIO = pathlib.Path(__file__).resolve().parent.parent
MIN_BUFFER_DAYS = 3
STALE_HOURS = 48
IST = dt.timezone(dt.timedelta(hours=5, minutes=30))


def now():
    return dt.datetime.now(IST)


def parse_ist(s):
    try:
        return dt.datetime.strptime(s, "%Y-%m-%d %H:%M").replace(tzinfo=IST)
    except (TypeError, ValueError):
        return None


def check(dry):
    problems = []
    pause = STUDIO / "PAUSE"
    if pause.exists():
        text = pause.read_text(errors="ignore")
        m = re.search(r"until:\s*(\d{4}-\d{2}-\d{2})", text)
        if m and dt.date.fromisoformat(m.group(1)) < now().date():
            if not dry:
                pause.unlink()
            print(f"PAUSE expired ({m.group(1)}), resumed")
        else:
            since = dt.datetime.fromtimestamp(pause.stat().st_mtime, IST)
            days = (now() - since).days
            until = f" until {m.group(1)}" if m else " with no end date"
            problems.append(
                f"The pipeline is PAUSED{until} (since {since:%Y-%m-%d}, {days} days). "
                "No reels are being made or posted.\n"
                "Resume: rm ~/Documents/dmyor-videos/studio/PAUSE\n"
                "Next time pause with an end date: echo 'until: 2027-01-10' > ~/Documents/dmyor-videos/studio/PAUSE")

    sched = json.loads((STUDIO / "schedule.json").read_text())
    items = sched.get("items", [])
    t = now()
    ahead = [parse_ist(i.get("when_ist")) for i in items
             if i.get("ig") in ("todo", "scheduled") and (parse_ist(i.get("when_ist")) or t) > t]
    ahead = sorted(a for a in ahead if a)
    covered = (ahead[-1] - t).total_seconds() / 86400 if ahead else 0
    if covered < MIN_BUFFER_DAYS:
        problems.append(
            f"Content buffer is low: {len(ahead)} Instagram post(s) queued, covering {covered:.1f} days "
            f"(target {MIN_BUFFER_DAYS}+). The video agent needs to make more, or approvals are waiting in post-queue.md.")

    done = [parse_ist(i.get("when_ist")) for i in items if i.get("ig") in ("posted", "scheduled")]
    done = [d for d in done if d and d <= t]
    last = max(done) if done else None
    if not last or (t - last).total_seconds() > STALE_HOURS * 3600:
        when = f"{last:%Y-%m-%d %H:%M}" if last else "never"
        problems.append(f"No Instagram post went out in the last {STALE_HOURS} hours (last: {when} IST).")
    return problems


def main():
    dry = "--dry" in sys.argv
    problems = check(dry)
    for p in problems:
        print("-", p.splitlines()[0])
    if not problems or dry:
        return
    stamp = STUDIO / "state" / "watchdog-last-email.txt"
    today = now().date().isoformat()
    if stamp.exists() and stamp.read_text().strip() == today:
        return
    body = "The content pipeline needs attention:\n\n" + "\n\n".join(problems) + \
        "\n\nDashboard: ~/Documents/dmyor-videos/studio/DASHBOARD.md"
    r = subprocess.run([sys.executable, str(STUDIO / "tools" / "notify.py"), "Pipeline needs you", "-"],
                       input=body, text=True, capture_output=True)
    print(r.stdout.strip() or r.stderr.strip())
    if r.returncode == 0:
        stamp.parent.mkdir(exist_ok=True)
        stamp.write_text(today)


if __name__ == "__main__":
    main()
