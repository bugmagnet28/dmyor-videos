"""Bake a background music bed under a finished reel.

  python3 studio/tools/add_music.py IN.mp4 MUSIC.mp3 OUT.mp4 [level=0.2] [start_s=0]

level is the music's loudness relative to the reel's own audio (voice + sfx) as an amplitude ratio:
0.2 = 20% (about 14 dB under the voice). The music fades in over 1.5 s and out over the last 3 s,
starts at start_s inside the track, and the result is normalised to -14 LUFS for Instagram.
Use only tracks whose licence allows embedding (studio/music-library/*/LICENSES.md).
"""
import json, math, subprocess, sys

def loudness(path):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", path, "-af", "loudnorm=print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(json.loads(r[r.rindex("{"):r.rindex("}") + 1])["input_i"])

src, music, out = sys.argv[1:4]
level = float(sys.argv[4]) if len(sys.argv) > 4 else 0.2
start = float(sys.argv[5]) if len(sys.argv) > 5 else 0.0
dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", src], capture_output=True, text=True).stdout)
target = loudness(src) + 20 * math.log10(level)          # e.g. -14.2 LUFS voice -> -28.2 LUFS music
bed = (f"[1:a]atrim=start={start}:duration={dur},asetpts=PTS-STARTPTS,loudnorm=I={target:.1f}:TP=-6:LRA=11,"
       f"afade=t=in:d=1.5,afade=t=out:st={max(0, dur - 3):.2f}:d=3,aresample=48000[m]")
mix = f"{bed};[0:a]aresample=48000[v];[v][m]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5[a]"
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", src, "-i", music, "-filter_complex", mix, "-map", "0:v", "-map", "[a]",
                "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out], check=True)
print(f"music bed at {level:.0%} ({target:.1f} LUFS under the voice) -> {out}")
