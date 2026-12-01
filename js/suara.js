// Suara Festi: rekaman asli dari folder audio/ kalau ada, selain itu suara bawaan perangkat.
import { BENDA, KATA, tanyaHitung, tanyaHuruf } from './soal-anak.js';

export const PUJIAN = ['Hore, benar!', 'Yeay, pintar sekali!', 'Wah, kamu hebat!'];
export const SEMANGAT = ['Ups, coba lagi ya!', 'Ayo, sedikit lagi!'];
export const SELESAI = { penuh: 'Hore! Semua bintang kamu dapat!', biasa: 'Selesai! Kamu sudah berusaha dengan hebat!' };
export const bacaSoal = q => `${q.q}. ${q.o.join('. ')}`;

export const bersih = t => String(t).replace(/[\p{Extended_Pictographic}️]/gu, ' ').replace(/\.{3}|_+/g, ' ')
  .replace(/\s+/g, ' ').replace(/ (?=[.,?!])/g, '').replace(/([.?!])(?: ?\.)+/g, '$1').trim();
// lambang hitungan dan Ḥa ditulis dengan kata supaya "9 − 4" dan "9 + 4" tidak berbagi file
const LAMBANG = { 'ḥ': 'hh', '+': ' tambah ', '−': ' kurang ', '×': ' kali ', '÷': ' bagi ', '=': ' sama ', '<': ' kurangdari ', '>': ' lebihdari ', '²': ' pangkat2 ', '³': ' pangkat3 ', 'π': ' pi ' };
export const namaDasar = t => bersih(t).toLowerCase().replace(/[ḥ+−×÷=<>²³π]/g, c => LAMBANG[c]).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 150);
export const namaFile = t => namaDasar(t) + '.wav';
// wav (rekaman baru dari studio) didahulukan daripada mp3 (hasil olahan sebelumnya)
export const cariRekaman = (daftar, t) => [namaFile(t), namaDasar(t) + '.mp3'].find(f => daftar.has(f));

// kalimat tetap permainan; dipakai layar dan daftar naskah supaya selalu sama
export const TARIK = 'Tarik garis ke pasangannya.';
export const TEGUR = {
  kurang: 'Masih kurang. Yuk hitung lagi.', lebih: 'Kebanyakan. Yuk hitung lagi.',
  salah: 'Ada yang belum tepat. Coba cek lagi.', sisa: 'Masih ada yang belum dipilih.',
  garis: 'Ikuti garisnya pelan-pelan, coba sekali lagi.', warna: 'Warnai lebih banyak dulu ya.'
};
export const tanyaLukis = (k, s) => {
  const benda = `${k.apa || 'angka'} ${s.nama ?? s.angka}`;
  return k.mode === 'warnai' ? `Warnai ${benda}.` : `Tebalkan ${benda}. Ikuti garisnya.`;
};
export const tanyaCari = s => `Cari ${s.kata.length} ${s.apa || 'nama bulan'}.`;
// soal paket yang bisa dimainkan di mode anak
export const soalAnak = bank => bank.questions.filter(q => Array.isArray(q.o) && Number.isInteger(q.a) && !q.img && !q.p);

function kalimatKegiatan(k) {
  const soal = k.soal || [];
  if (k.jenis === 'cocok') return (k.set?.flat() || k.pasangan).flatMap(p => [p.a.t, p.b.t]).filter(Boolean);
  if (k.jenis === 'susun') return soal.flatMap(s => [s.say, ...(s.latin ? [] : s.kosong.map(i => s.slot[i]).filter(v => !v.startsWith('img/')).map(v => s.nama?.[v] || v))]);
  if (k.jenis === 'tandai') return soal.flatMap(s => [s.say, ...s.benda.map(b => b.t)]);
  if (k.jenis === 'lukis') return soal.map(s => tanyaLukis(k, s));
  if (k.jenis === 'cari') return soal.flatMap(s => [tanyaCari(s), ...s.kata.map(x => x[1])]);
  return soal.map(s => s.say);
}

// semua kalimat yang bisa diganti rekaman; hitungan acak di Jago Hitung tetap suara perangkat
export const semuaKalimat = (banks, topik = []) => [
  ['Pujian dan semangat', [...PUJIAN, ...SEMANGAT, SELESAI.penuh, SELESAI.biasa, TARIK, 'Benar', ...Object.values(TEGUR)]],
  ['Angka 1 sampai 9', ['1', '2', '3', '4', '5', '6', '7', '8', '9']],
  ['Nama benda', BENDA.map(b => b[1])],
  ['Hitung Yuk', BENDA.map(b => tanyaHitung(b[1]))],
  ['Tebak Huruf', KATA.map(k => tanyaHuruf(k[1]))],
  ['Huruf di cari kata', [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ']],
  ...topik.map(t => [`Aktivitas: ${t.judul}`, t.kegiatan.flatMap(kalimatKegiatan)]),
  ...banks.filter(b => ['TK', 'SD'].includes(b.level)).map(b => [`Soal: ${b.title}`, soalAnak(b).map(q => q.baca || bacaSoal(q))])
];
// sama, tetapi tiap nama file hanya sekali dan teks tanpa huruf Latin dilewati
export const naskah = (banks, topik) => {
  const ada = new Set();
  return semuaKalimat(banks, topik).map(([judul, list]) => [judul, list.map(bersih).filter(t => {
    const n = namaDasar(t);
    return n && !ada.has(n) && ada.add(n);
  })]).filter(g => g[1].length);
};

let rekaman = null, pemutar = null, giliran = 0;
// kalau gagal dimuat, daftar yang sudah ada dipertahankan
export const muatRekaman = () => fetch('audio/daftar.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : Promise.reject())
  .catch(() => [...(rekaman || [])]).then(list => (rekaman = new Set(list)));
const siap = typeof window === 'undefined' ? null : muatRekaman();
// tools/dubbing.mjs menaruh penanda ini kalau ada suara buatan mesin
siap?.then(daftar => daftar.has('suara-ai.txt') && document.querySelector('.foot .wrap')?.insertAdjacentHTML('beforeend', '<p>Sebagian suara di situs ini dibuat dengan AI.</p>'));

export function diam() {
  giliran++;
  pemutar?.pause();
  globalThis.speechSynthesis?.cancel();
}

function suaraPerangkat(text) {
  if (!window.speechSynthesis) return;
  const u = new SpeechSynthesisUtterance(bersih(text));
  const voices = speechSynthesis.getVoices().filter(v => /^(id|in)([-_]|$)/i.test(v.lang));
  const voice = voices.find(v => /natural|online|google|gadis/i.test(v.name)) || voices[0];
  if (voice) u.voice = voice;
  u.lang = 'id-ID';
  u.pitch = 1.4;
  speechSynthesis.speak(u);
}

export function ucap(text) {
  diam();
  const mine = giliran;
  if (!rekaman) return siap?.then(() => { if (mine === giliran) ucap(text); });
  const file = cariRekaman(rekaman, text);
  if (!file) return suaraPerangkat(text);
  pemutar ||= new Audio();
  pemutar.src = `audio/${file}`;
  // file hilang atau rusak: tetap ada suara
  pemutar.onerror = () => { if (mine === giliran) suaraPerangkat(text); };
  pemutar.play().catch(() => {});
}
