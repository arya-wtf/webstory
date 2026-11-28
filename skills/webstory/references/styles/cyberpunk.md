# Style: `cyberpunk`

From arya-taste. A neon night city: density and decay, not just neon on black.

**Fits:** science fiction, heroes, cities at night, tech or gaming brands.

**Built with it:** Topeng Jalak (vertical; a masked hero descends a vertical city).

## Commit to
A city and an era ("2049 vertical megacity, 1980s hero poster redrawn as a vector comic").

## Codex style block
```
Style: flat cut-out illustration of a neon night city, like a 1980s special-effects hero poster redrawn as
a crisp modern flat vector comic: solid flat colour shapes with clean hard edges, at most two tonal steps per
colour, thin dark line accents, no gradients, glows drawn only as flat halo shapes, no texture, no cast
shadow. Inks only: <night navy, steel, slate, white, neon magenta, neon cyan, signal yellow, skin>. The
scene is already at night and lit by neon. No green anywhere on the subject.
```
Neon cyan survives the green key: its blue channel is high.

## Page
- **The light system changes.** Order the art already at night, set `light: 'neon'`, and keep the grade near
  white so it only shifts hue. Glow comes from `lamps` with `always: true` and a colour, and from `--cast-filter`.
- Type: a techno display (Chakra Petch) + a clean sans body (Barlow) + a mono for labels (Share Tech Mono).
- Texture: subtle `scanlines`; `grain` in `screen` mode.
- Far layers: `skyline` with `windows: true`; decor `mast`, `post`.
- Motion character: electric. Rain, sparks, glitch on chapter changes, a flash when the hero transforms.
