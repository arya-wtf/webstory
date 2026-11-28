// One-command health check, run on localhost before deploying and on the live URL after.
//
//   node smoke.cjs <url>
//
// Loads the page three ways (desktop 1440x900, phone 390x844, desktop with reduced motion), scrolls through it,
// and reports: console errors, failed requests, horizontal overflow, fonts that never loaded, broken images.
// Exit code 1 if anything is wrong.
const { launch } = require('./pw.cjs');
const url = process.argv[2];
if (!url) { console.error('usage: node smoke.cjs <url>'); process.exit(2); }
const RUNS = [
  { name: 'desktop', vp: { width: 1440, height: 900 } },
  { name: 'phone', vp: { width: 390, height: 844 }, mobile: true },
  { name: 'reduced-motion', vp: { width: 1440, height: 900 }, rm: true },
];
(async () => {
  const b = await launch(); let bad = 0;
  for (const r of RUNS) {
    const ctx = await b.newContext({ viewport: r.vp, deviceScaleFactor: 1, isMobile: !!r.mobile, hasTouch: !!r.mobile, reducedMotion: r.rm ? 'reduce' : 'no-preference' });
    const p = await ctx.newPage(); const errs = [];
    p.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
    p.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
    p.on('response', (x) => { if (x.status() >= 400) errs.push('HTTP ' + x.status() + ' ' + x.url()); });
    await p.goto(url, { waitUntil: 'networkidle', timeout: 90000 }); await p.waitForTimeout(2200);
    // walk the whole page so everything mounts, loads and animates at least once
    const total = await p.evaluate(() => document.documentElement.scrollHeight);
    const stops = 14;
    let maxOverflow = 0;
    for (let i = 0; i <= stops; i++) {
      await p.evaluate((y) => window.scrollTo(0, y), Math.round(((total - r.vp.height) * i) / stops));
      await p.waitForTimeout(450);
      maxOverflow = Math.max(maxOverflow, await p.evaluate(() => document.documentElement.scrollWidth - innerWidth));
    }
    const info = await p.evaluate(() => ({
      fontsLoaded: [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family).filter((v, i, s) => s.indexOf(v) === i),
      fontsFailed: [...document.fonts].filter((f) => f.status === 'error').map((f) => f.family),
      brokenImages: [...document.images].filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.getAttribute('src')),
      images: document.images.length,
    }));
    const problems = [...errs];
    if (maxOverflow > 1) problems.push(`horizontal overflow: page is ${maxOverflow}px wider than the screen`);
    if (info.fontsFailed.length) problems.push('fonts failed: ' + info.fontsFailed.join(', '));
    if (info.brokenImages.length) problems.push('broken images: ' + info.brokenImages.join(', '));
    console.log(`\n[${r.name}] page ${total}px tall, ${info.images} images, fonts: ${info.fontsLoaded.join(', ') || 'none'}`);
    console.log(problems.length ? '  PROBLEMS\n  - ' + problems.join('\n  - ') : '  ok');
    bad += problems.length;
    await ctx.close();
  }
  await b.close();
  console.log(bad ? `\n${bad} problem(s)` : '\nall clear');
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
