#!/bin/bash
# reels/choices-series/render.sh <slug> : render reels/<slug>/film.html -> ready-to-post/<slug>/video.mp4 (waits for the render lock)
S=$1; cd "$(dirname "$0")/../.."
while pgrep -f "react-snap|deploy.sh" >/dev/null || [ -e /tmp/dmyor-pixel-render.lock ]; do sleep 20; done
echo $$ > /tmp/dmyor-pixel-render.lock
node record.js --page reels/$S/film.html --out reels/$S/film.mp4 --audio reels/$S/audio_mixed.mp3 --fps 30 > reels/$S/record.log 2>&1; rc=$?
rm -f /tmp/dmyor-pixel-render.lock
[ $rc = 0 ] || { echo "render failed $S"; exit 1; }
mkdir -p ready-to-post/$S && ffmpeg -loglevel error -y -i reels/$S/film.mp4 -c:v libx264 -crf 23 -maxrate 10M -bufsize 20M -preset slow -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart ready-to-post/$S/video.mp4 && ls -la ready-to-post/$S/video.mp4
