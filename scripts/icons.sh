#!/bin/sh
# Makes the icons of the page and the Home Screen from one picture. Needs `sips` (macOS) and `ffmpeg`.
#   npm run icons                          uses art/ui/icon.png
#   npm run icons -- <folder>/icon.png     first takes a new render of art/ui/icon.py as art/ui/icon.png
# The picture fills its square without transparency and keeps the art inside the central 80% circle, because
# icon-512.png is also the maskable icon.
set -eu
[ $# -eq 0 ] || new=$(cd "$(dirname "$1")" && pwd)/$(basename "$1")
cd "$(dirname "$0")/.."
for tool in sips ffmpeg; do command -v $tool >/dev/null || { echo "$tool is missing" >&2; exit 1; }; done
src=art/ui/icon.png
[ -z "${new:-}" ] || sips -s format png -z 512 512 "$new" --out $src >/dev/null

# 256 colors: a third of the size, and the grain of the clay hides the difference.
icon() { ffmpeg -loglevel error -y -i $src -vf "scale=$1:$1:flags=lanczos,format=rgb24,split[a][b];[a]palettegen=stats_mode=full[p];[b][p]paletteuse=dither=floyd_steinberg" -frames:v 1 -update 1 "public/icons/$2.png"; }
icon 512 icon-512
icon 192 icon-192
icon 180 apple-touch-icon
icon 64 icon-64
ls -l public/icons | awk 'NR > 1 { print $5, $9 }'
