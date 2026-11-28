# Type "poster": numbered chapters, dense micro-interactions, one pinned transformation

A page built like a printed poster that happens to move: giant condensed type, a character in front of
it, thin rules, numbered chapters, notched "ticket" cards. What makes it feel alive is **density**:
something idles, something answers the scroll, and everything you can point at reacts.

Working example: `assets/example-poster/` (copied to `_example/` in a new project), live at
https://astronout.helloelux1.workers.dev. `BREAKDOWN.md` next to it is the study of the site it learned
its motion from; read it as the model for your own study notes.

## Contents
1. Start from a measured reference
2. Skeleton
3. The pinned transformation (the centrepiece)
4. Idle life
5. Scroll-linked and entrance motion
6. Things you can click or hover
7. Mistakes already made once
8. Density checklist
9. What to keep from the example

---

## 1. Start from a measured reference

When the request names a site to learn from, run `scripts/study.cjs` on it before designing anything
(see `study.md`). The first build of this type copied what screenshots showed, thirteen effects, and the
user's reaction was that the reference had far more animation. Measuring found nine more, including the
biggest one on the page.

You are borrowing an **interaction language** (what moves, when, how it feels), not the site. The
subject, words, characters, artwork, colours and typefaces are new every time.

No reference given? Use `BREAKDOWN.md` as the inventory and still write your own list before building.

## 2. Skeleton

- **Frame:** a left rail, the content, a right rail, divided by 1px rules. Rails carry vertical labels
  (`0N / 05`, the subject, the chapter name) that stay in view while their chapter scrolls.
- **Five numbered chapters,** each a different kind of block: hero, intro with a statistic row, a set of
  four cards, a map or diagram, a timeline list, a closing gallery of people or things. Vary the blocks
  to suit the subject; keep the count small.
- **Headings in two parts:** a small kicker word and one giant word that rises out of a mask.
- **Ticket cards:** concave quarter-circle bites at the corners, made with four radial-gradient masks
  (`.nt` in the example CSS). Use them for cards, the menu, frames around portraits.
- **Grain** over everything (an SVG turbulence tile, multiplied, jittering in four steps).
- **Header:** a wordmark, two or three links, a Menu button whose label swaps to Close.

## 3. The pinned transformation (the centrepiece)

About one extra screen of scroll in which the hero changes state while staying in place: the astronaut's
visor closes and the suit powers up; in the reference a warlord's armour assembles. Pick the
transformation that belongs to your subject (uncloaking, powering on, dressing, opening, blooming).

Structure:

```css
.hero        { height:250svh; }                                   /* 220svh on phones */
.hero__stage { position:sticky; top:0; height:100svh; overflow:hidden; }
.hero__b     { position:absolute; inset:0; clip-path:inset(0 0 100% 0); }   /* the "after" render */
```

```js
gsap.timeline({ defaults:{ ease:'none' },
  scrollTrigger:{ trigger: heroWrap, start:'top top', end:'bottom bottom', scrub:0.8, invalidateOnRefresh:true,
                  onUpdate: st => toggleState(st.progress > 0.56) } })   // words and labels flip at a threshold
  .to(rig, { scale:1.16, y: focusY, duration:.46, ease:'power2.inOut' }, 0)      // push in on the face
  .to(nameLine2, { clipPath:'inset(0% 0% 100% 0%)', duration:.26 }, .02)         // the giant name erodes
  .to(nameLine1, { clipPath:'inset(0% 0% 100% 0%)', duration:.26 }, .12)
  .fromTo(afterImg, { clipPath:'inset(0% 0% 100% 0%)' }, { clipPath:'inset(0% 0% 0% 0%)', duration:.3 }, .28)  // the wipe
  .to('.hud__draw', { strokeDashoffset:0, duration:.28, stagger:.04 }, .42)      // overlay lines draw themselves
  .fromTo({k:0}, {k:0}, { k:1, duration:.22, onUpdate(){ renderCounters(this.targets()[0].k) } }, .58)  // numbers count up
  .to({}, { duration:.14 }, .86);                                                 // hold before releasing
```

What makes it work:
- **Two renders of the same figure that line up exactly.** Order the "after" picture with the "before"
  attached as a reference and the instruction to keep pose, framing and size identical. Process both with
  `process.sh … --keep-canvas` so neither is trimmed and they stay registered.
- Zoom around the point of interest (`transformOrigin` on the face), and park that point mid-stage.
- Layer three or four things over the wipe: an SVG overlay that draws (`stroke-dashoffset`, with
  `pathLength="1"`), lights that switch on, a few rows of read-outs that slide in and count, a label that
  re-scrambles to its new state.
- On reduced motion, do not pin: show the "before" state with the read-outs already filled in.

## 4. Idle life

The page should never be fully still while the hero is on screen.
- The character **bobs** (a few pixels, slow yoyo) and **blinks**: skin-coloured SVG eyelids over the
  raster eyes, `scaleY` 0 → 1 → 0 from the top edge, at random 2–5 second gaps with an occasional double.
  To place them, crop and enlarge the face from the processed image, read the eye centres and sizes off
  it, and sample the skin colour next to an eye (`magick img -format '%[pixel:p{x,y}]' info:`).
  The overlay SVG takes the image's pixel size as its viewBox.
- **Something drifts** across the stage and over the type: dust, petals, snow, sparks.
- A label **re-scrambles** every few seconds. A small icon loops. A glow breathes.

## 5. Scroll-linked and entrance motion

- **Velocity tilt:** big headings lean a degree or two with scroll speed and settle when it stops:
  each frame, `rotation = v * -0.11`, `skewX = v * -0.12` through `gsap.quickTo`, with `v` Lenis's velocity clamped to ±30.
- **Giant words** split into letters and rise from under their own baseline, entering a few degrees tilted.
- Paragraphs split into lines and rise in sequence; numbers count up when their row arrives.
- Each block enters its own way: rows rise 120px, gallery cards slide in from 240px to the right, a card
  swings in on a 3D hinge, a map zooms slightly while scrubbed, patches scale and rotate in.
- The header hides on the way down, returns on the way up, and takes a paper background past the hero.

## 6. Things you can click or hover

- **Menu:** a curtain drops from the top (`clip-path` inset), the button label swaps, tall ticket cards rise in.
- **Cards:** a small geometric graphic loops on each and speeds up on hover; click flips the card on the
  Y axis with a spring overshoot to a back face with title and text.
- **Timeline accordion:** a row floods with colour, plus becomes minus, text and two pictures slide in.
- **Portrait cards:** hover swaps the picture to an alternate state and fills the frame with a turning sunburst.
- **Links:** underlines grow from the centre; footer links roll letter by letter into a second copy.
- **A corner badge** with text on a circle turns slowly and five times faster on hover.

## 7. Mistakes already made once

- A CSS pre-offset such as `translateY(105%)` is read by GSAP as pixels, so the giant words never
  appeared. Animate `fromTo(el, {y:0, yPercent:108}, {y:0, yPercent:0})`.
- Toggling the header's hidden class on every scroll event made it reappear whenever scrolling paused.
  Add and remove explicitly by direction.
- Elements waiting off to the side for their entrance (x: 240) made the phone page 200px too wide.
  Put `overflow-x:clip` on the chapter body.
- Sticky rails set to `100svh` stretched short chapters to a full screen. Measure each chapter and give
  the rail `height:var(--rh)` with `margin-bottom:calc(-1 * var(--rh))`.
- Rotating an SVG ring with `svgOrigin` put it off-centre. Animate `stroke-dashoffset` on a dashed circle instead.
- In a test, pausing `gsap.globalTimeline` also stops `gsap.set`, so "closed eyes" screenshots showed open eyes.
- On phones the hero name overflowed and a giant word broke across two lines. Size display type from the
  available width (`min(300px, calc((100vw - 2 * rail) / 3.95))`) and keep single words `nowrap`.

## 8. Density checklist

Write your own list from the study, then make sure every row has entries before calling it done.

| Kind | At least |
|---|---|
| On load | type rises in sequence, character arrives, one label scrambles |
| Idle (hero) | bob, blink, drifting particles, one looping detail |
| Pinned | the transformation, with overlay drawing and counters |
| Scroll-linked | velocity tilt, one parallax or scrubbed zoom, header behaviour |
| On enter | a distinct entrance for every block type, count-ups |
| Hover | every link, card, portrait and badge answers |
| Click | menu curtain, card flip, accordion |

## 9. What to keep from the example

Carry over the mechanics in `_example/main.js`: smooth scroll set-up, rail fitting, scramble, the pinned
timeline shape, blink, letter and line splitting, card flip, accordion, menu, letter roll, velocity tilt.
Write new: all content, the palette and type, the transformation itself, the card graphics, the map or
diagram, the overlay drawing. Two sites from this skill should not be mistaken for each other.
