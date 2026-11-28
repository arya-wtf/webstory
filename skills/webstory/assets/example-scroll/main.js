/* The Iga Crossing
   One camera travels a single long world; nothing is cut into sections.
   - cam (0..W world units) comes straight from scroll, 1 unit = 1% of stage height
   - every layer slides by cam * depth; an item with x = N sits at the centre of the screen when cam = N
   - a paused GSAP timeline whose time IS the camera position scrubs everything that changes along the way
   - one multiply layer ("grade") tints the whole world by the hour */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg';
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (t) => t * t * (3 - 2 * t);
  const bell = (x, a, b, f = 30) => clamp(Math.min((x - a) / f, (b - x) / f), 0, 1);

  const W = 1400;       // camera travel in world units
  const SPEED = 1.25;   // world units panned per unit scrolled
  const SEA = [972, 1230], SEA_Y = 14.6, DECK = 15.4;
  const body = document.body;
  const stage = $('[data-stage]'), tale = $('[data-tale]');
  tale.style.setProperty('--len', W / SPEED);

  let U = 9, FX = 720, FXU = 80, VW = 1440, VH = 900, narrow = false, taleTop = 0, taleEnd = 0;

  /* ---------- [ENGINE] deterministic noise ---------- */
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function noise(seed) { const r = rng(seed), v = Array.from({ length: 1024 }, r); return (x) => { const i = Math.floor(x), f = x - i, a = v[i & 1023], b = v[(i + 1) & 1023]; return a + (b - a) * smooth(f); }; }
  function fbm(n) { return (x) => (n(x) + 0.5 * n(x * 2.03 + 11.7) + 0.25 * n(x * 4.01 + 29.3)) / 1.75; }
  function key(frames) {
    return (x) => {
      const L = frames.length;
      if (x <= frames[0][0]) return frames[0].slice(1);
      if (x >= frames[L - 1][0]) return frames[L - 1].slice(1);
      let i = 1; while (frames[i][0] < x) i++;
      const a = frames[i - 1], b = frames[i], t = smooth((x - a[0]) / (b[0] - a[0]));
      return a.slice(1).map((v, k) => v + (b[k + 1] - v) * t);
    };
  }

  /* ---------- [WORLD data + ENGINE builder] the land ---------- */
  const DEPTH = { rf: 0.1, rm: 0.34, rn: 0.55, hl: 0.78, gd: 1 };
  const FREQ = { rf: 1 / 42, rm: 1 / 30, rn: 1 / 22, hl: 1 / 17 };
  const N = { rf: fbm(noise(3)), rm: fbm(noise(11)), rn: fbm(noise(23)), hl: fbm(noise(37)), gd: fbm(noise(7)) };
  // [x, baseline from top, height] — plains at Kyoto and Sakai, the Iga mountains, the bay, the Mikawa plain
  const ENV = {
    rf: key([[0, 56, 12], [500, 54, 15], [900, 52, 17], [1120, 58, 9], [1500, 56, 13]]),
    rm: key([[0, 63, 8], [230, 65, 6], [430, 61, 12], [600, 56, 18], [830, 52, 22], [935, 61, 10], [1010, 70, 5], [1200, 70, 5], [1290, 64, 9], [1500, 63, 10]]),
    rn: key([[0, 71, 7], [230, 73, 5], [430, 70, 10], [600, 64, 16], [830, 60, 20], [935, 70, 8], [995, 78.5, 3], [1210, 78.5, 3], [1275, 72, 6], [1500, 71, 7]]),
    hl: key([[0, 78, 5], [230, 80, 3], [430, 78, 6], [600, 73, 10], [830, 70, 12], [940, 79, 5], [985, 84.2, 1.4], [1218, 84.2, 1.4], [1262, 80, 4], [1500, 79, 5]]),
  };
  const GROUND = key([[0, 16], [430, 16], [600, 20], [830, 24], [925, 18], [958, 16], [SEA[0] + 6, 3], [SEA[1] - 6, 3], [1244, 16], [1310, 16.5], [1600, 17]]);
  function gY(x) { // road height above the bottom of the stage
    const land = x < SEA[0] - 12 || x > SEA[1] + 12 ? 1 : 0;
    return GROUND(x)[0] + (N.gd(x / 23) - 0.5) * 1.7 * land;
  }
  function ridgeY(name, x) { // top edge of a ridge, measured from the top of the stage
    const e = ENV[name](x);
    return e[0] - e[1] * N[name](x * DEPTH[name] * FREQ[name] + 50);
  }
  const f2 = (n) => n.toFixed(2);
  const cedar = (s, y, w, h) => `M${f2(s - w / 2)} ${f2(y)}L${f2(s)} ${f2(y - h)}L${f2(s + w / 2)} ${f2(y)}Z`;
  const house = (s, y, w, h1, h2) => `M${f2(s - w / 2)} ${f2(y)}V${f2(y - h1)}H${f2(s - w / 2 - 0.5)}L${f2(s)} ${f2(y - h1 - h2)}L${f2(s + w / 2 + 0.5)} ${f2(y - h1)}H${f2(s + w / 2)}V${f2(y)}Z`;
  const blob = (s, y, r) => `M${f2(s - r)} ${f2(y - r * 0.8)}a${f2(r)} ${f2(r)} 0 1 0 ${f2(r * 2)} 0a${f2(r)} ${f2(r)} 0 1 0 ${f2(-r * 2)} 0Z`;
  function pagoda(s, y, k) {
    let o = '', w = 8 * k, yy = y;
    for (let i = 0; i < 5; i++) {
      const bw = w * 0.5, bh = 1.7 * k, rh = 1.1 * k;
      o += `M${f2(s - bw / 2)} ${f2(yy)}V${f2(yy - bh)}H${f2(s + bw / 2)}V${f2(yy)}Z`; yy -= bh;
      o += `M${f2(s - w / 2 - 0.6 * k)} ${f2(yy + 0.25 * k)}L${f2(s - w / 2 + 0.9 * k)} ${f2(yy - rh)}H${f2(s + w / 2 - 0.9 * k)}L${f2(s + w / 2 + 0.6 * k)} ${f2(yy + 0.25 * k)}Z`;
      yy -= rh * 0.55; w *= 0.84;
    }
    return o + `M${f2(s - 0.2 * k)} ${f2(yy)}L${f2(s)} ${f2(yy - 5 * k)}L${f2(s + 0.2 * k)} ${f2(yy)}Z`;
  }
  // forests in the mountains, rooftops in the three towns; same result at every screen size
  function decor(name) {
    const d = DEPTH[name], r = rng(name === 'hl' ? 101 : 202);
    const x0 = -FXU / d - 30, x1 = W + (VW / U - FXU) / d + 30;
    let out = '', x = -900;
    while (x < 3200) {
      const forest = bell(x, 470, 950, 60);
      const town = Math.max(bell(x, -200, 215, 30), bell(x, 255, 455, 25), bell(x, 1290, 2400, 30));
      const gap = name === 'hl' ? lerp(8, 3.1, forest) : lerp(15, 2.1, forest);
      x += (gap * (0.55 + r() * 0.9)) / d;
      const kind = r(), hgt = r(), wid = r();
      if (x < x0 || x > x1 || (x > SEA[0] - 4 && x < SEA[1] + 4)) continue;
      const s = FXU + x * d, y = ridgeY(name, x) + 0.4;
      if (name === 'hl') {
        if (town > 0.3 && kind < town * 0.82) out += house(s, y, 3.6 + wid * 4.4, 1.5 + hgt * 1.7, 1.3 + wid * 1.5);
        else if (forest > 0.1 && kind < 0.3 + forest * 0.66) out += cedar(s, y, 2 + wid * 1.7, (5 + hgt * 7) * (0.55 + forest * 0.45));
        else if (kind > 0.78) out += blob(s, y, 1.5 + wid * 1.7);
      } else if (forest > 0.15 && kind < forest) out += cedar(s, y, 1.1 + wid * 0.9, 2.4 + hgt * 3.2);
    }
    if (name === 'rn') out += pagoda(FXU + 44 * d, ridgeY('rn', 44) + 0.6, 1.5) + pagoda(FXU + 172 * d, ridgeY('rn', 172) + 0.6, 1);
    return out;
  }
  function buildLand() {
    $$('[data-ridge]').forEach((svg) => {
      const name = svg.dataset.ridge, d = DEPTH[name];
      const total = W * d + VW / U + 2, step = name === 'gd' ? 0.9 : name === 'rf' ? 1.6 : 1.1;
      let p = 'M0 101', road = '', pen = false;
      for (let s = 0; s <= total + step; s += step) {
        const x = (s - FXU) / d;
        const y = name === 'gd' ? 100 - gY(x) : ridgeY(name, x);
        p += `L${s.toFixed(1)} ${f2(y)}`;
        if (name === 'gd') {
          if (x > SEA[0] - 14 && x < SEA[1] + 14) pen = false;
          else { road += `${pen ? 'L' : 'M'}${s.toFixed(1)} ${f2(y + 1.5)}`; pen = true; }
        }
      }
      p += `L${(total + step).toFixed(1)} 101Z`;
      if (name === 'hl' || name === 'rn') p += decor(name);
      svg.setAttribute('viewBox', `0 0 ${f2(total)} 100`);
      svg.style.width = total * U + 'px';
      svg.children[0].setAttribute('d', p);
      if (name === 'gd') svg.children[1].setAttribute('d', road);
    });
  }

  /* ---------- [ENGINE, with two WORLD specials at the end] measure and place ---------- */
  const layers = $$('.ly', stage).map((el) => { const d = parseFloat(el.dataset.d); el.style.setProperty('--d', d); return { el, d }; });
  const sunSet = $('[data-sun-set]'), sunRise = $('[data-sun-rise]');
  const pick = (el, k) => (narrow && el.dataset[k + 'm'] !== undefined ? el.dataset[k + 'm'] : el.dataset[k]);
  function measure() {
    VW = stage.clientWidth; VH = stage.clientHeight; U = VH / 100; narrow = VW < 821;
    FX = VW * 0.5; FXU = FX / U;
    stage.style.setProperty('--u', U + 'px'); stage.style.setProperty('--fx', FX + 'px');
    taleTop = tale.offsetTop; taleEnd = taleTop + tale.offsetHeight - VH;
  }
  function place() {
    $$('[data-x]', stage).forEach((el) => {
      const x = +pick(el, 'x'); el.style.setProperty('--x', x);
      if (el.dataset.w) el.style.setProperty('--w', pick(el, 'w'));
      if (el.dataset.sink) el.style.setProperty('--b', f2(gY(x) - el.dataset.sink));
      else if (el.dataset.b) el.style.setProperty('--b', el.dataset.b);
    });
    $$('[data-sea]').forEach((el) => { el.style.setProperty('--x0', SEA[0]); el.style.setProperty('--sw', SEA[1] - SEA[0]); });
    const pa = $('[data-pier="a"]'), pb = $('[data-pier="b"]');
    pa.style.setProperty('--x0', SEA[0] - 16); pa.style.setProperty('--pw', 46);
    pb.style.setProperty('--x0', SEA[1] - 24); pb.style.setProperty('--pw', 40);
    // the fire sits exactly on the temple
    const temple = $('[data-set="honnoji"]'), fire = $('[data-fire]');
    fire.style.setProperty('--w', pick(temple, 'w')); fire.style.setProperty('--b', temple.style.getPropertyValue('--b'));
    const ar = () => temple.naturalWidth && fire.style.setProperty('--ar', temple.naturalWidth / temple.naturalHeight);
    temple.complete ? ar() : temple.addEventListener('load', ar, { once: true });
    // the last sun rises behind the castle
    const castle = $('[data-set="castle"]');
    sunRise.style.setProperty('--sx', FX + (+pick(castle, 'x') - W - (narrow ? 2 : 6)) * 0.92 * U + 'px');
    sunRise.style.setProperty('--r', narrow ? 40 : 54);
    sunSet.style.setProperty('--sx', narrow ? '66%' : '70%');
    sunSet.style.setProperty('--r', narrow ? 20 : 25);
  }

  /* ---------- [WORLD] foreground silhouettes ---------- */
  function buildFore() {
    const A = $('[data-fore="a"]'), B = $('[data-fore="b"]'), r = rng(77);
    const add = (host, t, x, h, ar, b, cls) => {
      const s = document.createElementNS(NS, 'svg');
      s.setAttribute('class', 'fo' + (cls ? ' ' + cls : ''));
      s.style.cssText = `--x:${f2(x)};--h:${f2(h)};--ar:${ar};--b:${b || 0};--dur:${(4.5 + r() * 4).toFixed(1)}s`;
      s.innerHTML = `<use href="#s-${t}"/>`;
      host.appendChild(s);
    };
    for (let x = -70; x < W + 130; x += 8 + r() * 19) {
      const k = r(), h = r();
      if (x > SEA[0] - 12 && x < SEA[1] + 10) continue;
      if (k < 0.74) add(A, 'grass', x, 3 + h * 4.6, 1.67, -0.6); else add(A, 'rock', x, 2.4 + h * 3, 2, -0.5);
    }
    [[150, 19], [238, 17], [818, 20], [1296, 18]].forEach(([x, h]) => add(A, 'lantern', x, h, 0.5, -0.4));
    [[304, 46], [506, 52], [1264, 46], [1356, 40]].forEach(([x, h]) => add(A, 'pine', x, h, 0.917, -1));
    // tall things pass between the text blocks, never on top of the one being read
    [732, 822, 907].forEach((x) => add(A, 'bamboo', x, 96 + r() * 16, 0.2, -2, 'fo--sway'));
    [742, 900].forEach((x) => add(B, 'bamboo', x, 118, 0.2, -4, 'fo--sway'));
    add(B, 'torii', 822, narrow ? 44 : 52, 1.067, -3);
    [[946, 13], [958, 11], [1240, 12], [1252, 14]].forEach(([x, h]) => add(A, 'reed', x, h, 0.571, -1));
    [[1002, 9], [1204, 9]].forEach(([x, h]) => add(A, 'post', x, h, 1.556, 1));
    [[420, 12], [1292, 11]].forEach(([x, h]) => add(B, 'rock', x, h, 2, -2));
    const w = document.createElement('div'); w.className = 'fwave';
    w.style.cssText = `--x0:${SEA[0] + 6};--sw:${SEA[1] - SEA[0] - 12}`; A.appendChild(w);
  }

  /* ---------- [WORLD] signal fires on the ridge ---------- */
  const SIG = [[794, 744], [852, 774], [905, 804], [960, 834], [1010, 864]].map(([x, at]) => {
    const el = document.createElement('div'); el.className = 'sig';
    el.innerHTML = '<svg viewBox="0 0 40 60"><use href="#s-flame"/></svg>';
    $('[data-signals]').appendChild(el);
    return { el, x, at, on: false };
  });
  function placeSignals() { SIG.forEach((s) => { s.el.style.setProperty('--x', s.x); s.el.style.setProperty('--y', f2(ridgeY('rm', s.x) + 0.2)); }); }

  /* ---------- [WORLD] lantern light (only shows after dark) ---------- */
  // world x at depth .92, height above the bottom
  [[818, 31], [852, 31], [838, 44], [588, 26], [616, 25], [926, 37], [948, 24]].forEach(([x, b]) => {
    const el = document.createElement('i'); el.className = 'lamp'; el.style.cssText = `--x:${x};--b:${b}`;
    $('[data-lamps]').appendChild(el);
  });

  /* ---------- [ENGINE] stars ---------- */
  (function stars() {
    const r = rng(9);
    $$('[data-stars] i').forEach((el, k) => {
      const sh = [];
      for (let i = 0; i < (k ? 70 : 110); i++) {
        const size = r() < 0.12 ? 1.1 : r() < 0.4 ? 0.6 : 0.2;
        sh.push(`${(r() * 100).toFixed(2)}vw ${(r() * 44).toFixed(2)}vh 0 ${size}px ${r() < 0.2 ? '#F7E8BC' : '#fff'}`);
      }
      el.style.boxShadow = sh.join(',');
    });
  })();

  /* ---------- [WORLD] sunrise rays ---------- */
  (function rays() {
    let d = '';
    for (let i = 0; i < 24; i++) {
      const a = (i * 15 * Math.PI) / 180, b = ((i * 15 + 5.5) * Math.PI) / 180;
      d += `M0 0L${f2(Math.cos(a) * 100)} ${f2(Math.sin(a) * 100)}L${f2(Math.cos(b) * 100)} ${f2(Math.sin(b) * 100)}Z`;
    }
    $('[data-rays]').innerHTML = `<defs><radialGradient id="rayg" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="100"><stop offset=".2" stop-color="#F0642F" stop-opacity=".56"/><stop offset="1" stop-color="#F0642F" stop-opacity="0"/></radialGradient></defs><path d="${d}" fill="url(#rayg)"/>`;
  })();

  /* ---------- [ENGINE] text prep ---------- */
  const splitLetters = (el) => { el.innerHTML = [...el.textContent].map((c) => (c === ' ' ? '<i>&nbsp;</i>' : `<i>${c}</i>`)).join(''); return $$('i', el); };
  $$('.title__l b').forEach(splitLetters);
  $$('[data-word]').forEach(splitLetters);
  $$('.beat__h, [data-coda-h]').forEach((h) => {
    const txt = h.textContent.trim();
    h.setAttribute('aria-label', txt);
    h.innerHTML = txt.split(/\s+/).map((w, k) => `<span class="w" aria-hidden="true"><i style="--k:${k}">${w}</i></span>`).join(' ');
  });
  $$('.beat').forEach((b) => $$('.rv', b).forEach((el, i) => el.style.setProperty('--i', i)));
  $$('[data-roll]').forEach((a) => {
    const t = a.textContent.trim(); a.setAttribute('aria-label', t);
    a.innerHTML = [...t].map((c, k) => (c === ' ' ? ' ' : `<span class="roll" aria-hidden="true" style="--k:${k}"><span>${c}</span><span>${c}</span></span>`)).join('');
    a.querySelectorAll('.roll > span').forEach((s) => s.style.setProperty('--k', s.parentNode.style.getPropertyValue('--k')));
  });
  const GL = 'ABCDEFGHIKLMNORSTUVXYZ0123456789';
  function scramble(el, to) {
    if (!el) return;
    if (RM) { el.textContent = to; return; }
    const n = to.length, o = { p: 0 };
    if (el._sc) el._sc.kill();
    el._sc = gsap.to(o, { p: 1, duration: Math.min(1.1, 0.3 + n * 0.02), ease: 'none',
      onUpdate() { const k = Math.floor(o.p * n); let s = to.slice(0, k); for (let i = k; i < n; i++) s += /[ ·\-–]/.test(to[i]) ? to[i] : GL[(Math.random() * GL.length) | 0]; el.textContent = s; },
      onComplete() { el.textContent = to; } });
  }

  /* ---------- [WORLD] the timeline whose time is the camera ---------- */
  const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
  function buildTimeline() {
    tl.clear();
    tl.to({}, { duration: W + 2 }, 0);
    // title erodes as the journey starts
    tl.fromTo('.title__l i', { y: 0, yPercent: 0 }, { y: 0, yPercent: 118, duration: 20, ease: 'power2.in', stagger: 1.1 }, 5);
    tl.fromTo('.title__k, .title__kj', { autoAlpha: 1 }, { autoAlpha: 0, duration: 9 }, 3);
    tl.fromTo('[data-hint]', { '--ho': 1 }, { '--ho': 0, duration: 7 }, 1);
    // place names rise from behind the mountains, then sink again
    $$('[data-word]').forEach((w) => {
      const L = $$('i', w), a = +w.dataset.in, b = +w.dataset.out;
      tl.fromTo(L, { y: 0, yPercent: 112 }, { y: 0, yPercent: 0, duration: 16, ease: 'power3.out', stagger: 2 }, a);
      if (b < W) tl.fromTo(L, { yPercent: 0 }, { yPercent: 112, duration: 14, ease: 'power2.in', stagger: 1.5, immediateRender: false }, b);
    });
    // dusk: the sun goes down behind Iga
    tl.fromTo(sunSet, { '--sy': 50, '--so': 0 }, { '--sy': 55, '--so': 1, duration: 36 }, 468)
      .fromTo(sunSet, { '--sy': 55 }, { '--sy': 92, duration: 190, ease: 'sine.in', immediateRender: false }, 504)
      .fromTo(sunSet, { '--so': 1 }, { '--so': 0, duration: 16, immediateRender: false }, 700);
    // morning: it comes back up behind the castle
    tl.fromTo(sunRise, { '--sy': 110, '--so': 1 }, { '--sy': narrow ? 50 : 46, duration: 168, ease: 'sine.out' }, 1226)
      .fromTo(sunRise, { '--ro': 0 }, { '--ro': 1, duration: 80 }, 1310);
    // stars, a two-day-old moon, lantern light
    const st = $('[data-stars]'), moon = $('[data-moon]'), lit = $('[data-lamps]');
    tl.fromTo(st, { '--o': 0.85 }, { '--o': 0, duration: 60 }, 196)
      .fromTo(st, { '--o': 0 }, { '--o': 1, duration: 56, immediateRender: false }, 688)
      .fromTo(st, { '--o': 1 }, { '--o': 0, duration: 80, immediateRender: false }, 1150);
    tl.fromTo(moon, { '--mo': 0 }, { '--mo': 1, duration: 30 }, 700).fromTo(moon, { '--mo': 1 }, { '--mo': 0, duration: 46, immediateRender: false }, 812);
    tl.fromTo(lit, { '--night': 0 }, { '--night': 1, duration: 50 }, 690).fromTo(lit, { '--night': 1 }, { '--night': 0, duration: 60, immediateRender: false }, 1165);
    // crows overtake the camera on the way south
    tl.fromTo('[data-crows]', { '--cx': '-34vw', '--cy': '6vh', '--co': 1 }, { '--cx': '112vw', '--cy': '-7vh', duration: 200 }, 118);
  }

  /* ---------- [WORLD keyframes + ENGINE mixer] the light ---------- */
  const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const GRADE = [
    [0, '#2C2450', '#8A4350'], [150, '#3A2B58', '#A8553F'], [232, '#8F82AA', '#F2B78E'], [286, '#FFFFFF', '#FFFFFF'],
    [470, '#FFFFFF', '#FFF3DE'], [560, '#F8CDA6', '#FF9C66'], [650, '#8370AC', '#EA8660'], [722, '#1D2559', '#44529A'],
    [940, '#19214F', '#3D4C90'], [1012, '#1F3662', '#3F6D8F'], [1178, '#5F71A6', '#F0A87C'], [1258, '#FFE9CB', '#FFCB93'], [1356, '#FFFFFF', '#FFF0D8'],
  ].map(([x, a, b]) => [x, hex(a), hex(b)]);
  const grade = $('[data-grade]'); let gLast = '';
  function setGrade(c) {
    let i = 1; while (i < GRADE.length - 1 && GRADE[i][0] < c) i++;
    const a = GRADE[i - 1], b = GRADE[i], t = smooth(clamp((c - a[0]) / (b[0] - a[0]), 0, 1));
    const mix = (p, q) => `rgb(${p.map((v, k) => Math.round(v + (q[k] - v) * t)).join(',')})`;
    const g1 = mix(a[1], b[1]), g2 = mix(a[2], b[2]);
    if (g1 + g2 !== gLast) { gLast = g1 + g2; grade.style.setProperty('--g1', g1); grade.style.setProperty('--g2', g2); }
  }

  /* ---------- [WORLD list + ENGINE] chapters and chrome ---------- */
  const CH = [
    { x: 0, no: '01', name: 'Honnō-ji', kj: '本能寺', time: 'Day 1 · Hour of the Tiger' },
    { x: 236, no: '02', name: 'Sakai', kj: '堺', time: 'Day 1 · Hour of the Horse' },
    { x: 482, no: '03', name: 'Iga', kj: '伊賀', time: 'Day 1 · Hour of the Rooster' },
    { x: 724, no: '04', name: 'Otogi Pass', kj: '御斎峠', time: 'Day 2 · Hour of the Rat' },
    { x: 966, no: '05', name: 'Shiroko', kj: '白子', time: 'Day 3 · Hour of the Tiger' },
    { x: 1198, no: '06', name: 'Okazaki', kj: '岡崎', time: 'Day 3 · Hour of the Hare' },
  ];
  const stops = $$('.route__stop'), route = $('[data-route]'), mark = $('[data-route-mark]');
  const elNo = $('[data-ch-no]'), elName = $('[data-ch-name]'), elKj = $('[data-ch-kj]');
  let chIdx = -1, themeDark = null, inCoda = null, codaTop = null;
  function chrome(c, y) {
    let i = 0; while (i < CH.length - 1 && c >= CH[i + 1].x) i++;
    if (i !== chIdx) {
      const first = chIdx < 0; chIdx = i; const ch = CH[i];
      if (first) { elNo.textContent = ch.no; elName.textContent = ch.name; $$('[data-ch-time]').forEach((el) => (el.textContent = ch.time)); }
      else {
        gsap.fromTo(elNo, { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.6, ease: 'expo.out' }); elNo.textContent = ch.no;
        scramble(elName, ch.name); $$('[data-ch-time]').forEach((el) => scramble(el, ch.time));
        gsap.fromTo(elKj, { opacity: 0, y: -10 }, { opacity: 1, y: 0, duration: 0.7, ease: 'expo.out' });
      }
      elKj.textContent = ch.kj;
      stops.forEach((s, k) => { s.classList.toggle('is-past', k < i); s.classList.toggle('is-now', k === i); });
    }
    const coda = y > taleEnd + 120, top = y > taleEnd + VH - 70;
    const dark = !top && (c < 205 || (c > 668 && c < 1150));   // flip the ink where the sky crosses mid-grey
    if (dark !== themeDark) { themeDark = dark; body.classList.toggle('t-dark', dark); body.classList.toggle('t-light', !dark); }
    if (coda !== inCoda) { inCoda = coda; body.classList.toggle('is-coda', coda); }
    if (top !== codaTop) { codaTop = top; body.classList.toggle('is-codatop', top); }
    route.style.setProperty('--p', (c / W).toFixed(4));
    mark.style.setProperty('--rot', (c * 9).toFixed(1) + 'deg');
  }

  /* ---------- [WORLD cast + ENGINE mechanics] the travellers ---------- */
  const PM = {}; $$('[data-pm]').forEach((el) => (PM[el.dataset.pm] = { el, on: null }));
  const OCC = $$('[data-occ]').map((el) => +el.dataset.x);
  let cast = {}, SWAP = [0, 0, 0], phase = 0;
  function castSetup() {
    cast = narrow
      ? { hanzo: { off: 4, h: 11.5 }, horse: { off: -14, h: 19.5 }, band: { off: 13, h: 10.5, from: 34 }, boat: { off: -6, h: 26 } }
      : { hanzo: { off: -13, h: 13.5 }, horse: { off: -35, h: 23 }, band: { off: -65, h: 13, from: -60 }, boat: { off: -25, h: 31 } };
    for (const k in cast) PM[k].el.style.setProperty('--h', cast[k].h);
    const pc = (cast.hanzo.off + cast.horse.off) / 2;
    SWAP = OCC.map((xo) => xo - pc / 1.08);   // the moment each occluder is exactly over the travellers
  }
  const show = (k, v) => { const m = PM[k]; if (m.on !== v) { m.on = v; m.el.classList.toggle('on', v); } };
  function party(t, dt, c, vel) {
    const mode = c < SWAP[0] ? 0 : c < SWAP[1] ? 1 : c < SWAP[2] ? 2 : 1;
    const going = clamp(Math.abs(vel) / 28, 0, 1);
    phase += Math.abs(vel) * dt * 0.21;
    const bandK = smooth(clamp((c - 646) / 44, 0, 1)) * (1 - smooth(clamp((c - 942) / 36, 0, 1)));
    show('hanzo', mode === 1); show('horse', mode === 1); show('boat', mode === 2); show('band', mode === 1 && bandK > 0.01 && c < 990);
    const lean = RM ? 0 : clamp(vel * 0.05, -4, 7);
    const foot = (k, ph, amp, freq, extra) => {
      const m = cast[k], off = m.off + (extra || 0), x = c + off;
      const gy = Math.max(gY(x), x > SEA[0] - 20 && x < SEA[1] + 20 ? DECK : 0);
      const slope = (gY(x + 1.6) - gY(x - 1.6)) / 3.2;
      const bob = RM ? 0 : Math.abs(Math.sin(phase * freq + ph)) * amp * going + Math.sin(t * 1.5 + ph) * 0.12;
      const rot = lean - Math.atan(slope) * 28 * (gy > DECK + 0.2 ? 1 : 0) + (RM ? 0 : Math.sin(phase * freq + ph) * 1.6 * going);
      PM[k].el.style.transform = `translate3d(${(FX + off * U).toFixed(1)}px,${(-(gy - 0.5 + bob) * U).toFixed(1)}px,0) translateX(-50%) rotate(${rot.toFixed(2)}deg)`;
    };
    if (mode === 1) {
      foot('hanzo', 0, 1.1, 1, 0); foot('horse', 1.3, 0.8, 0.8, 0);
      if (PM.band.on) foot('band', 2.4, 1, 1.1, (1 - bandK) * cast.band.from);
    } else if (mode === 2) {
      const m = cast.boat, rock = RM ? 0 : Math.sin(t * 0.9) * 2.2 + clamp(vel * 0.03, -3, 3), heave = RM ? 0 : Math.sin(t * 1.25) * 0.55;
      PM.boat.el.style.transform = `translate3d(${(FX + m.off * U).toFixed(1)}px,${(-(SEA_Y - 3.6 + heave) * U).toFixed(1)}px,0) translateX(-50%) rotate(${rock.toFixed(2)}deg)`;
    }
    return { mode, going };
  }

  /* ---------- [WORLD particle kinds + ENGINE loop] embers, leaves, fireflies, sea-glitter, dust ---------- */
  const fxC = $('[data-fx]'), ctx = fxC.getContext('2d'); let DPR = 1; const P = [], acc = { e: 0, l: 0, f: 0, s: 0, m: 0, d: 0 };
  function fxSize() { DPR = Math.min(window.devicePixelRatio || 1, 1.5); fxC.width = Math.round(VW * DPR); fxC.height = Math.round(VH * DPR); }
  // one soft glow, drawn once and stamped for every firefly and ember
  const glowSprite = (() => { const s = document.createElement('canvas'); s.width = s.height = 64; const g = s.getContext('2d'), rg = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    rg.addColorStop(0, 'rgba(247,232,188,1)'); rg.addColorStop(0.18, 'rgba(242,181,68,.75)'); rg.addColorStop(0.5, 'rgba(240,100,47,.18)'); rg.addColorStop(1, 'rgba(240,100,47,0)');
    g.fillStyle = rg; g.fillRect(0, 0, 64, 64); return s; })();
  const glow = (x, y, r, a) => { ctx.globalAlpha = a; ctx.drawImage(glowSprite, x - r, y - r, r * 2, r * 2); };
  const R = Math.random;
  function emit(type, ax, ay) {
    if (P.length > 180) return;
    const p = { type, life: 0, ph: R() * 6.28, z: 0.5 + R() };
    if (type === 'e') { p.x = ax + (R() - 0.5) * 60 * U; p.y = VH * (0.42 + R() * 0.44); p.vx = -6 + R() * 34; p.vy = -(24 + R() * 66); p.max = 2.4 + R() * 3.2; p.r = (0.1 + R() * 0.2) * U; }
    else if (type === 'l') { p.x = R() * VW * 1.3; p.y = -20; p.vx = -(14 + R() * 44); p.vy = 26 + R() * 40; p.max = 9; p.r = (0.5 + R() * 0.5) * U; p.c = R() < 0.4 ? '#F0642F' : '#141938'; p.z = 0.8 + R(); }
    else if (type === 'f') { p.x = R() * VW; p.y = VH * (0.4 + R() * 0.42); p.vx = 0; p.vy = 0; p.max = 4 + R() * 5; p.r = (0.16 + R() * 0.12) * U; p.z = 0.5 + R() * 0.9; }
    else if (type === 's') { p.x = R() * VW; p.y = VH - (SEA_Y - 1 - R() * R() * 9) * U; p.vx = 0; p.vy = 0; p.max = 0.5 + R() * 0.9; p.r = (0.25 + R() * 0.4) * U; p.z = 1; }
    else if (type === 'm') { p.x = R() * VW; p.y = VH * (0.25 + R() * 0.7); p.vx = 4 + R() * 8; p.vy = -(5 + R() * 12); p.max = 5 + R() * 5; p.r = (0.08 + R() * 0.14) * U; }
    else { p.x = ax; p.y = ay; p.vx = -(6 + R() * 16); p.vy = -(4 + R() * 10); p.max = 0.6 + R() * 0.5; p.r = (0.4 + R() * 0.5) * U; p.z = 1; }
    P.push(p);
  }
  function fx(dt, c, dCam, st) {
    const fireX = FX + (84 - c) * 0.92 * U;
    const rate = (k, w, n, a, b) => { acc[k] += w * dt * n; while (acc[k] > 1) { acc[k]--; emit(k, a, b); } };
    rate('e', bell(c, -80, 262, 70), narrow ? 20 : 34, fireX);
    rate('l', bell(c, 470, 716, 40), 5);
    rate('f', bell(c, 716, 972, 40), narrow ? 5 : 9);
    rate('s', bell(c, 990, 1224, 16), narrow ? 9 : 18);
    rate('m', bell(c, 1238, 1500, 50), narrow ? 6 : 10);
    if (st.mode === 1 && st.going > 0.25) rate('d', st.going, 16, FX + (cast.hanzo.off - 3 + R() * (cast.horse.off - cast.hanzo.off)) * U, VH - (gY(c + cast.hanzo.off) + 0.4) * U);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, VW, VH);
    for (let i = P.length - 1; i >= 0; i--) {
      const p = P[i]; p.life += dt;
      if (p.life > p.max || p.x < -80 || p.x > VW + 400) { P.splice(i, 1); continue; }
      const k = p.life / p.max, fade = Math.sin(Math.PI * k);
      p.x += p.vx * dt - dCam * U * p.z; p.y += p.vy * dt;
      if (p.type === 'e') {
        p.x += Math.sin(p.life * 3 + p.ph) * 14 * dt;
        ctx.globalCompositeOperation = 'lighter'; glow(p.x, p.y, p.r * 3.2, fade * 0.5); ctx.globalAlpha = fade * 0.95;
        ctx.fillStyle = k < 0.5 ? '#F2B544' : '#F0642F'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (1 - k * 0.5), 0, 6.283); ctx.fill();
      } else if (p.type === 'l') {
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = Math.min(1, fade * 3) * 0.9; ctx.fillStyle = p.c;
        ctx.save(); ctx.translate(p.x + Math.sin(p.life * 2 + p.ph) * 12, p.y); ctx.rotate(p.life * 2.2 + p.ph); ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * 0.42, 0, 0, 6.283); ctx.fill(); ctx.restore();
      } else if (p.type === 'f') {
        p.x += Math.cos(p.ph + p.life * 0.9) * 12 * dt; p.y += Math.sin(p.ph * 1.7 + p.life * 1.2) * 9 * dt;
        const a = fade * (0.45 + 0.55 * Math.sin(p.life * 3.2 + p.ph));
        ctx.globalCompositeOperation = 'lighter'; glow(p.x, p.y, p.r * 7, Math.max(0, a));
      } else if (p.type === 's') {
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = fade * 0.9; ctx.fillStyle = '#F7E8BC';
        ctx.fillRect(p.x - p.r, p.y - 0.6, p.r * 2, 1.2); ctx.fillRect(p.x - 0.6, p.y - p.r * 0.5, 1.2, p.r);
      } else if (p.type === 'm') {
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = fade * 0.6; ctx.fillStyle = '#F2B544'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
      } else {
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = (1 - k) * 0.26; ctx.fillStyle = '#F3EBDD'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (0.6 + k * 2.4), 0, 6.283); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  /* ---------- [ENGINE] scroll, pointer, frame ---------- */
  let lenis = null;
  if (!RM && window.Lenis) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  let tmx = 0, tmy = 0, mx = 0, my = 0;
  if (!RM && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    window.addEventListener('pointermove', (e) => { tmx = e.clientX / innerWidth - 0.5; tmy = e.clientY / innerHeight - 0.5; }, { passive: true });
  }
  const textLy = $('[data-text]'), sealRing = $('.seal__ring');
  let cam = -1, prev = 0, vel = 0, tPrev = performance.now(), lmx = 9, swLast = '', dirty = true;
  const sealSpin = RM ? null : gsap.to(sealRing, { rotation: 360, duration: 26, repeat: -1, ease: 'none', transformOrigin: '50% 50%' });
  function frame() {
    const now = performance.now(), dt = Math.min(0.05, (now - tPrev) / 1000) || 0.016; tPrev = now;
    const y = window.scrollY;
    const c = clamp(((y - taleTop) * SPEED) / U, 0, W);
    const dCam = c - prev; prev = c;
    vel += (dCam / dt - vel) * Math.min(1, dt * 9);
    mx += (tmx - mx) * Math.min(1, dt * 3.5); my += (tmy - my) * Math.min(1, dt * 3.5);
    const onStage = y < taleEnd + VH;
    if (dirty || c !== cam || Math.abs(mx - lmx) > 0.0004) {
      cam = c; lmx = mx; dirty = false;
      for (let i = 0; i < layers.length; i++) {
        const L = layers[i];
        L.el.style.transform = `translate3d(${(-c * L.d * U - mx * L.d * 2.2 * U).toFixed(1)}px,${(-my * L.d * 0.9 * U).toFixed(1)}px,0)`;
      }
      tl.time(c);
      setGrade(c);
      chrome(c, y);
      for (let i = 0; i < SIG.length; i++) { const s = SIG[i], on = c >= s.at && c < 1000; if (on !== s.on) { s.on = on; s.el.classList.toggle('on', on); } }
    } else if (y > taleEnd) chrome(c, y);
    if (onStage) {
      const st = party(now / 1000, dt, c, vel);
      if (!RM) fx(dt, c, dCam, st);
      const sw = clamp(vel * 0.06, -8, 8).toFixed(1);
      if (sw !== swLast) { swLast = sw; textLy.style.setProperty('--sw', sw + 'deg'); }
    }
    if (sealSpin) sealSpin.timeScale(1 + Math.min(6, Math.abs(vel) * 0.06));
  }

  /* ---------- [ENGINE] reveals ---------- */
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) e.target.classList.add('is-in');
    else if (e.boundingClientRect.left > innerWidth * 0.6) e.target.classList.remove('is-in');
  }), { rootMargin: '0px -7% 0px -7%', threshold: 0.1 });
  $$('.beat, .tk').forEach((el) => io.observe(el));
  const io2 = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add('is-in')), { threshold: 0.4 });
  $$('[data-coda-h]').forEach((el) => io2.observe(el));
  $$('.tk').forEach((b) => b.addEventListener('click', () => { const f = b.classList.toggle('is-flipped'); b.setAttribute('aria-pressed', f); }));

  /* ---------- [ENGINE] menu and jumps ---------- */
  const menu = $('[data-menu]'), toggle = $('[data-menu-toggle]'), hdr = $('[data-hdr]'), cards = $$('.menu__card');
  let menuOpen = false;
  function openMenu() {
    menuOpen = true; toggle.setAttribute('aria-expanded', 'true'); menu.classList.add('is-open'); menu.setAttribute('aria-hidden', 'false'); hdr.classList.add('is-menu');
    lenis && lenis.stop();
    gsap.killTweensOf([menu, cards]);
    gsap.fromTo(menu, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: RM ? 0 : 0.9, ease: 'expo.inOut' });
    gsap.fromTo(cards, { y: 0, yPercent: 40, opacity: 0, rotation: 3 }, { yPercent: 0, opacity: 1, rotation: 0, duration: RM ? 0 : 0.9, ease: 'expo.out', stagger: 0.06, delay: RM ? 0 : 0.35 });
  }
  function closeMenu(after) {
    if (!menuOpen) { after && after(); return; }
    menuOpen = false; toggle.setAttribute('aria-expanded', 'false'); hdr.classList.remove('is-menu');
    gsap.killTweensOf([menu, cards]);
    gsap.to(menu, { clipPath: 'inset(0 0 100% 0)', duration: RM ? 0 : 0.75, ease: 'expo.inOut',
      onComplete() { menu.classList.remove('is-open'); menu.setAttribute('aria-hidden', 'true'); lenis && lenis.start(); after && after(); } });
  }
  toggle.addEventListener('click', () => (menuOpen ? closeMenu() : openMenu()));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menuOpen) closeMenu(() => toggle.focus()); });
  function jump(x) {
    const y = x <= 0 ? 0 : taleTop + (x * U) / SPEED;
    const far = Math.abs(y - window.scrollY) / VH;
    if (lenis) lenis.scrollTo(y, { duration: clamp(0.9 + far * 0.22, 1, 3.4), easing: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2), force: true });
    else window.scrollTo(0, y);
  }
  $$('[data-jump]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); const x = +a.dataset.jump; closeMenu(() => jump(x)); }));

  /* ---------- [ENGINE] boot ---------- */
  function layout() { measure(); place(); buildLand(); placeSignals(); castSetup(); fxSize(); buildTimeline(); dirty = true; }
  layout(); buildFore();
  let rw = VW, rh = VH, rt = 0;
  window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { const w = stage.clientWidth, h = stage.clientHeight; if (w === rw && h === rh) { measure(); return; } rw = w; rh = h; layout(); }, 140); });
  window.addEventListener('load', () => {
    measure(); dirty = true;
    // decode every scene ahead of time so nothing hitches when it first slides in
    $$('img', stage).reduce((q, im) => q.then(() => (im.decode ? im.decode().catch(() => {}) : null)), Promise.resolve());
  });
  gsap.ticker.add(frame);

  // opening: the title and the man arrive, then it is the reader's move
  if (!RM) {
    gsap.from('.title__l b', { yPercent: 112, duration: 1.4, ease: 'expo.out', stagger: 0.14, delay: 0.2 });
    gsap.from('[data-bob]', { yPercent: 9, opacity: 0, duration: 1.6, ease: 'expo.out', delay: 0.35 });
    gsap.from('.title__kj', { opacity: 0, x: 20, duration: 1.2, ease: 'expo.out', delay: 0.9 });
    const k = $('.title__k'); const txt = k.dataset.scramble; gsap.delayedCall(0.5, () => scramble(k, txt));
    gsap.to('[data-bob]', { y: () => -U * 0.9, rotation: 0.5, duration: 3.4, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 2 });
  }
  // he blinks
  if (!RM) {
    gsap.set('.lid', { scaleY: 0, transformOrigin: '50% 0%' });
    gsap.set('.hero__lids', { visibility: 'visible' });
    (function blink() {
      const t = gsap.timeline({ delay: 2.2 + Math.random() * 3.4, onComplete: blink });
      t.to('.lid', { scaleY: 1, duration: 0.07, ease: 'power2.in' }).to('.lid', { scaleY: 0, duration: 0.14, ease: 'power2.out' }, '+=0.05');
      if (Math.random() < 0.3) t.to('.lid', { scaleY: 1, duration: 0.06, ease: 'power2.in' }, '+=0.12').to('.lid', { scaleY: 0, duration: 0.13, ease: 'power2.out' }, '+=0.04');
    })();
  }
  // debug hook: scripts/shots.cjs uses it to stop the camera at exact positions
  window.__world = { get cam() { return cam; }, jump, W, SPEED, get U() { return U; }, get top() { return taleTop; } };
})();
