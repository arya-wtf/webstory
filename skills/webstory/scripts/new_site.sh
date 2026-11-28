#!/bin/zsh
# new_site.sh <project-dir> <scroll-v|object|slides|scroll|poster> <name>   (scroll-v = vertical, the default; object = one object changing form;
#                                                                         slides = one full scene per screen; scroll = horizontal)
#
# Lays out a new project:
#   site/            what gets served (img/, fonts/, vendor/ with GSAP + Lenis, _headers)
#                    scroll-v, object and slides also get their engine, index.html and theme.css from the templates;
#                    you write site/story.js and fill in the {{PLACEHOLDERS}}
#   prompts/         one image brief per file + order.txt
#   assets/raw/      untouched renders
#   study/           notes and captures of a reference site
#   verify/          screenshots taken while checking
#   _example/        finished sites to READ (for scroll-v: example-low and example-high). Never served.
#   wrangler.jsonc   only used if the user asks to deploy to Cloudflare
# Refuses to touch a folder that already has a site in it.
set -u
P=${1:A}; kind=$2; name=$3; skill=${0:A:h:h}
[[ $kind == scroll || $kind == scroll-v || $kind == object || $kind == slides || $kind == poster ]] || { echo "type must be scroll-v (vertical), object, slides, scroll (horizontal) or poster"; exit 2 }
[[ -e $P/site/index.html ]] && { echo "$P already has a site; pick another folder"; exit 2 }
mkdir -p $P/site/img $P/site/fonts $P/prompts $P/assets/raw $P/logs $P/study $P/verify $P/_example
[[ $kind != slides ]] && mkdir -p $P/site/vendor
# slides needs no GSAP or Lenis: its engine tweens the scroll itself
[[ $kind != slides ]] && cp $skill/assets/vendor/gsap.min.js $skill/assets/vendor/lenis.min.js $P/site/vendor/
[[ $kind == poster ]] && cp $skill/assets/vendor/ScrollTrigger.min.js $P/site/vendor/
cp $skill/assets/_headers $P/site/_headers
if [[ $kind == slides ]]; then
  cp $skill/assets/engine/engine-slides.js $skill/assets/engine/engine-slides.css $P/site/
  cp $skill/assets/engine/index-slides.template.html $P/site/index.html
  cp $skill/assets/engine/theme-slides.template.css $P/site/theme.css
  mkdir -p $P/_example/slides; cp -R $skill/assets/example-slides/. $P/_example/slides/
elif [[ $kind == object ]]; then
  cp $skill/assets/engine/engine.css $skill/assets/engine/engine-object.js $skill/assets/engine/engine-object.css $P/site/
  sed -e 's|<link rel="stylesheet" href="engine.css">|<link rel="stylesheet" href="engine.css">\n<link rel="stylesheet" href="engine-object.css">|' -e 's|<script src="engine.js"></script>|<script src="engine-object.js"></script>|' $skill/assets/engine/index.template.html > $P/site/index.html
  cp $skill/assets/engine/theme.template.css $P/site/theme.css
  mkdir -p $P/_example/object; cp -R $skill/assets/example-object/. $P/_example/object/
elif [[ $kind == scroll-v ]]; then
  cp $skill/assets/engine/engine.js $skill/assets/engine/engine.css $P/site/
  cp $skill/assets/engine/index.template.html $P/site/index.html
  cp $skill/assets/engine/theme.template.css $P/site/theme.css
  for ex in low high; do mkdir -p $P/_example/$ex; cp -R $skill/assets/example-$ex/. $P/_example/$ex/; done
else
  cp $skill/assets/example-$kind/* $P/_example/
fi
print -r -- "{
  \"name\": \"$name\",
  \"compatibility_date\": \"$(date +%Y-%m-%d)\",
  \"assets\": { \"directory\": \"./site\" },
  \"workers_dev\": true,
  \"preview_urls\": false
}" > $P/wrangler.jsonc
: > $P/prompts/order.txt
echo "ready: $P  (type $kind)"
[[ $kind == scroll-v || $kind == object || $kind == slides ]] && echo "next: write site/story.js (references/engine.md), the briefs in prompts/, theme.css from the style file, then fill index.html"
[[ $kind != scroll-v && $kind != object && $kind != slides ]] && echo "next: write the story and the look, then the briefs in prompts/, then build into site/"
