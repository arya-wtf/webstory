/* cokelat — intake: type object · creativity high · depth 5 chapters · development on (the object changes form) · style collage
   Dari buah kakao di pohon sampai sebatang cokelat: satu objek di tengah, berubah di setiap babak. */
window.STORY = {
  type: 'object',
  creativity: 'high',
  development: true,
  intro: 60, chapterLen: 120,
  ui: { hint: 'Gulir untuk mengolah', turn: 'Balik' },
  burstColor: 'rgba(255,236,220,1)',
  explodeDir: 'left',
  markSvg: '<svg viewBox="0 0 100 100"><ellipse cx="50" cy="50" rx="26" ry="42" transform="rotate(25 50 50)"/></svg>',

  chapters: [
    { name: 'Buah', time: 'Di pohon', menu: 'Di pohon', img: 'img/s1-buah.webp', bg: ['#F7DCE4', '#AFC6E2'], ink: 'light',
      h: 'Tumbuh dari batang.', p: 'Buah kakao menggantung langsung di batang dan dahan tua, bukan di ujung ranting. Kulitnya berubah jingga-merah saat matang. Sebagian besar kakao Indonesia tumbuh di Sulawesi.',
      aside: { no: 'Sisipan · 01', front: 'Kenapa di batang?', back: 'Bunganya mekar langsung di batang dan dahan tua, jadi buahnya pun tumbuh di sana. Ahli botani menyebutnya kauliflori.' } },
    { name: 'Belah', time: 'Dibelah', menu: 'Dibelah', img: 'img/s2-belah.webp', bg: ['#FBE6DA', '#F1B9B5'], ink: 'light',
      h: 'Isinya bukan cokelat.', p: 'Saat dibelah, isinya biji pucat berselimut daging buah putih yang manis dan asam. Belum ada rasa cokelat sama sekali.' },
    { name: 'Jemur', time: 'Difermentasi & dijemur', menu: 'Dijemur', img: 'img/s3-jemur.webp', bg: ['#F6E2B8', '#E2A777'], ink: 'light',
      h: 'Rasa lahir dari menunggu.', p: 'Biji difermentasi beberapa hari, lalu dijemur di bawah matahari. Di tahap inilah rasa dan aroma cokelat mulai terbentuk.',
      aside: { no: 'Sisipan · 02', front: 'Tanpa fermentasi?', back: 'Biji yang tidak difermentasi tetap bisa diolah, tapi rasanya sepat dan aroma cokelatnya lemah.' } },
    { name: 'Sangrai', time: 'Disangrai', menu: 'Disangrai', img: 'img/s4-sangrai.webp', bg: ['#A0624B', '#3E2219'], ink: 'dark',
      h: 'Panas membuka aroma.', p: 'Biji kering disangrai, kulitnya dipecah, dan yang tersisa adalah nib: kepingan kakao murni yang pahit dan harum.' },
    { name: 'Batang', time: 'Dicetak', menu: 'Dicetak', img: 'img/s5-batang.webp', bg: ['#5A3326', '#1E110C'], ink: 'dark',
      h: 'Cokelat, akhirnya.', p: 'Nib digiling berjam-jam sampai mencair menjadi pasta, lalu ditempa dan dicetak. Satu batang kecil berasal dari puluhan biji.',
      aside: { no: 'Sisipan · 03', front: 'Berapa lama?', back: 'Dari panen sampai batang, perjalanan ini bisa makan waktu berminggu-minggu.' } },
  ],

  decor: [
    // the left column holds the words, so clouds stay right of it or behind it
    { img: 'img/awan-b.webp', x: 76, y: 92, w: 58, xm: 50, ym: 58, wm: 140, depth: 3, front: true, from: 0, to: 2 },
    { img: 'img/awan-a.webp', x: 14, y: 84, w: 30, xm: 18, ym: 22, wm: 60, depth: -2, o: 0.85, from: 0, to: 2 },
    { img: 'img/awan-a.webp', x: 90, y: 18, w: 24, wm: 46, depth: 2, flip: true, o: 0.9, from: 1, to: 3 },
    { img: 'img/awan-b.webp', x: 72, y: 10, w: 38, wm: 80, depth: -1.5, o: 0.5, from: 3, to: 4 },
  ],

  particles: [
    { kind: 'petal', from: 0, to: 1, rate: 6, color: '#F48FA6', signature: true },
    { kind: 'mote', from: 2, to: 2, rate: 10, color: '#F2B544' },
    { kind: 'ember', from: 3, to: 3, rate: 22, color: '#F2B544', signature: true },
    { kind: 'mote', from: 4, to: 4, rate: 8, color: '#E8C9A8' },
  ],
  effects: [{ kind: 'zoom', at: 540, len: 20, amp: 1 }],
};
