#!/bin/zsh
# process.sh <project-dir> <name> <geometry> [--keep-canvas]
#
# Turns assets/raw/<name>.png into a transparent, trimmed, resized site/img/<name>.webp.
#   - Codex sometimes returns a PNG that is already transparent and sometimes a flat #00FF00 background;
#     both are handled (own alpha is used if present, otherwise the green is keyed out and de-spilled).
#   - The picture is trimmed to the subject, so its bottom edge is where the subject touches the ground.
#   - geometry is ImageMagick style: 1500x (width) or x900 (height). Aim for about 2x the largest size it is shown at.
#   - --keep-canvas skips the trim. Use it for two renders that must line up pixel for pixel
#     (a character and its "transformed" twin, wiped over each other).
set -u
Q=${Q:-86}   # WebP quality; hatched styles (engraving, ink-wash) compress poorly, try Q=74
P=${1:A}; name=$2; geo=$3; keep=${4:-}
in=$P/assets/raw/$name.png; out=$P/site/img/$name.webp; t=${TMPDIR:-/tmp}/proc_$$_$name
[[ -f $in ]] || { echo "missing $in"; exit 2 }
mkdir -p $P/site/img
if [[ $(magick identify -format '%[opaque]' $in) == False ]]; then
  magick $in -channel A -level 10%,100% +channel ${t}_c.png
else
  magick $in -fx "gr=g-max(r,b); 1-(gr-0.10)*2.8" -clamp -colorspace gray ${t}_m.png
  magick $in -channel G -fx "min(g,max(r,b)*1.02)" +channel ${t}_d.png
  magick ${t}_d.png ${t}_m.png -alpha off -compose CopyOpacity -composite ${t}_c.png
fi
if [[ $keep == --keep-canvas ]]; then
  magick ${t}_c.png -resize $geo -quality $Q -define webp:alpha-quality=90 $out
else
  box=$(magick ${t}_c.png -alpha extract -threshold 14% -format '%@' info:)
  magick ${t}_c.png -crop $box +repage -resize $geo -quality $Q -define webp:alpha-quality=90 $out
fi
command rm -f ${t}_c.png ${t}_m.png ${t}_d.png
magick identify -format '%f %wx%h\n' $out
