// Screenshot a site at chosen scroll positions, so you can LOOK at every scene instead of trusting the code.
//
//   node shots.cjs <url> --out <dir> [--w 1440 --h 900] [--tag d] --at 0,96,268,610 [--unit cam|px|vh] [--end]
//
// --unit cam  (scroll type)  positions are camera units. Needs the site's debug hook:
//                            window.__world = { U, SPEED, top }   (see references/one-scroll-world.md)
//                            Use --hook <name> / --speed <n> if the site names things differently.
// --unit vh   (poster type)  positions are in viewport heights from the top (0, 0.5, 1, 2.4 ...)
// --unit px                  raw scrollY
// --end                      also capture the very bottom of the page
// Phone sizes (width < 500) run as a touch device.
const path = require('path'), fs = require('fs');
const { launch, args } = require('./pw.cjs');
const a = args(); const url = a._[0];
if (!url || !a.at) { console.error('usage: node shots.cjs <url> --out <dir> --at 0,100,200 [--unit cam|px|vh] [--w --h --tag --end]'); process.exit(2); }
const W = +(a.w || 1440), H = +(a.h || 900), tag = a.tag || (W < 500 ? 'm' : 'd'), unit = a.unit || 'cam', out = a.out || 'verify';
const hook = a.hook || '__world', at = String(a.at).split(',').map(Number);
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await launch();
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, isMobile: W < 500, hasTouch: W < 500 });
  const p = await ctx.newPage(); const errs = [];
  p.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  p.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
  p.on('response', (r) => { if (r.status() >= 400) errs.push('HTTP ' + r.status() + ' ' + r.url()); });
  await p.goto(url, { waitUntil: 'networkidle', timeout: 90000 }); await p.evaluate(() => (window.__noSnap = true)); await p.waitForTimeout(2800);   // __noSnap: the slides engine would otherwise settle on the nearest scene
  for (const x of at) {
    await p.evaluate(({ x, unit, hook, speed }) => {
      const h = window[hook] || {};
      const y = unit === 'cam' ? (h.top || 0) + (x * (h.U || innerHeight / 100)) / (h.SPEED || speed || 1) : unit === 'vh' ? x * innerHeight : x;
      window.scrollTo(0, y);
    }, { x, unit, hook, speed: +(a.speed || 0) });
    await p.waitForTimeout(1500);
    const name = unit === 'vh' ? String(Math.round(x * 100)).padStart(4, '0') : String(Math.round(x)).padStart(5, '0');
    await p.screenshot({ path: path.join(out, `${tag}_${name}.png`) });
  }
  if (a.end) { await p.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await p.waitForTimeout(1600); await p.screenshot({ path: path.join(out, `${tag}_end.png`) }); }
  console.log(`${at.length + (a.end ? 1 : 0)} screenshots in ${out}/ as ${tag}_*.png`);
  console.log('errors:', errs.length ? '\n' + errs.join('\n') : 'none');
  await b.close();
  process.exit(errs.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
