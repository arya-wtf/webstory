/* Pioneers of Orbit — interactions
   Mirrors the interaction set of the studied reference (see study/BREAKDOWN.md):
   masked name rise, idle loop, scroll parallax, curtain menu, giant-word reveals,
   looping card graphics + 3D flip, flooding accordion, hover outfit swap, letter roll. */
(() => {
  const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const hasGsap = typeof window.gsap !== 'undefined';
  if (!hasGsap) { document.documentElement.classList.remove('js'); return; }
  gsap.registerPlugin(ScrollTrigger);

  /* ---------- smooth scroll ---------- */
  let lenis = null;
  if (!RM && typeof window.Lenis !== 'undefined') {
    lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 0.95, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  const scrollToTarget = (target) => {
    const el = typeof target === 'string' ? $(target) : target;
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { duration: 1.4, easing: (t) => 1 - Math.pow(1 - t, 4) });
    else el.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
  };

  /* ---------- rails: sticky labels span min(viewport, section) ---------- */
  const fitRails = () => $$('.rail').forEach((r) => r.style.setProperty('--rh', Math.min(window.innerHeight, r.clientHeight) + 'px'));
  if ('ResizeObserver' in window) { const ro = new ResizeObserver(fitRails); $$('.ch').forEach((c) => ro.observe(c)); }
  window.addEventListener('resize', fitRails);
  fitRails();

  /* ---------- stars ---------- */
  const sky = $('[data-stars]');
  if (sky) {
    const frag = document.createDocumentFragment();
    const rnd = (a, b) => a + Math.random() * (b - a);
    for (let i = 0; i < 70; i++) {
      const s = document.createElement('i');
      s.className = 'star';
      s.style.cssText = `left:${rnd(0, 100).toFixed(2)}%;top:${rnd(0, 70).toFixed(2)}%;--s:${rnd(1.5, 3.6).toFixed(1)}px;--d:${rnd(2.4, 5.5).toFixed(2)}s;--dl:${rnd(-5, 0).toFixed(2)}s`;
      frag.appendChild(s);
    }
    for (let i = 0; i < 7; i++) {
      const s = document.createElement('i');
      s.className = 'star star--x';
      s.style.cssText = `left:${rnd(4, 96).toFixed(2)}%;top:${rnd(4, 60).toFixed(2)}%;--s:14px;--d:${rnd(3, 6).toFixed(2)}s;--dl:${rnd(-6, 0).toFixed(2)}s;transform:scale(${rnd(.5, 1).toFixed(2)})`;
      frag.appendChild(s);
    }
    sky.appendChild(frag);
  }

  /* ---------- call-sign scramble (the reference's glyph ribbon, as telemetry) ---------- */
  const GLYPHS = 'ABCDEFGHJKLMNPRSTUVWXYZ0123456789·/-+';
  const scramble = (el, final, dur = 900) => {
    if (RM) { el.textContent = final; return; }
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - start) / dur);
      const fixed = Math.floor(p * final.length);
      let out = '';
      for (let i = 0; i < final.length; i++) {
        const ch = final[i];
        out += (i < fixed || ch === ' ') ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0];
      }
      el.textContent = out;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const callsign = $('[data-scramble]');

  /* ---------- hero intro (timeline, not scroll triggers: it is above the fold) ---------- */
  const heroLines = $$('[data-hero-line]');
  const heroFig = $('[data-hero-fig]');
  const heroType = $('[data-hero-type]');
  const hdr = $('[data-hdr]');
  gsap.set(heroLines, { clearProps: 'transform' });
  if (RM) {
    gsap.set(heroLines, { y: 0, yPercent: 0 });
  } else {
    const intro = gsap.timeline({ defaults: { ease: 'expo.out' } });
    intro
      .fromTo(heroFig, { y: 180, opacity: 0 }, { y: 0, opacity: 1, duration: 1.6, ease: 'power4.out' }, 0.05)
      .fromTo(heroLines, { y: 0, yPercent: 105 }, { y: 0, yPercent: 0, duration: 1.25, stagger: 0.14 }, 0.25)
      .fromTo('.hdr__link', { yPercent: -120, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1, stagger: 0.07 }, 0.4)
      .fromTo('.ch--hero .rail__in span', { opacity: 0 }, { opacity: 1, duration: 1, stagger: 0.05, ease: 'power2.out' }, 0.6)
      .add(() => callsign && scramble(callsign, callsign.dataset.scramble, 1100), 0.15);
    // idle float (astronauts don't stand still)
    gsap.to('[data-bob]', { y: -12, rotation: 0.5, duration: 3.4, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 1.6 });
  }

  /* ---------- blink (the reference's character blinks on a loop) ---------- */
  const lids = $$('.lid');
  gsap.set(lids, { scaleY: 0, transformOrigin: '50% 0%' });
  const lidsSvg = $('.hero__lids');
  if (lidsSvg) lidsSvg.style.visibility = 'visible';
  if (!RM && lids.length) {
    const blink = () => {
      const tl = gsap.timeline({ onComplete: () => gsap.delayedCall(gsap.utils.random(2.2, 5.2), blink) });
      tl.to(lids, { scaleY: 1, duration: 0.07, ease: 'power1.in' }).to(lids, { scaleY: 0, duration: 0.13, ease: 'power1.out' });
      if (Math.random() < 0.3) tl.to(lids, { scaleY: 1, duration: 0.06, ease: 'power1.in' }, '+=0.08').to(lids, { scaleY: 0, duration: 0.12 });
    };
    gsap.delayedCall(2.6, blink);
  }

  /* ---------- drifting space dust (the reference's sakura petals) ---------- */
  const dust = $('[data-dust]');
  if (dust && !RM) {
    const kinds = [['spark', 'var(--paper)'], ['rock', 'var(--pink)'], ['spark', 'var(--pink)'], ['ring', 'var(--paper)'], ['sat', ''],
      ['rock', 'var(--violet)'], ['spark', 'var(--paper)'], ['rock', 'var(--paper)'], ['ring', 'var(--pink)'], ['spark', 'var(--paper)'], ['rock', 'var(--pink)']];
    const drift = (m, first) => {
      const W = dust.clientWidth, H = dust.clientHeight;
      const dir = Math.random() < 0.78 ? 1 : -1;
      const y0 = gsap.utils.random(0.06, 0.88) * H;
      const tw = gsap.fromTo(m,
        { x: dir > 0 ? -70 : W + 70, y: y0, rotation: gsap.utils.random(0, 180) },
        { x: dir > 0 ? W + 70 : -70, y: y0 + gsap.utils.random(-0.3, 0.3) * H, rotation: `+=${gsap.utils.random(200, 620) * dir}`,
          duration: gsap.utils.random(10, 19), ease: 'sine.inOut', onComplete: () => drift(m, false) });
      if (first) tw.progress(Math.random());
    };
    kinds.forEach(([k, c]) => {
      const m = document.createElement('i');
      m.className = `mote mote--${k}`;
      if (c) m.style.setProperty('--c', c);
      m.style.setProperty('--s', `${gsap.utils.random(10, 24, 1)}px`);
      dust.appendChild(m);
      drift(m, true);
    });
  }

  /* ---------- suit-up: pinned stage scrubbed by scroll (the reference's armour-on transformation) ---------- */
  const heroWrap = $('[data-hero]');
  const stage = $('[data-stage]');
  const rig = $('[data-rig]');
  const sealedImg = $('[data-sealed]');
  const lights = $('[data-lights]');
  const hud = $('[data-hud]');
  const hint = $('[data-hint]');
  const tmRows = $$('[data-tm] p');
  const ticks = $('.hud__ticks');
  if (ticks) {
    const NS0 = 'http://www.w3.org/2000/svg';
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * Math.PI * 2, r1 = i % 6 === 0 ? 398 : 412, r2 = 424;
      const l = document.createElementNS(NS0, 'line');
      l.setAttribute('x1', (500 + r1 * Math.cos(a)).toFixed(2)); l.setAttribute('y1', (500 + r1 * Math.sin(a)).toFixed(2));
      l.setAttribute('x2', (500 + r2 * Math.cos(a)).toFixed(2)); l.setAttribute('y2', (500 + r2 * Math.sin(a)).toFixed(2));
      ticks.appendChild(l);
    }
  }
  const renderTm = (k) => {
    $$('[data-tm-val]').forEach((b) => {
      const v = +b.dataset.tmVal * k, d = +(b.dataset.tmDec || 0);
      b.textContent = `${v.toFixed(d)}${b.dataset.tmFmt === '%' ? '%' : ' ' + b.dataset.tmFmt}`;
    });
  };
  const sealedWords = (on) => {
    $$('[data-tm-word]').forEach((b) => {
      if (!b.dataset.tmOff) b.dataset.tmOff = b.textContent;
      b.textContent = on ? b.dataset.tmWord : b.dataset.tmOff;
      b.parentElement.classList.toggle('is-go', on);
    });
  };
  if (!RM && heroWrap && rig) {
    // keep the helmet centre (37% down the figure) fixed while zooming, then park it mid-stage
    const S = window.innerWidth < 820 ? 1.18 : 1.16;
    const focusY = () => stage.clientHeight * 0.5 - (heroFig.offsetTop + heroFig.offsetHeight * 0.37);
    gsap.set(rig, { transformOrigin: '50% 37%' });
    let sealed = false;
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: heroWrap, start: 'top top', end: 'bottom bottom', scrub: 0.8, invalidateOnRefresh: true,
        onUpdate: (st) => {
          const now = st.progress > 0.56;
          if (now !== sealed) {
            sealed = now;
            sealedWords(now);
            if (callsign) scramble(callsign, now ? 'SUIT SEALED · GO' : callsign.dataset.scramble, 650);
          }
        },
      },
    });
    tl.to(hint, { opacity: 0, y: 14, duration: 0.06 }, 0)
      .to(rig, { scale: S, y: focusY, duration: 0.46, ease: 'power2.inOut' }, 0)
      .to('[data-erode]:nth-child(2)', { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.26 }, 0.02)
      .to('[data-erode]:nth-child(1)', { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.26 }, 0.12)
      .to(heroType, { y: -50, duration: 0.4 }, 0)
      .to('.hero__sky', { y: -90, scale: 1.12, duration: 1 }, 0)
      .fromTo(sealedImg, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.3, ease: 'power1.inOut' }, 0.28)
      .to(lights, { opacity: 1, duration: 0.06 }, 0.56)
      .to(hud, { opacity: 1, duration: 0.05 }, 0.4)
      .to('.hud__draw', { strokeDashoffset: 0, duration: 0.28, stagger: 0.04 }, 0.42)
      .fromTo('.hud__ticks line', { opacity: 0 }, { opacity: 1, duration: 0.01, stagger: 0.0035 }, 0.46)
      .fromTo('.hud__dash', { opacity: 0, strokeDashoffset: 0 }, { opacity: 0.9, strokeDashoffset: -0.35, duration: 0.6 }, 0.4)
      .fromTo('.hud__cross', { scale: 1.25, opacity: 0 }, { scale: 1, opacity: 0.7, svgOrigin: '500 500', duration: 0.18 }, 0.5)
      .to(tmRows, { opacity: 1, x: 0, duration: 0.08, stagger: 0.03 }, 0.55)
      .fromTo({ k: 0 }, { k: 0 }, { k: 1, duration: 0.22, onUpdate() { renderTm(this.targets()[0].k); } }, 0.58)
      .to({}, { duration: 0.14 }, 0.86);
    // lights keep breathing once on
    gsap.to('.hero__lights circle', { scale: 0.75, transformOrigin: '50% 50%', duration: 0.9, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    // the call sign still glitches now and then while idle at the top
    if (callsign) setInterval(() => { if (!document.hidden && !sealed && window.scrollY < 200) scramble(callsign, callsign.dataset.scramble, 700); }, 7000);
  } else {
    renderTm(1); sealedWords(false);
  }

  /* ---------- header: hide on scroll down, paper once past the hero ---------- */
  const hero = $('.ch--hero');
  let lastY = window.scrollY, menuOpen = false;
  const onScroll = () => {
    const y = window.scrollY;
    if (!menuOpen) {
      const pastHero = y > hero.offsetHeight - hdr.offsetHeight;
      hdr.classList.toggle('is-paper', pastHero);
      if (y > 160 && y > lastY + 2) hdr.classList.add('is-hidden');
      else if (y < lastY - 2 || y < 160) hdr.classList.remove('is-hidden');
    }
    lastY = y;
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- curtain menu ---------- */
  const menu = $('[data-menu]');
  const toggle = $('[data-menu-toggle]');
  const cards = $$('.menu__card', menu);
  const openMenu = () => {
    menuOpen = true;
    lenis && lenis.stop();
    menu.classList.add('is-open');
    menu.setAttribute('aria-hidden', 'false');
    hdr.classList.remove('is-hidden');
    hdr.classList.add('is-menu');
    toggle.setAttribute('aria-expanded', 'true');
    gsap.killTweensOf([menu, cards]);
    gsap.fromTo(menu, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: RM ? 0 : 0.9, ease: 'expo.inOut' });
    gsap.fromTo(cards, { yPercent: -18, opacity: 0 }, { yPercent: 0, opacity: 1, duration: RM ? 0 : 1, ease: 'expo.out', stagger: 0.08, delay: RM ? 0 : 0.35 });
    setTimeout(() => cards[0] && cards[0].focus({ preventScroll: true }), RM ? 0 : 500);
  };
  const closeMenu = (after) => {
    if (!menuOpen) { after && after(); return; }
    menuOpen = false;
    toggle.setAttribute('aria-expanded', 'false');
    hdr.classList.remove('is-menu');
    gsap.killTweensOf([menu, cards]);
    gsap.to(cards, { yPercent: -10, opacity: 0, duration: RM ? 0 : 0.35, ease: 'power2.in', stagger: 0.04 });
    gsap.to(menu, { clipPath: 'inset(0 0 100% 0)', duration: RM ? 0 : 0.8, ease: 'expo.inOut', delay: RM ? 0 : 0.15,
      onComplete: () => { menu.classList.remove('is-open'); menu.setAttribute('aria-hidden', 'true'); lenis && lenis.start(); onScroll(); after && after(); } });
  };
  toggle.addEventListener('click', () => (menuOpen ? closeMenu(() => toggle.focus()) : openMenu()));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menuOpen) closeMenu(() => toggle.focus()); });

  /* ---------- anchor scrolling ---------- */
  $$('[data-scroll]').forEach((a) => a.addEventListener('click', (e) => {
    const href = a.getAttribute('href');
    if (!href || !href.startsWith('#')) return;
    e.preventDefault();
    const go = () => scrollToTarget(href === '#top' ? document.body : href);
    a.hasAttribute('data-menu-close') ? closeMenu(go) : go();
  }));

  /* ---------- reveals ---------- */
  const rise = $$('[data-reveal="rise"]');
  if (RM) {
    gsap.set(rise, { opacity: 1, y: 0 });
  } else {
    ScrollTrigger.batch(rise, {
      start: 'top 88%', once: true,
      onEnter: (batch) => gsap.fromTo(batch, { opacity: 0, y: 36 }, { opacity: 1, y: 0, duration: 1.1, ease: 'expo.out', stagger: 0.09, overwrite: true }),
    });
  }

  // giant section words: letters rise out of their own baseline
  $$('[data-big]').forEach((el) => {
    const txt = el.textContent.trim();
    el.setAttribute('aria-label', txt);
    el.innerHTML = [...txt].map((c) => `<span class="ltr" aria-hidden="true">${c}</span>`).join('');
    const l = $$('.ltr', el);
    gsap.set(l, { clearProps: 'transform' });
    if (RM) { gsap.set(l, { y: 0, yPercent: 0 }); return; }
    gsap.fromTo(l, { y: 0, yPercent: 108 }, { y: 0, yPercent: 0, duration: 1.15, ease: 'expo.out', stagger: 0.045,
      scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
  });

  // statements: split into lines, rise line by line, then unwrap so resizes reflow normally
  const splitLines = (el) => {
    const original = el.innerHTML;
    const words = el.textContent.trim().split(/\s+/);
    el.innerHTML = words.map((w) => `<span class="w" style="display:inline-block">${w}</span>`).join(' ');
    const lines = [];
    let top = null;
    $$('.w', el).forEach((w) => {
      if (w.offsetTop !== top) { lines.push([]); top = w.offsetTop; }
      lines[lines.length - 1].push(w.textContent);
    });
    el.innerHTML = lines.map((l) => `<span class="rl"><span>${l.join(' ')}</span></span>`).join('');
    return original;
  };
  const lineEls = $$('[data-reveal="lines"]');
  const runLines = () => lineEls.forEach((el) => {
    if (RM) return;
    const original = splitLines(el);
    const spans = $$('.rl>span', el);
    gsap.set(spans, { clearProps: 'transform' });
    gsap.fromTo(spans, { y: 0, yPercent: 105 }, { y: 0, yPercent: 0, duration: 1.1, ease: 'expo.out', stagger: 0.08,
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      onComplete: () => { el.innerHTML = original; } });
  });

  // count-ups
  $$('[data-count]').forEach((el) => {
    const end = +el.dataset.count;
    if (RM) return;
    const o = { v: 0 };
    el.textContent = '0';
    gsap.to(o, { v: end, duration: 1.8, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      onUpdate: () => { el.textContent = Math.round(o.v).toLocaleString('en-US'); } });
  });

  /* ---------- training cards: looping graphics + 3D flip ---------- */
  const NS = 'http://www.w3.org/2000/svg';
  $$('.g-moons > g').forEach((g, i) => {
    const c = g.querySelector('circle');
    const svg = g.ownerSVGElement;
    let defs = svg.querySelector('defs');
    if (!defs) { defs = document.createElementNS(NS, 'defs'); svg.prepend(defs); }
    const cp = document.createElementNS(NS, 'clipPath');
    cp.id = `moonclip${i}`;
    const cc = document.createElementNS(NS, 'circle');
    ['cx', 'cy', 'r'].forEach((a) => cc.setAttribute(a, c.getAttribute(a)));
    cp.appendChild(cc);
    defs.appendChild(cp);
    g.querySelector('.g-mshadow').setAttribute('clip-path', `url(#moonclip${i})`);
  });

  const loops = new Map();
  const mk = (card, build) => { const tl = gsap.timeline({ repeat: -1, paused: RM }); build(tl, card); loops.set(card, tl); };
  $$('[data-card]').forEach((card) => {
    if ($('.g-centrifuge', card)) mk(card, (tl) => tl.to($('.g-arm', card), { rotation: 360, svgOrigin: '100 120', duration: 4.5, ease: 'none' }));
    if ($('.g-pool', card)) mk(card, (tl) => {
      tl.to($('.g-wave', card), { x: 40, duration: 1.6, ease: 'none', repeat: 2 }, 0);
      tl.to($('.g-diver', card), { y: -10, rotation: -4, svgOrigin: '100 94', duration: 1.2, ease: 'sine.inOut', yoyo: true, repeat: 3 }, 0);
      $$('.g-bubbles circle', card).forEach((b, i) => {
        tl.fromTo(b, { y: 0, opacity: 1 }, { y: -190 - i * 6, opacity: 0, duration: 2.6 + (i % 3) * 0.5, ease: 'sine.in' }, i * 0.45);
      });
    });
    if ($('.g-dock', card)) mk(card, (tl) => {
      tl.fromTo($$('.g-shadow', card), { x: -40 }, { x: 40, duration: 2.2, ease: 'sine.inOut', stagger: 0.25, yoyo: true, repeat: 1 });
    });
    if ($('.g-phases', card)) mk(card, (tl) => {
      tl.fromTo($$('.g-mshadow', card), { x: -50 }, { x: 50, duration: 3, ease: 'sine.inOut', stagger: { each: 0.22, from: 'start' } });
    });
    const tl = loops.get(card);
    const inner = $('.card__in', card);
    card.addEventListener('pointerenter', () => tl && gsap.to(tl, { timeScale: 3.2, duration: 0.6, ease: 'power2.out' }));
    card.addEventListener('pointerleave', () => tl && gsap.to(tl, { timeScale: 1, duration: 0.9, ease: 'power2.out' }));
    card.addEventListener('click', () => {
      const flipped = card.getAttribute('aria-pressed') !== 'true';
      card.setAttribute('aria-pressed', String(flipped));
      gsap.killTweensOf(inner);
      if (RM) { gsap.set(inner, { rotationY: flipped ? 180 : 0 }); return; }
      gsap.to(inner, { rotationY: flipped ? 180 : 0, duration: 1.15, ease: 'back.out(1.9)' });
      gsap.fromTo(inner, { rotationZ: 0 }, { keyframes: { rotationZ: [0, flipped ? -5 : 5, flipped ? 2 : -2, 0] }, duration: 1.1, ease: 'sine.out' });
    });
  });
  // pause loops when off-screen
  $$('[data-card]').forEach((card) => ScrollTrigger.create({ trigger: card, start: 'top bottom', end: 'bottom top',
    onToggle: (s) => { const tl = loops.get(card); if (tl && !RM) s.isActive ? tl.play() : tl.pause(); } }));
  if (!RM) gsap.from('.card', { y: 90, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.12,
    scrollTrigger: { trigger: '.deck', start: 'top 80%', once: true } });

  /* ---------- mission log accordion ---------- */
  const rows = $$('[data-acc]');
  const setRow = (row, open) => {
    const btn = $('.log__btn', row);
    const panel = $('.log__panel', row);
    btn.setAttribute('aria-expanded', String(open));
    row.classList.toggle('is-open', open);
    gsap.killTweensOf(panel);
    if (open) {
      panel.hidden = false;
      if (RM) { gsap.set(panel, { height: 'auto' }); ScrollTrigger.refresh(); return; }
      gsap.fromTo(panel, { height: 0 }, { height: 'auto', duration: 0.8, ease: 'expo.out', onComplete: () => ScrollTrigger.refresh() });
      gsap.fromTo($$('.log__grid > *', panel), { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: 'expo.out', stagger: 0.08, delay: 0.1 });
      gsap.fromTo($('img', panel), { clipPath: 'inset(0 0 100% 0)', scale: 1.06 }, { clipPath: 'inset(0 0 0% 0)', scale: 1, duration: 1.1, ease: 'expo.out', delay: 0.15 });
    } else {
      if (RM) { panel.hidden = true; ScrollTrigger.refresh(); return; }
      gsap.to(panel, { height: 0, duration: 0.55, ease: 'expo.inOut', onComplete: () => { panel.hidden = true; ScrollTrigger.refresh(); } });
    }
  };
  rows.forEach((row) => $('.log__btn', row).addEventListener('click', () => {
    const willOpen = !row.classList.contains('is-open');
    rows.forEach((r) => r !== row && r.classList.contains('is-open') && setRow(r, false));
    setRow(row, willOpen);
  }));

  // warm the log plates before anyone opens a row, so the first open never pops
  ScrollTrigger.create({ trigger: '.log', start: 'top 160%', once: true,
    onEnter: () => $$('.log img').forEach((img) => { img.loading = 'eager'; }) });

  /* ---------- crew sunbursts ---------- */
  $$('.burst').forEach((g) => {
    const n = 18, R = 150;
    let d = '';
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * Math.PI * 2, a1 = a0 + Math.PI / n;
      d += `M100 100L${(100 + R * Math.cos(a0)).toFixed(2)} ${(100 + R * Math.sin(a0)).toFixed(2)}L${(100 + R * Math.cos(a1)).toFixed(2)} ${(100 + R * Math.sin(a1)).toFixed(2)}Z`;
    }
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', d);
    p.setAttribute('fill', 'var(--pink)');
    p.setAttribute('opacity', '.85');
    g.appendChild(p);
    const c = document.createElementNS(NS, 'circle');
    c.setAttribute('cx', '100'); c.setAttribute('cy', '100'); c.setAttribute('r', '36');
    c.setAttribute('fill', 'var(--violet)');
    g.appendChild(c);
  });

  /* ---------- footer letter roll ---------- */
  $$('.roll').forEach((a) => {
    const t = a.textContent.trim();
    a.setAttribute('aria-label', t);
    a.innerHTML = [...t].map((c, i) => `<span class="l" style="--i:${i}" aria-hidden="true">${c}</span>`).join('');
  });

  /* ---------- headings lean with scroll speed, settle when you stop (reference: velocity tilt) ---------- */
  if (lenis) {
    const leaners = $$('.sh__h, .hero__name').map((el) => ({
      rot: gsap.quickTo(el, 'rotation', { duration: 0.7, ease: 'power3.out' }),
      sk: gsap.quickTo(el, 'skewX', { duration: 0.7, ease: 'power3.out' }),
    }));
    gsap.ticker.add(() => {
      const v = gsap.utils.clamp(-30, 30, lenis.velocity || 0);
      leaners.forEach((l) => { l.rot(v * -0.11); l.sk(v * -0.12); });
    });
  }

  /* ---------- more entrances (measured on the reference) ---------- */
  if (!RM) {
    // big words also tilt in as they rise
    $$('.sh__big').forEach((el) => gsap.fromTo(el, { rotation: 5, transformOrigin: '0% 100%' }, { rotation: 0, duration: 1.6, ease: 'expo.out',
      scrollTrigger: { trigger: el, start: 'top 90%', once: true } }));
    // base card swings in on a 3D hinge, the map breathes in scale
    gsap.fromTo('.base__card', { rotationY: -34, rotationX: 8, x: 140, opacity: 0, transformPerspective: 1400, transformOrigin: '100% 50%' },
      { rotationY: 0, rotationX: 0, x: 0, opacity: 1, duration: 1.5, ease: 'expo.out', scrollTrigger: { trigger: '.base', start: 'top 72%', once: true } });
    gsap.fromTo('.base__map img', { scale: 1.28 }, { scale: 1.02, ease: 'none', scrollTrigger: { trigger: '.base', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.fromTo('.base__labels li', { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.8, ease: 'expo.out', stagger: 0.07,
      scrollTrigger: { trigger: '.base', start: 'top 60%', once: true } });
    // log rows climb 120px into place
    gsap.fromTo('.log__row', { y: 120, opacity: 0 }, { y: 0, opacity: 1, duration: 1.15, ease: 'expo.out', stagger: 0.07, clearProps: 'transform',
      scrollTrigger: { trigger: '.log', start: 'top 88%', once: true } });
    // crew cards slide in from the right
    gsap.fromTo('.crew__card', { x: 240, opacity: 0 }, { x: 0, opacity: 1, duration: 1.3, ease: 'expo.out', stagger: 0.15,
      scrollTrigger: { trigger: '.crew', start: 'top 82%', once: true } });
    // biodata patch spins up from small
    gsap.fromTo('.patch', { scale: 0.6, rotation: -90 }, { scale: 1, rotation: 0, duration: 1.6, ease: 'expo.out',
      scrollTrigger: { trigger: '.bio', start: 'top 75%', once: true } });
    // footer cells rise
    gsap.fromTo('.foot__cell', { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, ease: 'expo.out', stagger: 0.1,
      scrollTrigger: { trigger: '.foot', start: 'top 92%', once: true } });
  }
  $$('.fan__rays path').forEach((p, i) => p.style.setProperty('--i', i));

  // corner badge: always turning, faster under the cursor
  const badgeSpin = gsap.to('.badge__ring', { rotation: 360, svgOrigin: '50 50', duration: 16, ease: 'none', repeat: -1, paused: RM });
  const badge = $('.badge');
  if (badge && !RM) {
    badge.addEventListener('pointerenter', () => gsap.to(badgeSpin, { timeScale: 5, duration: 0.5 }));
    badge.addEventListener('pointerleave', () => gsap.to(badgeSpin, { timeScale: 1, duration: 0.8 }));
  }

  /* ---------- refresh once fonts/images settle ---------- */
  const ready = () => { runLines(); ScrollTrigger.refresh(); };
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(ready);
  window.addEventListener('load', () => ScrollTrigger.refresh());
})();
