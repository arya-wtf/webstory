/* Sumbu Merapi — intake: creativity low · depth 5 chapters · development off · style engraving · vertical
   Turun dari kawah Merapi ke Laut Selatan, menyusuri sumbu imajiner Yogyakarta. */
window.STORY = {
  creativity: 'low',
  development: false,
  levels: 11,                     // 5 chapters × 2 bends + the shore
  bend: { a: 30, b: 70, am: 27, bm: 73, last: 66, lastm: 56 },
  ui: { hint: 'Gulir untuk turun', turn: 'Balik' },

  chapters: [
    { at: 0, name: 'Puncak', time: 'Sebelum fajar', menu: 'Kawah · sebelum fajar' },
    { at: 262, name: 'Lereng', time: 'Fajar', menu: 'Desa · fajar' },
    { at: 462, name: 'Tugu', time: 'Pagi', menu: 'Kota · pagi' },
    { at: 662, name: 'Keraton', time: 'Siang', menu: 'Istana · siang' },
    { at: 862, name: 'Laut Selatan', time: 'Senja', menu: 'Pantai · senja' },
  ],

  far: { kind: 'hills', colors: ['#E2D5B7', '#D5C39E', '#C2AB82', '#A68C63'] },
  land: {
    decor(k) {
      if (k <= 1) return { n: 5, kinds: ['rock', 'cedar', 'rock'], h: [4, 10] };       // scree and mountain pines
      if (k <= 3) return { n: 6, kinds: ['round', 'palm', 'cedar'], h: [6, 13] };       // village slope
      if (k <= 7) return { n: 4, kinds: ['round', 'post', 'round'], h: [6, 12] };       // the city: trees and lamp posts
      return k === 9 ? { n: 2, kinds: ['palm'], h: [6, 10] } : { n: 4, kinds: ['palm', 'rock'], h: [5, 12] };   // coast; keep the last leg light
    },
  },

  sets: [
    { name: 'puncak', img: 'img/puncak.webp', level: 0, x: 20, xm: 27, w: 66, wm: 58 },
    { name: 'lereng', img: 'img/lereng.webp', level: 2, x: 17, xm: 26, w: 58, wm: 54 },
    { name: 'tugu', img: 'img/tugu.webp', level: 4, x: 15, xm: 22, w: 26, wm: 34 },
    { name: 'keraton', img: 'img/keraton.webp', level: 6, x: 17, xm: 26, w: 58, wm: 54 },
    { name: 'laut', img: 'img/laut.webp', level: 10, x: 62, xm: 52, w: 82, wm: 96 },
  ],
  fires: [{ set: 'puncak', flames: 0, top: '24%', glow: 0.45 }],   // low: only the ember glow in the crater, no flames

  props: [
    { level: 1, w: 16, svg: [160, 120, '<path d="M76 120V20h8v100Z" fill="#3B2A1E"/><path d="M84 22h56l12 14-12 14H84Z" fill="#EFE6D2" stroke="#3B2A1E" stroke-width="4"/><path d="M96 36h36" stroke="#C8452B" stroke-width="5"/><path d="M10 120l26-34 30 34ZM110 120l14-16 20 16Z" fill="#6B5137"/>'] },
    { level: 3, w: 19, svg: [220, 120, '<path d="M30 80h130v-30H44Z" fill="#6B5137"/><path d="M44 50l14-24h84l18 24Z" fill="#D8C6A3" stroke="#3B2A1E" stroke-width="3"/><circle cx="62" cy="94" r="20" fill="none" stroke="#3B2A1E" stroke-width="7"/><circle cx="138" cy="94" r="20" fill="none" stroke="#3B2A1E" stroke-width="7"/><path d="M160 66l52-6 4 8-54 8Z" fill="#3B2A1E"/>'] },
    { level: 5, w: 13, svg: [100, 180, '<path d="M46 180V40h8v140Z" fill="#3B2A1E"/><path d="M30 40h40l-6-16H36Z" fill="#3B2A1E"/><path d="M38 24h24v-8H38Z" fill="#EFE6D2" stroke="#3B2A1E" stroke-width="3"/><path d="M20 180h60v-8H20Z" fill="#6B5137"/>'] },
    { level: 9, w: 18, svg: [220, 110, '<path d="M10 80q100 30 200 0l-16 22H26Z" fill="#6B5137"/><path d="M104 80V8h5v72Z" fill="#3B2A1E"/><path d="M109 12l48 50h-48Z" fill="#EFE6D2" stroke="#3B2A1E" stroke-width="3"/><path d="M20 70h180" stroke="#3B2A1E" stroke-width="4"/>'] },
  ],

  beats: [
    { level: 0, ch: 0, h: 'Gunung yang bernapas.', p: 'Merapi berdiri hampir tiga ribu meter di utara Yogyakarta. Asapnya nyaris tak pernah putus. Ia salah satu gunung api paling aktif di Indonesia.' },
    { level: 1, h: 'Ujung utara sebuah garis.', p: 'Bagi orang Jawa, Merapi bukan sekadar gunung. Ia ujung utara sebuah garis yang membelah Yogyakarta, dan dari sinilah perjalanan ini turun.' },
    { level: 2, ch: 1, h: 'Desa di bawah awan.', p: 'Lereng Merapi subur karena abu yang sama yang kadang menghancurkannya. Orang menanam, menambang pasir, dan memelihara sapi di tanah yang terus bergerak.' },
    { level: 3, h: 'Membaca gunung.', p: 'Dulu tanda bahaya dipukul dari kentongan kayu. Kini gunung diamati setiap hari dan sirene siap berbunyi, tapi warga lereng tetap membaca Merapi dengan mata sendiri.' },
    { level: 4, ch: 2, h: 'Lurus ke selatan.', p: 'Jalan dari lereng berujung di sebuah tugu putih di tengah kota. Tugu ini sengaja didirikan segaris dengan Merapi di utara dan keraton di selatan.' },
    { level: 5, h: 'Tugu yang dibangun dua kali.', p: 'Tugu pertama berdiri pada masa Sultan Hamengku Buwono I. Gempa 1867 merobohkannya, dan yang berdiri sekarang dibangun ulang pada masa Belanda dengan bentuk yang berbeda.' },
    { level: 6, ch: 3, h: 'Rumah sultan menghadap gunung.', p: 'Keraton Yogyakarta didirikan setelah Perjanjian Giyanti 1755. Bangunan utamanya menghadap ke utara, ke arah tugu dan Merapi.' },
    { level: 7, h: 'Dua beringin di alun-alun.', p: 'Di alun-alun utara, dua beringin berpagar berdiri di tengah lapangan pasir. Di antara keduanya, rakyat dulu duduk menunggu agar suaranya didengar sultan.' },
    { level: 8, ch: 4, h: 'Ujung selatan garis.', p: 'Lewat Panggung Krapyak, garis itu berlanjut sampai Samudra Hindia. Di pantai Parangkusumo, keraton menggelar labuhan: persembahan untuk laut.' },
    { level: 9, h: 'Api dan air.', p: 'Labuhan juga dibawa naik ke lereng Merapi. Dua ujung garis, api di utara dan air di selatan, dijaga dengan cara yang sama.' },
    { level: 10, h: 'Garis yang tetap lurus.', p: 'Dari kawah sampai ombak, kota ini dibangun di antara keduanya. Merapi tetap bernapas di belakang, dan garis itu tetap lurus.' },
  ],
  asides: [
    { leg: 1, front: 'Seberapa aktif?', back: 'Erupsi besar tercatat berkali-kali; erupsi 2010 memaksa ratusan ribu orang mengungsi. Pendakian sering ditutup, jadi cek status resmi sebelum naik.' },
    { leg: 5, front: 'Golong gilig', back: 'Nama tugu yang pertama: tiang silinder (gilig) dengan bola (golong) di puncaknya, lambang raja dan rakyat yang bersatu.' },
    { leg: 7, front: 'Warisan dunia', back: 'Sumbu Tugu–Keraton–Panggung Krapyak masuk daftar Warisan Dunia UNESCO pada 2023.' },
  ],
  words: [
    { text: 'LERENG', y: 290, in: 232, out: 420 },
    { text: 'TUGU', y: 490, in: 432, out: 620 },
    { text: 'KERATON', y: 700, in: 640, out: 830 },
    { text: 'SEGARA KIDUL', y: 1000, in: 880 },
  ],

  cast: [{ key: 'peziarah', img: 'img/walk.webp', h: 13.5, hm: 11.5, d: 0, sx: 18, lead: true, foot: true }],

  hero: { img: 'img/hero.webp' },

  suns: [{ x: '76%', r: 18, rm: 14, color: '#E9CDA4', keys: [[0, 96, 0], [60, 80, 1], [260, 18, 1], [480, -40, 1], [760, -40, 1], [900, 24, 1], [1100, 52, 1]] }],
  grade: [
    [0, '#5C5670', '#8E6E6A'], [130, '#8B7E8E', '#C7A48B'], [260, '#F1E5D6', '#FFE8CA'], [420, '#FFFFFF', '#FFFFFF'],
    [760, '#FFFFFF', '#FFF7EA'], [880, '#F7DDBE', '#F3BE93'], [990, '#C29587', '#DE8C6C'], [1100, '#8C6F7A', '#C77A5E'],
  ],
  night: [[0, 1], [160, 0]],
  dark: [[0, 180], [1020, 99999]],

  fore: { branch: { sym: 'f-dahan', h: 19, hm: 14, ar: 1.5, skip: [4, 5, 10] } },

  // the south sea under the last shore: engraved wave lines, still (creativity low)
  extras(api) {
    const sea = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    sea.setAttribute('class', 'sea'); sea.setAttribute('preserveAspectRatio', 'none'); sea.setAttribute('viewBox', '0 0 100 60');
    let lines = '';
    for (let r = 0; r < 14; r++) { const y = 3 + r * 4.2, a = 0.5 + r * 0.08; let d = 'M-2 ' + y; for (let x = -2; x <= 102; x += 4) d += 'q2 ' + (-a) + ' 4 0'; lines += '<path d="' + d + '"/>'; }
    sea.innerHTML = '<rect width="100" height="60" fill="#CDBB98"/><g fill="none" stroke="#6B5137" stroke-width=".35" vector-effect="non-scaling-stroke">' + lines + '</g><path d="M-2 0q3-2 6 0t6 0 6 0 6 0 6 0 6 0 6 0 6 0 6 0 6 0 6 0 6 0 6 0 6 0 6 0 6 0 6 0 6 0V3H-2Z" fill="#EFE6D2"/>';
    api.layer.land.appendChild(sea);
  },
};
