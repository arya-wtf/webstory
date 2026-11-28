# Type "scroll": one continuous world

The chapters of a story are places along one long landscape. The screen stays put and a camera travels
across the world as the reader scrolls, so nothing ever cuts: chapter 3 is simply further down the road
than chapter 2. Think of a painted handscroll, a side-scrolling film set, a long tracking shot.

This file describes the mechanics using the **horizontal** build (the camera tracks sideways). The
default direction is now vertical: read this file for the shared ideas (units, depth, the light, the
camera timeline, cast swaps, particles, performance), then `vertical-world.md` for what changes.

Working example: `assets/example-scroll/` (copied to `_example/` in a new project), live at
https://ninja.helloelux1.workers.dev. Its `main.js` sections are tagged `[ENGINE]` (mechanics you can
carry over nearly as they are) and `[WORLD]` (that story's data and special effects, which you write new).

## Contents
1. Units and camera
2. Where things go: the one authoring rule
3. The layer stack
4. Two zones: words on top, world below
5. The light: one layer tints everything
6. The timeline whose time is the camera
7. Travellers and the cast swap
8. The land (and the sea)
9. Words: beats, asides, giant names
10. Chrome
11. Particles
12. Phones
13. Speed and smoothness
14. Reduced motion
15. Storyboard worksheet
16. What to keep from the example, what to write new

---

## 1. Units and camera

- The stage is `position: sticky; height: 100svh` inside a tall wrapper. One **unit `u` = 1% of the stage
  height**, published as the CSS variable `--u` (in px) by `measure()`.
- Everything in the world is sized and placed in `u`. That is what makes a phone and a wide monitor show
  the same composition: both see the full height, the phone just sees a narrower slice.
- `cam` runs from `0` to `W` (world units). `cam = (scrollY - top) * SPEED / U`.
  The wrapper is `W / SPEED + 100` svh tall. `SPEED = 1.25` felt right: one phone swipe is about one text block.
- Budget roughly **230 units of camera travel per chapter**; six chapters is `W = 1400`, about 12 screens of scroll.
- Expose a debug hook so the screenshot script can stop the camera exactly:
  `window.__world = { get cam(){…}, jump, W, SPEED, get U(){…}, get top(){…} }`.

## 2. Where things go: the one authoring rule

> **An item with `x = N` sits at the centre of the screen when `cam = N`.** At any depth.

On screen: `left = FX + (x - cam) * depth * U`, where `FX` is the focus point (half the stage width).
In CSS every layer carries `--d` and slides with `translate3d(-cam * d * U px, 0, 0)`; an item is

```css
.it { position:absolute; left:calc(var(--fx) + var(--x) * var(--d) * var(--u)); bottom:calc(var(--b) * var(--u));
      width:calc(var(--w) * var(--u)); transform:translateX(-50%); }
```

So you storyboard in one number line. "The temple is the subject at 84, the first text block reads at 96"
means exactly that on every screen. Depth only changes how fast a thing approaches and leaves.

Useful consequence: when the reader has stopped at `cam = C`, an item at `x` and depth `d` is
`(x - C) * d` units from the centre. Use it to check that something will not sit on top of something else.

Things that stand on the road get `--b` from the ground function (`gY(x)` minus a small sink so uneven
bottoms hide behind the road). Give an element `data-x`, `data-w`, optional phone overrides `data-xm` /
`data-wm`, and `data-sink`; `place()` turns them into the variables.

## 3. The layer stack

Order matters twice: for what covers what, and for which side of the light a thing is on.

| Order | Layer | Depth | Notes |
|---|---|---|---|
| 1 | sky gradient | fixed | pale; the light darkens it |
| 2 | sun(s) | fixed, scrubbed | behind the mountains |
| 3 | far ridge | 0.10 | procedural |
| 4 | giant place names | 0.22 | rise from behind the next ridge |
| 5–7 | mid ridge, near ridge, hills | 0.34, 0.55, 0.78 | hills carry forests and rooftops |
| 8 | set pieces (raster art), smoke | 0.92 | slightly behind the road so parallax shows |
| 9 | road: ground, far water, piers | 1 | |
| 10 | travellers | fixed on screen | height comes from the ground under them |
| 11 | near water, occluders | 1 and 1.08 | cover the travellers |
| **12** | **the light (multiply)** | fixed | **everything above this line is tinted by it** |
| 13 | stars, moon, flames, lantern and signal glows | various | anything that must glow at night |
| 14 | particle canvas | fixed | |
| 15 | title | 0.22 | |
| 16 | story text and asides | 1 | inside a clip so it never runs under the side rails |
| 17 | foreground silhouettes | 1.7 and 2.3 | fixed dark ink, so they work in any light |
| 18 | vignette, rails, route bar | fixed | |

A depth above 1 passes faster than the road and reads as "right in front of the lens". The opening
character portrait lives at 2.3, which is why it sweeps away the moment the journey starts.

## 4. Two zones: words on top, world below

Split the stage horizontally and keep to it:

- **Top (about 12u–46u): the written story.** Text is set straight on the sky, like the written passages of a handscroll.
- **Bottom (about 46u–100u): the world.** Set pieces, road, travellers. Keep art under roughly 44u tall (36u on phones).

This is what lets a text block and a picture share the same `x` without touching, and it is the single
most important layout decision on a phone, where everything overlaps horizontally.

Anything tall enough to cross into the text zone (bamboo, a gate, a tree trunk) goes **between** text
blocks: put it at the midpoint of two neighbouring beats and check with the formula in section 2.
A reader stops scrolling to read; nothing should be parked on the block they stopped at.

## 5. The light: one layer tints everything

Draw the whole world once, in neutral daylight colours. Then put one full-screen layer over it:

```css
.grade { mix-blend-mode:multiply; background:linear-gradient(180deg, var(--g1), var(--g2)); }
```

`g1` (top) and `g2` (bottom) are keyframed along the journey and mixed in JS: white for day, amber for
dusk, deep indigo for night, pale gold for sunrise. Vectors, raster art and travellers all change together,
which is why every picture is ordered in the same flat daylight palette and none is "the night version".

- Set the two variables **on the grade element only**, and only when the value changes. Do not put
  per-frame variables on the stage root: every descendant would be restyled.
- Multiply can only darken. Whatever must stay bright in the dark goes **above** the grade: stars, moon,
  flames (draw them yourself as SVG; order the building without fire), glows with `mix-blend-mode:screen`,
  and all text.
- Give the bottom colour of a night a little more light than the top so figures on the road stay readable,
  and give travellers a faint pale `drop-shadow` outline. Otherwise they vanish, which is thematically
  funny for ninjas and still a bug.
- **Ink flips with the sky.** Text is cream on dark skies and dark ink on light ones. Flip it where the
  sky behind the text zone crosses mid-grey, not where the chapter changes. Estimate each crossing, then
  confirm on a screenshot taken just before and just after; a block of text that is hard to read for
  twenty units is a failed check.
- Do not animate `opacity` with a keyframe on something whose visibility is driven by a variable
  (`opacity:var(--night)`): the keyframe wins and the thing shows in daylight. Pulse `transform` instead.
- **The light is a storytelling device, not a clock.** The example covers three days, so its hours are
  nearly literal. A story that spans years can still be told as one dusk, one night and one morning:
  choose the arc for mood (danger at night, arrival or loss at dawn), label it honestly in the side rail,
  and say in the note on the truth that the hours are a device.
- In a storyboard, write the light as hex pairs per keyframe (`cam 722: #1D2559 / #44529A`), not colour
  words, and mark the ink flip points as estimates to confirm on screenshots.

## 6. The timeline whose time is the camera

One paused GSAP timeline, driven every frame by `tl.time(cam)`. A tween placed at 250 with duration 16
plays while the camera moves from 250 to 266, forwards or backwards. Everything that changes along the
way lives here: the title eroding, place names rising, suns, star and lantern fades, birds crossing.

- Always `fromTo` with explicit start values, and give a later tween on the same property
  `immediateRender:false`. A menu jump moves the camera a thousand units in one step; explicit values keep
  the result the same as if the reader had scrolled there.
- A CSS offset like `translateY(110%)` is read by GSAP as pixels. Animate with
  `fromTo(el, {y:0, yPercent:112}, {y:0, yPercent:0})`.
- Scrub simple numbers through CSS variables on the element itself (`'--sy': 46`) and let CSS do the maths.
- Rebuild the timeline in `layout()` after a resize (`tl.clear()` first).

Things that are states rather than tweens (which chapter, light or dark ink, a signal fire lit or not)
are plain threshold checks in the frame function, toggled only when they change.

## 7. Travellers and the cast swap

The reader's companions never leave the screen; the world moves past them. That constant is half of why
the scroll feels like one story.

- Each member is a trimmed cut-out with a fixed screen offset from the focus point (in `u`, different
  set for phones). Its world position is `cam + offset`; its height is the ground there.
- Life without a walk cycle: a bounce whose phase advances with scroll speed, a forward lean with
  velocity, a tilt with the slope, a slow breath when idle, dust puffs at the feet while moving.
  They are paper puppets and that is the look.
- **Changing the cast** (on foot → in a boat → on foot): pass behind an **occluder**, an opaque shape at
  depth 1.08 in front of them, and swap while hidden. The occluder at `xo` is exactly over a group
  centred at offset `pc` when `cam = xo - pc / 1.08`. Make it wider than the group by a third.
  Draw occluders yourself in SVG (a storehouse, a boathouse, rocks with pines) so they are solid.
- People who join or leave slide in from off-screen over ~40 units instead of popping.
- Where the ground dips (shore, river), clamp walkers to a deck height and draw the pier.
- **They need not be there from the first frame.** In the example the road is empty for the first two
  chapters (the title figure is a foreground portrait, crows carry the eye) and the party walks out from
  behind the first occluder (`mode 0` in `party()`). Storyboard the entrance.
- **Storyboard the exit too.** Either they are still in the last frame (arrival), or the last occluder
  takes them and something else comes out, or they slide off and the road is left empty. Decide which,
  because the last frame is the one people screenshot.
- A cast wider than about 40u does not fit a phone (46u). Hide the rearmost group there, or move it ahead
  of the lead as the example does with its band.

## 8. The land (and the sea)

Ridges are procedural: seeded value noise shaped by an envelope `[x, baseline, height]` per layer, so the
plain, the mountains and the coast are one continuous line. Sample noise in screen space
(`x * depth * freq`) so far mountains are not spikier than near ones. The same `gY(x)` function draws the
road and places everything standing on it.

- Hills carry decoration in the same path: cedar triangles where a `forest` weight is high, gabled roofs
  where a `town` weight is high, a pagoda as a landmark. Iterate over world x from a fixed start with a
  seeded generator so the result is identical at every screen size.
- Each SVG layer is `W * depth + screen width` units wide with a viewBox in units; rebuild on resize.
- A dashed road line along the top of the ground is a cheap thread that ties every chapter together.
- Sea: let the ground drop below a water level for a stretch. One lighter band behind the travellers
  (with an arc pattern), one band in the ground colour in front (so its ends disappear into the shore),
  scalloped tops that loop sideways by exactly one tile, a dark wave strip in the foreground layer.
  Flatten the near envelopes there so only distant coast shows.
- The example has a single stretch of water (`SEA = [from, to]`). A second one (a river to ford, a lake)
  is the same recipe with that constant turned into a list; a shallow ford is walkers kept at ground
  level while the near-water band hides their legs.

## 9. Words: beats, asides, giant names

- **Beats** (heading + one paragraph, 60 words at most) sit every ~85 units, `min(50u, 86vw)` wide.
  The first beat of a chapter carries a small kicker with the chapter number and place. That kicker,
  the rail label and the rising place name are the only signs a chapter changed. No title cards.
- Reveal with one IntersectionObserver (it sees through the moving layers): heading words rise out of
  masks, paragraph fades up. Remove the class when a block exits to the right so it replays on the way back.
- **Asides** are small notched cards between beats that flip on click (front: a question; back: thirty
  words). They hold the facts that would slow the narration.
- The number line the example uses, which you can keep: beats at 96, 182, 268 … (every 86), asides at the
  midpoint between two beats (about one per chapter), chapter boundaries near every third beat.
  Tall foreground props want those same midpoints. Where both want one, the aside keeps it (it is
  text); move the prop to a free midpoint or keep it under the text zone.
- **Giant place names** rise letter by letter from behind a ridge and sink again. Two safe treatments:
  bold colour but small and low (about 30u type, top edge just under the text zone), or huge but
  tone-on-tone (a shade off the sky) so text can cross it. Huge **and** bold collides with the story text.
- Write real sentences. If the story is history, follow a named account, keep invented detail to
  atmosphere, and say so on the page ("a note on the truth").

## 10. Chrome

- Side rails: chapter number, name, a time-of-day label; they scramble or roll when the chapter changes.
- A route line along the bottom with one stop per chapter and a marker that spins with distance.
  Stops and the menu cards call `jump(camPosition)`.
- Curtain menu with one tall card per chapter. A small spinning seal that speeds up with scroll velocity.
- A closing section after the stage in normal flow: the note on the truth, credits, letter-roll links.

## 11. Particles

One 2D canvas above the light. Each kind has a weight along the journey (`bell(cam, from, to)`): embers
near the fire, leaves at dusk, fireflies at night, glitter on water, gold motes at sunrise. Shift every
particle by `-dCam * U * z` so they belong to the world and stream past when the reader moves.
Stamp one pre-drawn radial glow sprite for soft lights; cap the canvas at 1.5× pixel density and ~180 particles.

## 12. Phones

Same world, narrower window (about 46u wide in portrait against ~178u on a laptop).
- Type sizes are `min(<u-based>, <vw-based>)` so giant words still fit.
- Offer per-item overrides (`data-xm`, `data-wm`) and a second set of traveller offsets.
- The final composition needs its own check: whatever must be in the last frame has to fit within ±23u of centre.
- Hide the side rails; keep the route bar, showing only the current stop's name.
- No pointer parallax on touch. Fewer particles.

## 13. Speed and smoothness

- Move layers with transforms only. Colour changes go through the grade, not through repainting big layers.
- Avoid a huge `conic-gradient` with a `mask` (sun rays): draw rays as SVG wedges with a radial-gradient
  fill, and rotate by one pattern period in a loop instead of a full turn.
- Load every scene image eagerly and call `img.decode()` on them after `load`, so nothing hitches as it slides in.
- `filter:drop-shadow` on a static image is fine; filters on moving containers are not.
- Headless Chromium has no GPU, so its frame times mean nothing. Measure in a real browser if you measure.

## 14. Reduced motion

Keep the scroll-driven pan (the reader causes it). Turn off smooth-scroll, idle loops, particles,
bounce, pointer parallax and blink; make reveal transitions instant. `scripts/smoke.cjs` loads the page
this way and fails on any error.

## 15. Storyboard worksheet

Fill this in before writing any code or image brief. It is the plan the whole build follows.

| # | Place | cam range | Time of day → grade | Set piece (x) | Who is on screen | Signature motion | Beats (x) |
|---|---|---|---|---|---|---|---|
| 1 | … | 0–235 | before dawn → deep violet / maroon | temple (84) | nobody; title figure at 0 | fire, embers, smoke | 96, 182 |

Then add, each as its own short table or list:
- **Light:** `cam → top hex / bottom hex` keyframes, and the estimated ink flip points.
- **Cast:** each member, its screen offset (desktop and phone), when it enters and leaves, and for every
  occluder its position and what swaps behind it.
- **Text:** every beat and aside, written out in full, with its `x`.
- **Foreground:** props per chapter, with the tall ones checked against the beats (section 2 formula).
- **Art to order:** one hero, the travellers, one set piece per chapter (see `art.md`).
- **Last frame:** what is on screen at `cam = W` on a laptop and on a phone.

## 16. What to keep from the example, what to write new

Read `_example/main.js` section by section.

| Section | Carry over | Write new |
|---|---|---|
| deterministic noise | all of it | |
| the land | `gY`, `ridgeY`, `buildLand`, shape helpers | envelopes, ground keyframes, forest/town zones, landmarks |
| measure and place | `measure`, the generic part of `place` | the two specials at the end (fire on the temple, sun behind the castle) |
| foreground silhouettes | the `add` helper | every placement, and the SVG symbols themselves |
| signal fires, lantern light, sunrise rays | the patterns | your own equivalents |
| stars, text prep, scramble | all of it | |
| the timeline | the idea and the `fromTo` discipline | every tween |
| the light | `setGrade` | the keyframe table |
| chapters and chrome | `chrome()` | the chapter list and the ink flip thresholds |
| the travellers | bounce, lean, slope, swap formula | the cast, their offsets, modes, who joins and leaves |
| particles | loop, glow sprite, world drift | kinds and where they appear |
| scroll / reveals / menu / boot | all of it | |

Carry over the mechanics, never the look: a new story gets its own palette, typefaces, symbols and art.
Two sites from this skill should not be mistaken for each other.
