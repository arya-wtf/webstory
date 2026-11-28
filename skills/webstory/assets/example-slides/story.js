/* Biro Mimpi — intake: type slides · creativity high · depth 5 scenes · development off · style collage
   A fictional travel bureau for places that only exist in sleep. Every scene has its own full photographic plate.
   Transitions: 02 iris from the planet · 03 blinds · 04 zoom through · 05 skew push. */
window.STORY = {
  type: 'slides',
  creativity: 'high',
  development: false,
  cta: { label: 'Pesan kursi', href: '#tiket', cursor: 'pesan' },
  ui: { scene: 'Adegan' },
  scenes: [
    { name: 'Awan', plate: 'img/p1-awan.webp', ink: 'light', tint: '#FFC94A', leak: ['rgba(255,170,120,.55)', 'rgba(255,120,170,.35)'],
      fx: 'motes', fxColor: '#FFE3A6',
      kicker: 'Keberangkatan pertama', h: 'tersesat di awan',
      p: 'Mobil tua, atap terbuka, dan lautan awan merah muda. Tidak ada jalan, jadi tidak ada yang bisa salah belok. Sopirnya cuma satu: angin sore.',
      meta: [['Berangkat', '17.40, senja'], ['Durasi', 'satu kedipan'], ['Bawa', 'syal tipis']],
      layers: [
        { img: 'img/awan-a.webp', x: 90, y: 20, w: 22, xm: 82, ym: 12, wm: 50, depth: -1, drift: 3, o: 0.9 },
        { img: 'img/c1-mobil.webp', x: 66, y: 46, w: 46, xm: 52, ym: 34, wm: 104, depth: 2, float: 1.4, sway: 1.5, explode: true, r: -4 },
        { img: 'img/awan-b.webp', x: 72, y: 92, w: 74, xm: 50, ym: 60, wm: 170, depth: 3, drift: 2, front: true },
      ] },
    { name: 'Planet', plate: 'img/p2-gurun.webp', ink: 'light', tint: '#FF8A5B', leak: ['rgba(255,120,80,.4)', 'rgba(150,90,255,.35)'],
      trans: 'iris', focus: [70, 30], fx: 'sand', fxColor: '#FFC9A0',
      kicker: 'Penerbangan malam', h: 'ke planet sebelah',
      p: 'Dua koper, satu bukit pasir, dan tetangga bercincin yang terbit lebih cepat dari jadwal. Pemandu kami menyarankan satu hal saja: diam sebentar, lalu mendongak.',
      meta: [['Gerbang', 'D-04, bukit merah'], ['Suhu', 'hangat lalu dingin'], ['Bawa', 'kacamata pasir']],
      layers: [
        { img: 'img/c2-planet.webp', x: 70, y: 32, w: 40, xm: 56, ym: 22, wm: 92, depth: 1, float: 0.8, sway: 1, r: -10, explode: true },
        { img: 'img/c2-pelancong.webp', x: 66, y: 80, w: 28, xm: 72, ym: 44, wm: 46, depth: 2.6, float: 0 },
      ] },
    { name: 'Paus', plate: 'img/p3-laut.webp', ink: 'light', tint: '#8FD3FF', leak: ['rgba(90,140,255,.35)', 'rgba(120,255,230,.2)'],
      trans: 'blinds', fx: 'night', fxColor: '#E8F3FF',
      kicker: 'Pelayaran tengah malam', h: 'paus di langit malam',
      p: 'Di laut ini, yang berenang ada di atas kepala. Paus bungkuk lewat tiap jam dua belas, pelan sekali, seperti sedang mencari lagu yang lupa ia nyanyikan.',
      meta: [['Kapal', 'perahu dayung no. 3'], ['Lampu', 'satu lentera'], ['Bawa', 'selimut']],
      layers: [
        { img: 'img/c3-paus.webp', x: 64, y: 34, w: 56, xm: 50, ym: 24, wm: 120, depth: 1.6, float: 1.8, sway: 1.2, r: -3, explode: true },
        { img: 'img/c3-perahu.webp', x: 72, y: 80, w: 22, xm: 70, ym: 52, wm: 50, depth: 2.6, float: 0.5, sway: 2 },
      ] },
    { name: 'Bulan', plate: 'img/p4-danau.webp', ink: 'dark', tint: '#FFD23F', leak: ['rgba(255,190,220,.5)', 'rgba(200,170,255,.4)'],
      trans: 'zoom', fx: 'fireflies', fxColor: '#FFF1A8',
      kicker: 'Pendakian pagi', h: 'tangga ke bulan',
      p: 'Anak tangga ke-312 agak licin karena embun. Bulannya masih di situ walau matahari sudah bangun; ia sengaja menunggu yang datang terlambat.',
      meta: [['Anak tangga', '± 1.000'], ['Pemandu', 'jas hujan kuning'], ['Bawa', 'sepatu bot']],
      layers: [
        { img: 'img/c4-bulan.webp', x: 74, y: 22, w: 26, xm: 70, ym: 13, wm: 58, depth: 0.6, float: 0.6 },
        { img: 'img/c4-tangga.webp', x: 63, y: 55, w: 15, xm: 40, ym: 32, wm: 28, depth: 2, float: 0.5, explode: true },
      ] },
    { name: 'Pulau', plate: 'img/p5-langit.webp', ink: 'dark', tint: '#FF7FA8', leak: ['rgba(255,255,255,.4)', 'rgba(255,160,200,.3)'],
      trans: 'skew', fx: 'birds', fxColor: '#2A1636',
      kicker: 'Pulang', h: 'pulang ke pulau terbang',
      p: 'Rumah kecil, pintu biru, pohon yang mekar sepanjang tahun. Semua perjalanan Biro Mimpi berakhir di sini, dan semuanya dimulai lagi besok malam.',
      meta: [['Tiba', 'sebelum alarm'], ['Kamar', 'satu, cukup'], ['Bawa', 'diri sendiri']], cta: 'Pesan pulang',
      layers: [
        { img: 'img/c5-balon.webp', x: 86, y: 22, w: 30, xm: 74, ym: 12, wm: 64, depth: 0.8, float: 1 },
        { img: 'img/c5-pulau.webp', x: 66, y: 50, w: 40, xm: 52, ym: 32, wm: 76, depth: 1.8, float: 1.6, sway: 0.8, explode: true },
        { img: 'img/awan-a.webp', x: 58, y: 96, w: 50, xm: 30, ym: 62, wm: 110, depth: 3, drift: 2.5, front: true, o: 0.95 },
      ] },
  ],
};
