# The five story types: the menu the user chooses from

Show this choice first in the intake card. Every option needs a one-line picture of the scroll and a real
example, because "type" means nothing until someone can see it.

| Type | The scroll | Best for | Built examples | Engine |
|---|---|---|---|---|
| **Dunia turun** (`vertical`, default) | the camera descends one tall world along a zigzag road; the hero walks it | journeys, histories, legends, a hero's rise or fall | Lakon Diponegoro, Sumbu Merapi, Topeng Jalak | `engine.js` |
| **Gulungan samping** (`horizontal`) | the camera tracks sideways like a painted handscroll | the same stories when the user wants sideways, like the ninja site | The Iga Crossing | hand-built (`assets/example-scroll/`) |
| **Objek berubah** (`object`) | the screen holds still; one object in the middle changes form chapter by chapter | products, food, crafts, processes, "from raw to finished", brands | cokelat | `engine-object.js` |
| **Slider adegan** (`slides`) | one full scene per screen; each scroll step opens the next scene out of the last (iris, blinds, zoom-through, skew push) | destinations, collections, moods, a set of places or products, "kayak slider" | Biro Mimpi | `engine-slides.js` |
| **Poster bab** (`poster`) | numbered sections with dense motion and a pinned hero transformation | profiles, teams, showcases, "make it move like this site" | Astronout | hand-built (`assets/example-poster/`) |

## Four options, five types

A question holds four options. Show the four that fit the prompt best, the suggested one first, and say in
the question that the fifth can be typed ("…atau ketik Gulungan samping"). The usual four are Dunia turun,
Objek berubah, Slider adegan and Poster bab; show Gulungan samping instead of the weakest fit when the
prompt says sideways or names the ninja site.

## Previews for the intake card

AskUserQuestion options take a `preview`. Use these (monospace sketches) so the choice is visual:

```
Dunia turun              Gulungan samping         Objek berubah            Poster bab
┌──────────┐             ┌──────────────────┐     ┌──────────┐             ┌──────────┐
│  ◢  01   │ ↓ scroll    │ 01 ── 02 ── 03 → │     │ 01  ◉    │ ↓ scroll    │ 01 ▬▬▬▬  │
│    ╲     │             │ ☗    ⛩    🏯     │     │ 02  ◍    │ the object  │ 02 ▦ ▦   │
│  02 ╲    │ the world   │ the camera slides │     │ 03  ▭    │ changes,    │ 03 ▤▤▤   │
│     ◣ 03 │ moves up    │ along one road    │     │          │ the rest    │ pinned   │
└──────────┘             └──────────────────┘     └──────────┘ stays       └──────────┘

Slider adegan
┌──────────┐
│ 01 ▓▓ ✦  │ ↓ one step = one scene
│  ◐   ▓▓▓ │ each scene its own place,
├────◯─────┤ the next one opens out of
│ 02 ░░ ◍  │ it (iris, blinds, zoom)
└──────────┘
```

## How the other inputs read per type

| Input | vertical / horizontal | object | slides | poster |
|---|---|---|---|---|
| Depth | chapters = stops on the route; `levels = chapters × 2 + 1` | chapters = forms of the object | chapters = scenes, one screen each | chapters = numbered sections (3 / 5 / 7) |
| Development | the hero changes (stages, companions, vehicle) | **on**: the object changes form every chapter. **off**: one form; only light, decor and words change | **off**: every scene its own subject. **on**: one traveller appears in every scene and changes | on: the pinned hero transformation; off: no transformation |
| Creativity | the effect table in SKILL.md | the same tiers, plus: low crossfades, medium scales and sparkles, high explodes the old form into its own pixels | low fades; medium the per-scene transitions, rising cut-outs, pointer depth, particles; high + pixel burst, scattering letters, giant numbers, cursor | density checklist in `poster-site.md` |
| Style | any of the nine | `collage` first; `papercut`, `retro-futurism` and `claymation` also work | `collage` first (photographic plates); `art-deco`, `retro-futurism`, `papercut`, `claymation` paint the plates | `retro-futurism`, `art-deco`, `cyberpunk` |

## Suggesting a type from the prompt

- A place, a route, a war, a legend, "perjalanan", "sejarah" → **Dunia turun**.
- "ke samping", "horizontal", "kayak ninja" → **Gulungan samping**.
- A product, a dish, a drink, a material, "dari … sampai …", "proses", "brand" → **Objek berubah**.
- Several places or things side by side rather than one road: destinations, a collection, a menu of moods,
  "kayak slider", "satu layar satu adegan", "tiap bagian beda tempat" → **Slider adegan**.
- A person, a team, a company, "profil", a reference URL to imitate → **Poster bab**.

Put the suggested type first in the card with "(Disarankan)", but always let the user pick.
