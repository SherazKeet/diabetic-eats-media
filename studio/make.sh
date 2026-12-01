#!/bin/bash
# Build one reel with the v5 studio pipeline.
#   bash studio/make.sh scripts/2026-12-01.json reels/diabetic-eats-2026-12-01.mp4
set -e
SCRIPT="$(cd "$(dirname "$1")" && pwd)/$(basename "$1")"
OUT="$(cd "$(dirname "$2")" && pwd)/$(basename "$2")"
HERE="$(cd "$(dirname "$0")" && pwd)"
cd "$HERE"
mkdir -p out
python3 build.py "$SCRIPT"
node song.js
node engine/render.js video
node engine/render.js mux
# compress for upload (engine master is very high bitrate)
ffmpeg -loglevel error -y -i out/studio.mp4 -c:v libx264 -crf 21 -preset veryfast -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart "$OUT"
echo "reel ready: $OUT ($(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT")s)"
