#!/bin/zsh
# render fact02..fact14 sequentially: audio mix, frame capture, encode to ready-to-post
cd "$(dirname "$0")/../../.."
names=(x x onion brain-freeze foot-asleep sore-muscles sunburn jellyfish knuckles goosebumps headache stomach-growl stubbed-toe cant-sleep yawning)
for i in {2..14}; do
  n=$(printf "%02d" $i); D=reels/fact-twist-series/fact$n; OUT=ready-to-post/fact$n-${names[$((i+1))]}
  tts/.venv/bin/python reels/fact-twist-series/common/make_audio.py $i > $D/audio.log 2>&1 || { echo "audio FAIL $n"; continue; }
  while [ -e /tmp/dmyor-pixel-render.lock ]; do sleep 15; done; echo $$ > /tmp/dmyor-pixel-render.lock
  node record.js --page $D/film.html --out $D/film.mp4 --audio $D/audio_mixed.mp3 --fps 30 > $D/record.log 2>&1; rc=$?
  rm -f /tmp/dmyor-pixel-render.lock
  [ $rc = 0 ] || { echo "render FAIL $n"; continue; }
  mkdir -p $OUT && ffmpeg -loglevel error -y -i $D/film.mp4 -c:v libx264 -crf 23 -maxrate 10M -bufsize 20M -preset slow -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart $OUT/video.mp4 && echo "done $n $(date +%H:%M)"
done
echo ALL DONE
