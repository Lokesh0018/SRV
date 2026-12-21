#!/usr/bin/env bash
# Rebuilds the hero video and posters from the master. Run from the project
# root; needs ffmpeg, python with numpy and Pillow. Takes several minutes.
set -euo pipefail
TMP=$(mktemp -d)
TAGS="-color_range pc -colorspace bt709 -color_primaries bt709 -color_trc iec61966-2-1"
vp9 () { # graded input, crf, output  (constant quality, two passes)
  ffmpeg -y -i "$1" -an -c:v libvpx-vp9 -crf $2 -b:v 0 -row-mt 1 -tile-columns 2 -g 48 -pass 1 -passlogfile "$TMP/pl" -cpu-used 4 -f null - &&
  ffmpeg -y -i "$1" -an -c:v libvpx-vp9 -crf $2 -b:v 0 -row-mt 1 -tile-columns 2 -g 48 -pass 2 -passlogfile "$TMP/pl" -cpu-used 1 \
    -auto-alt-ref 1 -lag-in-frames 25 "$TMP/enc.webm" &&
  # Repackage (no re-encode): write the full colour tags, which Chrome's
  # hardware decoder on Windows needs (without them it stops with a decode
  # error), and put the index (Cues) at the front so playback starts without
  # first fetching the end of the file.
  ffmpeg -y -i "$TMP/enc.webm" -c copy $TAGS -chroma_sample_location left -cues_to_front 1 "$3"; }
for spec in "1920 36" "1280 38"; do
  set -- $spec
  python scripts/hero-video/grade.py y4m $1 "$TMP/graded-$1.mkv"
  vp9 "$TMP/graded-$1.mkv" $2 src/assets/video/hero-$1.webm
  python scripts/hero-video/grade.py png $1 "$TMP/poster-$1.png"
  python -c "from PIL import Image; Image.open('$TMP/poster-$1.png').save('public/media/hero-poster-$1.webp', 'WEBP', quality=80, method=6)"
done
rm -rf "$TMP"
