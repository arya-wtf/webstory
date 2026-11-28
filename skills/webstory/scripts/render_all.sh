#!/bin/zsh
# render_all.sh <project-dir>
#
# Renders every brief listed in <project>/prompts/order.txt with Codex CLI, ONE AT A TIME.
# (Two Codex image jobs running at once can each copy the other's picture.)
# Run it in the background and keep building; it skips anything already in assets/raw, so it is safe to re-run.
#
# order.txt, one image per line:
#     hero                 -> renders prompts/hero.md
#     run-hero hero        -> renders prompts/run-hero.md with assets/raw/hero.png attached as the reference
# Put the image everything else should match (usually the main character) first.
set -u
P=${1:A}; here=${0:A:h}
[[ -f $P/prompts/order.txt ]] || { echo "missing $P/prompts/order.txt"; exit 2 }
command -v codex >/dev/null || { echo "codex CLI not found on PATH"; exit 2 }
mkdir -p $P/assets/raw $P/logs
while read -r name ref; do
  [[ -z $name || $name == \#* ]] && continue
  if [[ -f $P/assets/raw/$name.png ]]; then echo "skip $name (already rendered)"; continue; fi
  if [[ -n ${ref:-} ]]; then $here/render.sh $P $name $P/assets/raw/$ref.png & else $here/render.sh $P $name & fi
  pid=$!
  ( sleep 600; pkill -f "assets/raw/$name.png" ) & wd=$!     # give up on one image after 10 minutes
  wait $pid; kill $wd 2>/dev/null
  echo "$(date +%H:%M:%S) done $name"
done < $P/prompts/order.txt
# identical files mean a job copied the wrong picture: re-render those
dups=$(md5 -r $P/assets/raw/*.png 2>/dev/null | awk '{print $1}' | sort | uniq -d | wc -l | tr -d ' ')
[[ $dups != 0 ]] && echo "WARNING: $dups duplicate image(s) in assets/raw; delete the copies and run again"
echo ALL_DONE
