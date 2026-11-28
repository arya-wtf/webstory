<div align="center">

<img src=".github/assets/banner.jpg" alt="webstory" width="100%">

<br><br>

**Pick a story type, answer four questions, get one unbroken story.**
A scroll-story website where chapters are places, forms or scenes, never sections.

<br>

[![install](https://img.shields.io/badge/npx_skills_add-arya--wtf%2Fwebstory-B8351F?style=for-the-badge&labelColor=15100C)](https://github.com/arya-wtf/webstory)

<br>

![version](https://img.shields.io/badge/version-1.2-D9A337?style=flat-square&labelColor=15100C)
![types](https://img.shields.io/badge/story_types-5-E8505B?style=flat-square&labelColor=15100C)
![inputs](https://img.shields.io/badge/inputs-4-E0531F?style=flat-square&labelColor=15100C)
![styles](https://img.shields.io/badge/styles-9-19E3FF?style=flat-square&labelColor=15100C)
![engines](https://img.shields.io/badge/engines-3,_configured_not_rewritten-F2EFF8?style=flat-square&labelColor=15100C)
![images](https://img.shields.io/badge/images-Codex_CLI-2853FF?style=flat-square&labelColor=15100C)
![license](https://img.shields.io/badge/license-MIT-EBDCB8?style=flat-square&labelColor=15100C)

</div>

<br>

```bash
npx skills add arya-wtf/webstory
```

Installs the **`webstory`** skill. Built for **Claude Code**; any agent that can run shell commands can follow it.
It is the successor to [storyparalax](https://github.com/arya-wtf/storyparalax): same idea, now with story types, inputs and reusable engines.

<br>

---

## 🎯 What it makes

A website that tells a story through scroll **without cutting it into sections**. Either a camera travels
one tall world (chapter 3 is simply further down the road than chapter 2, the light changes with the hour,
the hero never leaves the screen), one object stays in the middle and changes form chapter by chapter, or
each full-screen scene opens out of the one before it.

<table>
<tr>
<td width="50%" valign="top">

### Dunia turun · low
<img src=".github/assets/demo-low-merapi.gif" alt="Sumbu Merapi, a low-creativity webstory" width="100%">

***Sumbu Merapi.*** A pilgrim walks from the crater of Merapi down Yogyakarta's imaginary axis to the
south sea, in one day. Still, like an old engraved plate.

</td>
<td width="50%" valign="top">

### Dunia turun · high
<img src=".github/assets/demo-high-topengjalak.gif" alt="Topeng Jalak, a high-creativity webstory" width="100%">

***Topeng Jalak.*** A courier rides down a vertical city and gains armour at every level: rain, sparks,
glitches, a transformation you scroll through.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### Objek berubah · high
<img src=".github/assets/demo-object-cokelat.gif" alt="cokelat, an object-type webstory" width="100%">

***cokelat.*** A cacao pod splits, dries, roasts and becomes a chocolate bar. Each old form explodes into
its own pixels as the next one rises.

</td>
<td width="50%" valign="top">

### Slider adegan · high *(new in 1.2)*
<img src=".github/assets/demo-slides-biromimpi.gif" alt="Biro Mimpi, a slides-type webstory" width="100%">

***Biro Mimpi.*** A travel bureau for places that only exist in sleep. Five scenes, each its own
photograph: the planet opens like an iris, the night sea through blinds, the lake by zooming through.

</td>
</tr>
</table>

All four were built by the skill and are bundled as worked examples
(`assets/example-low/`, `assets/example-high/`, `assets/example-object/`, `assets/example-slides/`).

<br>

## 🧭 Five story types

The first thing the skill asks. Every type is a different way of scrolling through the same kind of story.

| Type | The scroll | Best for | Built |
|---|---|---|---|
| **Dunia turun** · vertical (default) | the camera descends one world along a zigzag road; the hero walks it | journeys, history, legends, a hero's rise or fall | Lakon Diponegoro, Sumbu Merapi, Topeng Jalak |
| **Gulungan samping** · horizontal | the camera slides sideways like a painted handscroll | the same stories, sideways | [The Iga Crossing](https://github.com/arya-wtf/storyparalax) |
| **Objek berubah** · object *(new in 1.1)* | the screen holds still; one object in the middle changes form each chapter | products, food, crafts, processes, "from raw to finished", brands | cokelat |
| **Slider adegan** · slides *(new in 1.2)* | one full scene per screen; one scroll = one scene, and each opens out of the last (iris, blinds, zoom-through, skew push) | destinations, collections, moods, a set of places or products | Biro Mimpi |
| **Poster bab** · poster | numbered sections, dense motion matched to a reference site, a pinned transformation | profiles, teams, showcases | [Astronout](https://github.com/arya-wtf/storyparalax) |

It suggests one from the prompt ("dari … sampai …", a product, a dish → *Objek berubah*; a route, a war,
a legend → *Dunia turun*; several places, one screen each, "kayak slider" → *Slider adegan*), marks it as
suggested, and lets the user choose. A question holds four options, so the card shows the four that fit
best and the fifth can be typed.

<br>

## 🎛 The intake: two cards

Before it builds anything, the skill asks, every time, including the first run after install.
**Card 1:** story type (with a preview sketch of each), creativity, depth, development. **Card 2:** style,
as the three that fit best plus "you pick". Answer *"langsung aja"* / *"just run it"* and it takes the
**minimal version**.

| Input | Options | Minimal version |
|---|---|---|
| **Type** | Dunia turun · Gulungan samping · Objek berubah · Slider adegan · Poster bab | suggested from the prompt |
| **Creativity** | `low` · `medium` · `high` | `low` |
| **Depth** | `low` = 4 chapters · `medium` = 6 · `high` = 8–10 · or a number | `low` (4) |
| **Development** | on (the main character changes, up or down) · off | off |
| **Style** | one of the nine below · "you pick" | picked from the story |

If the prompt already answers some of them, it only asks the rest.

### Creativity decides which effects exist

| | low | medium | high |
|---|:---:|:---:|:---:|
| Parallax layers, light by the hour, text reveal, menu, route | ✓ | ✓ | ✓ |
| Particles (petals, rain, embers, fireflies, sparks) | – | signature only | everywhere |
| Title figure breathes and blinks | – | ✓ | ✓ |
| Travellers bounce, lean, flip at bends | glide | ✓ | ✓ |
| Asides | plain notes | turn over | turn over |
| Headings lean with scroll speed, pointer depth | – | ✓ | stronger |
| Per-scroll effects: flash, shake, glitch, zoom | – | – | ✓ |
| Buildings follow the pointer at their own depth, slow zoom *(1.1)* | – | ✓ | ✓ |
| Chapter hand-off: the world skews and blurs *(1.1)* | – | – | ✓ |
| Giant place names leaving | sink | sink | scatter |
| How a character changes | hidden swap | flash + crossfade | transformation on screen |
| **Objek berubah:** how the object changes *(1.1)* | crossfade | scale, blur, sparkles | explodes into its own pixels, the next form rises out of blur |
| **Slider adegan:** how a scene changes *(1.2)* | fade, words rise | its own transition, cut-outs rise out of blur, pointer depth, particles, light leaks | + the subject bursts into pixels, letters scatter, giant numbers, cursor |

### Depth decides how long the story is

| | Chapters | Stops on the route | Scroll | Pictures |
|---|:---:|:---:|:---:|:---:|
| low | 4 | 4 | ~9 screens | ~6 |
| medium | 6 | 6 | ~13 screens | ~9 |
| high | 8–10 | 8–10 | ~17–21 screens | ~11–14 |

### Development decides whether the hero (or the object) changes

**Off:** one look from start to end. **On:** two to four stages tied to chapters. Companions join, the
vehicle changes, the armour adds up, or the arc falls: the band leaves, the horse is lost. Each stage is
a separate render **chained from the previous one**, so they line up and the change happens in place.
For *Objek berubah*, development on means the object takes a new form every chapter (a pod becomes a bar);
off means one form, and only the light, decor and words change. For *Slider adegan*, off gives every scene
its own subject; on sends one traveller through every scene, changing along the way.

<p align="center"><img src=".github/assets/stages.jpg" alt="Three chained armour stages" width="88%"></p>

### Nine styles that work for a painted world

| Style | Fits | |
|---|---|---|
| `papercut` | history, folklore, journeys | the safe default |
| `engraving` | documentary, old places, expeditions | *Sumbu Merapi* |
| `cyberpunk` | heroes, sci-fi, cities at night | *Topeng Jalak* |
| `retro-futurism` | science, space, invention | |
| `art-deco` | travel, cities, trains, ships, heritage | |
| `ink-wash` | quiet, spiritual, mountains and rivers | |
| `pixel` | games, nostalgia, kids | |
| `claymation` | children's stories, cheerful brands | |
| `collage` *(1.1)* | products, food, brands, dreamy subjects; partner of *Objek berubah* and *Slider adegan* | *cokelat*, *Biro Mimpi* |

Each style file holds a paste-ready Codex style block, the inks, three typefaces, the texture, how the
light works, and its motion character. Layout-only styles (glass, bento, swiss) are left out on purpose:
this kind of site needs a world to paint.

<br>

## 🧩 Write a story, not an engine

Every vertical site runs the same `engine.js`, every object site `engine-object.js`, every slides site
`engine-slides.js`.
A new site is three files: `index.html`, `theme.css` and `story.js`, where everything that changes is data.

```js
window.STORY = {
  creativity: 'high', development: true, levels: 11,          // 5 chapters × 2 bends + the destination
  chapters: [ { at: 0, name: 'Atap Menara 9', time: '23.00 · Atap' }, /* … */ ],
  sets:  [ { name: 'pasar', img: 'img/pasar.webp', level: 4, x: 16, w: 50 } ],
  beats: [ { level: 4, ch: 2, h: 'Pasar yang tak pernah tutup.', p: '…' } ],
  hero:  { img: 'img/hero-civ.webp', transform: { img: 'img/hero-base.webp', from: 10, to: 58 } },
  cast:  [ { key: 'jalak', lead: true, stages: [ { img: 'img/bike-base.webp' },
                                                 { img: 'img/bike-armor.webp', at: 585 },
                                                 { img: 'img/bike-final.webp', at: 905 } ] } ],
  grade: [ [0, '#D9D2FF', '#FFC9E8'], /* … the light along the journey */ ],
  particles: [ { kind: 'rain', from: 0, to: 640, rate: 150 } ],
  effects:   [ { kind: 'glitch', at: 262 }, { kind: 'shake', at: 760, len: 26 } ],
};
```

A slides scene is one entry: a plate, a transition, particles, words and cut-outs.

```js
{ name: 'Planet', plate: 'img/p2-gurun.webp', ink: 'light', tint: '#FF8A5B',
  trans: 'iris', focus: [70, 30], fx: 'sand',
  kicker: 'Penerbangan malam', h: 'ke planet sebelah', p: '…',
  layers: [ { img: 'img/c2-planet.webp', x: 70, y: 32, w: 40, depth: 1, float: 0.8, explode: true },
            { img: 'img/c2-pelancong.webp', x: 66, y: 80, w: 28, depth: 2.6 } ] }
```

**One authoring rule (vertical):** an item with `y = N` sits on the focus line when the camera is at `N`.
The road zigzags down the page; buildings stand on the outside of each bend, text sits opposite, and the
travellers walk the road and flip like shadow puppets at every turn.

<br>

## ⚡ The flow

```
   1 ── 🎛  Intake         four inputs in one card (or the minimal version)
   2 ── 🏗  Scaffold       new_site.sh scroll-v | object | slides → the right engine, page and theme templates, examples
   3 ── 🗺  Storyboard     story.js first: chapters, every sentence, the light, the cast and its stages
   4 ── 🖼  Art            render_all.sh → Codex CLI, one queue, one image at a time, in the background
   5 ── 🎨  Theme          theme.css from the style file; fetch_fonts.py
   6 ── ✂  Cut-outs       process.sh, --keep-canvas for stage images
   7 ── 🔍  Check          shots.cjs + sheet.sh to look; smoke.cjs and interact.cjs to test; desktop and phone
   8 ── 📝  Report         what was built, the decisions, what was not tested. Local unless you ask to deploy
```

About 40–70 minutes per site, most of it rendering while the code is written.
Ask for *"storyboard dulu"* / *"plan first"* and it stops after step 3.

<br>

## 📦 What's inside

```
skills/webstory/
├── SKILL.md                    the two-card intake, the five types, the run, every mistake already made once
├── references/
│   ├── types.md                the five story types: previews for the intake, how each input reads per type
│   ├── engine.md               every field of story.js for all three engines, the hooks, the page contract
│   ├── styles/                 nine style files
│   ├── vertical-world.md       the design rules behind the engine's defaults
│   ├── one-scroll-world.md     shared ideas and the horizontal handscroll variant
│   ├── art.md                  briefing Codex, cut-outs, chained stage renders, fonts
│   ├── poster-site.md          the poster type (numbered chapters, pinned transformation)
│   ├── study.md                measuring a reference site's motion
│   └── ship.md                 screenshots, tests, the report, optional Cloudflare deploy
├── scripts/                    13 tools (below)
├── assets/
│   ├── engine/                 engine.js (vertical) · engine-object.js (object) · engine-slides.js (slides) · templates
│   ├── example-low/            Sumbu Merapi: story.js, theme.css, index.html, sample briefs
│   ├── example-high/           Topeng Jalak: the same, plus a chained-stage brief
│   ├── example-object/         cokelat: object type, chained forms, decor clouds
│   ├── example-slides/         Biro Mimpi: slides type, five plates, a ticket-counter coda, sample briefs
│   ├── example-scroll*/ …      the three earlier hand-built sites, for reading
│   └── vendor/                 GSAP 3.12.5 · ScrollTrigger · Lenis 1.1.13
└── evals/                      intake test cases
```

| Script | What it does |
|---|---|
| `new_site.sh` | Scaffolds a project with the right engine and examples (`scroll-v`, `object`, `slides`, `scroll`, `poster`) |
| `render_all.sh` / `render.sh` | Codex CLI renders, one at a time, skips what exists, flags duplicates |
| `process.sh` | Cut-out (own alpha or green key), trim, WebP; `--keep-canvas` for stages, `Q=` for quality |
| `fetch_fonts.py` | Self-hosts Google Fonts; `--glyphs` for kanji or any large script |
| `shots.cjs` · `sheet.sh` | Screenshots at exact camera positions (negative = the pre-roll), tiled into sheets |
| `smoke.cjs` | Desktop, phone and reduced-motion pass: errors, overflow, fonts, broken images |
| `interact.cjs` | Tier, stage at three points, aside flip, menu and route jumps; on slides (`interact-slides.cjs`): one gesture = one scene, keys, arrows, rail, menu, swipes, coda |
| `study.cjs` · `scrub.cjs` | Measure a reference site's motion; film-strip one stretch |
| `pw.cjs` | Finds Playwright and an installed Chromium without downloading anything |

<br>

## 🐛 Mistakes it will not make again

| | What went wrong | What the skill does now |
|---|---|---|
| 🦸 | The transforming hero covered the first paragraph on phones | A **pre-roll**: the world waits until the transformation is done |
| 👕 | The old outfit peeked out beside the new armour | The old image is cut away as the new one rises |
| ⚡ | A flash stayed on screen when the reader stopped on it | Flashes fire once when crossed and fade by themselves |
| 📝 | Plain notes (low) collided with the next paragraph on phones | They start higher and set tighter on small screens |
| 🔥 | Cartoon flames on an engraved volcano | Low creativity gets a still ember glow, no flames |
| 🏔 | Hatched engraving art came out at 1.7 MB | `process.sh` takes `Q=`; engraving ships at ~1.3 MB |
| 🎞 | Animations copied from screenshots missed most of the motion | Measure with `study.cjs` first |
| 🌆 | Text unreadable at dusk | Ink flips where the sky crosses mid-grey, checked on screenshots |
| 🏮 | Lamps glowing at noon | Never keyframe `opacity` on something driven by a variable |
| 🖼 | Two Codex renders came back as the same picture | One render queue for everything |
| ☁️ | Decor clouds covered the words on phones, where the text sits at the bottom | Decor takes its own phone position (`xm`, `ym`) |
| 🧪 | The interaction test looked for asides where only the vertical type puts them | `interact.cjs` reads the type and checks the form shown in every chapter |
| 🟫 | Every chapter of the cokelat site sat on the same brown gradient, and it read as boring | *Slider adegan* gives every scene its own photographed plate; other types change place and hour, not just tint |
| 🖐 | One trackpad flick skipped three scenes: the inertia tail kept stepping | The wheel stays locked until the stream pauses or a clearly stronger push starts a new gesture |

<br>

## 💬 Prompting it

```text
/webstory legenda Danau Toba
```
→ asks the four inputs.

```text
/webstory perjalanan Cheng Ho ke Nusantara, kreativitas high, kedalaman 8, storyboard dulu
```
→ asks only development and style, then writes the plan.

```text
/webstory lima kota tua di Jawa, satu layar satu kota kayak slider, langsung aja
```
→ the minimal version, as *Slider adegan*: low, 4 scenes, development off, a style it picks.

```text
/webstory Si Pitung, langsung jalanin aja
```
→ minimal version: low, 4 chapters, no development, a style it picks, and says so.

```text
/webstory kopi Gayo dari ceri merah sampai secangkir espresso
```
→ suggests *Objek berubah* and `collage`, then asks the rest.

It never reuses a previous build's palette or typefaces; the style is a family, the reference makes it new.
Real history follows a named account and lists the facts still to check; someone else's character or
brand becomes an original one in the same genre.

<br>

## 🧰 Requirements

| | Needed for |
|---|---|
| Node 18+ and Playwright with a Chromium | screenshots and tests (set `PW_CORE` / `PW_EXE` if not found) |
| ImageMagick | cut-outs and WebP |
| Python 3 | self-hosting fonts |
| [Codex CLI](https://github.com/openai/codex), signed in | the illustrations (without it, the art is drawn in SVG) |
| [`wrangler`](https://developers.cloudflare.com/workers/wrangler/) | only if you ask to deploy to Cloudflare Workers |

<br>

## 🔐 Credentials

The skill **never reads, writes or echoes a key.** Codex and `wrangler` use their own sign-in. Sites stay
on `localhost` unless you ask for a link.

<br>

---

<div align="center">
<sub>MIT · built by <a href="https://github.com/arya-wtf">arya-wtf</a> · successor to <a href="https://github.com/arya-wtf/storyparalax">storyparalax</a> · companion to <a href="https://github.com/arya-wtf/arya-taste">arya-taste</a></sub>
</div>
