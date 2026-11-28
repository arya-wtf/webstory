/* webstory · type "slides" — one full scene per screen, each with its own photographic plate and cut-outs.
   A scroll step (wheel, swipe, key, arrow, menu) moves exactly one scene; the transition is scrubbed by the
   scroll position, so dragging the scrollbar plays it backwards and forwards too.

   window.STORY = {
     type: 'slides', creativity: 'low'|'medium'|'high', development: false,
     cta: { label, href, cursor },            // the button under every scene's words (optional; a scene's own `cta` string renames it)
     ui: { scene: 'Adegan' },                  // the word used in aria labels
     scenes: [{ plate, tint, leak:[c1,c2], ink:'light'|'dark', trans:'iris'|'blinds'|'zoom'|'skew'|'fade',
                focus:[x%,y%], fx:'motes'|'sand'|'night'|'fireflies'|'birds', fxColor,
                name, kicker, h, p, meta:[[label,value]...], cta,
                layers:[{ img, x, y, w, xm, ym, wm, depth, float, drift, flip, r, explode, o, phone }] }],
   }
   x/y = centre in % of the stage, w = width in vw. xm/ym/wm = the same on phones. depth: >0 nearer (moves more).
   explode: this layer is the scene's subject; it bursts into its own pixels when the scene leaves (high only).
   Creativity gates the effects (FX below): low = fades and rising words; medium = the per-scene transitions,
   pointer depth, float, particles, light leaks; high = + the pixel burst, scattering letters, giant numbers, cursor. */
(() => {
  const T = window.STORY, SC = T.scenes, N = SC.length;
  const TIER = { low: 0, medium: 1, high: 2 }[T.creativity] ?? 2;
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FX = { trans: TIER >= 1 && !RM, pointer: TIER >= 1 && !RM, float: TIER >= 1 && !RM, particles: TIER >= 1 && !RM, leak: TIER >= 1, blur: TIER >= 1,
               explode: TIER >= 2 && !RM, scatter: TIER >= 2 && !RM, ghost: TIER >= 2, cursor: TIER >= 2 };
  document.documentElement.classList.add('tier-' + ['low', 'medium', 'high'][TIER]);
  const UI = Object.assign({ scene: 'Adegan' }, T.ui);
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const seg = (p, a, b) => clamp((p - a) / (b - a), 0, 1);
  const eio = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const eout = (t) => 1 - Math.pow(1 - t, 3), ein = (t) => t * t * t;
  const TOUCH = matchMedia('(hover: none)').matches;
  let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const f2 = (v) => Math.round(v * 100) / 100;

  /* ---------- build the DOM ---------- */
  const tale = $('[data-tale]'), stage = $('.stage', tale), texts = $('.texts', stage);
  const fx = el('canvas', 'fx'); stage.insertBefore(fx, texts); const ctx = fx.getContext('2d');
  const scenes = SC.map((s, k) => {
    const sec = el('section', 'sc sc--' + (s.ink || 'light')); sec.dataset.k = k; sec.style.zIndex = 1 + k;
    const plate = el('div', 'sc__plate'), img = el('img', 'sc__img'); img.src = s.plate; img.alt = ''; img.decoding = 'async'; if (k > 1) img.loading = 'eager';
    plate.append(img); const shade = el('div', 'sc__shade'); plate.append(shade); sec.append(plate);
    const ghost = el('div', 'sc__ghost', '<span>' + String(k + 1).padStart(2, '0') + '</span>'); sec.append(ghost);
    const lays = (s.layers || []).map((L, i) => {
      const im = el('img', 'lay' + (L.phone === false ? ' lay--desk' : '') + (L.front ? ' lay--front' : '')); im.src = L.img; im.alt = L.alt || ''; im.decoding = 'async';
      im.style.setProperty('--x', L.x); im.style.setProperty('--y', L.y); im.style.setProperty('--w', L.w);
      im.style.setProperty('--xm', L.xm ?? L.x); im.style.setProperty('--ym', L.ym ?? L.y); im.style.setProperty('--wm', L.wm ?? L.w * 1.8);
      im.style.zIndex = 10 + Math.round((L.depth || 0) * 2) + (L.front ? 20 : 0);
      sec.append(im); return { L, im, i, ph: rnd() * 6.28, rr: rnd() };
    });
    const leak = el('div', 'sc__leak'); leak.style.setProperty('--l1', (s.leak || [])[0] || 'transparent'); leak.style.setProperty('--l2', (s.leak || [])[1] || 'transparent'); sec.append(leak);
    stage.insertBefore(sec, fx);

    // the words live in one layer above everything so the leaving letters can fly over the next scene
    const t = el('article', 'tx tx--' + (s.ink || 'light'));
    const words = s.h.split(' ').map((w) => '<span class="w">' + [...w].map((ch) => '<i>' + ch + '</i>').join('') + '</span>').join(' ');
    t.innerHTML = '<p class="tx__k"><b>' + String(k + 1).padStart(2, '0') + '</b>' + s.kicker + '</p><h2 class="tx__h">' + words + '</h2><p class="tx__p">' + s.p + '</p>' +
      (s.meta ? '<dl class="tx__meta">' + s.meta.map(([a, b]) => '<div><dt>' + a + '</dt><dd>' + b + '</dd></div>').join('') + '</dl>' : '') +
      ((s.cta || T.cta) ? '<a class="tx__cta" href="' + ((T.cta && T.cta.href) || '#') + '" data-cursor="' + ((T.cta && T.cta.cursor) || '') + '">' + (typeof s.cta === 'string' ? s.cta : T.cta.label) + '<span aria-hidden="true">→</span></a>' : '');
    texts.append(t);
    const letters = $$('i', t).map((i) => ({ i, a: rnd(), b: rnd(), c: rnd() }));
    const parts = [$('.tx__k', t), $('.tx__p', t), $('.tx__meta', t), $('.tx__cta', t)].filter(Boolean);
    return { s, k, sec, plate, img, shade, ghost: $('span', ghost), lays, leak, t, letters, parts };
  });

  /* chrome: counter, progress rail with a stop per scene, arrows, menu */
  const rail = $('.rail'), fill = $('.rail__fill', rail), cnow = $('[data-now]'), call = $('[data-all]');
  if (call) call.textContent = String(N).padStart(2, '0');
  SC.forEach((s, k) => { const b = el('button', 'rail__stop'); b.type = 'button'; b.style.top = (k / (N - 1)) * 100 + '%'; b.setAttribute('aria-label', UI.scene + ' ' + (k + 1) + ': ' + s.name); b.dataset.cursor = s.name; b.onclick = () => go(k); rail.append(b); });
  const stops = $$('.rail__stop', rail);
  const menu = $('[data-menu]'), mlist = $('[data-menu-list]');
  SC.forEach((s, k) => { const b = el('button', 'mcard', '<img src="' + s.plate + '" alt=""><span><b>' + String(k + 1).padStart(2, '0') + '</b>' + s.name + '</span><em>' + s.kicker + '</em>'); b.type = 'button'; b.onclick = () => { menuOpen(false); go(k); }; mlist.append(b); });
  const menuOpen = (on) => { menu.classList.toggle('is-open', on); document.body.classList.toggle('menu-on', on); $('[data-menu-toggle]').setAttribute('aria-expanded', on); };
  $('[data-menu-toggle]').onclick = () => menuOpen(!menu.classList.contains('is-open'));
  $('[data-prev]').onclick = () => go(cur - 1); $('[data-next]').onclick = () => go(cur + 1);
  $$('[data-go]').forEach((b) => (b.onclick = (e) => { e.preventDefault(); go(+b.dataset.go); }));

  /* ---------- measure ---------- */
  let VW, VH, U, narrow, taleTop, taleEnd;
  function measure() {
    VW = innerWidth; VH = stage.clientHeight || innerHeight; U = VH / 100; narrow = VW < 820;
    tale.style.height = (N - 1) * VH + VH + 'px';
    taleTop = tale.offsetTop; taleEnd = taleTop + (N - 1) * VH;
    const dpr = Math.min(devicePixelRatio || 1, 1.5); fx.width = Math.round(VW * dpr); fx.height = Math.round(VH * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  /* ---------- the subject of each scene is sampled once into coloured points ---------- */
  const points = scenes.map(() => null);
  function sample(k) {
    const L = scenes[k].lays.find((l) => l.L.explode); if (!FX.explode || !L || !L.im.naturalWidth) return null;
    const im = L.im, n = narrow ? 80 : 140, h = Math.round((n * im.naturalHeight) / im.naturalWidth), c = el('canvas'); c.width = n; c.height = h;
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, n, h);
    let d; try { d = g.getImageData(0, 0, n, h).data; } catch (e) { return null; }
    let s2 = 7 + k * 101; const r2 = () => ((s2 = (s2 * 16807) % 2147483647) / 2147483647);
    const pts = []; for (let y = 0; y < h; y++) for (let x = 0; x < n; x++) { const i = (y * n + x) * 4; if (d[i + 3] > 150) pts.push({ u: x / n, v: y / h, c: 'rgb(' + d[i] + ',' + d[i + 1] + ',' + d[i + 2] + ')', r: r2(), s: r2() }); }
    return { pts, n, L };
  }
  scenes.forEach((S, k) => { const L = S.lays.find((l) => l.L.explode); if (!L) return; const go2 = () => (points[k] = sample(k)); L.im.complete && L.im.naturalWidth ? go2() : L.im.addEventListener('load', go2, { once: true }); });

  /* ---------- scroll position → scene + transition progress ---------- */
  let cur = 0;
  const pos = () => clamp((scrollY - taleTop) / VH, 0, N - 1);

  // one step = one scene. The scroll is tweened by hand so the transition always plays at the designed speed.
  let anim = null;
  function scrollTween(to, dur) {
    if (anim) cancelAnimationFrame(anim.raf);
    const from = scrollY, t0 = performance.now(); document.documentElement.classList.add('is-stepping');
    const step = (now) => { const t = clamp((now - t0) / dur, 0, 1); scrollTo(0, from + (to - from) * eio(t)); if (t < 1) anim.raf = requestAnimationFrame(step); else { anim = null; lastEnd = performance.now(); document.documentElement.classList.remove('is-stepping'); } };
    anim = { raf: requestAnimationFrame(step) };
  }
  let lastEnd = 0;
  function go(k) {
    if (k > N - 1) { const coda = $('[data-coda]'); if (coda) scrollTween(coda.offsetTop, 1100); return; }
    k = clamp(k, 0, N - 1); const d = Math.abs(k - pos());
    if (scrollY > taleEnd + 4 && k === N - 1) { scrollTween(taleEnd, 900); cur = k; return; }
    cur = k; scrollTween(taleTop + k * VH, RM ? 380 : Math.min(2600, 1250 + (d - 1) * 380));
  }
  const inTale = () => scrollY <= taleEnd + 2;

  // wheel: one gesture = one step. A mac trackpad keeps sending shrinking deltas for a second after the flick;
  // those are ignored until a pause or a clearly bigger push says a new gesture started.
  // after a step the wheel stays locked until the stream pauses (a new gesture) or, once the move is done,
  // a push clearly stronger than the tail it interrupts
  let wLast = 0, wAbs = 0, wAcc = 0, locked = false;
  addEventListener('wheel', (e) => {
    if (menu.classList.contains('is-open')) return;
    if (!inTale()) return;
    const dy = e.deltaY, now = performance.now();
    if (dy > 0 && !anim && !locked && Math.abs(pos() - (N - 1)) < 0.02) return; // past the last scene → the page scrolls on into the coda
    e.preventDefault();
    const gap = now - wLast, a = Math.abs(dy); wLast = now;
    if (locked) { if (gap > 200 || (!anim && a > wAbs * 1.8 + 8)) locked = false; }
    wAbs = a;
    if (locked || anim) return;
    if (gap > 200) wAcc = 0; wAcc += dy;
    if (Math.abs(wAcc) > 14) { const dir = Math.sign(wAcc); wAcc = 0; locked = true; go(Math.round(pos()) + dir); }
  }, { passive: false });

  // touch: a swipe inside the pinned stage = one step
  let ty = null, tx0 = null;
  stage.addEventListener('touchstart', (e) => { ty = e.touches[0].clientY; tx0 = e.touches[0].clientX; }, { passive: true });
  stage.addEventListener('touchmove', (e) => { if (inTale() && ty != null) e.preventDefault(); }, { passive: false });
  stage.addEventListener('touchend', (e) => {
    if (ty == null) return; const dy = ty - e.changedTouches[0].clientY, dx = tx0 - e.changedTouches[0].clientX; ty = null;
    if (Math.abs(dy) > 40 && Math.abs(dy) > Math.abs(dx)) go(Math.round(pos()) + Math.sign(dy));
  });
  addEventListener('keydown', (e) => {
    if (e.target.closest && e.target.closest('input,textarea')) return;
    if (e.key === 'Escape') return menuOpen(false);
    if (!inTale()) return;
    if (['ArrowDown', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); go(Math.round(pos()) + 1); }
    if (['ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); go(Math.round(pos()) - 1); }
  });
  // dragging the scrollbar (or a jump link) leaves the page between scenes: settle on the nearer one
  let idle; addEventListener('scroll', () => { clearTimeout(idle); idle = setTimeout(() => { if (anim || !inTale() || window.__noSnap) return; const c = pos(); if (Math.abs(c - Math.round(c)) > 0.004) go(Math.round(c)); else cur = Math.round(c); }, 200); }, { passive: true });

  /* ---------- pointer ---------- */
  let mx = 0, my = 0, tmx = 0, tmy = 0;
  if (!TOUCH && (FX.pointer || FX.cursor)) addEventListener('pointermove', (e) => { tmx = (e.clientX / VW) * 2 - 1; tmy = (e.clientY / VH) * 2 - 1; cursorTo(e.clientX, e.clientY); });
  const cur1 = $('.cursor'), curL = $('.cursor__label');
  let cx = -100, cy = -100, rx = -100, ry = -100;
  function cursorTo(x, y) { cx = x; cy = y; }
  if (cur1 && !TOUCH) {
    document.addEventListener('pointerover', (e) => { const t = e.target.closest && e.target.closest('a,button,[data-cursor]'); cur1.classList.toggle('is-big', !!t); if (curL) curL.textContent = t ? t.dataset.cursor || '' : ''; });
    document.addEventListener('pointerdown', () => cur1.classList.add('is-down')); document.addEventListener('pointerup', () => cur1.classList.remove('is-down'));
  }

  /* ---------- the plate transitions ---------- */
  function strips(q, n, horiz) {   // n strips that each open from their own centre, staggered left→right
    const pts = [];
    for (let i = 0; i < n; i++) {
      const qi = eout(seg(q, (i / n) * 0.45, (i / n) * 0.45 + 0.55)), a = (i / n) * 100, w = 100 / n, h2 = (w * qi) / 2 + 0.02, m = a + w / 2;
      if (horiz) pts.push(`0% ${m - h2}%`, `100% ${m - h2}%`, `100% ${m + h2}%`, `0% ${m + h2}%`, `0% ${m - h2}%`);
      else pts.push(`${m - h2}% 100%`, `${m - h2}% 0%`, `${m + h2}% 0%`, `${m + h2}% 100%`, `${m - h2}% 100%`);
    }
    return 'polygon(' + pts.join(',') + ')';
  }

  /* ---------- render ---------- */
  const P = [], acc = {};
  let last = performance.now(), introT0 = null;
  const ready = Promise.all(scenes.slice(0, 1).flatMap((S) => [S.img, ...S.lays.map((l) => l.im)]).map((im) => (im.complete ? 1 : new Promise((r) => { im.onload = im.onerror = r; }))));
  ready.then(() => { document.documentElement.classList.add('is-ready'); introT0 = performance.now(); setTimeout(() => document.documentElement.classList.add('is-live'), 1900); });

  function render(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now; const t = now / 1000;
    const c = pos(), k0 = Math.min(N - 2, Math.floor(c)), p = N > 1 ? clamp(c - k0, 0, 1) : 0;
    const atRest = p < 0.0005 || p > 0.9995;
    const intro = RM ? 1 : introT0 == null ? 0 : clamp((now - introT0) / 2200, 0, 1);
    if (FX.pointer) { mx += (tmx - mx) * 0.06; my += (tmy - my) * 0.06; }
    if (cur1 && FX.cursor && !TOUCH) { rx += (cx - rx) * 0.2; ry += (cy - ry) * 0.2; cur1.style.transform = `translate(${f2(rx)}px,${f2(ry)}px)`; }

    // which scenes are on stage, and each one's "in" (0..1) and "out" (0..1)
    scenes.forEach((S, k) => {
      let vin = 0, vout = 0, on = false;
      if (k === k0) { on = true; vin = k === 0 ? intro : 1; vout = p; }
      else if (k === k0 + 1) { on = p > 0.0005; vin = p; vout = 0; if (p > 0.9995) { vin = 1; } }
      S.sec.classList.toggle('on', on); S.t.classList.toggle('on', on);
      if (!on) { if (S.t.style.visibility !== 'hidden') S.t.style.visibility = 'hidden'; return; }
      paint(S, vin, vout, t);
    });
    const shown = p > 0.5 ? k0 + 1 : k0;
    if (cnow) cnow.textContent = String(shown + 1).padStart(2, '0');
    fill.style.transform = `scaleY(${f2(c / (N - 1))})`;
    stops.forEach((b, i) => b.classList.toggle('is-on', i === shown));
    document.body.dataset.ink = SC[shown].ink || 'light';
    document.body.classList.toggle('past', scrollY > taleEnd + VH * 0.4);
    document.body.style.setProperty('--tint', SC[shown].tint || '#fff');

    // particles of the scenes on stage + the leaving subject's pixels
    ctx.clearRect(0, 0, VW, VH);
    if (FX.particles) {
      scenes.forEach((S, k) => { const w = k === k0 ? 1 - p : k === k0 + 1 ? p : 0; if (w > 0.01) emitFor(S, w, dt, t); });
      stepParticles(dt, t, k0, p);
    }
    if (FX.explode && p > 0.002 && p < 0.9 && points[k0]) {
      drawBurst(k0, p);
    }
    requestAnimationFrame(render);
  }

  function paint(S, vin, vout, t) {
    const s = S.s, k = S.k;
    const q = eio(seg(vin, 0.06, 0.82));                   // the plate's reveal
    const tr = !FX.trans ? 'fade' : k === 0 ? 'intro' : s.trans || 'fade';
    let clip = 'none', secT = '', imgS = 1, op = 1, blur = 0;
    if (vin < 1 && vout === 0) {
      if (tr === 'iris') { const [fx2, fy] = s.focus || [60, 45]; clip = `circle(${f2(q * 150)}% at ${fx2}% ${fy}%)`; imgS = 1.25 - 0.25 * q; }
      else if (tr === 'blinds') { clip = strips(q, narrow ? 5 : 8, false); imgS = 1.12 - 0.12 * q; }
      else if (tr === 'zoom') { const r = (1 - q) * 44; clip = `inset(${f2(r)}% ${f2(r * 0.9)}% round ${f2((1 - q) * 24)}vh)`; imgS = 1.6 - 0.6 * q; }
      else if (tr === 'skew') { secT = `translateY(${f2((1 - q) * 100)}%) skewY(${f2((1 - q) * -7)}deg)`; blur = (1 - q) * 6; }
      else if (tr === 'intro') { clip = `inset(${f2((1 - q) * 50)}% 0 ${f2((1 - q) * 50)}% 0)`; imgS = 1.3 - 0.3 * q; }
      else op = q;
    }
    // the scene that leaves: pushed back, darker, a little blurred; zoom flies through it, skew pushes it up
    let shade = 0;
    if (vout > 0) {
      const nx = SC[k + 1] && FX.trans ? SC[k + 1].trans : 'fade', o = eio(seg(vout, 0.05, 0.85));
      shade = 0.5 * o;
      if (nx === 'zoom') { imgS = 1 + 0.7 * o; blur = 10 * o; }
      else if (nx === 'skew') { secT = `translateY(${f2(-o * 28)}%) skewY(${f2(o * 5)}deg)`; blur = 8 * o; }
      else if (nx === 'iris') imgS = 1 + 0.12 * o;
      else imgS = 1 + 0.08 * o;
    }
    S.sec.style.clipPath = clip; S.sec.style.transform = secT; S.sec.style.opacity = f2(op);
    S.sec.style.filter = blur > 0.3 && !narrow ? `blur(${f2(blur)}px)` : 'none';
    S.shade.style.opacity = f2(shade);
    // plate: slow breathing zoom + a little pointer drift opposite to the cut-outs
    const kb = !FX.float ? 1.04 : 1.05 + 0.025 * Math.sin(t * 0.11 + k * 1.7);
    S.img.style.transform = `translate(${f2(-mx * 0.8)}vw,${f2(-my * 0.6)}vh) scale(${f2(kb * imgS * 1000) / 1000})`;
    S.leak.style.setProperty('--lx', f2(50 + 30 * Math.sin(t * 0.07 + k)) + '%'); S.leak.style.setProperty('--ly', f2(40 + 20 * Math.cos(t * 0.05 + k * 2)) + '%');
    S.leak.style.opacity = FX.leak ? f2(0.55 * (1 - vout)) : 0;

    // giant number behind the cut-outs
    const gq = eout(seg(vin, 0.35, 1)), go2 = ein(seg(vout, 0, 0.5));
    S.ghost.style.transform = `translate(${f2(mx * -1.5)}vw,${f2((1 - gq) * 30 - go2 * 20)}vh)`; S.ghost.style.opacity = FX.ghost ? f2(gq * (1 - go2)) : 0;

    // cut-outs: rise in staggered (blur → sharp), drift on the pointer, float, then fly out by depth
    const exploding = FX.explode && points[k] && vout > 0.002;
    S.lays.forEach((l) => {
      const L = l.L, d = L.depth || 1;
      const qi = RM ? vin : eout(seg(vin, 0.42 + l.i * 0.07, 0.86 + l.i * 0.05));
      const qo = ein(seg(vout, 0.02 + (3 - d) * 0.03, 0.55));
      const fl = !FX.float ? 0 : (L.float || 0) * Math.sin(t * (0.6 + l.rr * 0.5) + l.ph);
      const dr = !FX.float ? 0 : (L.drift || 0) * Math.sin(t * 0.045 + l.ph);
      const px = mx * d * 1.1, py = my * d * 0.7;
      const y = (1 - qi) * (26 + d * 7) - qo * (22 + d * 10) + fl;
      const x = px + dr - qo * (narrow ? 0 : d * 3);
      const rot = (L.r || 0) + (!FX.float ? 0 : Math.sin(t * 0.4 + l.ph) * (L.sway || 0));
      let o = qi * (1 - qo) * (L.o ?? 1);
      // the subject stays sharp and is eaten from the right while its pixels blow away (see drawBurst)
      let edge = 1;
      if (L.explode && exploding) { o = qi * (L.o ?? 1); edge = 1 - clamp((seg(vout, 0, 0.85) - 0.02) / 0.32, 0, 1) * 1.08; }
      const bl = FX.blur ? (1 - qi) * 12 + (L.explode ? 0 : qo * 6) : 0;
      if (L.explode) { const e = f2(edge * 100); if (l._e !== e) { l._e = e; l.im.style.maskImage = l.im.style.webkitMaskImage = e >= 100 ? 'none' : `linear-gradient(90deg,#000 ${e - 3}%,transparent ${e + 1}%)`; } }
      const key = f2(x) + '|' + f2(y) + '|' + f2(o) + '|' + f2(bl) + '|' + f2(rot);
      if (l._k === key) return; l._k = key;
      l.im.style.transform = `translate(-50%,-50%) translate(${f2(x)}vw,${f2(y)}vh) rotate(${f2(rot)}deg) scaleX(${L.flip ? -1 : 1})`;
      l.im.style.opacity = f2(o); l.im.style.filter = bl > 0.3 ? `blur(${f2(bl)}px)` : 'none';
    });

    // words: letters rise through a mask; on the way out they scatter to the left
    const tin = RM ? vin : seg(vin, 0.55, 1), tout = RM ? vout : seg(vout, 0, 0.45);
    S.t.style.opacity = RM ? f2(Math.min(vin, 1 - vout)) : 1;
    S.t.style.visibility = tin > 0.001 && tout < 0.999 ? 'visible' : 'hidden';
    S.t.classList.toggle('out', tout > 0.001);
    if (!RM) {
      const nL = S.letters.length;
      S.letters.forEach((L, i) => {
        const a = eout(seg(tin, (i / nL) * 0.45, (i / nL) * 0.45 + 0.55)), b = ein(seg(tout, L.a * 0.4, L.a * 0.4 + 0.6));
        // high: letters scatter to the left; below that they sink back into their line
        const x = FX.scatter ? -b * (80 + L.b * 340) * (narrow ? 0.5 : 1) : 0, y = (1 - a) * 110 - (FX.scatter ? 0 : b * 110), yy = FX.scatter ? b * (L.c - 0.5) * 260 : 0, r = FX.scatter ? b * (L.c - 0.5) * 120 : 0;
        L.i.style.transform = `translate(${f2(x)}px,${f2(yy)}px) translateY(${f2(y)}%) rotate(${f2(r)}deg)`; L.i.style.opacity = FX.scatter ? f2(1 - b) : 1;
      });
      S.parts.forEach((e, i) => { const a = eout(seg(tin, 0.3 + i * 0.12, 0.8 + i * 0.05)), b = ein(seg(tout, 0, 0.6)); e.style.transform = `translateY(${f2((1 - a) * 24 - b * 30)}px)`; e.style.opacity = f2(a * (1 - b)); });
    }
  }

  // the subject leaves as a gust of its own pixels, blown to the left
  function drawBurst(k, p) {
    const set = points[k], im = set.L.im; const r = im.getBoundingClientRect();
    if (!r.width) return;
    const t = seg(p, 0, 0.85), size = Math.max(1.4, (r.width / set.n) * 1.05);
    for (const q of set.pts) {
      const delay = (1 - q.u) * 0.3 + q.r * 0.04;
      const tt = clamp((t - delay) / (1 - delay), 0, 1); if (tt <= 0 || tt >= 1) continue;
      const e = tt * tt;
      const x = r.left + q.u * r.width - e * (0.25 + q.r * 0.9) * VW;
      const y = r.top + q.v * r.height + Math.sin(q.s * 6.28 + tt * 6) * 16 * e - e * (q.s - 0.35) * 220;
      ctx.globalAlpha = 1 - tt; ctx.fillStyle = q.c; const z = size * (1 - tt * 0.5);
      if (q.s > 0.55) { ctx.beginPath(); ctx.arc(x, y, z * 0.6, 0, 6.283); ctx.fill(); } else ctx.fillRect(x - z / 2, y - z / 2, z, z);
    }
    ctx.globalAlpha = 1;
  }

  /* ---------- ambient particles, one kind per scene ---------- */
  const RATE = { motes: 14, sand: 60, night: 10, fireflies: 7, birds: 0.5 };
  function emitFor(S, w, dt, t) {
    const kind = S.s.fx; if (!kind) return;
    const id = S.k; acc[id] = (acc[id] || 0) + w * dt * RATE[kind] * (narrow ? 0.6 : 1);
    if (kind === 'night' && !S.stars) S.stars = Array.from({ length: narrow ? 60 : 130 }, () => ({ x: Math.random(), y: Math.random() * 0.62, r: 0.4 + Math.random() * 1.3, ph: Math.random() * 6.28, sp: 0.6 + Math.random() * 2 }));
    while (acc[id] > 1 && P.length < 260) {
      acc[id]--; const R = Math.random, p = { k: S.k, kind, life: 0, col: S.s.fxColor || '#fff', ph: R() * 6.28 };
      if (kind === 'motes') { p.x = R() * VW; p.y = VH * (0.35 + R() * 0.7); p.vx = 4 + R() * 10; p.vy = -(6 + R() * 14); p.max = 6 + R() * 5; p.r = (0.1 + R() * 0.22) * U; }
      else if (kind === 'sand') { p.x = VW * (0.3 + R() * 0.8); p.y = VH * (0.58 + R() * 0.42); p.vx = -(90 + R() * 220); p.vy = -(6 + R() * 26); p.max = 2 + R() * 2.5; p.r = 0.7 + R() * 1.3; p.len = 2 + R() * 7; }
      else if (kind === 'night') { const L = S.lays.find((l) => l.L.explode); const r = L ? L.im.getBoundingClientRect() : { left: VW / 2, top: VH / 2, width: 0, height: 0 }; p.bub = true; p.x = r.left + r.width * (0.2 + R() * 0.6); p.y = r.top + r.height * (0.3 + R() * 0.4); p.vx = -4 + R() * 8; p.vy = -(14 + R() * 26); p.max = 3 + R() * 3; p.r = (0.15 + R() * 0.45) * U; }
      else if (kind === 'fireflies') { p.x = VW * (0.3 + R() * 0.7); p.y = VH * (0.45 + R() * 0.5); p.vx = 0; p.vy = 0; p.max = 7 + R() * 5; p.r = (0.12 + R() * 0.16) * U; }
      else if (kind === 'birds') { const n = 3 + Math.floor(R() * 4), y0 = VH * (0.12 + R() * 0.35), dir = R() < 0.5 ? 1 : -1; for (let i = 0; i < n; i++) P.push({ k: S.k, kind, life: 0, col: p.col, ph: R() * 6.28, x: (dir > 0 ? -40 : VW + 40) - dir * i * (20 + R() * 30), y: y0 + (i % 2) * 14 + R() * 10, vx: dir * (60 + R() * 20), vy: -4 + R() * 8, max: VW / 55 + 6, r: (0.7 + R() * 0.5) * U, dir }); continue; }
      P.push(p);
    }
  }
  function stepParticles(dt, t, k0, p) {
    // twinkling stars belong to the night scene and fade with it
    scenes.forEach((S, k) => {
      if (!S.stars) return; const w = k === k0 ? 1 - p : k === k0 + 1 ? p : 0; if (w < 0.01) return;
      ctx.fillStyle = S.s.fxColor || '#fff';
      for (const s of S.stars) { ctx.globalAlpha = w * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * s.sp + s.ph))); ctx.beginPath(); ctx.arc(s.x * VW - mx * 6, s.y * VH - my * 4, s.r, 0, 6.283); ctx.fill(); }
    });
    for (let i = P.length - 1; i >= 0; i--) {
      const q = P[i]; q.life += dt;
      const w = q.k === k0 ? 1 - p : q.k === k0 + 1 ? p : 0;
      if (q.life > q.max || w < 0.01 && q.life > 0.2 || q.x < -260 || q.x > VW + 260) { P.splice(i, 1); continue; }
      const fade = Math.min(1, q.life / 0.6, (q.max - q.life) / 0.8) * w;
      if (q.kind === 'fireflies') { q.vx += (Math.random() - 0.5) * 60 * dt; q.vy += (Math.random() - 0.5) * 60 * dt; q.vx *= 0.98; q.vy *= 0.98; }
      q.x += q.vx * dt; q.y += q.vy * dt;
      ctx.globalAlpha = Math.max(0, fade);
      if (q.kind === 'sand') { ctx.globalAlpha = Math.max(0, fade * 0.6); ctx.strokeStyle = q.col; ctx.lineWidth = q.r; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(q.x + q.len, q.y - q.vy * 0.02); ctx.stroke(); }
      else if (q.kind === 'birds') {
        const f = Math.sin(t * 9 + q.ph) * 0.55, s = q.r; ctx.strokeStyle = q.col; ctx.lineWidth = Math.max(1.2, s * 0.14); ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(q.x - s, q.y - s * f); ctx.quadraticCurveTo(q.x - s * 0.4, q.y - s * 0.1, q.x, q.y + s * 0.15); ctx.quadraticCurveTo(q.x + s * 0.4, q.y - s * 0.1, q.x + s, q.y - s * f); ctx.stroke();
      } else if (q.bub) { ctx.strokeStyle = q.col; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(q.x + Math.sin(q.life * 3 + q.ph) * 6, q.y, q.r, 0, 6.283); ctx.stroke(); }
      else {
        const glow = q.kind === 'fireflies' ? 0.5 + 0.5 * Math.sin(t * 3 + q.ph) : 1;
        ctx.globalAlpha = Math.max(0, fade * glow); ctx.fillStyle = q.col;
        if (q.kind === 'fireflies') { ctx.shadowColor = q.col; ctx.shadowBlur = 12; }
        ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, 6.283); ctx.fill(); ctx.shadowBlur = 0;
      }
    }
    ctx.globalAlpha = 1;
  }

  /* ---------- start ---------- */
  measure();
  let rw = innerWidth, rh = innerHeight, rt;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { const kk = Math.round(pos()); measure(); if (innerWidth !== rw) scenes.forEach((_, k) => (points[k] = sample(k))); rw = innerWidth; rh = innerHeight; if (inTale()) scrollTo(0, taleTop + kk * VH); }, 160); });
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  scrollTo(0, 0);
  window.__world = { type: 'slides', N, pos, go, get cur() { return Math.round(pos()); }, get VH() { return VH; }, get taleTop() { return taleTop; }, points };
  requestAnimationFrame(render);
})();
