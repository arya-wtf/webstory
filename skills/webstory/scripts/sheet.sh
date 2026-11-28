#!/bin/zsh
# sheet.sh <out.jpg> <columns> <cell-width> <image> [<image> ...]
#
# Tiles screenshots into one contact sheet so a whole journey can be reviewed in a single look.
#   sheet.sh /tmp/sheet.jpg 2 760 verify/d_*.png        (desktop: 2 columns reads well)
#   sheet.sh /tmp/sheet.jpg 5 312 verify/m_*.png        (phone: 5 columns)
# Keep a sheet to about 8-10 images; make several sheets for a long page.
set -u
out=$1; cols=$2; cw=$3; shift 3
t=${TMPDIR:-/tmp}/sheet_$$; i=0; rows=()
while (( $# )); do
  row=(); for (( c = 0; c < cols && $# > 0; c++ )); do row+=($1); shift; done
  magick $row -resize ${cw}x -bordercolor '#222222' -border 5 -background '#222222' +append ${t}_$i.png
  rows+=(${t}_$i.png); (( i++ ))
done
magick $rows -background '#222222' -append -quality 86 $out
command rm -f $rows
echo "$out"
