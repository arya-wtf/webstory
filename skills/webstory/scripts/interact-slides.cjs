// Interactions on a slides site, called by interact.cjs when window.__world.type === 'slides'.
// One wheel gesture (with a trackpad's inertia tail) = one scene; keys, arrows, the rail, the menu, swipes on phones;
// the words of exactly one scene on stage after every jump; past the last scene the page scrolls into the coda.
module.exports = async function slides(p, W) {
  const phone = W < 500, at = () => p.evaluate(() => +window.__world.pos().toFixed(3));
  const want = async (what, k, wait = 1900) => { await p.waitForTimeout(wait); const c = await at(); console.log(`${what} -> ${c}`, c === k ? 'ok' : `WANT ${k}`); return c === k; };
  const words = () => p.evaluate(() => [...document.querySelectorAll('.tx')].filter((t) => getComputedStyle(t).visibility === 'visible').map((t) => t.querySelector('.tx__h').textContent));
  const N = await p.evaluate(() => window.__world.N); let bad = 0;
  console.log(JSON.stringify(await p.evaluate(() => ({ type: 'slides', tier: [...document.documentElement.classList].find((c) => c.startsWith('tier-')), scenes: window.__world.N, explodes: window.__world.points.filter(Boolean).length }))));
  if (!phone) {
    await p.mouse.move(W / 2, 400);
    for (let i = 0; i < 40; i++) { await p.mouse.wheel(0, Math.max(2, 60 - i * 2)); await p.waitForTimeout(16); }
    bad += !(await want('trackpad flick', 1, 1600));
    await p.mouse.wheel(0, -80); bad += !(await want('wheel up', 0));
    await p.keyboard.press('ArrowDown'); bad += !(await want('ArrowDown', 1));
    await p.click('[data-next]'); bad += !(await want('next arrow', 2));
    await p.click('[data-prev]'); bad += !(await want('prev arrow', 1));
    await p.locator('.rail__stop').nth(N - 1).click(); bad += !(await want('rail, last stop', N - 1, 3000));
    await p.mouse.wheel(0, 120); await p.waitForTimeout(1500);
    const coda = await p.evaluate(() => document.body.classList.contains('past')); console.log('wheel past the last scene -> coda:', coda ? 'ok' : 'NO'); bad += !coda;
  } else {
    const sw = (dy) => p.evaluate((dy) => { const s = document.querySelector('.stage'), mk = (y) => [new Touch({ identifier: 1, target: s, clientX: 200, clientY: y })];
      s.dispatchEvent(new TouchEvent('touchstart', { touches: mk(600), bubbles: true })); s.dispatchEvent(new TouchEvent('touchmove', { touches: mk(600 - dy / 2), bubbles: true, cancelable: true })); s.dispatchEvent(new TouchEvent('touchend', { changedTouches: mk(600 - dy), bubbles: true })); }, dy);
    await sw(200); bad += !(await want('swipe up', 1));
    await sw(-200); bad += !(await want('swipe down', 0));
    await p.click('[data-next]'); bad += !(await want('next arrow', 1));
  }
  const m = Math.min(2, N - 1);
  await p.click('[data-menu-toggle]'); await p.waitForTimeout(800); await p.locator('.mcard').nth(m).click();
  bad += !(await want('menu card ' + (m + 1), m, 3000));
  const w = await words(); console.log('words on stage:', w.join(' + '), w.length === 1 ? 'ok' : 'WANT ONE'); bad += w.length !== 1;
  const go = await p.$('[data-coda] [data-go]');
  if (go) { await p.evaluate(() => document.querySelector('[data-coda]').scrollIntoView()); await p.waitForTimeout(900); const k = +(await go.getAttribute('data-go')); await go.click(); bad += !(await want('coda jump back', k, 3400)); }
  return bad;
};
