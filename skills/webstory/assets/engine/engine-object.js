/* webstory engine · type "object"
   ─────────────────────────────────────────────────────────────────────────────
   One object stays in the middle of a pinned screen and changes form chapter by chapter while the
   reader scrolls: a fruit becomes a bar of chocolate, coals become a kebab, a sketch becomes a product.
   Everything else (background colour, cut-out decor, the chapter text) changes around it.

   Camera: c = scroll / U (1 unit = 1% of screen height). An intro of `intro` units shows the title,
   then each chapter owns `chapterLen` units. The change from chapter k to k+1 happens around their
   boundary and is scrubbed by scroll, so scrolling back undoes it.

   Creativity (the same three tiers as the vertical engine):
     low     crossfade between forms; text fades; no particles, no pointer depth, no idle motion
     medium  + scale and blur on the change, sparkle burst, pointer depth, slow zoom, signature particles
     high    + the old form explodes into particles of its own colours, the new one rises out of blur,
               the background skews and blurs at each change, letters scatter, per-scroll effects
   ───────────────────────────────────────────────────────────────────────────── */
(() => {
  'use strict';
  const S = window.STORY;
  if (!S) { console.error('webstory: window.STORY is missing'); return; }
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const smooth = (t) => t * t * (3 - 2 * t);
  const bell = (x, a, b, f = 30) => clamp(Math.min((x - a) / f, (b - x) / f), 0, 1);
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
  const f2 = (n) => (+n).toFixed(2);

  const TIER = { low: 0, medium: 1, high: 2 }[S.creativity || 'medium'];
  const FX = { particles: TIER >= 1 && !RM, allParticles: TIER >= 2, pointer: TIER >= 1 && !RM, idle: TIER >= 1 && !RM, flip: TIER >= 1, scramble: TIER >= 1 && !RM, explode: TIER >= 2 && !RM, effects: TIER >= 2 && !RM, scale: TIER >= 1 };
  document.documentElement.classList.add('tier-' + (S.creativity || 'medium'), 'type-object');

  const CH = S.chapters, N = CH.length, INTRO = S.intro || 60, LEN = S.chapterLen || 120, W = INTRO + N * LEN;
  const START = (k) => INTRO + k * LEN;            // camera position where chapter k begins
  const CUT = (k) => START(k + 1);                // boundary between chapter k and k+1
  const PRE = S.morphBefore || 30, POST = S.morphAfter || 14;   // the change runs from CUT-PRE to CUT+POST
  const tale = $('[data-tale]'), stage = $('[data-stage]'), body = document.body;
  tale.style.setProperty('--len', W);
  let U = 9, VW = 1440, VH = 900, narrow = false, taleTop = 0, taleEnd = 0;

  /* ---------- build ---------- */
  const mk = (cls, parent = stage) => { const e = el('div', cls); parent.appendChild(e); return e; };
  const bg = mk('obg'); bg.setAttribute('aria-hidden', 'true');
  const ghost = mk('oghost'); ghost.setAttribute('aria-hidden', 'true');
  ghost.innerHTML = CH.map((_, k) => '<span>' + String(k + 1).padStart(2, '0') + '</span>').join('');
  const decorBack = mk('odecor odecor--back'), decorFront = el('div', 'odecor odecor--front');
  decorBack.setAttribute('aria-hidden', 'true'); decorFront.setAttribute('aria-hidden', 'true');
  const obj = mk('oobj'); obj.setAttribute('aria-hidden', 'true');
  const objIn = el('div', 'oobj__in'); obj.appendChild(objIn);
  const forms = CH.map((c, k) => { const im = el('img', 'oform'); im.src = c.img || CH[Math.max(0, k - 1)].img; im.alt = ''; im.decoding = 'async'; objIn.appendChild(im); return im; });
  const fxC = mk('fx'); const cv = el('canvas'); fxC.appendChild(cv); const ctx = cv.getContext('2d');
  stage.appendChild(decorFront);
  const titleBox = mk('otitle'); const titleSrc = $('[data-title]'); if (titleSrc) titleBox.appendChild(titleSrc);
  const textBox = mk('otext');
  CH.forEach((c, k) => {
    const a = el('article', 'och'); a.dataset.k = k;
    a.innerHTML = '<p class="och__k"><b>' + String(k + 1).padStart(2, '0') + '</b> ' + (c.kicker || c.time || '') + '</p>' +
      '<h2 class="och__h">' + c.h.split(/\s+/).map((w, i) => '<span class="w"><i style="--k:' + i + '">' + [...w].map((ch) => '<em>' + ch + '</em>').join('') + '</i></span>').join(' ') + '</h2>' +
      '<p class="och__p">' + c.p + '</p>';
    if (c.aside) {
      const t = FX.flip
        ? el('button', 'tk', '<span class="tk__in"><span class="tk__f tk__a nt"><span class="tk__no">' + c.aside.no + '</span><span class="tk__t">' + c.aside.front + '</span><span class="tk__cue">' + (S.ui && S.ui.turn || 'Balik') + '</span></span><span class="tk__f tk__b nt"><span class="tk__no">' + c.aside.no + '</span><span class="tk__x">' + c.aside.back + '</span></span></span>')
        : el('aside', 'tk tk--note nt', '<span class="tk__no">' + c.aside.no + '</span><span class="tk__t">' + c.aside.front + '</span><span class="tk__x">' + c.aside.back + '</span>');
      if (FX.flip) { t.type = 'button'; t.setAttribute('aria-pressed', 'false'); t.addEventListener('click', () => { const f = t.classList.toggle('is-flipped'); t.setAttribute('aria-pressed', f); }); }
      a.appendChild(t);
    }
    a.setAttribute('aria-hidden', 'true'); textBox.appendChild(a);
  });
  const blocks = $$('.och', textBox);
  (S.decor || []).forEach((d) => {
    const im = el('img', 'odec'); im.src = d.img; im.alt = ''; im.decoding = 'async';
    // on phones the words sit at the bottom, so decor gets its own position there (xm, ym) and can be hidden (phone: false)
    im.style.cssText = '--x:' + d.x + ';--y:' + d.y + ';--xm:' + (d.xm === undefined ? d.x : d.xm) + ';--ym:' + (d.ym === undefined ? d.y : d.ym) + ';--w:' + d.w + ';--wm:' + (d.wm || d.w * 1.6) + ';--o:' + (d.o === undefined ? 1 : d.o) + ';--r:' + (d.r || 0) + 'deg;--flip:' + (d.flip ? -1 : 1);
    if (d.phone === false) im.classList.add('odec--desk');
    d.el = im; (d.front ? decorFront : decorBack).appendChild(im);
  });

  /* ---------- chrome ---------- */
  const railL = el('div', 'rail rail--l', '<span class="rail__t"><b class="rail__no" data-ch-no>01</b><i>/ ' + String(N).padStart(2, '0') + '</i><span data-ch-name></span></span>'); railL.setAttribute('aria-hidden', 'true'); stage.appendChild(railL);
  const route = el('div', 'rail rail--r'); route.appendChild(el('i', 'route__line')); route.appendChild(el('i', 'route__fill'));
  CH.forEach((c, k) => { const b = el('button', 'route__stop', '<span>' + c.name + '</span>'); b.type = 'button'; b.dataset.jump = START(k) + 20; b.style.setProperty('--at', f2((START(k) + 20) / W)); route.appendChild(b); });
  const mark = el('span', 'route__mark', S.markSvg || '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="40"/></svg>'); route.appendChild(mark); stage.appendChild(route);
  const hint = el('p', 'hint', '<span>' + (S.ui && S.ui.hint || 'Gulir') + '</span><i></i>'); hint.setAttribute('aria-hidden', 'true'); stage.appendChild(hint);
  const menuList = $('[data-menu-list]');
  if (menuList) menuList.innerHTML = CH.map((c, k) => '<li><a class="menu__card nt" href="#top" data-jump="' + (START(k) + 20) + '"><span class="menu__no">' + String(k + 1).padStart(2, '0') + '</span><span class="menu__t">' + c.name + '</span><span class="menu__d">' + (c.menu || c.time || '') + '</span></a></li>').join('');
  document.documentElement.style.setProperty('--nch', N);
  $$('[data-coda-h]').forEach((h) => { const txt = h.textContent.trim(); h.setAttribute('aria-label', txt); h.innerHTML = txt.split(/\s+/).map((w, k) => '<span class="w" aria-hidden="true"><i style="--k:' + k + '">' + w + '</i></span>').join(' '); });
  $$('[data-roll]').forEach((a) => { const t = a.textContent.trim(); a.setAttribute('aria-label', t); a.innerHTML = [...t].map((c, k) => (c === ' ' ? ' ' : '<span class="roll" aria-hidden="true"><span style="--k:' + k + '">' + c + '</span><span style="--k:' + k + '">' + c + '</span></span>')).join(''); });
  $$('.title__l b').forEach((b) => { b.innerHTML = [...b.textContent].map((c) => (c === ' ' ? '<i>&nbsp;</i>' : '<i>' + c + '</i>')).join(''); });

  /* ---------- measure ---------- */
  function measure() {
    VW = stage.clientWidth; VH = stage.clientHeight; U = VH / 100; narrow = VW < 821;
    stage.style.setProperty('--u', U + 'px');
    taleTop = tale.offsetTop; taleEnd = taleTop + tale.offsetHeight - VH;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5); cv.width = Math.round(VW * dpr); cv.height = Math.round(VH * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  /* ---------- explode: every form is sampled once into coloured points ---------- */
  const SAMPLE = narrow => (narrow ? 70 : 110);
  const points = forms.map(() => null);
  function sample(k) {
    const im = forms[k]; if (!im.naturalWidth) return null;
    const n = SAMPLE(narrow), h = Math.round((n * im.naturalHeight) / im.naturalWidth), c = el('canvas'); c.width = n; c.height = h;
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, n, h);
    let d; try { d = g.getImageData(0, 0, n, h).data; } catch (e) { return null; }
    const pts = []; let seed = 7 + k * 101;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let y = 0; y < h; y++) for (let x = 0; x < n; x++) { const i = (y * n + x) * 4; if (d[i + 3] > 140) pts.push({ u: x / n, v: y / h, c: 'rgb(' + d[i] + ',' + d[i + 1] + ',' + d[i + 2] + ')', r: rnd(), s: rnd() }); }
    return { pts, n };
  }
  forms.forEach((im, k) => { const go = () => { points[k] = sample(k); }; im.complete && im.naturalWidth ? go() : im.addEventListener('load', go, { once: true }); });

  /* ---------- ambient particles ---------- */
  const P = []; const acc = {}; const R = Math.random;
  function emit(kind, o, col) {
    if (P.length > 220) return;
    const p = { kind, life: 0, col, ph: R() * 6.28 };
    if (kind === 'mote') { p.x = R() * VW; p.y = R() * VH; p.vx = 4 + R() * 8; p.vy = -(5 + R() * 12); p.max = 5 + R() * 5; p.r = (0.08 + R() * 0.16) * U; }
    else if (kind === 'ember') { p.x = (o ? o.x : VW / 2) + (R() - 0.5) * 30 * U; p.y = (o ? o.y : VH / 2) + (R() - 0.2) * 20 * U; p.vx = -10 + R() * 30; p.vy = -(30 + R() * 70); p.max = 2 + R() * 3; p.r = (0.1 + R() * 0.2) * U; }
    else if (kind === 'petal' || kind === 'leaf') { p.x = R() * VW * 1.2; p.y = -20; p.vx = -(20 + R() * 40); p.vy = 24 + R() * 30; p.max = 11; p.r = (0.45 + R() * 0.35) * U; }
    else if (kind === 'spark') { p.x = o.x; p.y = o.y; const a = R() * 6.28, sp = 100 + R() * 300; p.vx = Math.cos(a) * sp; p.vy = Math.sin(a) * sp; p.max = 0.5 + R() * 0.6; p.r = (0.08 + R() * 0.12) * U; }
    else { p.x = R() * VW; p.y = -20; p.vx = (R() - 0.5) * 20; p.vy = 12 + R() * 20; p.max = 9 + R() * 3; p.r = (0.12 + R() * 0.22) * U; }
    P.push(p);
  }
  let burstAt = -1;
  function objCentre() { const r = obj.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; }

  /* ---------- the timeline whose time is the camera ---------- */
  const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
  function buildTimeline() {
    tl.clear(); tl.to({}, { duration: W + 2 }, 0);
    tl.fromTo('.title__l i', { y: 0, yPercent: 0 }, { y: 0, yPercent: 120, duration: 22, ease: 'power2.in', stagger: TIER ? 0.6 : 0 }, 8);
    tl.fromTo('.otitle .title__k', { autoAlpha: 1 }, { autoAlpha: 0, duration: 10 }, 6);
    tl.fromTo(hint, { '--ho': 1 }, { '--ho': 0, duration: 6 }, 1);
    blocks.forEach((b, k) => {
      const inAt = k === 0 ? INTRO - 24 : CUT(k - 1) - 2, outAt = k === N - 1 ? 1e9 : CUT(k) - PRE + 4;
      const letters = $$('em', b), parts = [$('.och__k', b), $('.och__p', b), $('.tk', b)].filter(Boolean);
      tl.set(b, { autoAlpha: 1 }, inAt - 0.01).set(b, { autoAlpha: 0 }, outAt + (TIER >= 2 ? 24 : 16));
      tl.set(b, { autoAlpha: 0 }, 0);
      if (TIER === 0) { tl.fromTo(b, { opacity: 0 }, { opacity: 1, duration: 10 }, inAt); if (outAt < W) tl.fromTo(b, { opacity: 1 }, { opacity: 0, duration: 10, immediateRender: false }, outAt); return; }
      tl.fromTo(letters, { y: 0, yPercent: 110, x: 0, rotation: 0, opacity: 1 }, { yPercent: 0, duration: 14, ease: 'power3.out', stagger: 0.12 }, inAt);
      tl.fromTo(parts, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 12, ease: 'power2.out', stagger: 2 }, inAt + 6);
      if (outAt < W) {
        if (TIER >= 2) tl.to(letters, { x: () => -(60 + Math.random() * 260), y: () => (Math.random() - 0.5) * 180, rotation: () => (Math.random() - 0.5) * 90, opacity: 0, duration: 18, ease: 'power2.in', stagger: 0.18 }, outAt);
        else tl.to(letters, { yPercent: -110, duration: 12, ease: 'power2.in', stagger: 0.08 }, outAt);
        tl.to(parts, { y: -20, opacity: 0, duration: 10, ease: 'power2.in' }, outAt);
      }
    });
    // decor cut-outs: each one is on stage for a range of chapters and rises through the screen as the camera moves
    (S.decor || []).forEach((d) => {
      const a = d.from === undefined ? 0 : START(d.from) - 30, b = d.to === undefined ? W : CUT(d.to) + 20;
      tl.fromTo(d.el, { '--dy': (d.rise || 30), opacity: 0 }, { '--dy': 0, opacity: 1, duration: 30, ease: 'power2.out' }, Math.max(0, a));
      if (b < W) tl.fromTo(d.el, { '--dy': 0, opacity: 1 }, { '--dy': -(d.rise || 30), opacity: 0, duration: 30, ease: 'power2.in', immediateRender: false }, b - 30);
    });
    ghost.querySelectorAll('span').forEach((s, k) => {
      tl.fromTo(s, { opacity: 0, yPercent: 30 }, { opacity: 1, yPercent: 0, duration: 24, ease: 'power2.out' }, k === 0 ? INTRO - 20 : CUT(k - 1) - 6);
      if (k < N - 1) tl.fromTo(s, { opacity: 1, yPercent: 0 }, { opacity: 0, yPercent: -30, duration: 24, ease: 'power2.in', immediateRender: false }, CUT(k) - PRE);
    });
    if (S.timeline) S.timeline(tl, { START, CUT, W, TIER });
  }

  /* ---------- the change between two forms ---------- */
  function morph(c, t) {
    // which boundary are we nearest, and how far through its change
    let k = 0; while (k < N - 1 && c > CUT(k) + POST) k++;
    const from = Math.max(0, Math.min(k, N - 1)), b = k < N - 1 ? CUT(k) : 1e9;
    const p = k < N - 1 ? clamp((c - (b - PRE)) / (PRE + POST), 0, 1) : 0;
    const exploding = FX.explode && points[from] && p > 0 && p < 1;
    forms.forEach((im, i) => {
      let o = 0, s = 1, bl = 0, ry = 0;
      if (i === from) {
        o = p === 0 ? 1 : exploding ? (p < 0.04 ? 1 : 0) : 1 - smooth(clamp(p * 1.4, 0, 1));
        if (FX.scale && !exploding) { s = 1 + 0.1 * smooth(p); bl = 8 * smooth(p); }
      } else if (i === from + 1 && p > 0) {
        const q = smooth(clamp((p - (TIER >= 2 ? 0.28 : 0.15)) / 0.72, 0, 1));
        o = q; if (FX.scale) { s = 0.86 + 0.14 * q; bl = 14 * (1 - q); ry = TIER >= 2 ? -10 * (1 - q) : 0; }
      }
      const key = f2(o) + '|' + f2(s) + '|' + f2(bl) + '|' + f2(ry);
      if (im._k !== key) { im._k = key; im.style.opacity = o; im.style.transform = 'scale(' + f2(s) + ') rotate(' + f2(ry) + 'deg)'; im.style.filter = bl > 0.2 ? 'blur(' + f2(bl) + 'px)' : 'none'; }
    });
    // sparkle burst when the change crosses its middle (medium and up)
    if (FX.particles && k < N - 1 && Math.abs(c - b) < 3 && burstAt !== k) { burstAt = k; const o = objCentre(); for (let i = 0; i < 34; i++) emit('spark', { x: o.x + (Math.random() - 0.5) * o.w * 0.5, y: o.y + (Math.random() - 0.5) * o.h * 0.5 }, S.burstColor || 'rgba(255,240,220,1)'); }
    return { from, p, exploding };
  }
  function drawExplosion(m) {
    if (!m.exploding) return;
    const set = points[m.from]; const im = forms[m.from]; const r = im.getBoundingClientRect(); const t = m.p;
    const e = t * t * (3 - 2 * t), size = Math.max(1.2, (r.width / set.n) * 1.05);
    ctx.globalCompositeOperation = 'source-over';
    for (const q of set.pts) {
      const delay = q.u * 0.35;                                   // the left side goes first, like a wind from the right
      const tt = clamp((t - delay) / (1 - delay), 0, 1); if (tt >= 1) continue;
      const ee = tt * tt;
      const x = r.left + q.u * r.width - ee * (0.35 + q.r * 0.9) * VW * (S.explodeDir === 'right' ? -1 : 1);
      const y = r.top + q.v * r.height + Math.sin(q.s * 6.28 + tt * 5) * 14 * ee - ee * (q.s - 0.4) * 140;
      ctx.globalAlpha = 1 - tt; ctx.fillStyle = q.c;
      const z = size * (1 - tt * 0.6);
      if (q.s > 0.6) { ctx.beginPath(); ctx.arc(x, y, z * 0.62, 0, 6.283); ctx.fill(); } else ctx.fillRect(x - z / 2, y - z / 2, z, z);
    }
    ctx.globalAlpha = 1;
  }
  function particles(dt, c) {
    if (FX.particles) for (const q of S.particles || []) {
      if (!FX.allParticles && !q.signature) continue;
      const a = q.from === undefined ? 0 : START(q.from), b = q.to === undefined ? W : CUT(q.to);
      const w = bell(c, a, b, 20); if (w <= 0) continue;
      const id = q.kind + a; acc[id] = (acc[id] || 0) + w * dt * (narrow ? q.rate * 0.6 : q.rate);
      const o = q.kind === 'ember' ? objCentre() : null;
      while (acc[id] > 1) { acc[id]--; emit(q.kind, o, q.color); }
    }
    for (let i = P.length - 1; i >= 0; i--) {
      const p = P[i]; p.life += dt; if (p.life > p.max || p.y > VH + 40 || p.y < -200) { P.splice(i, 1); continue; }
      const k = p.life / p.max, fade = Math.sin(Math.PI * k);
      p.x += p.vx * dt; p.y += p.vy * dt;
      ctx.fillStyle = p.col || '#fff';
      if (p.kind === 'spark') { p.vy += 380 * dt; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1 - k; ctx.strokeStyle = p.col; ctx.lineWidth = Math.max(1, p.r); ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.03, p.y - p.vy * 0.03); ctx.stroke(); }
      else if (p.kind === 'petal' || p.kind === 'leaf') { ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = Math.min(1, fade * 3) * 0.9; ctx.save(); ctx.translate(p.x + Math.sin(p.life * 2 + p.ph) * 12, p.y); ctx.rotate(p.life * 2 + p.ph); ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * 0.55, 0, 0, 6.283); ctx.fill(); ctx.restore(); }
      else { ctx.globalCompositeOperation = p.kind === 'ash' ? 'source-over' : 'lighter'; ctx.globalAlpha = fade * (p.kind === 'ash' ? 0.6 : 0.7); ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill(); }
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  }

  /* ---------- background colour along the journey ---------- */
  const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const BGK = CH.map((c, k) => [k === 0 ? 0 : CUT(k - 1), hex(c.bg[0]), hex(c.bg[1])]);
  let bgLast = '';
  function setBg(c) {
    let i = 0; while (i < BGK.length - 1 && c > BGK[i + 1][0] - PRE) i++;
    const a = BGK[i], b = BGK[Math.min(i + 1, BGK.length - 1)];
    const t = b === a ? 0 : smooth(clamp((c - (b[0] - PRE)) / (PRE + POST), 0, 1));
    const mix = (x, y) => 'rgb(' + x.map((v, j) => Math.round(v + (y[j] - v) * t)).join(',') + ')';
    const key = mix(a[1], b[1]) + mix(a[2], b[2]);
    if (key !== bgLast) { bgLast = key; bg.style.setProperty('--b1', mix(a[1], b[1])); bg.style.setProperty('--b2', mix(a[2], b[2])); }
  }

  /* ---------- per-scroll effects ---------- */
  function effects(c, t) {
    let skew = 0, zoom = 0, shake = 0;
    if (FX.effects) {
      for (let k = 0; k < N - 1; k++) skew = Math.max(skew, bell(c, CUT(k) - 16, CUT(k) + 10, 12));       // the slider's "skew vertical" hand-off
      for (const e of S.effects || []) { const w = bell(c, e.at - (e.len || 10), e.at + (e.len || 10), e.len || 10); if (!w) continue; if (e.kind === 'zoom') zoom = Math.max(zoom, w * (e.amp || 1)); if (e.kind === 'shake') shake = Math.max(shake, w * (e.amp || 1)); }
    }
    stage.style.setProperty('--skew', f2(skew * (S.skewAmp || 6)) + 'deg');
    stage.style.setProperty('--sblur', f2(skew * 6) + 'px');
    stage.style.setProperty('--zoom', (1 + zoom * 0.05).toFixed(4));
    stage.style.setProperty('--shx', (shake ? Math.sin(t * 61) * shake * 0.5 * U : 0).toFixed(1) + 'px');
  }

  /* ---------- chapters and chrome ---------- */
  const stops = $$('.route__stop', route), elNo = $('[data-ch-no]'), elName = $('[data-ch-name]');
  const GL = 'ABDEGHIKLMNOPRSTUWY0123456789';
  function scramble(e, to) { if (!e) return; if (!FX.scramble) { e.textContent = to; return; } const n = to.length, o = { p: 0 }; if (e._sc) e._sc.kill(); e._sc = gsap.to(o, { p: 1, duration: Math.min(1.1, 0.3 + n * 0.02), ease: 'none', onUpdate() { const k = Math.floor(o.p * n); let s = to.slice(0, k); for (let i = k; i < n; i++) s += /[ ·\-–]/.test(to[i]) ? to[i] : GL[(Math.random() * GL.length) | 0]; e.textContent = s; }, onComplete() { e.textContent = to; } }); }
  let chIdx = -1, themeDark = null, inCoda = null, codaTop = null;
  function chrome(c, y) {
    let i = 0; while (i < N - 1 && c >= CUT(i) - PRE / 2) i++;
    if (i !== chIdx) {
      const first = chIdx < 0; chIdx = i; elNo.textContent = String(i + 1).padStart(2, '0');
      if (first || !FX.scramble) { elName.textContent = CH[i].name; $$('[data-ch-time]').forEach((e) => (e.textContent = CH[i].time || CH[i].name)); }
      else { scramble(elName, CH[i].name); $$('[data-ch-time]').forEach((e) => scramble(e, CH[i].time || CH[i].name)); }
      stops.forEach((s, k) => { s.classList.toggle('is-past', k < i); s.classList.toggle('is-now', k === i); });
      blocks.forEach((b, k) => b.setAttribute('aria-hidden', k === i ? 'false' : 'true'));
    }
    const coda = y > taleEnd + 120, top = y > taleEnd + VH - 70;
    const dark = !top && (CH[i].ink || 'dark') === 'dark';
    if (dark !== themeDark) { themeDark = dark; body.classList.toggle('t-dark', dark); body.classList.toggle('t-light', !dark); }
    if (coda !== inCoda) { inCoda = coda; body.classList.toggle('is-coda', coda); }
    if (top !== codaTop) { codaTop = top; body.classList.toggle('is-codatop', top); }
    route.style.setProperty('--p', (c / W).toFixed(4)); mark.style.setProperty('--rot', (c * 5).toFixed(1) + 'deg');
  }

  /* ---------- loop ---------- */
  let lenis = null;
  if (!RM && window.Lenis) { lenis = new Lenis({ lerp: 0.1, smoothWheel: true }); gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
  let tmx = 0, tmy = 0, mx = 0, my = 0;
  if (FX.pointer && matchMedia('(hover:hover) and (pointer:fine)').matches) window.addEventListener('pointermove', (e) => { tmx = e.clientX / innerWidth - 0.5; tmy = e.clientY / innerHeight - 0.5; }, { passive: true });
  let cam = -1, tPrev = performance.now(), dirty = true;
  function frame() {
    const now = performance.now(), dt = Math.min(0.05, (now - tPrev) / 1000) || 0.016, t = now / 1000; tPrev = now;
    const y = window.scrollY, c = clamp((y - taleTop) / U, 0, W);
    mx += (tmx - mx) * Math.min(1, dt * 3.5); my += (tmy - my) * Math.min(1, dt * 3.5);
    if (dirty || c !== cam) { cam = c; dirty = false; tl.time(c); setBg(c); chrome(c, y); }
    else if (y > taleEnd) chrome(c, y);
    // pointer depth (the slider's layer parallax) and a slow idle zoom on the object
    const breathe = FX.idle ? Math.sin(t * 0.5) * 0.018 : 0;
    obj.style.setProperty('--px', f2(mx * -1.4 * U) + 'px'); obj.style.setProperty('--py', f2(my * -1.4 * U) + 'px'); obj.style.setProperty('--kb', f2(1 + breathe));
    (S.decor || []).forEach((d) => { const dd = d.depth || 2; d.el.style.setProperty('--px', f2(mx * dd * 1.6 * U) + 'px'); d.el.style.setProperty('--py', f2(my * dd * 1.2 * U) + 'px'); d.el.style.setProperty('--kb', FX.idle ? f2(1 + Math.sin(t * 0.3 + dd) * 0.025) : 1); });
    ctx.clearRect(0, 0, VW, VH);
    if (y < taleEnd + VH) { const m = morph(c, t); drawExplosion(m); if (!RM) particles(dt, c); effects(c, t); }
  }

  /* ---------- menu and jumps ---------- */
  const menu = $('[data-menu]'), toggle = $('[data-menu-toggle]'), hdr = $('[data-hdr]'); let menuOpen = false;
  function openMenu() { const cards = $$('.menu__card'); menuOpen = true; toggle.setAttribute('aria-expanded', 'true'); menu.classList.add('is-open'); menu.setAttribute('aria-hidden', 'false'); hdr.classList.add('is-menu'); lenis && lenis.stop(); gsap.fromTo(menu, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: RM ? 0 : 0.9, ease: 'expo.inOut' }); gsap.fromTo(cards, { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: RM ? 0 : 0.9, ease: 'expo.out', stagger: 0.06, delay: RM ? 0 : 0.35 }); }
  function closeMenu(after) { if (!menuOpen) { after && after(); return; } menuOpen = false; toggle.setAttribute('aria-expanded', 'false'); hdr.classList.remove('is-menu'); gsap.to(menu, { clipPath: 'inset(0 0 100% 0)', duration: RM ? 0 : 0.75, ease: 'expo.inOut', onComplete() { menu.classList.remove('is-open'); menu.setAttribute('aria-hidden', 'true'); lenis && lenis.start(); after && after(); } }); }
  if (toggle) toggle.addEventListener('click', () => (menuOpen ? closeMenu() : openMenu()));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menuOpen) closeMenu(() => toggle.focus()); });
  function jump(x) { const yy = x <= 0 ? 0 : taleTop + x * U; if (lenis) lenis.scrollTo(yy, { duration: clamp(0.9 + (Math.abs(yy - scrollY) / VH) * 0.22, 1, 3.4), force: true }); else window.scrollTo(0, yy); }
  document.addEventListener('click', (e) => { const a = e.target.closest('[data-jump]'); if (!a) return; e.preventDefault(); const x = +a.dataset.jump; closeMenu(() => jump(x)); });
  const io2 = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add('is-in')), { threshold: 0.4 });
  $$('[data-coda-h]').forEach((e) => io2.observe(e));

  /* ---------- boot ---------- */
  function layout() { measure(); buildTimeline(); dirty = true; }
  layout();
  let rw = VW, rh = VH, rt = 0;
  window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { const w = stage.clientWidth, h = stage.clientHeight; if (w === rw && h === rh) { measure(); return; } rw = w; rh = h; layout(); forms.forEach((_, k) => (points[k] = sample(k))); }, 140); });
  window.addEventListener('load', () => { measure(); dirty = true; });
  gsap.ticker.add(frame);
  if (!RM) { gsap.from('.title__l b', { yPercent: 112, duration: TIER ? 1.4 : 1, ease: 'expo.out', stagger: TIER ? 0.16 : 0, delay: 0.2 }); gsap.from(obj, { scale: 0.85, opacity: 0, duration: 1.6, ease: 'expo.out', delay: 0.3 }); }
  window.__world = { get cam() { return cam; }, jump, W, SPEED: 1, get U() { return U; }, get top() { return taleTop; }, type: 'object', tier: S.creativity, START, CUT };
})();
