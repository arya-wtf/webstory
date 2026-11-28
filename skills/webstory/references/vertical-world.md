# Type "scroll", vertical: the camera goes down

Same idea as `one-scroll-world.md` (one world, one camera, no cuts), turned ninety degrees: the reader
scrolls down and the camera **descends** a tall landscape. Scroll direction and travel direction match,
and the story text scrolls like an ordinary page, which is why this is the default direction.

**In webstory v1.0 all of this is implemented once, in `assets/engine/engine.js`, driven by `story.js`
(see `engine.md`).** This file explains the design rules behind the engine's defaults; read it when a
story needs something the defaults do not give.

Read `one-scroll-world.md` first; everything about the light, the camera timeline, particles, chrome,
reduced motion and performance applies unchanged. This file is only what is different.

Working example: `assets/example-scroll-vertical/` (copied to `_example/` by `new_site.sh … scroll-v`),
live at https://lakon-diponegoro.helloelux1.workers.dev. Sections of its `main.js` are tagged
`[ENGINE]` and `[WORLD]` the same way.

## Contents
1. Two rulers instead of one
2. The road: bends down a slope
3. The slope and the mist
4. Travellers follow the road
5. Words alternate sides
6. The light, lamps and the two zones that are gone
7. Cast swap behind a band
8. The last frame
9. Phones
10. Storyboard worksheet (vertical)

---

## 1. Two rulers instead of one

- **Down the page: world units.** `u` = 1% of stage height, `cam = scroll / U` (`SPEED = 1`: one pixel
  scrolled is one pixel travelled at depth 1, so text behaves like a normal page). Wrapper height `W + 100` svh.
- **Across the page: percent of the stage width.** A composition written as "house at 16%, text column
  on the right" is the same on a laptop and a phone. Convert when you must with `KX = U / VW * 100`
  (percent of width per world unit).
- The authoring rule becomes: **an item with `y = N` sits on the focus line when `cam = N`.** The focus
  line is 52% down the stage (56% on phones). Layers slide with `translate3d(0, -cam * d * U, 0)`.

```css
.it { position:absolute; left:calc(var(--x) * 1%); top:calc(var(--fy) + var(--y) * var(--u));
      width:min(calc(var(--w) * var(--u)), calc(var(--wv,200) * 1vw)); transform:translate(-50%, -100%); }
```

Anything standing on the ground must be **at depth 1 exactly**. In the horizontal world a building at
0.92 only slides sideways against the road; here it would float up off its terrace.

## 2. The road: bends down a slope

The spine of the world is a road that zigzags down the page: a list of levels `Y[k]` (every 100 units)
and a bend x for each, alternating left (30%) and right (70%). One function answers "where is the road
for someone who has come `s` units down it":

```js
function path(s) {            // -> { x: % of width, y: world units }
  // before the first level: walk in along the first terrace; after the last: stand at the door
  // between levels k and k+1: y = s, x eases from bend k to bend k+1 (half linear, half smoothstep)
}
```

Everything hangs off it: the ridges are drawn from it, travellers stand on it, text and props are placed
by level. Keep it monotonic in `y` (no flat stretches), or a traveller would have to cross a terrace in
zero scroll. Each bend is a small event: a building or prop on the outside of the bend, a block of text
on the other side.

## 3. The slope and the mist

- **Each leg of the road is a ridge.** Its top edge is the road line from one bend to the next, extended
  flat to the screen edge at both ends (those flats are the terraces). Below the edge the ground is a
  stack of bands that step down in opacity (1, .8, .6, .42, .26, .12 over 40 units): earth that fades
  into mist. Later legs are drawn over earlier ones. A hard-edged gradient-free fade suits the flat style
  and lets the far world show between legs.
- **Give every building a shelf**: a short flat ridge under it, wider than the building. On a phone the
  terrace is only as wide as the bend allows and a building would hang over the valley without it.
- **Far layers are stacks of mist ridges** (depths .10, .22, .42, .68): a wavy line every 30–66 units,
  each fading out below in four bands, alternately tilted left and right. Because they fade, any number
  can overlap; as the camera descends they slide past each other at different speeds, which is the parallax.
- Trees stand on the road line (few on open slopes, many in a forest chapter). One landmark (a volcano)
  in the farthest layer anchors the first screen.
- SVGs use `viewBox="0 0 100 H"` with `preserveAspectRatio="none"`: x is percent, y is units. Put
  `vector-effect:non-scaling-stroke` on the dashed road line.

## 4. Travellers follow the road

- The leader is always on the focus line; member `i` is `d` units **back along the road**
  (`path(cam - d)`), so the column strings out up the slope and snakes round each bend.
- At every bend a member turns to face the new direction by animating `scaleX` from 1 through 0 to -1:
  a wayang puppet flipping. It is the most charming thing in the build and costs four lines.
- Members walk on from the first terrace as it rises into view; nobody pops in.
- Joiners and leavers slide in from, or out to, the nearer screen edge while fading.
- A warm `screen`-blended glow follows the leader and fades in with the night variable: a torch. It
  keeps the party readable in the dark.

## 5. Words alternate sides

There is no clean sky band to write on (ridges pass everywhere), so the horizontal "two zones" rule is
replaced by **two columns**:

- Each text block sits beside its level, on the side **opposite the bend**, starting about 22 units above
  the level. The road is on the far side at that height, so words and travellers never share a side.
- Behind each block a soft radial patch in the sky's colour ("the mist clears behind the words") keeps
  it legible over anything. It follows the ink theme: dark patch with cream text, pale patch with dark text.
- Asides go in the pocket the road has just left: the bend's own side, 40 units below the level.
- A fade at the top of the stage swallows text before it slides under the header.
- Foreground silhouettes hug the screen edges and sit halfway down a leg, never level with a text block.
- Giant place names stay tone-on-tone and centred, behind the nearest mist layer.

## 6. The light, lamps and the two zones that are gone

The multiply grade works exactly as before. Two differences: stars cannot be used (they would sit in
front of ridges that fill the whole screen), so nights are carried by lamps, a torch, fireflies and rain;
and the side rails need a faint veil of their own, because dark ground now passes under them.

Rain belongs to this direction: fast, slightly slanted streaks sell vertical travel better than anything.

## 7. Cast swap behind a band

The occluder is a full-width band (a forest canopy, a wall of cloud, a gate) at depth 1 in front of the
travellers. Each member swaps when **its own** road position passes a point inside the band
(`s >= swap`), so the column changes one by one as it goes through. Make the band taller than the
tallest member plus eight units.

## 8. The last frame

With the travellers on the focus line, a final scene would sit in the top half with nothing under it.
Over the last ~100 units, slide **every layer and the travellers** down by about 20 units (15 on phones):

```js
tilt = smooth(clamp((cam - (W - 100)) / 96, 0, 1)) * 21 * U;   // added to every layer's y and to the party
```

The destination then stands in the lower half under open sky. End the road at the destination's door,
not at a bend, and put the last text block opposite it.

## 9. Phones

- Bends at 27% / 73%; text columns about 51vw; buildings capped in vw (`data-wm`) so they stop short of the column.
- No tall trunks at the edges (they cover the first letters of each line); fewer particles.
- The final block goes above the destination's roof instead of beside it; the last aside is hidden.
- The side rail collapses to a thin progress line on the right edge.

## 10. Storyboard worksheet (vertical)

| Level | y | Bend | Chapter · hour | On the bend (building or prop) | Text opposite | Signature motion |
|---|---|---|---|---|---|---|
| 0 | 90 | left | 1 · dusk | burning house | "Rumahnya dibakar." | flames, embers rising from below the fold |

Then list the light keyframes and ink flips, the cast with each member's distance back along the road
and when it joins or leaves, the swap band, the asides, the foreground props, the art to order, and the
last frame on a laptop and on a phone.
