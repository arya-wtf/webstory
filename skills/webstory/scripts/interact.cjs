// node interact.cjs <url> [w h]  — interactions on an engine site: tier, stage images, aside flip, menu jump, route jump, blink lids.
// A slides site gets the checks in interact-slides.cjs instead (one step per gesture, keys, arrows, rail, menu, swipes, coda).
const { launch } = require('./pw.cjs');
const URL = process.argv[2], W = +process.argv[3] || 1440, H = +process.argv[4] || 900;
(async () => {
  const b = await launch();
  const p = await (await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, isMobile: W < 500, hasTouch: W < 500 })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  await p.goto(URL, { waitUntil: 'networkidle' }); await p.waitForTimeout(2400);
  if (await p.evaluate(() => window.__world && window.__world.type === 'slides')) {   // the slides type has its own checks
    const bad = await require('./interact-slides.cjs')(p, W, H);
    console.log('errors:', errs.length ? errs.join(' | ') : 'none'); await b.close(); process.exit(bad || errs.length ? 1 : 0);
  }
  const info = await p.evaluate(() => ({ tier: window.__world.tier, stageMode: window.__world.stageMode, pre: window.__world.pre, lids: !!document.querySelector('.hero__lids'), notes: document.querySelectorAll('.tk--note').length, flips: document.querySelectorAll('button.tk').length, stages: document.querySelectorAll('.pm__img').length, menuCards: document.querySelectorAll('.menu__card').length, stops: document.querySelectorAll('.route__stop').length }));
  console.log(JSON.stringify(info));
  const to = async (x) => { await p.evaluate((x) => window.scrollTo(0, window.__world.top + x * window.__world.U), x); await p.waitForTimeout(1300); };
  const isObject = await p.evaluate(() => window.__world.type === 'object');
  if (info.flips && W >= 500) {
    const tk = p.locator('button.tk').first();
    // vertical: the first aside sits near camera 240. object: it belongs to a chapter, so go to that chapter's middle
    const at = isObject ? await p.evaluate(() => { const k = +document.querySelector('button.tk').closest('.och').dataset.k; return window.__world.START(k) + 50; }) : 240;
    await to(at); await tk.click(); await p.waitForTimeout(900); console.log('aside flipped:', await tk.getAttribute('aria-pressed'));
  }
  if (isObject) {   // the object should show one form in the middle of each chapter, and change at the boundaries
    const n = await p.evaluate(() => document.querySelectorAll('.oform').length);
    const seen = [];
    for (let k = 0; k < n; k++) { await to(await p.evaluate((k) => window.__world.START(k) + 60, k)); seen.push(await p.evaluate(() => [...document.querySelectorAll('.oform')].filter((i) => +getComputedStyle(i).opacity > 0.5).map((i) => i.getAttribute('src').split('/').pop()).join('+'))); }
    console.log('form per chapter:', seen.join(' | '));
  }
  await p.click('[data-menu-toggle]'); await p.waitForTimeout(1400);
  await p.locator('.menu__card').nth(3).click(); await p.waitForTimeout(5000);
  console.log('menu jump to chapter 4 -> cam', await p.evaluate(() => Math.round(window.__world.cam)), '| menu open:', await p.evaluate(() => document.querySelector('[data-menu]').classList.contains('is-open')));
  if (W >= 500) { await p.locator('.route__stop').nth(1).click(); await p.waitForTimeout(5000); console.log('route jump to chapter 2 -> cam', await p.evaluate(() => Math.round(window.__world.cam))); }
  if (info.stages > 1) for (const x of [400, 700, 1000]) { await to(x); console.log('cam', x, 'visible stage:', await p.evaluate(() => [...document.querySelectorAll('.pm.on .pm__img')].map((i) => { const cs = getComputedStyle(i); return (cs.clipPath === 'none' || !cs.clipPath.includes('100%')) && +cs.opacity > 0.5 ? i.getAttribute('src').split('/').pop() : null; }).filter(Boolean).join(','))); }
  console.log('errors:', errs.length ? errs.join(' | ') : 'none');
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
