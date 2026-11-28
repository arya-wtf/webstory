/* Lakon Diponegoro
   Satu kamera turun menyusuri satu dunia yang tinggi; tidak ada potongan antarbabak.
   - cam (0..W satuan dunia) datang langsung dari scroll; 1 satuan = 1% tinggi panggung
   - setiap lapisan bergeser TEGAK sebesar cam * kedalaman; benda dengan y = N tepat di garis fokus saat cam = N
   - posisi mendatar memakai % lebar layar, jadi komposisinya sama di laptop dan HP
   - jalan berkelok (zigzag) menuruni lereng; rombongan mengikuti jalan itu dan berbalik di tiap tikungan
   - timeline GSAP yang dijeda, dengan waktu = posisi kamera, menggerakkan semua yang berubah di sepanjang jalan
   - satu lapisan multiply ("grade") mewarnai seluruh dunia menurut jam */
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
  const f2 = (n) => n.toFixed(2);

  const W = 1400, SPEED = 1;
  const body = document.body, stage = $('[data-stage]'), tale = $('[data-tale]');
  tale.style.setProperty('--len', W / SPEED);
  let U = 9, VW = 1440, VH = 900, FY = 468, FYU = 52, KX = 0.625, narrow = false, taleTop = 0, taleEnd = 0;

  /* ---------- [ENGINE] noise ---------- */
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function noise(seed) { const r = rng(seed), v = Array.from({ length: 1024 }, r); return (x) => { const i = Math.floor(x), f = x - i, a = v[i & 1023], b = v[(i + 1) & 1023]; return a + (b - a) * smooth(f); }; }
  function fbm(n) { return (x) => (n(x) + 0.5 * n(x * 2.03 + 11.7) + 0.25 * n(x * 4.01 + 29.3)) / 1.75; }

  /* ---------- [WORLD] the road: thirteen bends down the slope, then the door ---------- */
  const Y = Array.from({ length: 13 }, (_, k) => 90 + k * 100); Y.push(1392);
  const NL = Y.length - 1;
  let BX = [];
  function bends() { const a = narrow ? 27 : 30, b = narrow ? 73 : 70; BX = Y.map((_, k) => (k % 2 ? b : a)); BX[NL] = narrow ? 58 : 70; }
  // where the road is for a traveller who has come s units down it: x in % of width, y in world units
  function path(s, sx) {
    if (s <= Y[0]) { const t = smooth(clamp((s - (Y[0] - 46)) / 46, 0, 1)); return { x: lerp(sx === undefined ? BX[0] : sx, BX[0], t), y: Y[0], k: -1 }; }
    if (s >= Y[NL]) return { x: BX[NL], y: Y[NL], k: NL };
    let k = 0; while (s > Y[k + 1]) k++;
    const t = (s - Y[k]) / (Y[k + 1] - Y[k]), g = smooth(t) * 0.5 + t * 0.5;
    return { x: lerp(BX[k], BX[k + 1], g), y: s, k };
  }

  /* ---------- [ENGINE] measure ---------- */
  const layers = $$('.ly', stage).map((el) => { const d = parseFloat(el.dataset.d); el.style.setProperty('--d', d); return { el, d }; });
  const pick = (el, k) => (narrow && el.dataset[k + 'm'] !== undefined ? el.dataset[k + 'm'] : el.dataset[k]);
  function measure() {
    VW = stage.clientWidth; VH = stage.clientHeight; U = VH / 100; narrow = VW < 821;
    FYU = narrow ? 56 : 52; FY = FYU * U; KX = (U / VW) * 100;      // KX: % of width per world unit
    stage.style.setProperty('--u', U + 'px'); stage.style.setProperty('--fy', FY + 'px');
    taleTop = tale.offsetTop; taleEnd = taleTop + tale.offsetHeight - VH;
    bends();
  }

  /* ---------- [ENGINE builder + WORLD numbers] mist ridges behind everything ---------- */
  const MIST = [
    { d: 0.1, gap: 30, amp: 4.5, tilt: 3, col: '#DCCBA4' },
    { d: 0.22, gap: 38, amp: 6, tilt: 5, col: '#CFB98F' },
    { d: 0.42, gap: 50, amp: 7, tilt: 7, col: '#BF9F72' },
    { d: 0.68, gap: 66, amp: 8, tilt: 9, col: '#A88252' },
  ];
  const NM = MIST.map((m, i) => fbm(noise(41 + i * 13)));
  // top edge of ridge r in layer i, in that layer's own units from its top
  const mistY = (i, r, x) => { const m = MIST[i]; return 14 + r * m.gap + (r % 2 ? 1 : -1) * m.tilt * ((x - 50) / 50) + (NM[i](x / (16 + i * 5) + r * 7.3) - 0.5) * 2 * m.amp; };
  const MERAPI = '<path d="M40 44Q60 34 67.6 10L71.6 10Q79 34 99 44Z" fill="#CDB98F"/><path d="M68 10q-3-5 1-8 5 1 3 6 4-2 6 2-4 4-10 0Z" fill="#DCCBA4"/>';
  function buildMist() {
    const T = [0, 5, 11, 18, 26], O = [0.96, 0.62, 0.34, 0.14];
    $$('[data-mist]').forEach((svg) => {
      const i = +svg.dataset.mist, m = MIST[i], Ht = W * m.d + 100, d = ['', '', '', ''];
      for (let r = -1; 14 + r * m.gap < Ht + 30; r++) {
        const top = []; for (let x = -2; x <= 102; x += 2) top.push([x, mistY(i, r, x)]);
        const back = top.slice().reverse();
        for (let j = 0; j < 4; j++) d[j] += 'M' + top.map((p) => p[0] + ' ' + f2(p[1] + T[j])).join('L') + 'L' + back.map((p) => p[0] + ' ' + f2(p[1] + T[j + 1])).join('L') + 'Z';
      }
      svg.setAttribute('viewBox', '0 0 100 ' + f2(Ht)); svg.style.height = Ht * U + 'px';
      svg.innerHTML = (i === 0 ? MERAPI : '') + d.map((p, j) => '<path d="' + p + '" fill="' + m.col + '" fill-opacity="' + O[j] + '"/>').join('');
    });
  }

  /* ---------- [ENGINE builder] the slope: one misty ridge per leg of the road ---------- */
  let SETS = [];
  function tree(x, y, h, kind) {
    const v = FYU + y + 0.8;
    if (kind < 0.5) { // nyiur: batang melengkung, tujuh pelepah
      const tw = 0.42 * KX, cx = x + h * 0.14 * KX, cy = v - h;
      let s = 'M' + f2(x - tw) + ' ' + f2(v) + 'Q' + f2(x) + ' ' + f2(v - h * 0.5) + ' ' + f2(cx - tw * 0.6) + ' ' + f2(cy) + 'L' + f2(cx + tw * 0.6) + ' ' + f2(cy) + 'Q' + f2(x + h * 0.1 * KX) + ' ' + f2(v - h * 0.5) + ' ' + f2(x + tw) + ' ' + f2(v) + 'Z';
      [-160, -125, -90, -55, -20, 18, 198].forEach((deg) => { const a = (deg * Math.PI) / 180, len = h * 0.44; s += 'M' + f2(cx) + ' ' + f2(cy - 0.55) + 'L' + f2(cx + Math.cos(a) * len * KX) + ' ' + f2(cy + Math.sin(a) * len * 0.8) + 'L' + f2(cx) + ' ' + f2(cy + 0.65) + 'Z'; });
      return s;
    }
    const rx = h * 0.36 * KX, ry = h * 0.34, cy = v - h * 0.66, tw = 0.5 * KX;
    return 'M' + f2(x - tw) + ' ' + f2(v) + 'V' + f2(cy) + 'H' + f2(x + tw) + 'V' + f2(v) + 'Z' + 'M' + f2(x - rx) + ' ' + f2(cy) + 'A' + f2(rx) + ' ' + f2(ry) + ' 0 1 0 ' + f2(x + rx) + ' ' + f2(cy) + 'A' + f2(rx) + ' ' + f2(ry) + ' 0 1 0 ' + f2(x - rx) + ' ' + f2(cy) + 'Z';
  }
  function buildLand() {
    const svg = $('[data-land]'), Ht = W + 170, T = [0, 4.5, 10, 16, 23, 31, 40], O = [1, 0.8, 0.6, 0.42, 0.26, 0.12];
    const band = (pts, n) => {
      const back = pts.slice().reverse(); let s = '';
      for (let j = 0; j < (n || 6); j++) s += '<path fill-opacity="' + O[j] + '" d="M' + pts.map((p) => f2(p[0]) + ' ' + f2(FYU + p[1] + T[j])).join('L') + 'L' + back.map((p) => f2(p[0]) + ' ' + f2(FYU + p[1] + T[j + 1])).join('L') + 'Z"/>';
      return s;
    };
    let out = band([[-3, Y[NL]], [103, Y[NL]]]), roads = '', trees = '';
    // a shelf of rock under every building, so it never hangs over the valley on a narrow screen
    SETS.forEach((s) => {
      if (s.y >= Y[NL]) return;                 // the last building stands on the valley floor already
      const half = s.wPct / 2 + 3, left = s.x < 50, end = left ? s.x + half : s.x - half;
      out += band(left ? [[-3, s.y], [end, s.y], [end + 2.5, s.y + 5]] : [[end - 2.5, s.y + 5], [end, s.y], [103, s.y]], 3);
    });
    for (let k = 0; k < NL; k++) {
      const line = []; for (let i = 0; i <= 30; i++) { const p = path(Y[k] + ((Y[k + 1] - Y[k]) * i) / 30); line.push([p.x, p.y]); }
      line[30] = [BX[k + 1], Y[k + 1]];
      out += band([[BX[k] < 50 ? -3 : 103, Y[k]], ...line, [BX[k + 1] < 50 ? -3 : 103, Y[k + 1]]]);
      roads += '<path class="road" d="M' + line.map((p) => f2(p[0]) + ' ' + f2(FYU + p[1] + 0.9)).join('L') + '"/>';
      // trees along the leg: a few on open slopes, many in the Bagelen forest
      const r = rng(300 + k), n = k >= 8 && k <= 11 ? 9 : k === 12 ? 2 : 4;
      for (let i = 0; i < n; i++) {
        const t = 0.2 + r() * 0.62, p = path(Y[k] + (Y[k + 1] - Y[k]) * t), kind = r(), h = (k >= 8 && k <= 11 ? 9 : 6) + r() * 7;
        trees += tree(p.x + (r() - 0.5) * 6, p.y, h, k >= 8 && k <= 11 ? 0.7 + kind * 0.3 : kind);
      }
    }
    svg.setAttribute('viewBox', '0 0 100 ' + Ht); svg.style.height = Ht * U + 'px';
    svg.innerHTML = '<path fill="#3A2110" d="' + trees + '"/><g fill="#4A2C17">' + out + '</g>' + roads;
  }

  /* ---------- [WORLD] the forest wall the travellers pass behind ---------- */
  const HUTAN = { y: 932, h: 36, swap: 962 };
  function buildHutan() {
    const svg = $('[data-hutan]'), n = fbm(noise(77)); let top = 'M-2 14', bottom = '';
    for (let x = -2; x <= 102; x += 1.5) top += 'L' + x + ' ' + f2(3 + n(x / 4) * 9);
    for (let x = 102; x >= -2; x -= 1.5) bottom += 'L' + x + ' ' + f2(27 + n(x / 3 + 40) * 6 + (Math.round(x / 1.5) % 5 === 0 ? 3.4 : 0));
    svg.setAttribute('viewBox', '0 0 100 36'); svg.style.setProperty('--y', HUTAN.y); svg.style.setProperty('--h', HUTAN.h);
    // a paler row of crowns behind gives the wall some depth
    let far = 'M-2 12'; for (let x = -2; x <= 102; x += 1.5) far += 'L' + x + ' ' + f2(0.5 + n(x / 5 + 90) * 7);
    svg.innerHTML = '<path fill="#5A3A20" d="' + far + 'L102 20L-2 20Z"/><path d="' + top + bottom + 'Z"/>';
  }

  /* ---------- [WORLD] small things standing at the bends (drawn here, not rendered) ---------- */
  const PROP = {
    patok: [220, 90, '<g fill="#C9A877"><path d="M18 90V42l6-9 6 9v48ZM58 90V46l6-9 6 9v44ZM98 90V40l6-9 6 9v50ZM138 90V46l6-9 6 9v44Z"/></g><path d="M6 60h150v4H6Z" fill="#8F5F33"/><path d="M176 90 200 6l5 1-20 83Z" fill="#6E4424"/><path d="M198 8l8-8 2 14Z" fill="#D9A337"/>'],
    obor: [190, 120, '<g fill="#6E4424"><path d="M30 120V40h6v80ZM92 120V30h6v90ZM154 120V40h6v80Z"/></g><g fill="#8F5F33"><path d="M23 40h20l-4-13H27ZM85 30h20l-4-13H89ZM147 40h20l-4-13H151Z"/></g>'],
    tombak: [200, 130, '<path d="M22 130V58h7v72ZM156 130V58h7v72ZM14 62h158v7H14Z" fill="#6E4424"/><g fill="#4A2C17"><path d="M44 130 58 8h4l-10 122ZM72 130 80 4h4l-4 126ZM100 130l2-124h4l2 124ZM128 130l-6-126h4l10 126Z"/></g><g fill="#D9A337"><path d="M56 10l4-10 4 12ZM78 6l4-6 4 8ZM100 8l4-8 4 8ZM120 6l4-6 4 8Z"/></g><path d="M186 130V10h5v120Z" fill="#6E4424"/><path d="M186 14c-30 8-46 24-50 48 22-6 36-16 50-30Z" fill="#B8351F"/>'],
    meriam: [220, 110, '<path d="M40 50 190 24l5 17L46 72Z" fill="#24150C"/><path d="M186 22l14-4 6 20-14 4Z" fill="#24150C"/><path d="M22 72h104l-10 24H32Z" fill="#6E4424"/><circle cx="74" cy="84" r="24" fill="none" stroke="#4A2C17" stroke-width="7"/><path d="M74 60v48M50 84h48" stroke="#4A2C17" stroke-width="5"/><circle cx="74" cy="84" r="6" fill="#4A2C17"/><g fill="#24150C"><circle cx="150" cy="100" r="9"/><circle cx="168" cy="100" r="9"/><circle cx="159" cy="86" r="9"/></g>'],
    panji: [220, 110, '<path d="M30 110 104 8l6 4-72 98Z" fill="#6E4424"/><path d="M106 10c30 4 48 20 54 44-24-2-40-12-62-32Z" fill="#B8351F"/><path d="M106 10c10 14 26 26 50 38" fill="none" stroke="#D9A337" stroke-width="3"/><path d="M130 110l40-26 40 26Z" fill="#C9A877"/><path d="M60 110h44v-6H60Z" fill="#8F5F33"/>'],
    gubuk: [170, 140, '<path d="M32 140V92h7v48ZM130 140V92h7v48ZM78 140V96h6v44Z" fill="#4A2C17"/><path d="M22 98h126V56H22Z" fill="#8F5F33"/><path d="M4 60 85 6l81 54Z" fill="#C9A877"/><path d="M4 60 85 6l8 6-76 54Z" fill="#B98F5E"/><path d="M70 66h30v22H70Z" fill="#24150C"/><path d="M146 140 126 98h8l20 42Z" fill="#6E4424"/>'],
    bendera: [200, 150, '<path d="M150 150V6h6v144Z" fill="#6E4424"/><path d="M156 12h40v12h-40Z" fill="#B8351F"/><path d="M156 24h40v12h-40Z" fill="#F6EDD8"/><path d="M156 36h40v12h-40Z" fill="#25365C"/><path d="M4 150 60 70l56 80Z" fill="#EBDCB8"/><path d="M60 70 50 150h20Z" fill="#8F5F33"/>'],
    tenda: [300, 110, '<g fill="#EBDCB8"><path d="M0 110 50 30l50 80ZM100 110l46-70 46 70ZM196 110l50-84 50 84Z"/></g><g fill="#8F5F33"><path d="M50 30 42 110h16ZM146 40l-8 70h16ZM246 26l-8 84h16Z"/></g><path d="M246 26V2h4v24Z" fill="#6E4424"/><path d="M250 2h22l-8 8 8 8h-22Z" fill="#B8351F"/>'],
  };
  const PROPS = [[1, 'patok', 20], [3, 'obor', 18], [5, 'tombak', 19], [6, 'meriam', 21], [8, 'panji', 21], [10, 'gubuk', 17], [11, 'bendera', 18], [12, 'tenda', 27]];
  const propX = (k) => (BX[k] < 50 ? (narrow ? 15 : 13) : narrow ? 85 : 87);
  function buildProps() {
    $('[data-props]').innerHTML = PROPS.map(([k, kind, w]) => {
      const p = PROP[kind];
      return '<svg class="it prop" viewBox="0 0 ' + p[0] + ' ' + p[1] + '" style="--x:' + propX(k) + ';--y:' + Y[k] + ';--w:' + (narrow ? w * 0.8 : w) + '">' + p[2] + '</svg>';
    }).join('');
  }

  /* ---------- [ENGINE] place everything that carries data-x / data-y ---------- */
  function place() {
    SETS = $$('.set', stage).map((el) => {
      const x = +pick(el, 'x'), y = +el.dataset.y, w = +el.dataset.w, wv = narrow ? +el.dataset.wm : 200;
      el.style.setProperty('--x', x); el.style.setProperty('--y', y); el.style.setProperty('--w', w); el.style.setProperty('--wv', wv);
      return { el, name: el.dataset.set, x, y, wPct: (Math.min(w * U, (wv * VW) / 100) / VW) * 100 };
    });
    $$('.fall', stage).forEach((el) => { el.style.setProperty('--x', pick(el, 'x')); el.style.setProperty('--y', el.dataset.y); });
    // text: opposite the bend, so the road and the words never share a side
    $$('.beat', stage).forEach((el) => {
      const k = +el.dataset.level, left = BX[k] >= 50;
      el.classList.toggle('is-l', left); el.classList.toggle('is-r', !left);
      // on a phone the last block sits above the Residency's roof instead of beside it
      el.style.setProperty('--y', Y[k] - (narrow ? (k === NL ? 50 : 26) : 22));
    });
    // asides: in the pocket the road has just left
    $$('.tk', stage).forEach((el) => {
      const k = +el.dataset.leg, left = BX[k] < 50;
      el.classList.toggle('is-l', left); el.classList.toggle('is-r', !left);
      el.style.setProperty('--y', Y[k] + (narrow ? 50 : 40));
    });
    $$('[data-word]', stage).forEach((el) => el.style.setProperty('--y', el.dataset.y));
    // the fire sits exactly on the burning house
    const house = SETS.find((s) => s.name === 'tegalrejo'), fire = $('[data-fire]');
    ['--x', '--y', '--w', '--wv'].forEach((v) => fire.style.setProperty(v, house.el.style.getPropertyValue(v)));
    const ar = () => house.el.naturalWidth && fire.style.setProperty('--ar', house.el.naturalWidth / house.el.naturalHeight);
    house.el.complete ? ar() : house.el.addEventListener('load', ar, { once: true });
  }

  /* ---------- [WORLD] lamps (only after dark), cannon flashes, forts ---------- */
  function buildLights() {
    const at = (x, y, dx, dy, s) => '<i class="lamp" style="--x:' + f2(x + dx * KX) + ';--y:' + f2(y + dy) + ';--s:' + (s || 11) + '"></i>';
    const set = (n) => SETS.find((s) => s.name === n);
    let h = '';
    const sel = set('selarong'), dek = set('dekso');
    h += at(sel.x, sel.y, -7, -10, 13) + at(sel.x, sel.y, 6, -9, 13);
    h += at(dek.x, dek.y, -11, -7) + at(dek.x, dek.y, 4, -8) + at(dek.x, dek.y, 15, -6);
    const ob = propX(3), s3 = (narrow ? 0.8 : 1) * 18 / 190;
    [[33, 22], [95, 12], [157, 22]].forEach(([px, py]) => { h += at(ob, Y[3], (px - 95) * s3, -(120 - py) * s3 + 1, 10); });
    h += at(propX(10), Y[10], 0, -6.4 * (narrow ? 0.8 : 1), 12);
    $('[data-lamps]').innerHTML = h;
    // cannon on the far ridges at Gawok: flash above the light, smoke under it
    const F = [[18, 6, 2.9, 0], [52, 7, 3.7, 1.2], [80, 6, 3.3, 2.1], [36, 7, 4.3, 0.6]];
    const mk = (cls) => F.map(([x, r, dur, dl]) => '<i class="' + cls + '" style="--x:' + x + ';--y:' + f2((mistY(2, r, x) - FYU) / 0.42) + ';--dur:' + dur + 's;--dl:' + dl + 's"></i>').join('');
    $('[data-flashes]').innerHTML = mk('flash'); $('[data-smokes]').innerHTML = mk('puff');
    // the fort system: one small fort after another appears on the hills
    const fort = '<svg class="fort" viewBox="0 0 80 70" style="--x:{x};--y:{y}"><path d="M6 70V40l6-8 6 8 6-8 6 8 6-8 6 8 6-8 6 8 6-8 6 8v30Z" fill="#6E4424"/><path d="M30 70V48h20v22Z" fill="#25365C"/><path d="M56 40V4h3v36Z" fill="#4A2C17"/><path d="M59 6h16v5H59Z" fill="#B8351F"/><path d="M59 11h16v5H59Z" fill="#F6EDD8"/><path d="M59 16h16v5H59Z" fill="#25365C"/></svg>';
    $('[data-forts]').innerHTML = FORTS.map((f) => fort.replace('{x}', f.x).replace('{y}', f2((mistY(3, f.r, f.x) - FYU) / 0.68))).join('');
    FORTS.forEach((f, i) => { f.el = $('[data-forts]').children[i]; f.on = false; });
  }
  const FORTS = [{ x: 24, r: 8, at: 772 }, { x: 62, r: 8, at: 790 }, { x: 40, r: 9, at: 808 }, { x: 82, r: 9, at: 826 }, { x: 14, r: 9, at: 844 }, { x: 56, r: 10, at: 862 }, { x: 30, r: 10, at: 880 }, { x: 78, r: 10, at: 898 }];

  /* ---------- [WORLD] foreground silhouettes: fast, dark, hugging the edges ---------- */
  function buildFore() {
    const A = $('[data-fore="a"]'), B = $('[data-fore="b"]'), r = rng(9);
    [...A.querySelectorAll('.fo')].concat([...B.querySelectorAll('.fo')]).forEach((n) => n.remove());
    const add = (host, sym, x, y, h, ar, mx, cls) => {
      const s = document.createElementNS(NS, 'svg');
      s.setAttribute('class', 'fo' + (cls ? ' ' + cls : ''));
      s.style.cssText = '--x:' + x + ';--y:' + y + ';--h:' + h + ';--ar:' + ar + ';--mx:' + (mx || 1) + ';--dur:' + (4.5 + r() * 4).toFixed(1) + 's';
      s.innerHTML = '<use href="#' + sym + '"/>';
      host.appendChild(s);
    };
    // branches reach in from the side the road is NOT on, halfway down each leg
    for (let k = 0; k < NL; k++) {
      if (k >= 9) continue;
      const left = BX[k] < 50;
      add(A, 'f-dahan', left ? (narrow ? 12 : 9) : narrow ? 88 : 91, Y[k] + 52 + r() * 10, narrow ? 15 : 19 + r() * 6, 1.5, left ? 1 : -1, 'fo--sway');
    }
    [[250, 3], [330, 97], [470, 3]].forEach(([y, x]) => add(A, 'f-bambu', x, y, 120, 0.16, x > 50 ? -1 : 1, 'fo--sway'));
    [[452, 5], [560, 95]].forEach(([y, x]) => add(A, 'f-umbul', x, y, 62, 0.2, x > 50 ? -1 : 1, 'fo--sway'));
    // Bagelen: trunks close to the lens
    // (not on phones: a trunk at the edge would cover the first letters of every line)
    if (!narrow) {
      [[990, 2], [1050, 98], [1120, 3], [1190, 97]].forEach(([y, x]) => add(B, 'f-batang', x, y, 130, 0.14, x > 50 ? -1 : 1));
      [[1010, 96], [1090, 4], [1160, 95]].forEach(([y, x]) => add(A, 'f-dahan', x, y, 22, 1.5, x > 50 ? -1 : 1, 'fo--sway'));
    }
  }

  /* ---------- [ENGINE] text prep ---------- */
  const splitLetters = (el) => { el.innerHTML = [...el.textContent].map((c) => (c === ' ' ? '<i>&nbsp;</i>' : '<i>' + c + '</i>')).join(''); return $$('i', el); };
  $$('.title__l b').forEach(splitLetters);
  $$('[data-word]').forEach(splitLetters);
  $$('.beat__h, [data-coda-h]').forEach((h) => {
    const txt = h.textContent.trim(); h.setAttribute('aria-label', txt);
    h.innerHTML = txt.split(/\s+/).map((w, k) => '<span class="w" aria-hidden="true"><i style="--k:' + k + '">' + w + '</i></span>').join(' ');
  });
  $$('.beat').forEach((b) => $$('.rv', b).forEach((el, i) => el.style.setProperty('--i', i)));
  $$('[data-roll]').forEach((a) => {
    const t = a.textContent.trim(); a.setAttribute('aria-label', t);
    a.innerHTML = [...t].map((c, k) => (c === ' ' ? ' ' : '<span class="roll" aria-hidden="true"><span style="--k:' + k + '">' + c + '</span><span style="--k:' + k + '">' + c + '</span></span>')).join('');
  });
  const GL = 'ABDEGHIKLMNOPRSTUWY0123456789';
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
  const sunSet = $('[data-sun-set]'), sunRise = $('[data-sun-rise]'), lit = $('[data-lit]'), torch = $('[data-torch]');
  function buildTimeline() {
    tl.clear();
    tl.to({}, { duration: W + 2 }, 0);
    tl.fromTo('.title__l i', { y: 0, yPercent: 0 }, { y: 0, yPercent: 120, duration: 18, ease: 'power2.in', stagger: 0.9 }, 4);
    tl.fromTo('.title__k', { autoAlpha: 1 }, { autoAlpha: 0, duration: 8 }, 3);
    tl.fromTo('[data-hint]', { '--ho': 1 }, { '--ho': 0, duration: 6 }, 1);
    $$('[data-word]').forEach((w) => {
      const L = $$('i', w), a = +w.dataset.in, b = +w.dataset.out;
      tl.fromTo(L, { y: 0, yPercent: 112 }, { y: 0, yPercent: 0, duration: 18, ease: 'power3.out', stagger: 1.6 }, a);
      if (b < W) tl.fromTo(L, { yPercent: 0 }, { yPercent: 112, duration: 14, ease: 'power2.in', stagger: 1.2, immediateRender: false }, b);
    });
    // the red sun of the first evening goes down as the journey starts; a pale one comes up at the end
    tl.fromTo(sunSet, { '--sy': 24, '--so': 1, '--r': narrow ? 16 : 22 }, { '--sy': 96, duration: 200, ease: 'sine.in' }, 0)
      .fromTo(sunSet, { '--so': 1 }, { '--so': 0, duration: 30, immediateRender: false }, 190);
    tl.fromTo(sunRise, { '--sy': 112, '--so': 0, '--r': narrow ? 15 : 20 }, { '--sy': 30, '--so': 0.95, duration: 136, ease: 'sine.out' }, 1262);
    // lamps and torches: on for the two nights
    [lit, torch].forEach((el) => {
      tl.fromTo(el, { '--night': 0 }, { '--night': 1, duration: 60 }, 190)
        .fromTo(el, { '--night': 1 }, { '--night': 0, duration: 50, immediateRender: false }, 640)
        .fromTo(el, { '--night': 0 }, { '--night': 1, duration: 40, immediateRender: false }, 960)
        .fromTo(el, { '--night': 1 }, { '--night': 0, duration: 30, immediateRender: false }, 1235);
    });
  }

  /* ---------- [WORLD keyframes + ENGINE mixer] the light ---------- */
  const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const GRADE = [
    [0, '#3E1C1E', '#A84A2A'], [170, '#3A1D20', '#935034'], [262, '#2E2019', '#724A34'], [600, '#30221A', '#7A503A'],
    [650, '#6E5A56', '#C99A74'], [700, '#EAD8BC', '#FFE3BE'], [780, '#FFFFFF', '#FFFFFF'], [880, '#FFFFFF', '#FFF6E6'],
    [925, '#C9BBAA', '#D9B88C'], [955, '#7A6A5C', '#A87C56'], [1000, '#271C16', '#5E4332'], [1210, '#251B15', '#5C4232'],
    [1240, '#5A4E46', '#8A7460'], [1270, '#B9AFA2', '#D6C7AE'], [1300, '#DDD5C8', '#E6DAC4'], [1400, '#FFFFFF', '#F5EBD6'],
  ].map(([x, a, b]) => [x, hex(a), hex(b)]);
  const grade = $('[data-grade]'); let gLast = '';
  function setGrade(c) {
    let i = 1; while (i < GRADE.length - 1 && GRADE[i][0] < c) i++;
    const a = GRADE[i - 1], b = GRADE[i], t = smooth(clamp((c - a[0]) / (b[0] - a[0]), 0, 1));
    const mix = (p, q) => 'rgb(' + p.map((v, k) => Math.round(v + (q[k] - v) * t)).join(',') + ')';
    const g1 = mix(a[1], b[1]), g2 = mix(a[2], b[2]);
    if (g1 + g2 !== gLast) { gLast = g1 + g2; grade.style.setProperty('--g1', g1); grade.style.setProperty('--g2', g2); }
  }

  /* ---------- [WORLD list + ENGINE] chapters and chrome ---------- */
  const CH = [
    { x: 0, no: '01', name: 'Tegalrejo', time: 'Surup · senja' },
    { x: 250, no: '02', name: 'Selarong', time: 'Sirep bocah · malam' },
    { x: 450, no: '03', name: 'Dekso', time: 'Tengah wengi · tengah malam' },
    { x: 650, no: '04', name: 'Gawok', time: 'Byar · fajar' },
    { x: 950, no: '05', name: 'Bagelen', time: 'Lingsir wengi · lewat tengah malam' },
    { x: 1250, no: '06', name: 'Magelang', time: 'Bangun esuk · pagi' },
  ];
  const stops = $$('.route__stop'), route = $('[data-route]'), mark = $('.route__mark');
  const elNo = $('[data-ch-no]'), elName = $('[data-ch-name]');
  let chIdx = -1, themeDark = null, inCoda = null, codaTop = null, battle = null;
  function chrome(c, y) {
    let i = 0; while (i < CH.length - 1 && c >= CH[i + 1].x) i++;
    if (i !== chIdx) {
      const first = chIdx < 0; chIdx = i; const ch = CH[i];
      if (first) { elNo.textContent = ch.no; elName.textContent = ch.name; $$('[data-ch-time]').forEach((el) => (el.textContent = ch.time)); }
      else {
        gsap.fromTo(elNo, { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.6, ease: 'expo.out' }); elNo.textContent = ch.no;
        scramble(elName, ch.name); $$('[data-ch-time]').forEach((el) => scramble(el, ch.time));
      }
      stops.forEach((s, k) => { s.classList.toggle('is-past', k < i); s.classList.toggle('is-now', k === i); });
    }
    const coda = y > taleEnd + 120, top = y > taleEnd + VH - 70;
    const dark = !top && (c < 668 || (c > 945 && c < 1252));   // ink flips where the sky crosses mid-tone
    if (dark !== themeDark) { themeDark = dark; body.classList.toggle('t-dark', dark); body.classList.toggle('t-light', !dark); }
    if (coda !== inCoda) { inCoda = coda; body.classList.toggle('is-coda', coda); }
    if (top !== codaTop) { codaTop = top; body.classList.toggle('is-codatop', top); }
    const b = c > 640 && c < 800;
    if (b !== battle) { battle = b; stage.classList.toggle('is-battle', b); }
    route.style.setProperty('--p', (c / W).toFixed(4));
    mark.style.setProperty('--rot', (c * 7).toFixed(1) + 'deg');
  }

  /* ---------- [WORLD cast + ENGINE mechanics] the travellers ---------- */
  // each member walks the same road, d units behind the leader; it turns round at every bend like a wayang puppet
  const PM = {}; $$('[data-pm]').forEach((el) => (PM[el.dataset.pm] = { el, on: null, dir: 1, flip: 1, lastFlip: '' }));
  let cast = {}, phase = 0;
  function castSetup() {
    cast = narrow
      ? { rider: { h: 15.5, d: 0, sx: 18 }, laskar: { h: 9.6, d: 15, sx: 10 }, laskar2: { h: 8.6, d: 28, sx: 4 }, walker: { h: 11.5, d: 0 }, punakawan: { h: 9.6, d: 11 } }
      : { rider: { h: 20, d: 0, sx: 20 }, laskar: { h: 12.5, d: 18, sx: 12 }, laskar2: { h: 11.2, d: 34, sx: 5 }, walker: { h: 13.5, d: 0 }, punakawan: { h: 11.6, d: 17 } };
    for (const k in cast) PM[k].el.style.setProperty('--h', cast[k].h);
  }
  function party(t, dt, c, vel) {
    const going = clamp(Math.abs(vel) / 26, 0, 1);
    phase += Math.abs(vel) * dt * 0.22;
    // the second band of followers joins at Selarong and is lost at Gawok
    const k2 = smooth(clamp((c - 296) / 44, 0, 1)) * (1 - smooth(clamp((c - 716) / 50, 0, 1)));
    let lead = null;
    for (const key in cast) {
      const m = cast[key], P = PM[key], s = c - m.d;
      const foot = key === 'walker' || key === 'punakawan';
      let on = foot ? s >= HUTAN.swap : s < HUTAN.swap;
      if (key === 'laskar2') on = on && k2 > 0.01;
      if (P.on !== on) { P.on = on; P.el.classList.toggle('on', on); }
      if (!on) continue;
      const p = path(s, m.sx), dx = path(s + 1.2, m.sx).x - path(s - 1.2, m.sx).x;
      if (Math.abs(dx) > 0.03) P.dir = dx > 0 ? 1 : -1;
      P.flip += (P.dir - P.flip) * Math.min(1, dt * 9);
      const fl = (RM ? P.dir : P.flip).toFixed(2);
      if (fl !== P.lastFlip) { P.lastFlip = fl; P.el.style.setProperty('--flip', fl); }
      const ph = m.d * 0.37, bob = RM ? 0 : Math.abs(Math.sin(phase * (foot ? 1.1 : 0.85) + ph)) * (foot ? 0.9 : 0.7) * going + Math.sin(t * 1.5 + ph) * 0.1;
      const onLeg = p.k >= 0 && p.k < NL;
      const rot = RM ? 0 : P.dir * ((onLeg ? 2.5 : 0) + clamp(Math.abs(vel) * 0.04, 0, 4)) + Math.sin(phase + ph) * 1.2 * going;
      let x = (p.x / 100) * VW, y = FY + (p.y - c) * U - bob * U + tilt;
      if (key === 'laskar2') { x += (1 - k2) * 0.5 * VW * (p.x < 50 ? -1 : 1); P.el.style.setProperty('--o', k2.toFixed(2)); }   // comes from, and leaves to, the nearer edge
      P.el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) translate(-50%,-100%) rotate(' + rot.toFixed(2) + 'deg)';
      if (key === 'rider' || key === 'walker') lead = { x, y, h: m.h };
    }
    if (lead) torch.style.transform = 'translate3d(' + lead.x.toFixed(1) + 'px,' + (lead.y - lead.h * 0.5 * U).toFixed(1) + 'px,0)';
    return { going, lead };
  }

  /* ---------- [WORLD particle kinds + ENGINE loop] embers, fireflies, leaves, rain, morning dust ---------- */
  const fxC = $('[data-fx]'), ctx = fxC.getContext('2d'); let DPR = 1; const P = [], acc = { e: 0, f: 0, l: 0, r: 0, m: 0, d: 0 };
  function fxSize() { DPR = Math.min(window.devicePixelRatio || 1, 1.5); fxC.width = Math.round(VW * DPR); fxC.height = Math.round(VH * DPR); }
  const glowSprite = (() => { const s = document.createElement('canvas'); s.width = s.height = 64; const g = s.getContext('2d'), rg = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    rg.addColorStop(0, 'rgba(250,232,180,1)'); rg.addColorStop(0.18, 'rgba(217,163,55,.75)'); rg.addColorStop(0.5, 'rgba(224,83,31,.18)'); rg.addColorStop(1, 'rgba(224,83,31,0)');
    g.fillStyle = rg; g.fillRect(0, 0, 64, 64); return s; })();
  const glow = (x, y, r, a) => { ctx.globalAlpha = a; ctx.drawImage(glowSprite, x - r, y - r, r * 2, r * 2); };
  const R = Math.random;
  function emit(type, ax, ay) {
    if (P.length > (type === 'r' ? 300 : 190)) return;
    const p = { type, life: 0, ph: R() * 6.28, z: 0.5 + R() };
    if (type === 'e') { p.x = ax + (R() - 0.5) * 46 * U; p.y = ay + (R() - 0.3) * 30 * U; p.vx = -10 + R() * 30; p.vy = -(30 + R() * 80); p.max = 2.4 + R() * 3.4; p.r = (0.1 + R() * 0.2) * U; }
    else if (type === 'f') { p.x = R() * VW; p.y = R() * VH; p.vx = 0; p.vy = 0; p.max = 4 + R() * 5; p.r = (0.16 + R() * 0.12) * U; p.z = 0.5 + R() * 0.9; }
    else if (type === 'l') { p.x = R() * VW * 1.2; p.y = -20; p.vx = -(10 + R() * 40); p.vy = 30 + R() * 46; p.max = 10; p.r = (0.5 + R() * 0.5) * U; p.c = R() < 0.35 ? '#B8351F' : R() < 0.6 ? '#8F5F33' : '#24150C'; p.z = 0.8 + R(); }
    else if (type === 'r') { p.x = R() * VW * 1.25; p.y = -30 - R() * 80; p.vx = -150; p.vy = 1050 + R() * 500; p.max = 1.1; p.r = 12 + R() * 14; p.z = 0.3; }
    else if (type === 'm') { p.x = R() * VW; p.y = R() * VH; p.vx = 5 + R() * 8; p.vy = -(4 + R() * 10); p.max = 5 + R() * 5; p.r = (0.08 + R() * 0.14) * U; }
    else { p.x = ax; p.y = ay; p.vx = (R() - 0.5) * 20; p.vy = -(4 + R() * 10); p.max = 0.6 + R() * 0.5; p.r = (0.4 + R() * 0.5) * U; p.z = 1; }
    P.push(p);
  }
  function fx(dt, c, dCam, st) {
    const rate = (k, w, n, a, b) => { acc[k] += w * dt * n; while (acc[k] > 1) { acc[k]--; emit(k, a, b); } };
    const house = SETS[0];
    rate('e', bell(c, -80, 300, 70), narrow ? 22 : 36, (house.x / 100) * VW, FY + (house.y - 14 - c) * U);
    rate('f', bell(c, 250, 640, 40), narrow ? 5 : 9);
    rate('l', bell(c, 700, 940, 40), 4);
    rate('r', bell(c, 962, 1236, 26), narrow ? 90 : 170);
    rate('m', bell(c, 1250, 1500, 40), narrow ? 6 : 10);
    if (st.lead && st.going > 0.25) rate('d', st.going, 14, st.lead.x, st.lead.y);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, VW, VH);
    for (let i = P.length - 1; i >= 0; i--) {
      const p = P[i]; p.life += dt;
      if (p.life > p.max || p.y > VH + 60 || p.y < -260) { P.splice(i, 1); continue; }
      const k = p.life / p.max, fade = Math.sin(Math.PI * k);
      p.x += p.vx * dt; p.y += p.vy * dt - dCam * U * p.z;      // the world slides up as the camera goes down
      if (p.type === 'e') {
        p.x += Math.sin(p.life * 3 + p.ph) * 14 * dt;
        ctx.globalCompositeOperation = 'lighter'; glow(p.x, p.y, p.r * 3.2, fade * 0.5); ctx.globalAlpha = fade * 0.95;
        ctx.fillStyle = k < 0.5 ? '#D9A337' : '#E0531F'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (1 - k * 0.5), 0, 6.283); ctx.fill();
      } else if (p.type === 'f') {
        p.x += Math.cos(p.ph + p.life * 0.9) * 12 * dt; p.y += Math.sin(p.ph * 1.7 + p.life * 1.2) * 9 * dt;
        ctx.globalCompositeOperation = 'lighter'; glow(p.x, p.y, p.r * 7, Math.max(0, fade * (0.45 + 0.55 * Math.sin(p.life * 3.2 + p.ph))));
      } else if (p.type === 'l') {
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = Math.min(1, fade * 3) * 0.9; ctx.fillStyle = p.c;
        ctx.save(); ctx.translate(p.x + Math.sin(p.life * 2 + p.ph) * 12, p.y); ctx.rotate(p.life * 2.2 + p.ph); ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * 0.42, 0, 0, 6.283); ctx.fill(); ctx.restore();
      } else if (p.type === 'r') {
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 0.34; ctx.strokeStyle = '#EBDCB8'; ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.r * 0.14, p.y - p.r); ctx.stroke();
      } else if (p.type === 'm') {
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = fade * 0.55; ctx.fillStyle = '#D9A337'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
      } else {
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = (1 - k) * 0.24; ctx.fillStyle = '#EBDCB8'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (0.6 + k * 2.4), 0, 6.283); ctx.fill();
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
  let cam = -1, prev = 0, vel = 0, tPrev = performance.now(), lmx = 9, swLast = '', dirty = true, tilt = 0;
  const sealSpin = RM ? null : gsap.to(sealRing, { rotation: 360, duration: 26, repeat: -1, ease: 'none', transformOrigin: '50% 50%' });
  function frame() {
    const now = performance.now(), dt = Math.min(0.05, (now - tPrev) / 1000) || 0.016; tPrev = now;
    const y = window.scrollY;
    const c = clamp(((y - taleTop) * SPEED) / U, 0, W);
    const dCam = c - prev; prev = c;
    vel += (dCam / dt - vel) * Math.min(1, dt * 9);
    mx += (tmx - mx) * Math.min(1, dt * 3.5); my += (tmy - my) * Math.min(1, dt * 3.5);
    const onStage = y < taleEnd + VH;
    // on the last stretch the whole picture settles lower, so the final scene sits in the bottom half under open sky
    tilt = smooth(clamp((c - 1300) / 96, 0, 1)) * (narrow ? 15 : 21) * U;
    if (dirty || c !== cam || Math.abs(mx - lmx) > 0.0004) {
      cam = c; lmx = mx; dirty = false;
      for (let i = 0; i < layers.length; i++) {
        const L = layers[i];
        L.el.style.transform = 'translate3d(' + (-mx * L.d * 1.6 * U).toFixed(1) + 'px,' + (-c * L.d * U - my * L.d * 1.2 * U + tilt).toFixed(1) + 'px,0)';
      }
      tl.time(c);
      setGrade(c);
      chrome(c, y);
      for (let i = 0; i < FORTS.length; i++) { const f = FORTS[i], on = c >= f.at; if (f.el && on !== f.on) { f.on = on; f.el.classList.toggle('on', on); } }
    } else if (y > taleEnd) chrome(c, y);
    if (onStage) {
      const st = party(now / 1000, dt, c, vel);
      if (!RM) fx(dt, c, dCam, st);
      const sw = clamp(vel * 0.05, -7, 7).toFixed(1);
      if (sw !== swLast) { swLast = sw; textLy.style.setProperty('--sw', sw + 'deg'); }
    }
    if (sealSpin) sealSpin.timeScale(1 + Math.min(6, Math.abs(vel) * 0.06));
  }

  /* ---------- [ENGINE] reveals ---------- */
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) e.target.classList.add('is-in');
    else if (e.boundingClientRect.top > innerHeight * 0.7) e.target.classList.remove('is-in');
  }), { rootMargin: '-5% 0px -7% 0px', threshold: 0.08 });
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
  function layout() { measure(); place(); buildMist(); buildLand(); buildHutan(); buildProps(); buildLights(); buildFore(); castSetup(); fxSize(); buildTimeline(); dirty = true; }
  layout();
  let rw = VW, rh = VH, rt = 0;
  window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { const w = stage.clientWidth, h = stage.clientHeight; if (w === rw && h === rh) { measure(); return; } rw = w; rh = h; layout(); }, 140); });
  window.addEventListener('load', () => {
    measure(); dirty = true;
    $$('img', stage).reduce((q, im) => q.then(() => (im.decode ? im.decode().catch(() => {}) : null)), Promise.resolve());
  });
  gsap.ticker.add(frame);

  if (!RM) {
    gsap.from('.title__l b', { yPercent: 112, duration: 1.4, ease: 'expo.out', stagger: 0.16, delay: 0.2 });
    gsap.from('[data-bob]', { yPercent: 9, opacity: 0, duration: 1.6, ease: 'expo.out', delay: 0.35 });
    const k = $('.title__k'); gsap.delayedCall(0.5, () => scramble(k, k.dataset.scramble));
    gsap.to('[data-bob]', { y: () => -U * 0.9, rotation: 0.4, duration: 3.4, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 2 });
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
  // debug hook for scripts/shots.cjs
  window.__world = { get cam() { return cam; }, jump, W, SPEED, get U() { return U; }, get top() { return taleTop; }, vertical: true };
})();
