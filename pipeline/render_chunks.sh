#!/usr/bin/env bash
# Render an episode in chunks, two single-worker renderers at a time; finished chunks are skipped on rerun.
# Usage: pipeline/render_chunks.sh episodes/<id> [chunks=8] [parallel=2]
set -uo pipefail
DIR="${1%/}"; N=${2:-8}; P=${3:-2}
TOTAL=$(python3 -c "import json;print(json.load(open('$DIR/build/timeline-long.json'))['total'])")
mkdir -p "$DIR/build/chunks"
seq 0 $((N-1)) | xargs -P "$P" -I{} bash -c '
  i={}; s=$(( i * '"$TOTAL"' / '"$N"' )); e=$(( (i+1) * '"$TOTAL"' / '"$N"' - 1 ))
  out='"$DIR"'/build/chunks/part_$(printf %02d $i).mp4
  [ -s "$out.done" ] && exit 0
  npx remotion render src/index.ts Episode "$out" --props='"$DIR"'/build/props-long.json --codec=h264 --crf=18 --concurrency=1 --frames=$s-$e --browser-executable=/usr/bin/google-chrome > '"$DIR"'/build/chunks/log_$i.txt 2>&1 && echo ok > "$out.done"
'
ls "$DIR"/build/chunks/*.done | wc -l
