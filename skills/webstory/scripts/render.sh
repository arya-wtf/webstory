#!/bin/zsh
# Usage: render.sh <project-dir> <name> [reference.png]
# Renders <project-dir>/prompts/<name>.md with Codex CLI's built-in image generation
# into <project-dir>/assets/raw/<name>.png. Log goes to <project-dir>/logs/<name>.log.
# Codex uses its own login; no API key is read or written here.
set -u
P=${1:A}; name=$2; ref=${3:-}
mkdir -p $P/assets/raw $P/logs
out=$P/assets/raw/$name.png
brief=$(cat $P/prompts/$name.md)
ask="Use your built-in image generation tool to create exactly ONE image from the brief below.${ref:+ The attached image is a reference; use it the way the brief says.} After it is generated, copy the resulting PNG file to $out. Do not create or modify any other files. Then reply with only the saved path.

$brief"
args=(exec --skip-git-repo-check -C $P -s workspace-write)
[[ -n $ref ]] && args+=(-i ${ref:A} --)
start=$(date +%s)
# stdin must be closed, or codex exec waits for more input forever
codex $args "$ask" < /dev/null > $P/logs/$name.log 2>&1
echo "exit $? after $(( $(date +%s) - start ))s" >> $P/logs/$name.log
[[ -f $out ]] && echo "ok $name" || echo "MISSING $name"
