# Studying a reference site

Do this whenever the request points at a site to learn from ("pelajari website ini", "kayak site ini",
a pasted URL). Screenshots show layout; they do not show motion. Measure it.

## Run

```bash
S=~/.claude/skills/paralaxxnyatu/scripts
node $S/study.cjs <url> --out <project>/study
```

It works headless with the Chromium that is already on this Mac. If the site needs the user's login,
use their Chrome instead (the logged-in profile, the tab they mean) and read the same things by hand.

You get screenshots every 450px, `motion.json` (per stop: what moves while nothing is scrolled, and what
changed right after arriving) and `inventory.json` (fonts in use, clickable elements, sticky and fixed
elements), plus a table of idle/enter counts per stop.

**A stop with many idle parts is a pinned or looping scene.** Look closer:

```bash
node $S/scrub.cjs <url> --out <project>/study/scrub --from <scrollY of that stop> --steps 16 --px 60
```

Read the frames in order. `a_` shows whether one nudge sets off a timed animation, `b_back` whether
scrolling back undoes it, `c_` how the scene changes per step. A scene that moves only while you scroll
and holds its place on screen is pinned and scrubbed; count how much scroll it lasts.

For hover and click behaviour, write a few lines with `scripts/pw.cjs` (hover each kind of clickable
thing from the inventory, screenshot before and after; click one card, one row, the menu).

## Write it down

Save `study/BREAKDOWN.md` (the example in `assets/example-poster/BREAKDOWN.md` is the model):

1. **Visual system** in five lines: inks, typefaces, texture, frame, recurring shapes.
2. **Interactions, in page order**, one row each: where, what happens, feel (duration, easing), and its
   kind: idle / on load / on enter / scroll-linked / pinned / hover / click.
3. **Your equivalents**: for each row, what the same move becomes in the new subject
   (their petals → your dust; their armour-on → your visor-down).

Count the rows per kind. That count is the density you owe.

## What not to take

The words, names, characters, artwork, logo, exact palette and typefaces belong to the reference.
A new site that could be mistaken for it is a failure of this step, however good the motion is.
