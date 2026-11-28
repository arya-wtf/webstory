---
name: webstory
description: >-
  Build a story website where every chapter fuses into one continuous parallax world, from a single prompt:
  ask four inputs (creativity low/medium/high, story depth = number of chapters, main-character development
  on/off, visual style from eight), then storyboard, order illustrations from Codex CLI, build on a
  configurable vertical engine, and check it on desktop and phone. Also builds the horizontal handscroll
  variant and the "poster" type (numbered chapters with dense micro-interactions matched to a reference site).
  Use this whenever the user says webstory, web story, "website cerita", "cerita yang nyatu", "parallax
  menyatu", "section-nya nyatu", "satu gulungan", scrollytelling, "one-scroll story", "kayak website ninja",
  "kayak Diponegoro", "kayak astronout", "micro-interaction kaya website ini", or asks for a story,
  history, legend, journey or hero site told through scroll animation, even if the skill is not named.
  Not for ordinary landing pages, dashboards or web apps.
---

# webstory · v1.0

A story told as **one world**. The screen stays put and a camera travels down a tall landscape as the
reader scrolls: chapters are places further down the road, the light changes with the hour, and the main
character never leaves the screen. Three earlier builds taught everything here; v1.0 turns their
lessons into four inputs and an engine you configure instead of rewrite.

| Type | What it is | Read first |
|---|---|---|
| **scroll · vertical** (default) | Camera descends a zigzag road down a slope or a city | `references/engine.md`, `references/vertical-world.md` |
| scroll · horizontal | Camera tracks sideways like a handscroll (only when asked: "horizontal", "ke samping", "kayak ninja") | `references/one-scroll-world.md` |
| poster | Numbered chapters, motion matched to a measured reference site, a pinned transformation | `references/poster-site.md`, `references/study.md` |

## 1. Intake: always ask first

Before anything else (no folder, no files, no renders), ask the four inputs in **one** question card
(AskUserQuestion, four questions). Ask every time the skill runs, including the first run after it is
installed in a new agent. Put the recommended option first in each question.

| Input | Options | Default (the "minimal version") |
|---|---|---|
| **Kreativitas** (creativity) | low · medium · high | low |
| **Kedalaman** (depth) | low = 4 chapters · medium = 6 · high = 8–10 · or a number | low (4) |
| **Development** (main character changes) | nyala (rising or falling) · mati | mati |
| **Style** | one of the eight below · "terserah" (you pick) | you pick from the story |

Skip the card only when the prompt already answers all four, or when the user says they just want it
run ("udah jalanin aja", "terserah", "langsung aja", "skip"): then use the **minimal version** (low,
4 chapters, development off, a style you choose) and say so in one line. If the prompt answers some, ask
only the rest. Infer type, direction, language and subject from the prompt; ask only if there is no
subject at all.

Then send one short message in the user's language with every decision, and keep going:

```
Tipe:        scroll vertikal
Input:       kreativitas low · kedalaman 5 babak · development mati · style engraving
Cerita:      <one sentence>
Acuan:       <the style's concrete object: "pelat ukiran buku perjalanan Jawa 1850-an">
Bahasa:      Indonesia
```

## 2. What each input changes

### Creativity: which effects exist (the engine reads `creativity` and gates everything)

| | low | medium | high |
|---|---|---|---|
| Parallax, light by the hour, text reveal, menu, route | ✓ | ✓ | ✓ |
| Particles (petals, rain, embers, fireflies) | none | `signature` kinds only, 2–3 chapters | every kind, every chapter |
| Title figure breathes, eyes blink | no | yes | yes |
| Travellers bounce, lean, flip at bends | glide, turn instantly | yes | yes |
| Asides | plain notes | turn over on click | turn over on click |
| Headings lean with scroll speed, label scramble, pointer depth | no | yes | stronger |
| Per-scroll effects (flash, shake, glitch, zoom) | no | no | yes, one or more per chapter |
| Character stage change | hidden swap behind an occluder | flash + quick crossfade | scrubbed transformation on screen |

Creativity is effects only. The look comes from the style.

### Depth: number of chapters, which sets the length

| | Chapters | Levels (bends) | Scroll length | Text | Pictures |
|---|---|---|---|---|---|
| low | 4 | 9 | ~9 screens | 2 beats per chapter, 1–2 asides | ~6 |
| medium | 6 | 13 | ~13 screens | 2 beats + asides | ~9 |
| high | 8–10 | 17–21 | ~17–21 screens | 2–3 beats + asides + facts in the coda | ~11–14 |

A number ("kedalaman 5") is the chapter count. `levels = chapters × 2 + 1`.

### Development: does the main character change?

- **mati (off)** — one look from start to end; only the world changes.
- **nyala (on)** — 2–4 stages tied to chapters. Pick the kind the story has: companions join (a band
  forms), the vehicle changes (horse → boat), the look evolves (armour adds up, rank, age), or power grows
  (glow). It may **fall** too: companions leave, the horse is lost, the armour cracks. How the change is
  shown follows creativity (table above). Each stage is a separate render chained from the previous one;
  see `references/art.md`.

### Style: eight that work for this kind of site

| Style | Fits | Built |
|---|---|---|
| `papercut` | history, folklore, journeys; the safe default | Iga Crossing, Diponegoro |
| `engraving` | documentary, old places, nature, expeditions | Sumbu Merapi |
| `cyberpunk` | heroes, sci-fi, cities at night | Topeng Jalak |
| `retro-futurism` | science, space, invention | Astronout (poster) |
| `art-deco` | travel, cities, trains, ships, heritage brands | – |
| `ink-wash` | quiet, spiritual, mountains and rivers | – |
| `pixel` | games, nostalgia, kids | – |
| `claymation` | children's stories, cheerful brands | – |

Each has a file in `references/styles/` with the Codex style block, inks, typefaces, texture, light
system and motion character. Read only the chosen one. Styles that are pure UI layouts (glass, bento,
swiss, brutalism) are left out on purpose: this site needs a world to paint.

Never reuse a previous build's palette and typefaces; the style is a family, the acuan makes it new.

## 3. The run (vertical)

Roughly 40–70 minutes, most of it Codex rendering in the background. Keep the Mac awake
(`caffeinate -i -t <seconds> &`) and stop it at the end. Build **locally** unless the user asks to deploy.

```bash
S=~/.claude/skills/webstory/scripts    # the scripts/ folder beside this SKILL.md
```
Needs Node 18+ with Playwright and a Chromium (found automatically; `PW_CORE` / `PW_EXE` override),
ImageMagick, Python 3, Codex CLI signed in, and `wrangler` only for deploying.

1. **Scaffold.** `$S/new_site.sh <project-dir> scroll-v <name>` copies the engine, a page template,
   the vendored libraries and both worked examples into the project.
2. **Storyboard in `story.js` first.** Chapters, levels, every beat and aside, the light keyframes, the
   cast and its stages. If the story is real: follow a named account, check facts on the web when you can,
   otherwise sort them into sure / soften and list / leave out, and put a "catatan soal kebenaran" in the coda.
   If the subject is someone else's character or brand, make an original one in the same genre and say so.
3. **Order the art** (`references/art.md`): hero, cast stages, one set per chapter. All briefs in
   `prompts/`, `order.txt` hero first, then start `$S/render_all.sh` in the background. One queue only:
   two sites rendering at once must share one queue. Look at the first picture before the rest land.
4. **Theme** (`theme.css` from the style file) and **fonts** (`$S/fetch_fonts.py`).
5. **Process** each render as it lands (`$S/process.sh`, `--keep-canvas` for stage images) and refresh.
6. **Look, test, fix** (`references/ship.md`): `$S/shots.cjs … --unit cam`, `$S/sheet.sh`, read the
   sheets; desktop and phone; `$S/smoke.cjs` must say "all clear"; `$S/interact.cjs <url>` checks the tier,
   the stages at three points, the aside flip and the menu and route jumps.
7. **Report**: what was built, the decisions you made, what was not tested. Deploy only on request.

If they only want the plan ("storyboard dulu", "jangan build dulu"): stop after step 2, with the intake
decisions at the top of `story.js` or a `storyboard.md`, and the art list ready to render.

## 4. What went wrong before, so it does not again

- **Copied motion missed most of it.** The first poster build copied screenshots and missed nine effects. Measure with `study.cjs`.
- **Giant type on top of the story.** Keep giant place names tone-on-tone with the sky.
- **Tall foreground objects parked on the paragraph being read.** Place them between blocks; on phones drop edge trunks.
- **Text unreadable at dusk.** Flip the ink where the sky crosses mid-grey (`dark` ranges), checked on screenshots.
- **Travellers invisible at night.** Lift the bottom of the night light and outline the cut-outs (`--cast-filter`).
- **Lamps glowing at noon.** Never keyframe `opacity` on something driven by a variable.
- **Words that never appeared.** GSAP reads CSS `translateY(110%)` as px; animate `yPercent` with `fromTo`.
- **Two Codex renders came back as the same picture.** One queue, one image at a time.
- **A render came back transparent instead of on green.** `process.sh` handles both.
- **The phone page was wider than the phone.** Clip what waits off-screen; `smoke.cjs` catches it.
- **A frame-rate number that meant nothing.** Headless has no GPU; report only measurements from a visible tab.

## Files

- `references/engine.md` — every field of `story.js`, the hooks, and the index.html contract.
- `references/styles/*.md` — the eight styles.
- `references/vertical-world.md` — the vertical world's design rules (road, mist, columns, last frame).
- `references/one-scroll-world.md` — shared ideas and the horizontal variant.
- `references/poster-site.md`, `references/study.md` — the poster type and how to measure a reference.
- `references/art.md` — what to order, how to brief Codex, cut-outs, stage chains, fonts.
- `references/ship.md` — screenshots, tests, the report, optional Cloudflare deploy.
- `scripts/` — `new_site.sh`, `render_all.sh`, `render.sh`, `process.sh` (`Q=` sets WebP quality), `fetch_fonts.py`, `shots.cjs`, `sheet.sh`, `smoke.cjs`, `interact.cjs`, `study.cjs`, `scrub.cjs`, `pw.cjs`.
- `assets/engine/` — `engine.js`, `engine.css`, `index.template.html`, `theme.template.css`.
- `assets/example-low/`, `assets/example-high/` — Sumbu Merapi and Topeng Jalak, built on the engine.
- `assets/example-scroll-vertical/`, `assets/example-scroll/`, `assets/example-poster/` — the three earlier hand-built sites.
