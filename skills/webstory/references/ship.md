# Check it, ship it, report it

## Look at it

Code that runs is not a page that reads. Take screenshots and look at them.

```bash
S=~/.claude/skills/paralaxxnyatu/scripts
# serve <project>/site locally first. In the desktop app: add a python http.server entry to .claude/launch.json and start it
# with the preview tool. In a plain terminal: python3 -m http.server <port> --bind 127.0.0.1 --directory <project>/site (background).

# scroll type: stop the camera at the title, every beat, every cast swap, the end
node $S/shots.cjs http://localhost:<port>/ --out <project>/verify --at 0,40,96,182,268,352 --unit cam
node $S/shots.cjs http://localhost:<port>/ --out <project>/verify --w 390 --h 844 --at 0,96,182,268 --unit cam --end

# poster type: positions in screen heights, including several inside the pinned transformation
node $S/shots.cjs http://localhost:<port>/ --out <project>/verify --at 0,0.4,0.8,1.2,1.6,2.6,3.6 --unit vh --end

$S/sheet.sh <scratch>/sheet.jpg 2 760 <project>/verify/d_*.png      # then Read the sheet
$S/sheet.sh <scratch>/sheet_m.jpg 5 312 <project>/verify/m_*.png
```

Walk the sheets asking, in this order:
1. Can every block of text be read where the reader would stop on it? (Nothing parked on it, enough contrast in that light.)
2. Do giant words, set pieces, cards and travellers stay out of each other's way?
3. Does each chapter look like its own place and hour, and does the last frame land as a composition?
4. Phone: is anything cut off at the sides, is the final frame complete, do the travellers still read as a group?

Fix, re-shoot the frames you changed, look again. Two or three rounds is normal. Crop and enlarge a
frame (`magick in.png -crop WxH+X+Y out.jpg`) when you need to check alignment of small things.

## Test it

```bash
node $S/smoke.cjs http://localhost:<port>/
```

Desktop, phone and reduced-motion passes: console errors, failed requests, horizontal overflow, fonts
that did not load, broken images. It must end with "all clear".

Then exercise what can be clicked with a few lines of Playwright through `scripts/pw.cjs`: open the menu
and jump to a chapter (does the camera arrive?), flip a card, toggle an accordion row, and force a
closed-eye frame to see that the lids line up. Check the state changed, not just that nothing threw.

Frame-rate numbers from headless Chromium are meaningless (no GPU). If you measure, do it in a real
browser tab that is on screen, and say plainly when a measurement could not be trusted.

## Ship it

Hosting is Cloudflare Workers static assets under the user's account.

```bash
cd <project>
wrangler deployments list --name <worker-name>      # "does not exist" is what you want; never overwrite someone else's Worker
wrangler deploy
```

- The Worker name is the user's to choose. If they gave one, use their spelling exactly. If they did not,
  propose one in your first message of the run so they can object while you build.
- **Default: build locally and stop at the preview.** Deploy only when the user asks for a link or to
  upload; then offer it at the end, never on your own.
- Put the absolute live URL in `og:image`, and make that image from the title screenshot (1200×630).
- `site/_headers` caches fonts and vendor files for a year, so a changed font file needs a new filename.
- After deploying, run `smoke.cjs` and one `shots.cjs` pass against the live URL. Local passing is not live passing.

## Report it

End with the link first, then, briefly and in the user's language:
- what the site is (story or subject, one line) and how its signature idea works, in plain words;
- every decision you made for them (name, language, palette), so they can overrule it;
- what was checked and how, and **what was not**: a real phone, Safari, frame rate, facts you could not confirm.

Send three or four screenshots (title, a middle scene, the ending, the phone title) so they can see it
from wherever they are reading.
