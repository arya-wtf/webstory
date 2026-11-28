/* Topeng Jalak — intake: creativity high · depth 5 chapters · development on (rising) · style cyberpunk · vertical
   Seorang kurir ojek turun menembus kota vertikal; sabuk misterius membuatnya makin berzirah di setiap babak. */
window.STORY = {
  creativity: 'high',
  development: true,
  levels: 11,
  bend: { a: 30, b: 70, am: 27, bm: 73, last: 76, lastm: 66 },
  light: 'neon',
  torch: true,
  ui: { hint: 'Gulir untuk berubah', turn: 'Balik' },
  burstColor: 'rgba(25,227,255,1)',
  dustColor: 'rgba(25,227,255,1)',
  markSvg: '<svg viewBox="0 0 100 100"><path d="M50 4 62 38 96 50 62 62 50 96 38 62 4 50 38 38Z"/></svg>',

  chapters: [
    { at: 0, name: 'Atap Menara 9', time: '23.00 · Atap', menu: '23.00 · paket terakhir' },
    { at: 262, name: 'Jalan Layang', time: '23.20 · Jalan layang', menu: '23.20 · turun' },
    { at: 462, name: 'Pasar Malam', time: '23.40 · Pasar', menu: '23.40 · zirah baja' },
    { at: 662, name: 'Lab Gagak', time: '00.10 · Lab', menu: '00.10 · retak' },
    { at: 862, name: 'Reaktor', time: '00.30 · Dasar kota', menu: '00.30 · sayap' },
  ],

  far: { kind: 'skyline', windows: true, colors: ['#1C2250', '#161B42', '#111533', '#0C1026'] },
  land: { decor(k) { return k >= 8 ? { n: 3, kinds: ['post', 'mast'], h: [6, 12] } : { n: 4, kinds: ['mast', 'post', 'post'], h: [6, 14] }; } },

  sets: [
    { name: 'atap', img: 'img/atap.webp', level: 0, x: 17, xm: 26, w: 50, wm: 52 },
    { name: 'jalur', img: 'img/jalur.webp', level: 3, x: 84, xm: 75, w: 48, wm: 50 },
    { name: 'pasar', img: 'img/pasar.webp', level: 4, x: 16, xm: 26, w: 50, wm: 52 },
    { name: 'gagak', img: 'img/gagak.webp', level: 5, x: 87, xm: 78, w: 34, wm: 42 },
    { name: 'lab', img: 'img/lab.webp', level: 7, x: 84, xm: 75, w: 48, wm: 50 },
    { name: 'reaktor', img: 'img/reaktor.webp', level: 10, x: 52, xm: 44, w: 54, wm: 72 },
  ],
  lamps: [
    { set: 'atap', dx: 4, dy: -24, s: 26, color: 'rgba(255,46,136,.55)', always: true },
    { set: 'pasar', dx: -10, dy: -16, s: 18, color: 'rgba(245,230,99,.5)', always: true },
    { set: 'pasar', dx: 12, dy: -16, s: 18, color: 'rgba(255,46,136,.5)', always: true },
    { set: 'lab', dx: 0, dy: -20, s: 30, color: 'rgba(255,46,136,.45)', always: true },
    { set: 'reaktor', dx: 0, dy: -26, s: 60, color: 'rgba(25,227,255,.55)', always: true },
  ],

  beats: [
    { level: 0, ch: 0, h: 'Sepuluh menit sebelumnya.', p: 'Raka, kurir ojek di Kota Bawah, mengantar paket terakhir ke atap Menara 9. Kotaknya tanpa nama pengirim, dan terlalu berat untuk ukurannya.' },
    { level: 1, h: 'Isinya sebuah sabuk.', p: 'Gespernya menyala biru saat disentuh. Lalu pintu atap didobrak: pasukan bertopeng gagak datang menagih kotak itu. Raka memasang sabuknya, dan berubah.' },
    { level: 2, ch: 1, h: 'Satu-satunya jalan: turun.', p: 'Sindikat Gagak menguasai semua lift dan tangga. Jalan yang tersisa adalah jalan layang yang melilit menara-menara, turun sampai ke dasar kota.' },
    { level: 3, h: 'Suara di dalam helm.', p: 'Sabuk itu bicara. Namanya Jalak, katanya, dan ia dibuat untuk satu tugas: mematikan reaktor curian yang menyedot listrik seluruh Kota Bawah.' },
    { level: 4, ch: 2, h: 'Pasar yang tak pernah tutup.', p: 'Di teras tengah kota, pedagang membuka lapak di bawah lampion neon. Mereka mengenali kurir langganannya, dan menyingkir memberinya jalan.' },
    { level: 5, h: 'Zirah baja.', p: 'Pasukan Gagak menghadang di ujung pasar. Saat Raka hampir tumbang, sabuk itu membuka lapisan kedua: lempeng baja biru di bahu, dada, dan lengan.' },
    { level: 6, ch: 3, h: 'Pintu bersayap gagak.', p: 'Di lantai bawah, Sindikat menyembunyikan laboratorium di balik pintu baja. Tangki-tangkinya berisi cahaya biru: listrik curian dari rumah-rumah di atas.' },
    { level: 7, h: 'Zirah yang retak.', p: 'Pertarungan terberat terjadi di sini. Lempeng bajanya retak, helmnya berasap, dan suara di dalam helm tiba-tiba diam.' },
    { level: 8, ch: 4, h: 'Jantung kota.', p: 'Di dasar menara berdenyut reaktor curian. Di sinilah suara itu kembali, dan sabuk itu membuka bentuk terakhirnya.' },
    { level: 9, h: 'Jalak Sayap.', p: 'Lempeng putih membentang dari punggungnya seperti sayap. Ia tidak menghancurkan reaktor. Ia memutus kabelnya, satu per satu.' },
    { level: 10, h: 'Lampu kota menyala.', p: 'Listrik kembali naik ke rumah-rumah di atas. Besok pagi Raka masih harus mengantar paket. Tapi malam ini, Kota Bawah terang.' },
  ],
  asides: [
    { leg: 1, r: -3, front: 'Kenapa jalak?', back: 'Jalak Bali: burung putih dengan kulit biru di sekitar mata, langka dan dilindungi. Visor helmnya meniru topeng biru itu.' },
    { leg: 4, r: 2.5, front: 'Kota Bawah', back: 'Kota rekaan tempat cerita ini terjadi: menara yang saling bertumpuk, jalan layang sebagai urat nadinya, dan pasar yang tak pernah tidur.' },
    { leg: 7, r: -2, front: 'Sindikat Gagak', back: 'Pencuri listrik bertopeng gagak. Gagak hitam, jalak putih: dua burung yang berdiri di sisi yang berlawanan.', desktopOnly: false },
  ],
  words: [
    { text: 'LAYANG', y: 300, in: 232, out: 420 },
    { text: 'PASAR', y: 500, in: 432, out: 620 },
    { text: 'GAGAK', y: 720, in: 640, out: 860 },
    { text: 'REAKTOR', y: 1010, in: 880 },
  ],

  // development: rising. the title figure transforms first (scrubbed), then the rider upgrades twice on the road
  hero: {
    img: 'img/hero-civ.webp', hold: 64, transform: { img: 'img/hero-base.webp', from: 10, to: 58 },
    lids: { skin: '#C98B70', lash: '#0B0E1F', eyes: [{ cx: 492, cy: 321, rx: 22, ry: 10, rot: 4 }, { cx: 575, cy: 318, rx: 21, ry: 10, rot: -4 }] },
  },
  cast: [{
    key: 'jalak', h: 18.5, hm: 14.5, d: 0, sx: 16, lead: true,
    stages: [{ img: 'img/bike-base.webp' }, { img: 'img/bike-armor.webp', at: 585 }, { img: 'img/bike-final.webp', at: 905 }],
  }],

  particles: [
    { kind: 'rain', from: 0, to: 640, rate: 150, color: '#9FEFFF', signature: true },
    { kind: 'mote', from: 430, to: 640, rate: 14, color: '#FF2E88' },
    { kind: 'spark', from: 660, to: 820, rate: 26, at: 'lab', dy: 18, color: '#FF2E88' },
    { kind: 'spark', from: 900, to: 1200, rate: 30, at: 'reaktor', dy: 24, color: '#19E3FF', signature: true },
    { kind: 'ash', from: 680, to: 860, rate: 10, color: '#5A648C' },
  ],
  effects: [
    { kind: 'flash', at: 34, len: 8, amp: 0.5, pre: true },   // the transformation at the top (pre-roll clock)
    { kind: 'zoom', at: 34, len: 24, amp: 1, pre: true },
    { kind: 'glitch', at: 262, len: 8 }, { kind: 'glitch', at: 462, len: 8 }, { kind: 'glitch', at: 662, len: 10 }, { kind: 'glitch', at: 862, len: 8 },
    { kind: 'flash', at: 585, len: 6, amp: 0.38 },
    { kind: 'shake', at: 760, len: 26, amp: 1 },     // the fight in the lab
    { kind: 'glitch', at: 770, len: 18, amp: 1.4 },
    { kind: 'flash', at: 905, len: 7, amp: 0.45 },
    { kind: 'zoom', at: 905, len: 22, amp: 1.2 },
  ],

  suns: [{ x: '82%', r: 9, rm: 7, color: '#E8ECFF', keys: [[0, 14, 1], [700, -20, 1], [1100, -20, 0]] }],
  grade: [[0, '#D9D2FF', '#FFC9E8'], [460, '#E6DCFF', '#FFD9C2'], [660, '#C9C2FF', '#FFB3D6'], [860, '#CBEFFF', '#E0D2FF'], [1100, '#F2F4FF', '#FFF2E0']],
  night: [[0, 1], [1100, 1]],
  dark: [[0, 99999]],

  fore: { branch: { sym: 'f-kabel', h: 20, hm: 14, ar: 1.6 } },

  // after the reactor goes out, the city lights come back on: every window in the skyline brightens
  timeline(tl, api) { tl.fromTo('.mist .win', { opacity: 0.55 }, { opacity: 1, duration: 60 }, 1030); },
};
