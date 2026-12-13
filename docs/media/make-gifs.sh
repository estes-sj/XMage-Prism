#!/usr/bin/env bash
# Turns the frames that webclient/e2e/zz-gifs.local.spec.ts records (webclient/gifs.local/<name>/) into GIFs here.
#   docs/media/make-gifs.sh [name ...]      (every recorded scene when no name is given)
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
src="$here/../../webclient/gifs.local"
names=("$@")
[ ${#names[@]} -eq 0 ] && names=($(cd "$src" && ls -d */ | tr -d /))
for n in "${names[@]}"; do
  fps=10
  while :; do
    ffmpeg -loglevel error -y -f concat -i "$src/$n/frames.txt" \
      -vf "fps=$fps,scale=1280:720:flags=lanczos,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle" \
      "$here/$n.gif"
    size=$(stat -c %s "$here/$n.gif")
    # GitHub shows GIFs up to 10 MB
    { [ "$size" -le 9500000 ] || [ "$fps" -le 8 ]; } && break
    fps=$((fps - 2))
  done
  echo "$n.gif $((size / 1024)) KB at $fps fps"
done
