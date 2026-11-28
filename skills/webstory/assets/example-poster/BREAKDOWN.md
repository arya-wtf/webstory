# unifiersofjapan.framer.website — micro-interaction breakdown

Studied headless (Playwright + cached Chromium, 1440×900) on 2026-11-28.
Captures: `study/shots/` (scroll sheets, `ix_*` interaction frames, `ix2_*` idle/reveal/flip).

## Visual system
- Two-ink poster: crimson `#E40038` dominant, cream `#FAF3E9`/`#FFFDDE` ground, brown-black `#201408`.
- Display: PP Nikkei Pacific Ultrabold (condensed, huge), Anton; labels F37 Blanka (wide); kanji Mochiy Pop One.
- Fine grain over the whole page. Thin 1px rules make a 3-column frame: left rail · content · right rail.
- Panels use notched "ticket" corners (concave quarter-circle bites, drawn with 16/32px corner pieces).

## Interactions, in page order
| # | Where | What happens | Feel |
|---|---|---|---|
| 1 | Load | Kanji fades in, character already standing; "ODA" then "NOBUNAGA" rise out of masks, staggered ~150ms | expo-out, ~0.9s |
| 2 | Hero idle | Character blinks on a loop; a red topknot ribbon sweeps through one kanji glyph like a brush stroke | slow loop, ~3s |
| 3 | Hero scroll | Giant name stays behind the character; header line masks it as it scrolls away (layered parallax) | scroll-linked |
| 4 | Side rails | Vertical labels in both rails per section: `0N / 05`, figure name, section name | static per section |
| 5 | Nav hover | Underline grows from the centre outwards under MENU / ABOUT / STUDIO | ~250ms |
| 6 | Menu | Cream curtain drops from the top over the page; MENU → CLOSE; three tall notched cards (name + years) | ~600ms, eased |
| 7 | Section headings | Small kicker word + giant word; the giant word rises from under its own baseline as it enters (clipped) | scroll-triggered, ~0.8s |
| 8 | Strategy cards | Four notched cards rise in staggered; each geometric graphic loops (dots shuffle, eclipse slides, vase dot pulses) and changes on hover | loop + hover |
| 9 | Card click | 3D Y-flip to the back (title + text), lands with a slight spring overshoot/tilt | spring ~0.8s |
| 10 | Map | Red prefecture map, one region highlighted with an icon; big outline circle; region labels | static + circle |
| 11 | Timeline accordion | Rows: year + event + plus icon. Click: row floods crimson, plus turns to minus, text + two images slide in | ~400ms |
| 12 | Explore cards | Hover swaps the character's outfit (armour on) and fills the frame with a red sunburst; frame tint changes | ~400ms |
| 13 | Footer links | Per-letter roll: letters slide up and are replaced by a copy from below, staggered | ~300ms |

## Second pass — measured, not eyeballed (`scripts/motionprobe.cjs`, `scripts/transform.cjs`)
Sampling every element's transform/opacity/clip-path at rest and on arrival found what the
screenshots missed:
| # | Where | What happens |
|---|---|---|
| 14 | Hero, scroll-scrubbed + pinned | ~1 viewport of scroll suits Nobunaga up: helmet with horns drops on, visor + mask close, armour plates, neck guard (32 parts move); the figure zooms in and the name erodes from the bottom up |
| 15 | Hero idle | Sakura petals drift across continuously, passing over the type |
| 16 | Hero idle | The character blinks |
| 17 | Big headings | Lean (≈1–3°) with scroll velocity, settle to 0 when scrolling stops; enter tilted |
| 18 | Map | Card swings in on a 3D transform; map glow pulses; outline circle turns |
| 19 | Intro icon | Fan rays animate in a loop |
| 20 | Timeline list | Rows rise 120px into place on enter |
| 21 | Explore | Cards slide in from 240px right |
| 22 | Corner | Spinning badge |

Astronout equivalents: 14 → "suit-up" (visor slides down via an aligned visor-closed render,
helmet lights on, HUD rings/ticks/brackets draw, telemetry counts up, call sign → SUIT SEALED);
15 → drifting space dust; 16 → SVG eyelids over the raster face; 17 → Lenis-velocity
rotate+skew; 18 → 3D hinge card + pulsing crater glow + map scrub zoom; 19 → radar sweep;
20–22 as measured.

## What to carry into the astronaut build
Same skeleton (5 numbered chapters, rails, notched frames, giant condensed type, grain),
same 13 interactions, re-themed: blink → visor glint + signal light; brush ribbon → comet
streak through the call-sign; prefecture map → lunar south-pole map; battle cards → training
cards; pivotal moments → mission log; outfit swap → helmet-on swap with sunburst.
Palette swapped to the old Elux identity: electric blue `#2853FF`, magenta `#D825F3`,
violet `#7A2EE8` (gradient midpoint), on cool paper.
