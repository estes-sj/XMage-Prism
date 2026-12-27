#!/usr/bin/env bash
# Turns the frames that webclient/e2e/zz-gifs.local.spec.ts records (webclient/gifs.local/<name>/) into moving WebP pictures here.
#   docs/media/make-gifs.sh [name ...]      (every recorded scene when no name is given)
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
src="$here/../../webclient/gifs.local"
names=("$@")
[ ${#names[@]} -eq 0 ] && names=($(cd "$src" && ls -d */ | tr -d /))
for n in "${names[@]}"; do
  quality=60
  while :; do
    ffmpeg -loglevel error -y -f concat -i "$src/$n/frames.txt" -vf "fps=15,scale=1280:720:flags=lanczos" \
      -c:v libwebp_anim -quality "$quality" -compression_level 4 -loop 0 "$here/$n.webp"
    size=$(stat -c %s "$here/$n.webp")
    # GitHub shows pictures up to 10 MB
    { [ "$size" -le 9500000 ] || [ "$quality" -le 30 ]; } && break
    quality=$((quality - 10))
  done
  echo "$n.webp $((size / 1024)) KB at quality $quality"
done
