# The vertical engine: write a story, not an engine

`assets/engine/engine.js` + `engine.css` build the whole stage from one object, `window.STORY`, in
`site/story.js`. A new site is three files you write: `index.html` (header, title, closing section),
`theme.css` (tokens for the chosen style) and `story.js` (everything below). Never edit the engine for one
story; if a story needs something new, add it through `extras`, `layout`, `timeline` or `onFrame`, and if it
is useful for every story, add it to the engine in the skill.

Worked examples: `assets/example-low/` (Sumbu Merapi: low · 5 chapters · no development · engraving) and
`assets/example-high/` (Topeng Jalak: high · 5 chapters · rising development · cyberpunk). Read the one
closest to the intake first.

## Contents
1. The rulers
2. Intake fields
3. The road and the chapters
4. World: far layers, land, sets, props, fires, lamps
5. Words
6. Cast and development
7. Light
8. Particles and per-scroll effects
9. Foreground
10. Hooks
11. index.html contract

---

## 1. The rulers

- Down the page: **world units**, 1 unit = 1% of stage height. `cam` = scroll / U. An item at `y = N`
  sits on the focus line (52% down; 56% on phones) when `cam = N`.
- Across the page: **percent of stage width** (`x: 16` = 16% from the left).
- `levels` are the bends of the road: `Y[k] = 90 + 100k`, the last one (the destination) `lastGap` (102)
  after the one before. World length `W = Y[last] + 8`. Rule of thumb: **levels = chapters × 2 + 1**.

## 2. Intake fields

```js
creativity: 'low' | 'medium' | 'high',   // gates effects, see the table in SKILL.md
development: true | false,               // documentation only; what matters is whether cast members have stages
stageMode: 'hide' | 'burst' | 'wipe',    // optional override; default comes from creativity
light: 'multiply' | 'neon',              // neon: art is ordered at night, grade only shifts hue
ui: { hint: 'Gulir untuk turun', turn: 'Balik' },
```

## 3. The road and the chapters

```js
levels: 11,
bend: { a: 30, b: 70, am: 27, bm: 73, last: 66, lastm: 56, startRight: false },
chapters: [ { at: 0, name: 'Puncak', time: 'Sebelum fajar', menu: 'Kawah · sebelum fajar' }, ... ],
```
`at` is the camera position where the chapter starts; use `Y[k] - 28` for a chapter that opens on level k
(0, 262, 462, 662, 862 … for levels 0, 2, 4, 6, 8). The rail, the route stops and the menu cards are all
built from this list. Even levels bend left, odd levels bend right (unless `startRight`).

## 4. World

```js
far:  { kind: 'hills' | 'skyline', windows: true, colors: [c0, c1, c2, c3], landmark: '<svg paths in 0..100 x 0..44>' },
land: { decor(k) { return { n: 4, kinds: ['round','palm','cedar','rock','post','mast'], h: [6, 13] }; } },
sets: [ { name, img, level, x, xm, w, wm, sink } ],      // building on the outside of a bend; a shelf is drawn under it
props: [ { level, side: 'l'|'r', w, svg: [vbW, vbH, '<inner svg>'] } ],   // small things at a bend, drawn in code
fires: [ { set: 'name', flames: 3..7, scale: 1, top: '30%' } ],           // flames + glow above the light
lamps: [ { set: 'name', dx, dy, s, color, always } | { level, x, dy, s } ],
```
- Put a set on the **same side as its bend**, further out (x 15–18 for left, 82–87 for right). Phone
  overrides `xm`/`wm` keep it clear of the text column (wm ≈ 50).
- Lamps show only at night (`night` keys) unless `always: true`.

## 5. Words

```js
beats:  [ { level, ch?, h, p } ],      // one block per level, placed opposite the bend; `ch` adds the chapter kicker
asides: [ { leg, front, back, r, desktopOnly } ],   // in the pocket the road just left; turnable from medium up
words:  [ { text, y, in, out } ],      // giant place names on a far layer, rising at `in`, sinking at `out`
```
Paragraphs ≤ 45 words. A beat on every level reads well; skip a level only if a set needs the space.

## 6. Cast and development

```js
hero: { img, hold: 64, transform: { img, from: 10, to: 58 },          // title figure; transform = a pre-roll (below)
        lids: { skin: '#CA8B5C', lash: '#2A1810', eyes: [ { cx, cy, rx, ry, rot } ] } },   // blink, medium and up
cast: [ { key, img | stages: [ { img }, { img, at } ], h, hm, d, dm, sx, lead, foot,
          join: [from, to], leave: [from, to], from, to, desktopOnly } ],
occluders: [ { y, h, kind: 'forest' | 'wall' | 'cloud' } ],
torch: true,
```
- **Pre-roll.** With `hero.transform`, the first `hold` units of scroll (default `to + 6`) belong to the
  title figure alone: the world camera stays at 0 while the new look rises from the feet and the old one
  is cut away above it. After the pre-roll the world starts and the figure fades as it leaves. All world
  positions (`chapters.at`, `words`, `stages`, `particles`, `effects`, `grade` …) stay in world units;
  only effects marked `pre: true` use the pre-roll clock (`at` = raw position, e.g. the flash at 34).
  Without a transform there is no pre-roll. In `shots.cjs`, negative camera positions show the pre-roll.
- `d` is how far **back along the road** a member walks behind the lead (12–34 units).
- `stages[i].at` is the member's own road position where the look changes. How it changes depends on
  `stageMode`: **hide** swaps instantly, so put `at` inside an occluder band; **burst** flashes and
  crossfades in 6 units with sparks; **wipe** reveals the new image from the bottom over 32 units of
  scroll (reversible), plus sparks. Stage images must be rendered against the previous stage and
  processed with `--keep-canvas` so they line up.
- A falling arc is development too: lose a member (`leave`), lose the horse (stage to a walker), crack the armour.
- Eye positions for `lids`: crop and enlarge the face from the processed hero image, read centres and sizes,
  sample the skin colour with `magick img -format '%[pixel:p{x,y}]' info:`.

## 7. Light

```js
grade: [ [cam, '#top', '#bottom'], ... ],   // multiply layer over the world
night: [ [cam, 0..1], ... ],                // lamps and torch
dark:  [ [from, to], ... ],                 // ranges where text is light-on-dark; flip where the sky crosses mid-grey
suns:  [ { x: '76%', r, rm, color, keys: [ [cam, sy, opacity], ... ] } ],
```

## 8. Particles and per-scroll effects

```js
particles: [ { kind, from, to, rate, color, signature, at, dy } ],
// kinds: ember firefly leaf petal rain ash mote spark dust
// medium draws only `signature: true` kinds; high draws all; low draws none
effects: [ { kind: 'flash' | 'shake' | 'glitch' | 'zoom', at, len, amp, pre } ],   // high only
// shake, glitch and zoom follow the camera (scroll back and they undo). A flash fires once when `at` is
// crossed and fades by itself, so stopping on it never leaves a washed-out screen.
```

## 9. Foreground

```js
fore: { branch: { sym, h, hm, ar, skip: [levels] },        // one silhouette per leg, on the side away from the road
        items: [ { sym, x, y, h, hm, ar, layer: 'a'|'b', sway, desktopOnly } ] },
```
Symbols live in an inline `<svg class="defs">` in index.html. Tall items go between text blocks.

## 10. Hooks

```js
extras(api) {},      // once, before the first layout: add elements to api.layer.*
layout(api) {},      // after every layout (resize)
timeline(tl, api) {},// add scrubbed tweens to the camera timeline (time = camera position)
```
`api`: `U, VW, VH, FYU, KX, narrow, cam, Y, W, TIER, FX, path(s), mistY, layer.{land,lit,occ,words,foreA,foreB,far,text}, stage, sets(), onFrame(fn), emit(kind, origin, color), el, tl`.

## 11. index.html contract

The engine needs, in this order: `.grain`, `header.hdr[data-hdr]` (with `[data-menu-toggle]`, optional
`[data-ch-time]`), `nav.menu[data-menu]` with an empty `ol[data-menu-list]`, `section.tale[data-tale] >
div.stage[data-stage]` holding only the `.title[data-title]` block, the closing `section.coda` (with
`[data-coda-h]` and `[data-roll]` links), an optional `.seal` link, then the scripts: GSAP, Lenis, `story.js`,
`engine.js`. Stylesheets: `fonts/fonts.css`, `engine.css`, `theme.css`. `assets/engine/index.template.html`
is that page with placeholders.

---

## 12. The object engine (`engine-object.js`)

For type `object`: one object in the middle of a pinned screen changes form chapter by chapter. Load
`engine.css` then `engine-object.css`, and `engine-object.js` instead of `engine.js`. Same header, menu,
rails, route, asides and coda. Worked example: `assets/example-object/` (cokelat).

```js
window.STORY = {
  type: 'object', creativity: 'high', development: true,
  intro: 60,            // units of scroll for the title before chapter 1
  chapterLen: 120,      // units per chapter (1 unit = 1% of screen height)
  morphBefore: 30, morphAfter: 14,   // the change runs from (boundary − 30) to (boundary + 14)
  explodeDir: 'left',   // high: which way the old form blows away
  chapters: [ { name, time, menu, img, bg: ['#inner', '#outer'], ink: 'light' | 'dark', h, p,
                aside: { no, front, back } }, … ],
  decor: [ { img, x, y, w, wm, depth, front, from, to, o, flip, rise } ],   // cut-outs; x/y in % of screen, w in vw
  particles: [ { kind, from, to, rate, color, signature } ],                // from/to are chapter indexes
  effects: [ { kind: 'zoom' | 'shake', at, len, amp } ],                    // camera units, high only
  timeline(tl, { START, CUT, W, TIER }) {},
};
```
- **Forms** are one image per chapter, all square, same framing, rendered as a chain (each from the
  previous) and processed with `--keep-canvas`, so the change happens in place. With development off, give
  every chapter the same `img`.
- **The change** follows creativity: low crossfades; medium scales, blurs and bursts sparkles; high samples
  the old form's own pixels and blows them away (`explodeDir`) while the new form rises out of blur, the
  background skews and blurs, and the old headline's letters scatter. All scrubbed: scroll back and it
  reassembles.
- **Background**: each chapter's `bg` pair (a radial gradient) blends into the next during the change; `ink`
  says which text colour reads on it (`light` = dark text on a light background).
- **Layout tokens** in `theme.css`: `--obj-x`, `--obj-y`, `--obj-size` (vh), `--ghost` (the giant outline
  number behind the object), `--form-filter` (e.g. a soft drop shadow).
- Text sits in the left column, the object right of centre; on phones the object sits above the text.
- `__world` exposes `START(k)` and `CUT(k)` so `shots.cjs --unit cam` can stop at chapters and boundaries.

## 13. The slides engine (`engine-slides.js`)

For type `slides`: one full scene per screen. Each scene has its own **plate** (a full-bleed picture: a
different place, hour and colour every time) with one to three cut-outs on top. One wheel gesture, swipe,
arrow key, arrow button, rail stop or menu card moves exactly one scene; the scroll is tweened by the engine,
so no GSAP or Lenis. The transition is scrubbed by the scroll position, so dragging the scrollbar plays it
both ways, and an idle page settles on the nearest scene. Load `engine-slides.css` + `theme.css` and
`engine-slides.js` (the template is `index-slides.template.html`). Worked example: `assets/example-slides/`
(Biro Mimpi).

```js
window.STORY = {
  type: 'slides', creativity: 'high', development: false,
  cta: { label: 'Pesan kursi', href: '#tiket', cursor: 'pesan' },   // optional button under every scene
  ui: { scene: 'Adegan' },                                          // used in aria labels
  scenes: [ {
    name: 'Planet',                    // menu and rail
    plate: 'img/p2-gurun.webp',        // full-bleed, 3:2, ~2200 px wide
    ink: 'light' | 'dark',             // light = pale words on a dark plate; a scrim on the words' side follows it
    tint: '#FF8A5B',                   // this scene's accent: badge, cursor, rail dot, button hover
    leak: ['rgba(…)', 'rgba(…)'],      // two drifting light-leak colours (screen blend)
    trans: 'iris' | 'blinds' | 'zoom' | 'skew' | 'fade',   // how THIS scene opens out of the previous one
    focus: [70, 30],                   // iris centre in % (put it on the scene's subject)
    fx: 'motes' | 'sand' | 'night' | 'fireflies' | 'birds', fxColor: '#FFC9A0',
    kicker, h, p,                      // h is split into letters; keep it short and lowercase if the style allows
    meta: [['Gerbang', 'D-04'], …],    // optional strip of three facts (hidden on phones)
    cta: 'Pesan pulang',               // optional: renames the button for this scene
    layers: [ { img, x, y, w,          // centre in % of the stage, width in vw
                xm, ym, wm,            // the same on phones (the words sit at the bottom there)
                depth,                 // pointer parallax and how far it rises in / flies out (−1 … 3)
                float, sway, drift,    // idle bob (vh), rocking (deg), slow side drift (vw)
                r, flip, o, front,     // rotation, mirror, opacity, above the others
                phone: false,          // leave it out on phones
                explode: true } ],     // the scene's subject: on high it bursts into its own pixels when the scene leaves
  }, … ],
};
```
- **Transitions:** the first scene opens with a horizontal split on load. Use a different `trans` for every
  scene after it, and point the iris `focus` at the subject.
- **Leaving scene:** darkened and pushed back; `zoom` flies through it, `skew` pushes it up. On high the
  subject is erased from the right while its pixels blow left, and the headline's letters scatter.
- **Arriving scene:** cut-outs rise one after another out of blur (medium and up); the words rise through a
  mask last.
- **Idle:** the plate breathes (slow zoom) and drifts against the pointer; cut-outs follow the pointer by
  `depth`, bob and drift. Particles belong to their scene and fade with it.
- **Chrome** (in the template): logo, note, menu with one card per scene, a progress rail with a stop per
  scene, counter, up/down arrows, scroll hint, film grain, cursor. Header and footer flip ink with the scene.
- **Coda:** normal page flow after the last scene (`data-coda`); any `[data-go="k"]` jumps to scene k.
  Biro Mimpi turned it into a ticket counter.
- **Tests:** `__world = { type: 'slides', N, pos(), go(k), cur, VH, taleTop, points }`. Set
  `window.__noSnap = true` to stop the settle while taking screenshots (`shots.cjs` does). `interact.cjs`
  runs `interact-slides.cjs` on this type.
