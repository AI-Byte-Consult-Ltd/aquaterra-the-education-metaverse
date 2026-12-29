#!/bin/bash
# bash make.sh <scene> <out.mp4>   films one scene in four parts at once, 60 frames a second, and joins it with its sound
set -e; D=$(cd "$(dirname "$0")" && pwd); W=$(mktemp -d); export NODE_PATH=$(npm root -g)
for i in 0 1 2 3; do node "$D/shoot.js" "$D/scenes/$1.js" "$W/f" $i 4 60 & P="$P $!"; done
python3 "$D/sound.py" "$1" "$W/a.wav"; for p in $P; do wait $p; done
ffmpeg -v error -y -framerate 60 -i "$W/f/%05d.jpg" -i "$W/a.wav" -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -preset medium -crf 19 -maxrate 14M -bufsize 20M -colorspace bt709 -color_primaries bt709 -color_trc bt709 -af loudnorm=I=-14:TP=-1.5 -ar 48000 -c:a aac -b:a 192k -shortest -movflags +faststart "$2"
rm -rf "$W"
