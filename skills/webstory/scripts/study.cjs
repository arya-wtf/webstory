// Study a reference site's MOTION by measuring it, not by eyeballing screenshots.
// (Screenshots alone once missed a reference's biggest effect: a pinned, scroll-scrubbed transformation.)
//
//   node study.cjs <url> --out <dir> [--w 1440 --h 900] [--step 450]
//
// Writes into <dir>:
//   shots/s###_<scrollY>.png   the page every <step> px                     -> layout, type, colour
//   motion.json                per scroll stop: what moves while you sit still (idle loops)
//                              and what changed right after arriving (enter animations)
//   inventory.json             loaded fonts, clickable things, sticky and fixed elements
// and prints a summary. Follow up on any stop with many moving parts using scrub.cjs.
const fs = require('fs'), path = require('path');
const { launch, args } = require('./pw.cjs');
const a = args(); const url = a._[0];
if (!url) { console.error('usage: node study.cjs <url> --out <dir> [--w --h --step]'); process.exit(2); }
const W = +(a.w || 1440), H = +(a.h || 900), STEP = +(a.step || 450), out = a.out || 'study';
(async () => {
  fs.mkdirSync(path.join(out, 'shots'), { recursive: true });
  const b = await launch();
  const p = await (await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 })).newPage();
  await p.goto(url, { waitUntil: 'networkidle', timeout: 90000 });
  await p.addScriptTag({ content: `
    window.__id = 0;
    window.__label = (el) => { let s = '', e = el; for (let i = 0; i < 4 && e && e.getAttribute; i++) { const n = e.getAttribute('data-framer-name') || e.id || (e.classList && e.classList[0]); if (n) s = n + (s ? '>' + s : ''); e = e.parentElement; } return s || el.tagName; };
    window.__snap = () => { const out = {}; for (const el of document.querySelectorAll('body *')) { const r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2 || r.bottom < -50 || r.top > innerHeight + 50) continue;
      if (!el.__id) el.__id = ++window.__id; const cs = getComputedStyle(el); const d = el.getAttribute && el.getAttribute('d');
      out[el.__id] = { tag: el.tagName, name: window.__label(el), t: cs.transform, o: cs.opacity, cp: cs.clipPath, d: d ? d.length + ':' + d.slice(0, 30) : '', x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), txt: el.children.length === 0 ? (el.textContent || '').trim().slice(0, 24) : '' }; }
      return out; };` });
  await p.waitForTimeout(4000);
  await p.screenshot({ path: path.join(out, 'shots', 'load.png') });
  const total = await p.evaluate(() => document.documentElement.scrollHeight);
  const report = []; let i = 0;
  for (let y = 0; y < total - H + STEP && i < 140; y += STEP, i++) {
    if (y > 0) await p.mouse.wheel(0, STEP);
    const arrive = await p.evaluate(() => window.__snap());
    await p.waitForTimeout(1800);
    const s = []; for (let k = 0; k < 6; k++) { s.push(await p.evaluate(() => window.__snap())); await p.waitForTimeout(400); }
    const sy = await p.evaluate(() => Math.round(scrollY));
    await p.screenshot({ path: path.join(out, 'shots', `s${String(i).padStart(3, '0')}_${sy}.png`) });
    const idle = [], enter = [];
    for (const id in s[0]) {
      const v = s.map((z) => z[id]).filter(Boolean); if (v.length < 6) continue;
      const moving = new Set(v.map((z) => z.t + '|' + z.o + '|' + z.cp + '|' + z.d)).size > 1;
      const d = v[0], line = `${d.name} [${d.tag}] @${d.x},${d.y} ${d.w}x${d.h} ${d.txt}`.trim();
      if (moving) idle.push(line);
      const a0 = arrive[id];
      if (!moving && a0 && (a0.t !== v[5].t || a0.o !== v[5].o || a0.cp !== v[5].cp)) enter.push(`${line}  from opacity ${a0.o}, transform ${a0.t.slice(0, 44)}`);
    }
    report.push({ scrollY: sy, idle, enter });
    if (sy + H >= total - 2) break;
  }
  fs.writeFileSync(path.join(out, 'motion.json'), JSON.stringify(report, null, 1));

  // what is clickable, pinned or fixed, and which fonts are really in use
  await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(600);
  const inv = await p.evaluate(() => {
    const o = { fonts: [...document.fonts].filter((f) => f.status === 'loaded').map((f) => `${f.family} ${f.weight} ${f.style}`), pointer: [], sticky: [], fixed: [] };
    for (const el of document.querySelectorAll('body *')) {
      const cs = getComputedStyle(el), r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue;
      const row = { name: window.__label(el), txt: (el.innerText || '').trim().slice(0, 40).replace(/\n/g, ' | '), x: Math.round(r.x), y: Math.round(r.y + scrollY), w: Math.round(r.width), h: Math.round(r.height) };
      if (cs.cursor === 'pointer' && getComputedStyle(el.parentElement).cursor !== 'pointer') o.pointer.push({ ...row, href: el.getAttribute('href') });
      if (cs.position === 'sticky') o.sticky.push({ ...row, top: cs.top });
      if (cs.position === 'fixed') o.fixed.push(row);
    }
    return o;
  });
  fs.writeFileSync(path.join(out, 'inventory.json'), JSON.stringify(inv, null, 1));
  await b.close();

  console.log(`page ${total}px tall, ${report.length} stops, screenshots in ${out}/shots`);
  console.log('fonts:', [...new Set(inv.fonts)].join(' ; ') || 'none detected');
  console.log(`clickable ${inv.pointer.length}, sticky ${inv.sticky.length}, fixed ${inv.fixed.length}`);
  console.log('\nscrollY   idle  enter   (a stop with many idle parts is usually a pinned or looping scene: scrub it)');
  for (const r of report) console.log(String(r.scrollY).padStart(7), String(r.idle.length).padStart(6), String(r.enter.length).padStart(6));
})().catch((e) => { console.error(e); process.exit(1); });
