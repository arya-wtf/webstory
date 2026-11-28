# Art: ordering and preparing the pictures

Pictures come from Codex CLI's built-in image tool (it uses its own login; no key is handled).
Landscape, water, sky, lights and foreground silhouettes are drawn in code, so the order list is short:
characters and one set piece per place.

## What to order

**Scroll type** (about 10–12 images)
- 1 hero portrait for the title (portrait 2:3, cropped at mid-thigh so its bottom edge can sit on the bottom of the screen).
- The travellers, each **strictly side-on, facing right, whole body, feet off the ground**: the lead, the
  person or thing being escorted, a group. Plus any vehicle (a boat: "complete hull, no water").
- 1 set piece per chapter in **flat front or side elevation, standing on one straight base line**: a
  building, a street front, a hamlet, a shrine, a harbour, a castle.
- Order buildings **without** fire, smoke, lamplight or people. Those are added in code so they can move.

**Slides type** (one plate + one to three cut-outs per scene)
- 1 **plate** per scene: a full-bleed photograph or painting, 3:2, with the left third calm (the words sit
  there). Every plate a different place, hour and colour; the plate is the scene, so never two alike. No
  people, vehicles or the subject in it: those are cut-outs, so they can move.
- 1 subject cut-out per scene (it explodes on high) and up to two companions: a traveller, a boat, a moon.
  Same lighting mood as its plate. Clouds and other cut-outs can be reused across scenes.
- Worked briefs: `assets/example-slides/prompt-plate.md` and `prompt-cutout.md`.

**Poster type** (about 12–14 images)
- 1 hero bust or portrait, front-facing.
- 1 "after" twin of the hero for the pinned transformation: same pose, framing and size, new state.
- 2 states for each person in the closing gallery (plain, and the hover state).
- 1 map or diagram base, and a pair of small pictures per timeline entry if the design has them.

## The brief

One file per picture in `prompts/<name>.md`, six short parts (five when no reference is attached).
Samples: `prompt-hero.md` and `prompt-set-piece.md` in the skill's `assets/example-scroll/`
(also copied into a new project's `_example/`).

1. **Reference** (only when one is attached): either "this shows the same person, keep costume and
   colours identical" or "use it ONLY for drawing style and ink colours; do not draw the person".
2. **Subject:** who or what, the view (front, three-quarter, strict side-on), what they wear and hold,
   which way they face and move, what is deliberately absent.
3. **Composition:** how much of the frame it fills, where it is cropped, the base line, the aspect ratio
   (2:3 portrait, 3:2 landscape, 1:1).
4. **Background:** "one perfectly flat solid chroma-key green (#00FF00) fill from edge to edge, no shadow,
   no gradient, no ground line, nothing else."
5. **Style block, identical in every brief:** the print or poster tradition you committed to, "solid flat
   colour shapes, clean hard edges, no outlines, no gradients, no cast shadow", the exact ink list with
   hex values, "evenly lit, neutral daylight colours", and **"no green anywhere on the subject"**
   (green is the key colour; a green tree would be cut out).
6. "No text, no letters, no numbers, no logos, no watermark, no border."

The style block is what keeps eleven pictures looking like one hand. Write it once and paste it.
For the scroll type keep it daylight-neutral: the page's light layer makes dawn and night.

**Design a world without green.** Green is the key colour, so plan foliage, water and cloth in your own
inks (the ninja site's cedars are indigo; a Javanese one drew its palms in batik brown). It also keeps
the limited-ink print look honest. `process.sh` keys green only, so do not switch key colour.

**Over twelve pictures? Cut in this order:** a set piece that can be drawn as a simple SVG shape (a wall,
a gate, rocks, a hut); a second state of the cast that a prop or an occluder could suggest instead;
a background group. Keep the hero, the lead traveller and the set pieces of the first and last chapter.

## Render

List the pictures in `prompts/order.txt`, hero first, then every other line with the hero as its reference:

```
hero
run-hero hero
escort hero
temple hero
```

```bash
S=~/.claude/skills/paralaxxnyatu/scripts
$S/render_all.sh <project> > <project>/logs/render_all.log 2>&1     # run in the background
```

It renders one at a time on purpose: two Codex image jobs at once have copied each other's result
before. Each picture takes one to two minutes. **Look at the first one before the rest finish**; if the
style is off, fix the style block and delete the bad renders so they are redone. Build the page while it runs.

## Process

```bash
$S/process.sh <project> hero x1500            # geometry = about 2x the largest size on screen
$S/process.sh <project> run-hero x460
$S/process.sh <project> temple 1500x
$S/process.sh <project> hero-after x1500 --keep-canvas     # twins that must stay registered: no trimming
```

Slides plates have no cut-out: resize only, `magick assets/raw/<plate>.png -resize 2200x -quality 80 site/img/<plate>.webp`
(about 60–160 KB each). Their cut-outs go through `process.sh` as usual.

The script copes with both things Codex returns (a truly transparent PNG, or the flat green), trims to
the subject so the bottom edge is the ground line, and writes WebP into `site/img/`.
Typical sizes: hero 1500px tall, set pieces 1400–1536px wide, travellers 420–820px tall.
The whole `img/` folder for a site should land under about 1 MB.

Then make a contact sheet on paper colour and look at every picture once before placing any:
`$S/sheet.sh <out.jpg> 2 700 <project>/site/img/*.webp`

## Fonts

```bash
python3 $S/fetch_fonts.py <project>/site/fonts "Anton" "Newsreader:ital,opsz,wght@0,6..72,400..600;1,6..72,400..600" "DM Mono:wght@400;500" \
  --glyphs "Shippori Mincho B1:wght@800=伊賀越え本能寺堺"
```

The families must be on Google Fonts (the script downloads from there).
Self-hosted, latin + latin-ext (macrons included). `--glyphs` makes one tiny file with just the listed
characters, for kanji or any script where the full font is megabytes; re-run it with the full list
whenever a character is added, or the new one silently falls back to a system font.

## Development stages: chained renders

When the main character changes (development on), every stage is its own picture, and they must line up
so the change can happen in place.

- Render stage 1 from the hero brief. Render stage 2 with **stage 1 attached as the reference** and the
  opening line "it shows this same character at the exact same pose, framing, size and position; keep
  them identical, change ONLY what the brief says". Stage 3 from stage 2, and so on. Never skip a link.
- Do the same chain for the side-on traveller (bike 1 → bike 2 → bike 3), and for the front title figure if
  it transforms at the top.
- Describe the new parts precisely and the unchanged parts in one phrase ("the same white suit").
- Process every stage with `process.sh … --keep-canvas` at the same geometry, so all stages have the same
  size and the wipe or crossfade lines up.
- Look at the stages side by side before wiring them. If a face or a pose drifted, re-render that stage
  (delete the PNG and run `render_all.sh` again); if it still drifts, fall back to `stageMode: 'hide'` and
  swap behind an occluder, where drift does not show.
- Budget: +1 picture per stage per pose (front and side). A three-stage hero with a title transformation
  is about 6 extra pictures.
