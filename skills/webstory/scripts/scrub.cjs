// Frame-by-frame look at one stretch of a reference site, to tell apart the three kinds of motion:
//   A  nudge the wheel once and watch   -> does it keep playing by itself? (time-based, triggered)
//   B  scroll back                       -> does it undo? (scroll-linked)
//   C  creep forward in small steps      -> how does the scene change per pixel? (scrubbed / pinned)
//
//   node scrub.cjs <url> --out <dir> [--from 0] [--steps 16] [--px 60]
//
// Writes <dir>/a_##.png, b_back.png, c_##.png. Read them in order as a film strip.
const fs = require('fs'), path = require('path');
const { launch, args } = require('./pw.cjs');
const a = args(); const url = a._[0];
if (!url) { console.error('usage: node scrub.cjs <url> --out <dir> [--from <scrollY>] [--steps 16] [--px 60]'); process.exit(2); }
const out = a.out || 'study/scrub', from = +(a.from || 0), steps = +(a.steps || 16), px = +(a.px || 60);
const n = (i) => String(i).padStart(2, '0');
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await launch();
  const p = await (await b.newContext({ viewport: { width: +(a.w || 1440), height: +(a.h || 900) }, deviceScaleFactor: 1 })).newPage();
  await p.goto(url, { waitUntil: 'networkidle', timeout: 90000 }); await p.waitForTimeout(4000);
  if (from) { await p.mouse.wheel(0, from); await p.waitForTimeout(2500); }
  await p.mouse.wheel(0, 120);
  for (let i = 0; i < 12; i++) { await p.screenshot({ path: path.join(out, `a_${n(i)}.png`) }); await p.waitForTimeout(180); }
  await p.mouse.wheel(0, -400); await p.waitForTimeout(2500); await p.screenshot({ path: path.join(out, 'b_back.png') });
  if (from) { await p.mouse.wheel(0, 280); await p.waitForTimeout(1500); }
  for (let i = 0; i < steps; i++) { await p.mouse.wheel(0, px); await p.waitForTimeout(700); await p.screenshot({ path: path.join(out, `c_${n(i)}.png`) }); }
  await b.close();
  console.log(`film strip in ${out}/  (a_ = after one nudge, b_ = scrolled back, c_ = ${steps} steps of ${px}px)`);
})().catch((e) => { console.error(e); process.exit(1); });
