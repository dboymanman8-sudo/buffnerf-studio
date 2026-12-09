#!/usr/bin/env bash
# Build one episode end to end: voice -> timeline -> render -> mix -> final mp4 (+ the Short if requested).
# Usage: pipeline/make.sh episodes/<id> [--short] [--draft]
set -euo pipefail
DIR="${1%/}"; shift || true
SHORT=0; DRAFT=0
for a in "$@"; do [[ $a == --short ]] && SHORT=1; [[ $a == --draft ]] && DRAFT=1; done
ID=$(basename "$DIR")
CONC=${RENDER_CONCURRENCY:-1}
SCALE=1; [[ $DRAFT == 1 ]] && SCALE=0.5

python3 pipeline/voice.py "$DIR/episode.json"

build() { # $1 = long|short, $2 = composition id
  npx tsx pipeline/timeline.ts "$DIR/episode.json" $([[ $1 == short ]] && echo short)
  npx remotion render src/index.ts "$2" "$DIR/build/picture-$1.mp4" --props="$DIR/build/props-$1.json" \
    --codec=h264 --crf=18 --concurrency="$CONC" --scale="$SCALE"
  python3 pipeline/mix.py "$DIR" "$1"
  ffmpeg -v error -y -i "$DIR/build/picture-$1.mp4" -i "$DIR/build/mix-$1.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest "$DIR/build/$ID-$1.mp4"
  echo "done: $DIR/build/$ID-$1.mp4"
}
build long Episode
[[ $SHORT == 1 ]] && build short Short
exit 0
