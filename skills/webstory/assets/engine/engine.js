/* webstory engine · vertical one-world scroll
   ─────────────────────────────────────────────────────────────────────────────
   A camera descends one tall world as the reader scrolls. Nothing is cut into sections.
   Everything a story needs is data in window.STORY (see story.example.js); this file is the same for every site.

   Rulers
   - down the page: world units. 1 unit = 1% of the stage height. cam = scroll / U.
   - across the page: percent of the stage width, so a composition reads the same on a laptop and a phone.
   - an item with y = N sits on the focus line (52% down, 56% on phones) when cam = N.

   The three knobs from the intake
   - creativity  low | medium | high   → which effects exist at all (TIER below)
   - depth       number of chapters    → the author sets levels = chapters * 2 + 1 or so
   - development true | false          → whether cast members have more than one stage
   ───────────────────────────────────────────────────────────────────────────── */
(() => {
  'use strict';
  const S = window.STORY;
  if (!S) { console.error('webstory: window.STORY is missing'); return; }
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const NS = 'http://www.w3.org/2000/svg';
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (t) => t * t * (3 - 2 * t);
  const bell = (x, a, b, f = 30) => clamp(Math.min((x - a) / f, (b - x) / f), 0, 1);
  const f2 = (n) => (+n).toFixed(2);
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };

  /* ---------- creativity tiers: the single place that decides which effects exist ---------- */
  const TIER = { low: 0, medium: 1, high: 2 }[S.creativity || 'medium'];
  const FX = {
    particles: TIER >= 1 && !RM,          // medium: only kinds marked signature; high: all
    allParticles: TIER >= 2,
    blink: TIER >= 1 && !RM,
    bob: TIER >= 1 && !RM,                // idle breathing of the title figure
    lean: TIER >= 1 && !RM,               // headings lean with scroll speed
    leanK: TIER >= 2 ? 1.6 : 1,
    pointer: TIER >= 1 && !RM,            // depth shift with the mouse
    flip: TIER >= 1,                      // asides turn over; on low they are plain notes
    scramble: TIER >= 1 && !RM,
    effects: TIER >= 2 && !RM,            // per-scroll effects: flash, shake, glitch, zoom, and the skew + blur hand-off between chapters
    kenburns: TIER >= 1 && !RM,           // buildings breathe with a slow zoom (from the parallax slider study)
    explodeWords: TIER >= 2 && !RM,       // giant place names scatter instead of sinking
    puppet: TIER >= 1,                    // travellers bounce and lean; on low they glide
  };
  const STAGE_MODE = S.stageMode || (TIER === 0 ? 'hide' : TIER === 1 ? 'burst' : 'wipe');
  document.documentElement.classList.add('tier-' + (S.creativity || 'medium'));

  /* ---------- noise ---------- */
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function noise(seed) { const r = rng(seed), v = Array.from({ length: 1024 }, r); return (x) => { const i = Math.floor(x), f = x - i, a = v[i & 1023], b = v[(i + 1) & 1023]; return a + (b - a) * smooth(f); }; }
  function fbm(n) { return (x) => (n(x) + 0.5 * n(x * 2.03 + 11.7) + 0.25 * n(x * 4.01 + 29.3)) / 1.75; }
  const keys = (list, c) => { // piecewise-smooth interpolation over [[cam, ...values]]
    if (!list || !list.length) return null;
    if (c <= list[0][0]) return list[0].slice(1);
    const L = list[list.length - 1]; if (c >= L[0]) return L.slice(1);
    let i = 1; while (list[i][0] < c) i++;
    const a = list[i - 1], b = list[i], t = smooth((c - a[0]) / (b[0] - a[0]));
    return a.slice(1).map((v, k) => (typeof v === 'number' ? v + (b[k + 1] - v) * t : t < 0.5 ? v : b[k + 1]));
  };

  /* ---------- the road ---------- */
  const NL = S.levels;                                  // number of levels including the destination
  const LAST = NL - 1;
  const Y = Array.from({ length: NL }, (_, k) => (k < LAST ? 90 + k * 100 : 90 + (LAST - 1) * 100 + (S.lastGap || 102)));
  const W = Y[LAST] + 8, SPEED = 1;
  // pre-roll: scroll spent on the title transformation while the world waits
  const PRE = (S.hero && S.hero.transform && (S.hero.hold || S.hero.transform.to + 6)) || 0;
  let U = 9, VW = 1440, VH = 900, FY = 468, FYU = 52, KX = 0.625, narrow = false, taleTop = 0, taleEnd = 0, BX = [];
  function bends() {
    const B = S.bend || {}, a = narrow ? B.am || 27 : B.a || 30, b = narrow ? B.bm || 73 : B.b || 70;
    BX = Y.map((_, k) => ((k + (B.startRight ? 1 : 0)) % 2 ? b : a));
    BX[LAST] = narrow ? B.lastm || 58 : B.last || 70;
  }
  function path(s, sx) {
    if (s <= Y[0]) { const t = smooth(clamp((s - (Y[0] - 46)) / 46, 0, 1)); return { x: lerp(sx === undefined ? BX[0] : sx, BX[0], t), y: Y[0], k: -1 }; }
    if (s >= Y[LAST]) return { x: BX[LAST], y: Y[LAST], k: LAST };
    let k = 0; while (s > Y[k + 1]) k++;
    const t = (s - Y[k]) / (Y[k + 1] - Y[k]), g = smooth(t) * 0.5 + t * 0.5;
    return { x: lerp(BX[k], BX[k + 1], g), y: s, k };
  }

  /* ---------- build the stage ---------- */
  const tale = $('[data-tale]'), stage = $('[data-stage]'), body = document.body;
  tale.style.setProperty('--len', (W + PRE) / SPEED);
  const mk = (cls, d, parent = stage) => { const e = el('div', 'ly ' + (cls || '')); e.dataset.d = d; e.setAttribute('aria-hidden', 'true'); parent.appendChild(e); return e; };
  stage.appendChild(el('div', 'sky'));
  const suns = (S.suns || []).map((s) => { const e = el('div', 'sun' + (s.cls ? ' ' + s.cls : '')); e.style.left = s.x || '70%'; e.style.background = s.color || 'var(--accent)'; if (s.glow) e.classList.add('sun--glow'); stage.appendChild(e); return { e, s }; });
  const FAR = S.far || {};
  const farDepth = [0.1, 0.22, 0.42, 0.68];
  const farLy = farDepth.map((d, i) => { const ly = mk('ly--far', d); const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'mist'); svg.setAttribute('preserveAspectRatio', 'none'); svg.dataset.mist = i; ly.appendChild(svg); return ly; });
  const wordsLy = mk('ly--type', 0.5); stage.insertBefore(wordsLy, farLy[3]);
  const landLy = mk('ly--road', 1);
  const landSvg = document.createElementNS(NS, 'svg'); landSvg.setAttribute('class', 'land'); landSvg.setAttribute('preserveAspectRatio', 'none'); landLy.appendChild(landSvg);
  const setsBox = el('div'), propsBox = el('div'); landLy.appendChild(setsBox); landLy.appendChild(propsBox);
  const party = el('div', 'party'); party.setAttribute('aria-hidden', 'true'); stage.appendChild(party);
  const occLy = mk('ly--occ', 1);
  const grade = el('div', 'grade' + (S.light === 'neon' ? ' grade--neon' : '')); grade.setAttribute('aria-hidden', 'true'); stage.appendChild(grade);
  const litLy = mk('ly--lit', 1);
  const torch = el('div', 'torch'); torch.setAttribute('aria-hidden', 'true'); if (S.torch) stage.appendChild(torch);
  const flashEl = el('div', 'fxflash'); flashEl.setAttribute('aria-hidden', 'true'); stage.appendChild(flashEl);
  const fxC = el('canvas', 'fx'); fxC.setAttribute('aria-hidden', 'true'); stage.appendChild(fxC);
  const titleLy = mk('ly--title', 0.3); titleLy.removeAttribute('aria-hidden');
  const titleSrc = $('[data-title]'); if (titleSrc) titleLy.appendChild(titleSrc);
  const clip = el('div', 'clip'); stage.appendChild(clip);
  const textLy = mk('ly--text', 1, clip); textLy.removeAttribute('aria-hidden');
  const foreA = mk('ly--fore', 1.7), foreB = mk('ly--fore2', 2.4);
  stage.appendChild(el('div', 'vig')); stage.appendChild(el('div', 'topfade'));

  /* ---------- title figure (and its transformation, when the story has one) ---------- */
  let hero = null;
  if (S.hero) {
    const h = el('div', 'hero'); const bob = el('div', 'hero__bob');
    const imgs = [S.hero.img].concat(S.hero.transform ? [S.hero.transform.img] : []).map((src, i) => { const im = el('img', 'hero__img' + (i ? ' hero__img--b' : '')); im.src = src; im.alt = ''; if (!i) im.fetchPriority = 'high'; bob.appendChild(im); return im; });
    h.appendChild(bob); foreB.appendChild(h);
    hero = { h, bob, imgs, lids: null };
    if (S.hero.lids && FX.blink) {
      const mkLids = () => {
        const im = imgs[0], svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'hero__lids'); svg.setAttribute('viewBox', '0 0 ' + im.naturalWidth + ' ' + im.naturalHeight);
        svg.innerHTML = S.hero.lids.eyes.map((e) => '<g class="lid"><ellipse cx="' + e.cx + '" cy="' + e.cy + '" rx="' + e.rx + '" ry="' + e.ry + '" transform="rotate(' + (e.rot || 0) + ' ' + e.cx + ' ' + e.cy + ')" fill="' + S.hero.lids.skin + '"/><path d="M' + (e.cx - e.rx) + ' ' + (e.cy - 2) + 'Q' + e.cx + ' ' + (e.cy + e.ry * 1.3) + ' ' + (e.cx + e.rx) + ' ' + (e.cy + 2) + '" fill="none" stroke="' + (S.hero.lids.lash || '#222') + '" stroke-width="4" stroke-linecap="round"/></g>').join('');
        bob.appendChild(svg); hero.lids = svg;
        gsap.set($$('.lid', svg), { scaleY: 0, transformOrigin: '50% 0%' });
        (function blink() {
          const t = gsap.timeline({ delay: 2.2 + Math.random() * 3.4, onComplete: blink });
          t.to('.lid', { scaleY: 1, duration: 0.07, ease: 'power2.in' }).to('.lid', { scaleY: 0, duration: 0.14, ease: 'power2.out' }, '+=0.05');
          if (Math.random() < 0.3) t.to('.lid', { scaleY: 1, duration: 0.06 }, '+=0.12').to('.lid', { scaleY: 0, duration: 0.13 }, '+=0.04');
        })();
      };
      imgs[0].complete && imgs[0].naturalWidth ? mkLids() : imgs[0].addEventListener('load', mkLids, { once: true });
    }
  }

  /* ---------- words: beats, asides, giant names ---------- */
  const chapters = S.chapters;
  (S.beats || []).forEach((b) => {
    const a = el('article', 'beat'); a.dataset.level = b.level;
    if (b.ch !== undefined) { const c = chapters[b.ch]; a.appendChild(el('p', 'beat__k rv', '<b>' + String(b.ch + 1).padStart(2, '0') + '</b> ' + c.name + ' · ' + c.time)); }
    a.appendChild(el('h2', 'beat__h', b.h)); a.appendChild(el('p', 'beat__p rv', b.p));
    textLy.appendChild(a);
  });
  (S.asides || []).forEach((s, i) => {
    const no = 'Sisipan · ' + String(i + 1).padStart(2, '0');
    let t;
    if (FX.flip) {
      t = el('button', 'tk', '<span class="tk__in"><span class="tk__f tk__a nt"><span class="tk__no">' + (s.no || no) + '</span><span class="tk__t">' + s.front + '</span><span class="tk__cue">' + (S.ui && S.ui.turn || 'Balik') + '</span></span><span class="tk__f tk__b nt"><span class="tk__no">' + (s.no || no) + '</span><span class="tk__x">' + s.back + '</span></span></span>');
      t.type = 'button'; t.setAttribute('aria-pressed', 'false');
      t.addEventListener('click', () => { const f = t.classList.toggle('is-flipped'); t.setAttribute('aria-pressed', f); });
    } else {
      t = el('aside', 'tk tk--note nt', '<span class="tk__no">' + (s.no || no) + '</span><span class="tk__t">' + s.front + '</span><span class="tk__x">' + s.back + '</span>');
    }
    t.dataset.leg = s.leg; t.style.setProperty('--r', (s.r || 0) + 'deg');
    if (s.desktopOnly) t.classList.add('is-desk');
    textLy.appendChild(t);
  });
  (S.words || []).forEach((w) => { const d = el('div', 'word', w.text); d.dataset.y = w.y; d.dataset.in = w.in; d.dataset.out = w.out === undefined ? 1e9 : w.out; d.style.setProperty('--n', w.text.length); if (w.color) d.style.color = w.color; wordsLy.appendChild(d); });
  const splitLetters = (e) => { e.innerHTML = [...e.textContent].map((c) => (c === ' ' ? '<i>&nbsp;</i>' : '<i>' + c + '</i>')).join(''); return $$('i', e); };
  $$('.word', wordsLy).forEach(splitLetters);
  $$('.title__l b').forEach(splitLetters);
  $$('.beat__h, [data-coda-h]').forEach((h) => { const txt = h.textContent.trim(); h.setAttribute('aria-label', txt); h.innerHTML = txt.split(/\s+/).map((w, k) => '<span class="w" aria-hidden="true"><i style="--k:' + k + '">' + w + '</i></span>').join(' '); });
  $$('.beat').forEach((b) => $$('.rv', b).forEach((e, i) => e.style.setProperty('--i', i)));
  $$('[data-roll]').forEach((a) => { const t = a.textContent.trim(); a.setAttribute('aria-label', t); a.innerHTML = [...t].map((c, k) => (c === ' ' ? ' ' : '<span class="roll" aria-hidden="true"><span style="--k:' + k + '">' + c + '</span><span style="--k:' + k + '">' + c + '</span></span>')).join(''); });

  /* ---------- chrome: rails, route, menu ---------- */
  const railL = el('div', 'rail rail--l', '<span class="rail__t"><b class="rail__no" data-ch-no>01</b><i>/ ' + String(chapters.length).padStart(2, '0') + '</i><span data-ch-name></span></span>'); railL.setAttribute('aria-hidden', 'true'); stage.appendChild(railL);
  const route = el('div', 'rail rail--r'); route.appendChild(el('i', 'route__line')); route.appendChild(el('i', 'route__fill'));
  chapters.forEach((c) => { const b = el('button', 'route__stop', '<span>' + c.name + '</span>'); b.type = 'button'; b.dataset.jump = c.at; b.style.setProperty('--at', f2(Math.max(0.02, c.at / W))); route.appendChild(b); });
  const mark = el('span', 'route__mark', S.markSvg || '<svg viewBox="0 0 100 100"><path d="M50 0 61 39 100 50 61 61 50 100 39 61 0 50 39 39Z"/></svg>'); route.appendChild(mark); stage.appendChild(route);
  const hint = el('p', 'hint', '<span>' + (S.ui && S.ui.hint || 'Gulir untuk membentang') + '</span><i></i>'); hint.setAttribute('aria-hidden', 'true'); stage.appendChild(hint);
  const menuList = $('[data-menu-list]');
  if (menuList) menuList.innerHTML = chapters.map((c, i) => '<li><a class="menu__card nt" href="#top" data-jump="' + c.at + '"><span class="menu__no">' + String(i + 1).padStart(2, '0') + '</span><span class="menu__t">' + c.name + '</span><span class="menu__d">' + (c.menu || c.time) + '</span></a></li>').join('');
  document.documentElement.style.setProperty('--nch', chapters.length);

  /* ---------- measure ---------- */
  const layers = () => $$('.ly', stage).map((e) => ({ el: e, d: parseFloat(e.dataset.d) }));
  let LAYERS = [];
  function measure() {
    VW = stage.clientWidth; VH = stage.clientHeight; U = VH / 100; narrow = VW < 821;
    FYU = narrow ? 56 : 52; FY = FYU * U; KX = (U / VW) * 100;
    stage.style.setProperty('--u', U + 'px'); stage.style.setProperty('--fy', FY + 'px');
    taleTop = tale.offsetTop; taleEnd = taleTop + tale.offsetHeight - VH;
    bends();
  }

  /* ---------- far layers: mist hills or a city skyline ---------- */
  const NM = farDepth.map((_, i) => fbm(noise(41 + i * 13)));
  const MIST = [{ gap: 30, amp: 4.5, tilt: 3 }, { gap: 38, amp: 6, tilt: 5 }, { gap: 50, amp: 7, tilt: 7 }, { gap: 66, amp: 8, tilt: 9 }];
  const mistY = (i, r, x) => { const m = MIST[i]; return 14 + r * m.gap + (r % 2 ? 1 : -1) * m.tilt * ((x - 50) / 50) + (NM[i](x / (16 + i * 5) + r * 7.3) - 0.5) * 2 * m.amp; };
  function buildFar() {
    const cols = FAR.colors || ['#DCCBA4', '#CFB98F', '#BF9F72', '#A88252'];
    const T = [0, 5, 11, 18, 26], O = [0.96, 0.62, 0.34, 0.14];
    farLy.forEach((ly, i) => {
      const svg = ly.firstChild, d = farDepth[i], Ht = W * d + 100, paths = ['', '', '', ''];
      let extra = '';
      const r0 = rng(500 + i);
      for (let r = -1; 14 + r * MIST[i].gap < Ht + 30; r++) {
        let top;
        if (FAR.kind === 'skyline') {        // blocks of towers with lit windows
          top = []; let x = -3;
          while (x < 103) {
            const w = 2.5 + r0() * (5 + i * 2), base = mistY(i, r, x + w / 2) + 4, h = (4 + r0() * (10 + i * 4)) * (r0() < 0.15 ? 1.8 : 1);
            top.push([x, base], [x, base - h], [x + w, base - h], [x + w, base]);
            if (i >= 1 && FAR.windows) for (let wy = base - h + 1.2; wy < base - 0.8; wy += 1.6 + i * 0.3) for (let wx = x + 0.6; wx < x + w - 0.6; wx += 1.1) if (r0() < 0.28) extra += 'M' + f2(wx) + ' ' + f2(wy) + 'h.45v.7h-.45Z';
            if (r0() < 0.12) extra += 'M' + f2(x + w / 2 - 0.1) + ' ' + f2(base - h) + 'v' + f2(-3 - r0() * 4) + 'h.2v' + f2(3 + r0() * 4) + 'Z';
            x += w + r0() * 1.2;
          }
        } else { top = []; for (let x = -2; x <= 102; x += 2) top.push([x, mistY(i, r, x)]); }
        const back = top.slice().reverse();
        for (let j = 0; j < 4; j++) paths[j] += 'M' + top.map((p) => f2(p[0]) + ' ' + f2(p[1] + T[j])).join('L') + 'L' + back.map((p) => f2(p[0]) + ' ' + f2(p[1] + T[j + 1])).join('L') + 'Z';
      }
      svg.setAttribute('viewBox', '0 0 100 ' + f2(Ht)); svg.style.height = Ht * U + 'px';
      svg.innerHTML = (i === 0 && FAR.landmark ? FAR.landmark : '') + paths.map((p, j) => '<path d="' + p + '" fill="' + cols[i] + '" fill-opacity="' + O[j] + '"/>').join('') + (extra ? '<path class="win" d="' + extra + '"/>' : '');
    });
  }

  /* ---------- the slope: one ridge per leg, trees and posts along it, shelves under buildings ---------- */
  let SETS = [];
  const DECOR = {
    palm(x, v, h) { const tw = 0.42 * KX, cx = x + h * 0.14 * KX, cy = v - h; let s = 'M' + f2(x - tw) + ' ' + f2(v) + 'Q' + f2(x) + ' ' + f2(v - h * 0.5) + ' ' + f2(cx - tw * 0.6) + ' ' + f2(cy) + 'L' + f2(cx + tw * 0.6) + ' ' + f2(cy) + 'Q' + f2(x + h * 0.1 * KX) + ' ' + f2(v - h * 0.5) + ' ' + f2(x + tw) + ' ' + f2(v) + 'Z'; [-160, -125, -90, -55, -20, 18, 198].forEach((deg) => { const a = (deg * Math.PI) / 180, len = h * 0.44; s += 'M' + f2(cx) + ' ' + f2(cy - 0.55) + 'L' + f2(cx + Math.cos(a) * len * KX) + ' ' + f2(cy + Math.sin(a) * len * 0.8) + 'L' + f2(cx) + ' ' + f2(cy + 0.65) + 'Z'; }); return s; },
    round(x, v, h) { const rx = h * 0.36 * KX, ry = h * 0.34, cy = v - h * 0.66, tw = 0.5 * KX; return 'M' + f2(x - tw) + ' ' + f2(v) + 'V' + f2(cy) + 'H' + f2(x + tw) + 'V' + f2(v) + 'ZM' + f2(x - rx) + ' ' + f2(cy) + 'A' + f2(rx) + ' ' + f2(ry) + ' 0 1 0 ' + f2(x + rx) + ' ' + f2(cy) + 'A' + f2(rx) + ' ' + f2(ry) + ' 0 1 0 ' + f2(x - rx) + ' ' + f2(cy) + 'Z'; },
    cedar(x, v, h) { const w = h * 0.3 * KX; return 'M' + f2(x - w) + ' ' + f2(v) + 'L' + f2(x) + ' ' + f2(v - h) + 'L' + f2(x + w) + ' ' + f2(v) + 'Z'; },
    rock(x, v, h) { const w = h * 0.9 * KX; return 'M' + f2(x - w) + ' ' + f2(v) + 'L' + f2(x - w * 0.6) + ' ' + f2(v - h * 0.6) + 'L' + f2(x - w * 0.1) + ' ' + f2(v - h) + 'L' + f2(x + w * 0.5) + ' ' + f2(v - h * 0.7) + 'L' + f2(x + w) + ' ' + f2(v) + 'Z'; },
    post(x, v, h) { const w = 0.22 * KX, a = 1.6 * KX; return 'M' + f2(x - w) + ' ' + f2(v) + 'V' + f2(v - h) + 'H' + f2(x + w) + 'V' + f2(v) + 'ZM' + f2(x - w) + ' ' + f2(v - h) + 'H' + f2(x + a) + 'V' + f2(v - h + 0.5) + 'H' + f2(x - w) + 'Z'; },
    mast(x, v, h) { const w = 0.16 * KX, d = 1.4 * KX; return 'M' + f2(x - w) + ' ' + f2(v) + 'V' + f2(v - h) + 'H' + f2(x + w) + 'V' + f2(v) + 'ZM' + f2(x - d) + ' ' + f2(v - h * 0.7) + 'Q' + f2(x) + ' ' + f2(v - h * 0.7 + 1.6) + ' ' + f2(x + d) + ' ' + f2(v - h * 0.7) + 'Z'; },
  };
  function buildLand() {
    const L = S.land || {}, Ht = W + 170, T = [0, 4.5, 10, 16, 23, 31, 40], O = [1, 0.8, 0.6, 0.42, 0.26, 0.12];
    const band = (pts, n) => { const back = pts.slice().reverse(); let s = ''; for (let j = 0; j < (n || 6); j++) s += '<path fill-opacity="' + O[j] + '" d="M' + pts.map((p) => f2(p[0]) + ' ' + f2(FYU + p[1] + T[j])).join('L') + 'L' + back.map((p) => f2(p[0]) + ' ' + f2(FYU + p[1] + T[j + 1])).join('L') + 'Z"/>'; return s; };
    let out = band([[-3, Y[LAST]], [103, Y[LAST]]]), roads = '', deco = '';
    SETS.forEach((s) => { if (s.y >= Y[LAST]) return; const half = s.wPct / 2 + 3, left = s.x < 50, end = left ? s.x + half : s.x - half; out += band(left ? [[-3, s.y], [end, s.y], [end + 2.5, s.y + 5]] : [[end - 2.5, s.y + 5], [end, s.y], [103, s.y]], 3); });
    for (let k = 0; k < LAST; k++) {
      const line = []; for (let i = 0; i <= 30; i++) { const p = path(Y[k] + ((Y[k + 1] - Y[k]) * i) / 30); line.push([p.x, p.y]); }
      line[30] = [BX[k + 1], Y[k + 1]];
      out += band([[BX[k] < 50 ? -3 : 103, Y[k]], ...line, [BX[k + 1] < 50 ? -3 : 103, Y[k + 1]]]);
      roads += '<path class="road" d="M' + line.map((p) => f2(p[0]) + ' ' + f2(FYU + p[1] + 0.9)).join('L') + '"/>';
      const dc = L.decor ? L.decor(k) : { n: 4, kinds: ['round', 'palm'], h: [6, 13] };
      const r = rng(300 + k);
      for (let i = 0; i < (dc.n || 0); i++) {
        const t = 0.2 + r() * 0.62, p = path(Y[k] + (Y[k + 1] - Y[k]) * t), kind = dc.kinds[Math.floor(r() * dc.kinds.length)], h = dc.h[0] + r() * (dc.h[1] - dc.h[0]);
        deco += DECOR[kind](p.x + (r() - 0.5) * 6, FYU + p.y + 0.8, h);
      }
    }
    landSvg.setAttribute('viewBox', '0 0 100 ' + Ht); landSvg.style.height = Ht * U + 'px';
    landSvg.innerHTML = '<path class="deco" d="' + deco + '"/><g class="ground">' + out + '</g>' + roads;
  }

  /* ---------- occluders: full-width bands the travellers pass behind ---------- */
  function buildOcc() {
    occLy.innerHTML = '';
    (S.occluders || []).forEach((o, i) => {
      const n = fbm(noise(77 + i)); let top = 'M-2 14', bottom = '', far = 'M-2 12';
      const kind = o.kind || 'forest';
      for (let x = -2; x <= 102; x += 1.5) {
        const v = kind === 'wall' ? 3 + Math.round(n(x / 2) * 4) * 2 : kind === 'cloud' ? 6 - Math.abs(Math.sin(x / 7 + i)) * 6 : 3 + n(x / 4) * 9;
        top += 'L' + x + ' ' + f2(v); far += 'L' + x + ' ' + f2(0.5 + n(x / 5 + 90) * 7);
      }
      for (let x = 102; x >= -2; x -= 1.5) bottom += 'L' + x + ' ' + f2(o.h - 9 + n(x / 3 + 40) * 6 + (kind === 'forest' && Math.round(x / 1.5) % 5 === 0 ? 3.4 : 0));
      const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'occ occ--' + kind); svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('viewBox', '0 0 100 ' + o.h);
      svg.style.setProperty('--y', o.y); svg.style.setProperty('--h', o.h);
      svg.innerHTML = '<path class="occ__far" d="' + far + 'L102 20L-2 20Z"/><path d="' + top + bottom + 'Z"/>' + (o.svg || '');
      occLy.appendChild(svg);
    });
  }

  /* ---------- buildings, props, text placement ---------- */
  const pick = (o, k) => (narrow && o[k + 'm'] !== undefined ? o[k + 'm'] : o[k]);
  function placeSets() {
    setsBox.innerHTML = '';
    SETS = (S.sets || []).map((s, i) => {
      const im = el('img', 'it set'); im.src = s.img; im.alt = ''; im.decoding = 'async';
      const y = s.level !== undefined ? Y[s.level] : s.y, x = pick(s, 'x'), w = s.w, wv = narrow ? s.wm || 60 : 200;
      // pointer depth per building: neighbours move in opposite directions, like the slider's layers
      const pd = s.depth !== undefined ? s.depth : i % 2 ? -1 : 1;
      im.style.cssText = '--x:' + x + ';--y:' + y + ';--w:' + w + ';--wv:' + wv + ';--sink:' + (s.sink || 1.2) + ';--pd:' + pd + ';--kbd:' + (7 + (i % 3) * 2) + 's';
      setsBox.appendChild(im);
      return { el: im, name: s.name, x, y, wPct: (Math.min(w * U, (wv * VW) / 100) / VW) * 100 };
    });
  }
  const propX = (k, side) => { const left = side ? side === 'l' : BX[k] < 50; return left ? (narrow ? 15 : 13) : narrow ? 85 : 87; };
  function buildProps() {
    propsBox.innerHTML = (S.props || []).map((p) => '<svg class="it prop" viewBox="0 0 ' + p.svg[0] + ' ' + p.svg[1] + '" style="--x:' + (p.x !== undefined ? pick(p, 'x') : propX(p.level, p.side)) + ';--y:' + (p.y !== undefined ? p.y : Y[p.level]) + ';--w:' + (narrow ? p.w * 0.8 : p.w) + '">' + p.svg[2] + '</svg>').join('');
  }
  function placeText() {
    $$('.beat', textLy).forEach((e) => { const k = +e.dataset.level, left = BX[k] >= 50; e.classList.toggle('is-l', left); e.classList.toggle('is-r', !left); e.style.setProperty('--y', Y[k] - (narrow ? (k === LAST ? 50 : 26) : 22)); });
    // plain notes (creativity low) are taller than turnable cards, so on phones they start higher
    $$('.tk', textLy).forEach((e) => { const k = +e.dataset.leg, left = BX[k] < 50, note = e.classList.contains('tk--note'); e.classList.toggle('is-l', left); e.classList.toggle('is-r', !left); e.style.setProperty('--y', Y[k] + (narrow ? (note ? 34 : 50) : 40)); });
    $$('.word', wordsLy).forEach((e) => e.style.setProperty('--y', e.dataset.y));
  }

  /* ---------- light sources above the grade: lamps, fires ---------- */
  function buildLit() {
    litLy.innerHTML = '';
    (S.fires || []).forEach((f) => {
      const s = SETS.find((x) => x.name === f.set); if (!s) return;
      const fire = el('div', 'fire' + (TIER === 0 ? ' fire--still' : ''), '<i class="fire__glow"></i>' + [[30, 34, 1.5, 1.1], [44, 10, 2.3, 0.9], [56, 8, 2.6, 1.2], [68, 30, 1.6, 0.8], [50, 22, 1.3, 0.7, 1], [14, 52, 1.2, 1.3], [62, 26, 1, 0.85, 1]].slice(0, f.flames === undefined ? 7 : f.flames).map(([l, t, sc, d, core]) => '<svg class="fl' + (core ? ' fl--core' : '') + '" style="--l:' + l + '%;--t:' + t + '%;--s:' + sc * (f.scale || 1) + ';--dur:' + d + 's" viewBox="0 0 40 60"><path d="M20 60C5 60 0 45 8 33c4-6 4-14 2-21 8 4 12 10 12 16 4-6 4-16 0-28 14 12 20 30 14 46-3 9-8 14-16 14Z"/></svg>').join(''));
      ['--x', '--y', '--w', '--wv'].forEach((v) => fire.style.setProperty(v, s.el.style.getPropertyValue(v)));
      const ar = () => s.el.naturalWidth && fire.style.setProperty('--ar', s.el.naturalWidth / s.el.naturalHeight);
      s.el.complete ? ar() : s.el.addEventListener('load', ar, { once: true });
      if (f.top) fire.style.setProperty('--top', f.top);
      if (f.glow) fire.style.setProperty('--glow', f.glow);
      litLy.appendChild(fire);
    });
    (S.lamps || []).forEach((l) => {
      let x, y;
      if (l.set) { const s = SETS.find((q) => q.name === l.set); if (!s) return; x = s.x + (l.dx || 0) * KX; y = s.y + (l.dy || 0); }
      else { x = l.x; y = l.level !== undefined ? Y[l.level] + (l.dy || 0) : l.y; }
      const i = el('i', 'lamp' + (l.always ? ' lamp--always' : '')); i.style.cssText = '--x:' + f2(x) + ';--y:' + f2(y) + ';--s:' + (l.s || 11) + (l.color ? ';--lc:' + l.color : '');
      litLy.appendChild(i);
    });
  }

  /* ---------- foreground silhouettes ---------- */
  function buildFore() {
    [...foreA.querySelectorAll('.fo'), ...foreB.querySelectorAll('.fo')].forEach((n) => n.remove());
    const r = rng(9), F = S.fore || {};
    const add = (host, sym, x, y, h, ar, mx, sway) => {
      const s = document.createElementNS(NS, 'svg');
      s.setAttribute('class', 'fo' + (sway && TIER >= 1 ? ' fo--sway' : ''));
      s.style.cssText = '--x:' + x + ';--y:' + y + ';--h:' + h + ';--ar:' + ar + ';--mx:' + (mx || 1) + ';--dur:' + (4.5 + r() * 4).toFixed(1) + 's';
      s.innerHTML = '<use href="#' + sym + '"/>';
      host.appendChild(s);
    };
    if (F.branch) for (let k = 0; k < LAST; k++) {
      if (F.branch.skip && F.branch.skip.includes(k)) continue;
      const left = BX[k] < 50;
      add(foreA, F.branch.sym, left ? (narrow ? 12 : 9) : narrow ? 88 : 91, Y[k] + 52 + r() * 10, narrow ? F.branch.hm || 15 : F.branch.h || 21, F.branch.ar || 1.5, left ? 1 : -1, true);
    }
    (F.items || []).forEach((it) => { if (it.desktopOnly && narrow) return; add(it.layer === 'b' ? foreB : foreA, it.sym, it.x, it.y, narrow && it.hm ? it.hm : it.h, it.ar, it.x > 50 ? -1 : 1, it.sway); });
  }

  /* ---------- the cast: members walk the road d units behind the lead; stages change their look ---------- */
  const CAST = (S.cast || []).map((m) => {
    const e = el('div', 'pm'), inn = el('div', 'pm__in');
    const stages = (m.stages || [{ img: m.img, at: -1e9 }]).map((st, i) => { const im = el('img', 'pm__img' + (i ? ' pm__img--next' : '')); im.src = st.img; im.alt = ''; im.decoding = 'async'; inn.appendChild(im); return { ...st, im }; });
    e.appendChild(inn); party.appendChild(e);
    return { ...m, e, inn, stages, on: null, dir: 1, flip: 1, lastFlip: '', burst: -1 };
  });
  function castSetup() { CAST.forEach((m) => m.e.style.setProperty('--h', narrow ? m.hm || m.h * 0.78 : m.h)); }
  let phase = 0, lead = null;
  function partyFrame(t, dt, c, vel) {
    const going = clamp(Math.abs(vel) / 26, 0, 1); phase += Math.abs(vel) * dt * 0.22; lead = null;
    for (const m of CAST) {
      const d = narrow && m.dm !== undefined ? m.dm : m.d || 0, s = c - d;
      let k = 1;
      if (m.join) k *= smooth(clamp((c - m.join[0]) / (m.join[1] - m.join[0]), 0, 1));
      if (m.leave) k *= 1 - smooth(clamp((c - m.leave[0]) / (m.leave[1] - m.leave[0]), 0, 1));
      let on = k > 0.01 && (m.from === undefined || s >= m.from) && (m.to === undefined || s < m.to) && !(narrow && m.desktopOnly);
      if (m.on !== on) { m.on = on; m.e.classList.toggle('on', on); }
      if (!on) continue;
      const p = path(s, m.sx), dx = path(s + 1.2, m.sx).x - path(s - 1.2, m.sx).x;
      if (Math.abs(dx) > 0.03) m.dir = dx > 0 ? 1 : -1;
      m.flip += (m.dir - m.flip) * Math.min(1, dt * 9);
      const fl = (RM || !FX.puppet ? m.dir : m.flip).toFixed(2);
      if (fl !== m.lastFlip) { m.lastFlip = fl; m.e.style.setProperty('--flip', fl); }
      // stages: hide (swap instantly; put the change behind an occluder), burst (flash + quick crossfade), wipe (scrubbed reveal)
      // each image shows the band between the wipe that reveals it (from the bottom) and the wipe that replaces it
      const V = m.stages.map((st, i) => (i === 0 ? 1 : STAGE_MODE === 'wipe' ? smooth(clamp((s - (st.at - 16)) / 32, 0, 1)) : STAGE_MODE === 'burst' ? smooth(clamp((s - (st.at - 3)) / 6, 0, 1)) : s >= st.at ? 1 : 0));
      for (let i = 0; i < m.stages.length; i++) {
        const im = m.stages[i].im, here = V[i], next = i + 1 < V.length ? V[i + 1] : 0;
        if (STAGE_MODE === 'wipe') { const key = 'inset(' + f2((1 - here) * 100) + '% 0 ' + f2(next * 100) + '% 0)'; if (im._cp !== key) { im._cp = key; im.style.clipPath = key; im.style.opacity = 1; } }
        else { const o = +(here * (1 - next)).toFixed(3); if (im._o !== o) { im._o = o; im.style.opacity = o; } }
        if (i && STAGE_MODE !== 'hide' && Math.abs(s - m.stages[i].at) < 2.5 && m.burst !== i) { m.burst = i; burst(p, m); }
      }
      const foot = !!m.foot, ph = d * 0.37;
      const bob = !FX.puppet || RM ? 0 : Math.abs(Math.sin(phase * (foot ? 1.1 : 0.85) + ph)) * (foot ? 0.9 : 0.7) * going + Math.sin(t * 1.5 + ph) * 0.1;
      const onLeg = p.k >= 0 && p.k < LAST;
      const rot = !FX.puppet || RM ? 0 : m.dir * ((onLeg ? 2.5 : 0) + clamp(Math.abs(vel) * 0.04, 0, 4)) + Math.sin(phase + ph) * 1.2 * going;
      let x = (p.x / 100) * VW, y = FY + (p.y - c) * U - bob * U + tilt;
      if (k < 1) { x += (1 - k) * 0.5 * VW * (p.x < 50 ? -1 : 1); m.e.style.setProperty('--o', k.toFixed(2)); } else if (m._k !== 1) m.e.style.setProperty('--o', 1);
      m._k = k;
      m.e.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) translate(-50%,-100%) rotate(' + rot.toFixed(2) + 'deg)';
      if (m.lead) lead = { x, y, h: narrow ? m.hm || m.h * 0.78 : m.h };
    }
    if (lead && S.torch) torch.style.transform = 'translate3d(' + lead.x.toFixed(1) + 'px,' + (lead.y - lead.h * 0.5 * U).toFixed(1) + 'px,0)';
    return { going };
  }

  /* ---------- particles ---------- */
  const ctx = fxC.getContext('2d'); let DPR = 1; const P = [], acc = {};
  function fxSize() { DPR = Math.min(window.devicePixelRatio || 1, 1.5); fxC.width = Math.round(VW * DPR); fxC.height = Math.round(VH * DPR); }
  const glowSprite = (col) => { const s = el('canvas'); s.width = s.height = 64; const g = s.getContext('2d'), rg = g.createRadialGradient(32, 32, 0, 32, 32, 32); rg.addColorStop(0, 'rgba(255,248,225,1)'); rg.addColorStop(0.2, col); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = rg; g.fillRect(0, 0, 64, 64); return s; };
  const SPR = {};
  const sprite = (col) => SPR[col] || (SPR[col] = glowSprite(col));
  const R = Math.random;
  const KINDS = {
    ember: { max: [2.4, 5.8], born(p, o) { p.x = o.x + (R() - 0.5) * 46 * U; p.y = o.y + (R() - 0.3) * 30 * U; p.vx = -10 + R() * 30; p.vy = -(30 + R() * 80); p.r = (0.1 + R() * 0.2) * U; } },
    firefly: { max: [4, 9], born(p) { p.x = R() * VW; p.y = R() * VH; p.vx = 0; p.vy = 0; p.r = (0.16 + R() * 0.12) * U; } },
    leaf: { max: [10, 10], born(p) { p.x = R() * VW * 1.2; p.y = -20; p.vx = -(10 + R() * 40); p.vy = 30 + R() * 46; p.r = (0.5 + R() * 0.5) * U; } },
    petal: { max: [11, 11], born(p) { p.x = R() * VW * 1.2; p.y = -20; p.vx = -(20 + R() * 40); p.vy = 24 + R() * 30; p.r = (0.45 + R() * 0.35) * U; } },
    rain: { max: [1.1, 1.1], born(p) { p.x = R() * VW * 1.25; p.y = -30 - R() * 80; p.vx = -150; p.vy = 1050 + R() * 500; p.r = 12 + R() * 14; p.z = 0.3; } },
    ash: { max: [9, 12], born(p) { p.x = R() * VW; p.y = -20; p.vx = (R() - 0.5) * 20; p.vy = 12 + R() * 20; p.r = (0.12 + R() * 0.22) * U; } },
    mote: { max: [5, 10], born(p) { p.x = R() * VW; p.y = R() * VH; p.vx = 5 + R() * 8; p.vy = -(4 + R() * 10); p.r = (0.08 + R() * 0.14) * U; } },
    spark: { max: [0.5, 1.1], born(p, o) { p.x = o.x + (R() - 0.5) * 10 * U; p.y = o.y + (R() - 0.5) * 10 * U; const a = R() * 6.28, sp = 120 + R() * 320; p.vx = Math.cos(a) * sp; p.vy = Math.sin(a) * sp - 60; p.r = (0.08 + R() * 0.12) * U; p.z = 0.2; } },
    dust: { max: [0.6, 1.1], born(p, o) { p.x = o.x; p.y = o.y; p.vx = (R() - 0.5) * 20; p.vy = -(4 + R() * 10); p.r = (0.4 + R() * 0.5) * U; p.z = 1; } },
  };
  function emit(kind, o, col) {
    if (P.length > (kind === 'rain' ? 320 : 200)) return;
    const K = KINDS[kind], p = { kind, life: 0, ph: R() * 6.28, z: 0.5 + R(), col };
    p.max = K.max[0] + R() * (K.max[1] - K.max[0]); K.born(p, o || { x: VW / 2, y: VH / 2 }); P.push(p);
  }
  function burst(p, m) { if (!FX.particles) return; const o = { x: (p.x / 100) * VW, y: FY + (p.y - cam) * U - (m.h || 12) * 0.5 * U }; for (let i = 0; i < 26; i++) emit('spark', o, S.burstColor || 'rgba(255,240,200,.9)'); flashUntil = performance.now() + 300; flashAmp = 0.35; }
  let flashUntil = 0, flashAmp = 0.6;
  function fx(dt, c, dCam, st) {
    if (FX.particles) for (const q of S.particles || []) {
      if (!FX.allParticles && !q.signature) continue;
      const w = bell(c, q.from, q.to, q.fade || 30); if (w <= 0) continue;
      const id = q.kind + q.from; acc[id] = (acc[id] || 0) + w * dt * (narrow ? q.rate * 0.6 : q.rate);
      let o = null;
      if (q.at) { const s = SETS.find((x) => x.name === q.at); if (s) o = { x: (s.x / 100) * VW, y: FY + (s.y - (q.dy || 14) - c) * U + tilt }; }
      while (acc[id] > 1) { acc[id]--; emit(q.kind, o, q.color); }
    }
    if (FX.particles && lead && st.going > 0.25 && S.dust !== false) { acc.d = (acc.d || 0) + st.going * dt * 14; while (acc.d > 1) { acc.d--; emit('dust', { x: lead.x, y: lead.y }, S.dustColor || 'rgba(235,220,184,1)'); } }
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, VW, VH);
    for (let i = P.length - 1; i >= 0; i--) {
      const p = P[i]; p.life += dt;
      if (p.life > p.max || p.y > VH + 60 || p.y < -260) { P.splice(i, 1); continue; }
      const k = p.life / p.max, fade = Math.sin(Math.PI * k);
      p.x += p.vx * dt; p.y += p.vy * dt - dCam * U * p.z;
      const col = p.col || '#D9A337';
      switch (p.kind) {
        case 'ember': p.x += Math.sin(p.life * 3 + p.ph) * 14 * dt; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = fade * 0.5; ctx.drawImage(sprite(col), p.x - p.r * 3.2, p.y - p.r * 3.2, p.r * 6.4, p.r * 6.4); ctx.globalAlpha = fade; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (1 - k * 0.5), 0, 6.283); ctx.fill(); break;
        case 'firefly': p.x += Math.cos(p.ph + p.life * 0.9) * 12 * dt; p.y += Math.sin(p.ph * 1.7 + p.life * 1.2) * 9 * dt; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.max(0, fade * (0.45 + 0.55 * Math.sin(p.life * 3.2 + p.ph))); ctx.drawImage(sprite(col), p.x - p.r * 7, p.y - p.r * 7, p.r * 14, p.r * 14); break;
        case 'leaf': case 'petal': ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = Math.min(1, fade * 3) * 0.9; ctx.fillStyle = col; ctx.save(); ctx.translate(p.x + Math.sin(p.life * 2 + p.ph) * 12, p.y); ctx.rotate(p.life * 2.2 + p.ph); ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * (p.kind === 'petal' ? 0.6 : 0.42), 0, 0, 6.283); ctx.fill(); ctx.restore(); break;
        case 'rain': ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 0.34; ctx.strokeStyle = col; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.r * 0.14, p.y - p.r); ctx.stroke(); break;
        case 'ash': p.x += Math.sin(p.life + p.ph) * 8 * dt; ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = fade * 0.7; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill(); break;
        case 'mote': ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = fade * 0.55; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill(); break;
        case 'spark': p.vy += 400 * dt; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1 - k; ctx.strokeStyle = col; ctx.lineWidth = Math.max(1, p.r); ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.03, p.y - p.vy * 0.03); ctx.stroke(); break;
        default: ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = (1 - k) * 0.24; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (0.6 + k * 2.4), 0, 6.283); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  /* ---------- per-scroll effects (high only): driven by the camera, so scrolling back undoes them ---------- */
  let effPrev = -1, effPrevR = -1, skewNow = 0, skewOn = false;
  function effects(c, t, rc) {
    const now = performance.now();
    // an effect marked `pre: true` is placed on the pre-roll clock (the title transformation), others on the world camera.
    // a flash fires once when its point is crossed (either way) and fades by itself in ~0.45 s,
    // so a reader who stops right there is not left looking at a washed-out screen
    if (FX.effects && effPrev >= 0) for (const e of S.effects || []) {
      if (e.kind !== 'flash') continue;
      const a = e.pre ? effPrevR : effPrev, b = e.pre ? rc : c;
      if ((a - e.at) * (b - e.at) < 0) { flashUntil = now + 450; flashAmp = e.amp || 0.7; }
    }
    effPrev = c; effPrevR = rc;
    let flash = now < flashUntil ? flashAmp * Math.pow((flashUntil - now) / 450, 1.6) : 0, shake = 0, glitch = 0, zoom = 0;
    if (FX.effects) for (const e of S.effects || []) {
      if (e.kind === 'flash') continue;
      const x = e.pre ? rc : c;
      if (e.pre && rc > PRE + (e.len || 10)) continue;
      const w = bell(x, e.at - (e.len || 10), e.at + (e.len || 10), e.len || 10);
      if (!w) continue;
      if (e.kind === 'shake') shake = Math.max(shake, w * (e.amp || 1));
      else if (e.kind === 'glitch') glitch = Math.max(glitch, w * (e.amp || 1));
      else if (e.kind === 'zoom') zoom = Math.max(zoom, w * (e.amp || 1));
    }
    // the slider's "skew vertical" hand-off: the world leans and blurs for a moment as each chapter begins
    let skew = 0;
    if (FX.effects && S.skewChapters !== false) for (let k = 1; k < chapters.length; k++) skew = Math.max(skew, bell(c, chapters[k].at - 14, chapters[k].at + 10, 10));
    skewNow = skew * (S.skewAmp || 3);
    const sb = skew > 0.02;
    if (sb !== skewOn) { skewOn = sb; stage.classList.toggle('is-skew', sb); }
    if (sb) stage.style.setProperty('--sblur', f2(skew * 4) + 'px');
    flashEl.style.opacity = flash.toFixed(3);
    stage.style.setProperty('--shx', (shake ? Math.sin(t * 61) * shake * 0.6 * U : 0).toFixed(1) + 'px');
    stage.style.setProperty('--shy', (shake ? Math.cos(t * 47) * shake * 0.4 * U : 0).toFixed(1) + 'px');
    stage.style.setProperty('--zoom', (1 + zoom * 0.05).toFixed(4));
    stage.style.setProperty('--gl', (glitch * 0.6 * U * (Math.sin(t * 40) > 0 ? 1 : -1)).toFixed(1) + 'px');
    stage.classList.toggle('is-glitch', glitch > 0.02);
  }

  /* ---------- the timeline whose time is the camera ---------- */
  // two clocks: `pre` runs during the pre-roll (the title figure transforming while the world waits),
  // `tl` runs on the world camera. Without a pre-roll, `pre` is empty.
  const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
  const pre = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
  function buildTimeline() {
    tl.clear(); tl.to({}, { duration: W + 2 }, 0);
    pre.clear(); pre.to({}, { duration: PRE + 2 }, 0);
    tl.fromTo('.title__l i', { y: 0, yPercent: 0 }, { y: 0, yPercent: 120, duration: 18, ease: 'power2.in', stagger: 0.9 }, 4);
    tl.fromTo('.title__k', { autoAlpha: 1 }, { autoAlpha: 0, duration: 8 }, 3);
    (PRE ? pre : tl).fromTo(hint, { '--ho': 1 }, { '--ho': 0, duration: 6 }, 1);
    $$('.word', wordsLy).forEach((w) => {
      const L = $$('i', w), a = +w.dataset.in, b = +w.dataset.out;
      tl.fromTo(L, { y: 0, yPercent: 112 }, { y: 0, yPercent: 0, duration: 18, ease: 'power3.out', stagger: TIER ? 1.6 : 0 }, a);
      if (b < W && FX.explodeWords) tl.fromTo(L, { x: 0, rotation: 0, opacity: 1 }, { x: () => -(VW * (0.15 + Math.random() * 0.35)), yPercent: () => (Math.random() - 0.6) * 160, rotation: () => (Math.random() - 0.5) * 120, opacity: 0, duration: 22, ease: 'power2.in', stagger: 1, immediateRender: false }, b);
      else if (b < W) tl.fromTo(L, { yPercent: 0 }, { yPercent: 112, duration: 14, ease: 'power2.in', stagger: TIER ? 1.2 : 0, immediateRender: false }, b);
    });
    // the title figure's transformation, scrubbed on the pre-roll clock while the world waits
    if (hero && S.hero.transform) {
      const T = S.hero.transform, b = hero.imgs[1];
      const a = hero.imgs[0];
      if (STAGE_MODE === 'hide' || RM) { pre.fromTo(b, { opacity: 0, clipPath: 'none' }, { opacity: 1, duration: 0.01 }, (T.from + T.to) / 2); pre.fromTo(a, { opacity: 1 }, { opacity: 0, duration: 0.01 }, (T.from + T.to) / 2); }
      else {   // the new look rises from the feet while the old one is cut away above it
        pre.fromTo(b, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: T.to - T.from, ease: 'power1.inOut' }, T.from);
        pre.fromTo(a, { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 100% 0%)', duration: T.to - T.from, ease: 'power1.inOut' }, T.from);
      }
      if (hero.lids) pre.fromTo(hero.lids, { opacity: 1 }, { opacity: 0, duration: 2 }, T.from + 2);
    }
    // a pre-rolled title figure fades as the world starts moving, so its legs never hang under the header
    if (hero && PRE) tl.fromTo(hero.h, { opacity: 1 }, { opacity: 0, duration: 30, ease: 'power1.in' }, 4);
    if (S.timeline) S.timeline(tl, api);
  }

  /* ---------- the light ---------- */
  const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const GRADE = (S.grade || [[0, '#FFFFFF', '#FFFFFF']]).map(([x, a, b]) => [x, hex(a), hex(b)]);
  let gLast = '';
  function setGrade(c) {
    let i = 1; while (i < GRADE.length - 1 && GRADE[i][0] < c) i++;
    const a = GRADE[i - 1], b = GRADE[Math.min(i, GRADE.length - 1)], t = b === a ? 0 : smooth(clamp((c - a[0]) / (b[0] - a[0]), 0, 1));
    const mix = (p, q) => 'rgb(' + p.map((v, k) => Math.round(v + (q[k] - v) * t)).join(',') + ')';
    const g1 = mix(a[1], b[1]), g2 = mix(a[2], b[2]);
    if (g1 + g2 !== gLast) { gLast = g1 + g2; grade.style.setProperty('--g1', g1); grade.style.setProperty('--g2', g2); }
  }
  let nLast = -1;
  function setNight(c) { const v = keys(S.night, c); const n = v ? +v[0].toFixed(3) : 0; if (n !== nLast) { nLast = n; litLy.style.setProperty('--night', n); torch.style.setProperty('--night', n); } }
  function setSuns(c) { suns.forEach(({ e, s }) => { const v = keys(s.keys, c); if (!v) return; e.style.setProperty('--sy', v[0]); e.style.setProperty('--so', v[1]); e.style.setProperty('--r', narrow ? s.rm || s.r * 0.75 : s.r); }); }

  /* ---------- chapters and chrome ---------- */
  const stops = $$('.route__stop', route), elNo = $('[data-ch-no]'), elName = $('[data-ch-name]');
  const GL = 'ABDEGHIKLMNOPRSTUWY0123456789';
  function scramble(e, to) {
    if (!e) return;
    if (!FX.scramble) { e.textContent = to; return; }
    const n = to.length, o = { p: 0 }; if (e._sc) e._sc.kill();
    e._sc = gsap.to(o, { p: 1, duration: Math.min(1.1, 0.3 + n * 0.02), ease: 'none', onUpdate() { const k = Math.floor(o.p * n); let s = to.slice(0, k); for (let i = k; i < n; i++) s += /[ ·\-–]/.test(to[i]) ? to[i] : GL[(Math.random() * GL.length) | 0]; e.textContent = s; }, onComplete() { e.textContent = to; } });
  }
  let chIdx = -1, themeDark = null, inCoda = null, codaTop = null;
  const DARK = S.dark || [];
  function chrome(c, y) {
    let i = 0; while (i < chapters.length - 1 && c >= chapters[i + 1].at) i++;
    if (i !== chIdx) {
      const first = chIdx < 0; chIdx = i; const ch = chapters[i];
      elNo.textContent = String(i + 1).padStart(2, '0');
      if (first || !FX.scramble) { elName.textContent = ch.name; $$('[data-ch-time]').forEach((e) => (e.textContent = ch.time)); }
      else { gsap.fromTo(elNo, { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.6, ease: 'expo.out' }); scramble(elName, ch.name); $$('[data-ch-time]').forEach((e) => scramble(e, ch.time)); }
      stops.forEach((s, k) => { s.classList.toggle('is-past', k < i); s.classList.toggle('is-now', k === i); });
    }
    const coda = y > taleEnd + 120, top = y > taleEnd + VH - 70;
    const dark = !top && DARK.some(([a, b]) => c >= a && c < b);
    if (dark !== themeDark) { themeDark = dark; body.classList.toggle('t-dark', dark); body.classList.toggle('t-light', !dark); }
    if (coda !== inCoda) { inCoda = coda; body.classList.toggle('is-coda', coda); }
    if (top !== codaTop) { codaTop = top; body.classList.toggle('is-codatop', top); }
    route.style.setProperty('--p', (c / W).toFixed(4));
    mark.style.setProperty('--rot', (c * 7).toFixed(1) + 'deg');
  }

  /* ---------- scroll, pointer, frame ---------- */
  let lenis = null;
  if (!RM && window.Lenis) { lenis = new Lenis({ lerp: 0.1, smoothWheel: true }); gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
  let tmx = 0, tmy = 0, mx = 0, my = 0;
  if (FX.pointer && matchMedia('(hover:hover) and (pointer:fine)').matches) window.addEventListener('pointermove', (e) => { tmx = e.clientX / innerWidth - 0.5; tmy = e.clientY / innerHeight - 0.5; }, { passive: true });
  const sealRing = $('.seal__ring');
  let cam = -1, rcam = -1, prev = 0, vel = 0, tPrev = performance.now(), lmx = 9, swLast = '', dirty = true, tilt = 0;
  const sealSpin = RM || !sealRing ? null : gsap.to(sealRing, { rotation: 360, duration: 26, repeat: -1, ease: 'none', transformOrigin: '50% 50%' });
  const frameHooks = [];
  function frame() {
    const now = performance.now(), dt = Math.min(0.05, (now - tPrev) / 1000) || 0.016; tPrev = now;
    // rc: raw camera including the pre-roll; c: the world camera, which waits at 0 until the pre-roll is over
    const y = window.scrollY, rc = clamp(((y - taleTop) * SPEED) / U, 0, W + PRE), c = Math.max(0, rc - PRE), dCam = c - prev; prev = c;
    vel += (dCam / dt - vel) * Math.min(1, dt * 9);
    mx += (tmx - mx) * Math.min(1, dt * 3.5); my += (tmy - my) * Math.min(1, dt * 3.5);
    tilt = smooth(clamp((c - (W - 100)) / 96, 0, 1)) * (narrow ? 15 : 21) * U;
    if (dirty || rc !== rcam || Math.abs(mx - lmx) > 0.0004) {
      cam = c; rcam = rc; lmx = mx; dirty = false;
      const sk = skewNow ? ' skewY(' + f2(skewNow) + 'deg)' : '';
      for (const L of LAYERS) L.el.style.transform = 'translate3d(' + (-mx * L.d * 1.6 * U).toFixed(1) + 'px,' + (-c * L.d * U - my * L.d * 1.2 * U + tilt).toFixed(1) + 'px,0)' + (L.d < 1.5 ? sk : '');
      // pointer depth for buildings, in px, read by CSS as calc(var(--pmx) * var(--pd))
      if (FX.pointer) { stage.style.setProperty('--pmx', f2(mx * 1.4 * U) + 'px'); stage.style.setProperty('--pmy', f2(my * 1 * U) + 'px'); }
      if (PRE) pre.time(rc);
      tl.time(c); setGrade(c); setNight(c); setSuns(c); chrome(c, y);
    } else if (y > taleEnd) chrome(c, y);
    if (y < taleEnd + VH) {
      const st = partyFrame(now / 1000, dt, c, vel);
      if (!RM) fx(dt, c, dCam, st);
      effects(c, now / 1000, rc);
      if (FX.lean) { const sw = clamp(vel * 0.05 * FX.leanK, -10, 10).toFixed(1); if (sw !== swLast) { swLast = sw; textLy.style.setProperty('--sw', sw + 'deg'); } }
      for (const f of frameHooks) f(c, now / 1000, dt);
    }
    if (sealSpin) sealSpin.timeScale(1 + Math.min(6, Math.abs(vel) * 0.06));
  }

  /* ---------- reveals ---------- */
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) e.target.classList.add('is-in'); else if (e.boundingClientRect.top > innerHeight * 0.7) e.target.classList.remove('is-in'); }), { rootMargin: '-5% 0px -7% 0px', threshold: 0.08 });
  $$('.beat, .tk', textLy).forEach((e) => io.observe(e));
  const io2 = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add('is-in')), { threshold: 0.4 });
  $$('[data-coda-h]').forEach((e) => io2.observe(e));

  /* ---------- menu and jumps ---------- */
  const menu = $('[data-menu]'), toggle = $('[data-menu-toggle]'), hdr = $('[data-hdr]');
  let menuOpen = false;
  function openMenu() {
    const cards = $$('.menu__card'); menuOpen = true; toggle.setAttribute('aria-expanded', 'true'); menu.classList.add('is-open'); menu.setAttribute('aria-hidden', 'false'); hdr.classList.add('is-menu'); lenis && lenis.stop();
    gsap.killTweensOf([menu, cards]);
    gsap.fromTo(menu, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: RM ? 0 : 0.9, ease: 'expo.inOut' });
    gsap.fromTo(cards, { y: 0, yPercent: 40, opacity: 0, rotation: TIER ? 3 : 0 }, { yPercent: 0, opacity: 1, rotation: 0, duration: RM ? 0 : 0.9, ease: 'expo.out', stagger: 0.06, delay: RM ? 0 : 0.35 });
  }
  function closeMenu(after) {
    if (!menuOpen) { after && after(); return; }
    menuOpen = false; toggle.setAttribute('aria-expanded', 'false'); hdr.classList.remove('is-menu');
    gsap.killTweensOf(menu);
    gsap.to(menu, { clipPath: 'inset(0 0 100% 0)', duration: RM ? 0 : 0.75, ease: 'expo.inOut', onComplete() { menu.classList.remove('is-open'); menu.setAttribute('aria-hidden', 'true'); lenis && lenis.start(); after && after(); } });
  }
  if (toggle) toggle.addEventListener('click', () => (menuOpen ? closeMenu() : openMenu()));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menuOpen) closeMenu(() => toggle.focus()); });
  function jump(x) {
    const y = x <= 0 ? 0 : taleTop + ((x + PRE) * U) / SPEED, far = Math.abs(y - window.scrollY) / VH;
    if (lenis) lenis.scrollTo(y, { duration: clamp(0.9 + far * 0.22, 1, 3.4), easing: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2), force: true });
    else window.scrollTo(0, y);
  }
  document.addEventListener('click', (e) => { const a = e.target.closest('[data-jump]'); if (!a) return; e.preventDefault(); const x = +a.dataset.jump; closeMenu(() => jump(x)); });

  /* ---------- the api a story's extras() hook receives ---------- */
  const api = {
    get U() { return U; }, get VW() { return VW; }, get VH() { return VH; }, get FYU() { return FYU; }, get KX() { return KX; }, get narrow() { return narrow; }, get cam() { return cam; },
    Y, W, TIER, FX, path, mistY, layer: { land: landLy, lit: litLy, occ: occLy, words: wordsLy, foreA, foreB, far: farLy, text: textLy }, stage,
    sets: () => SETS, onFrame: (f) => frameHooks.push(f), emit, el, tl,
  };

  /* ---------- boot ---------- */
  function layout() { measure(); placeSets(); buildFar(); buildLand(); buildOcc(); buildProps(); placeText(); buildLit(); buildFore(); castSetup(); fxSize(); if (S.layout) S.layout(api); buildTimeline(); LAYERS = layers(); dirty = true; }
  if (S.extras) S.extras(api);
  layout();
  let rw = VW, rh = VH, rt = 0;
  window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { const w = stage.clientWidth, h = stage.clientHeight; if (w === rw && h === rh) { measure(); return; } rw = w; rh = h; layout(); }, 140); });
  window.addEventListener('load', () => { measure(); dirty = true; $$('img', stage).reduce((q, im) => q.then(() => (im.decode ? im.decode().catch(() => {}) : null)), Promise.resolve()); });
  gsap.ticker.add(frame);

  if (!RM) {
    gsap.from('.title__l b', { yPercent: 112, duration: TIER ? 1.4 : 1, ease: 'expo.out', stagger: TIER ? 0.16 : 0, delay: 0.2 });
    if (hero) gsap.from(hero.bob, { yPercent: 9, opacity: 0, duration: 1.6, ease: 'expo.out', delay: 0.35 });
    const k = $('.title__k'); if (k && FX.scramble) gsap.delayedCall(0.5, () => scramble(k, k.textContent));
    if (hero && FX.bob) gsap.to(hero.bob, { y: () => -U * 0.9, rotation: 0.4, duration: 3.4, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 2 });
  }
  window.__world = { get cam() { return cam; }, jump, W, SPEED, get U() { return U; }, get top() { return taleTop + PRE * U; }, pre: PRE, vertical: true, tier: S.creativity, stageMode: STAGE_MODE };
})();
