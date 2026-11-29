// Suara Festi: rekaman asli dari folder audio/ kalau ada, selain itu suara bawaan perangkat.
import { BENDA, KATA, tanyaHitung, tanyaHuruf } from './soal-anak.js';

export const PUJIAN = ['Hore, benar!', 'Yeay, pintar sekali!', 'Wah, kamu hebat!'];
export const SEMANGAT = ['Ups, coba lagi ya!', 'Ayo, sedikit lagi!'];
export const SELESAI = { penuh: 'Hore! Semua bintang kamu dapat!', biasa: 'Selesai! Kamu sudah berusaha dengan hebat!' };
export const bacaSoal = q => `${q.q}. ${q.o.join('. ')}`;

export const bersih = t => String(t).replace(/[\p{Extended_Pictographic}️]/gu, ' ').replace(/\.{3}|_+/g, ' ')
  .replace(/\s+/g, ' ').replace(/ (?=[.,?!])/g, '').replace(/([.?!])(?: ?\.)+/g, '$1').trim();
export const namaDasar = t => bersih(t).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 150);
export const namaFile = t => namaDasar(t) + '.wav';
// wav (rekaman baru dari studio) didahulukan daripada mp3 (hasil olahan sebelumnya)
export const cariRekaman = (daftar, t) => [namaFile(t), namaDasar(t) + '.mp3'].find(f => daftar.has(f));

// semua kalimat yang bisa diganti rekaman; hitungan acak di Jago Hitung tetap suara perangkat
export const naskah = bankTK => [
  ['Pujian dan semangat', [...PUJIAN, ...SEMANGAT, SELESAI.penuh, SELESAI.biasa]],
  ['Angka 1 sampai 9', ['1', '2', '3', '4', '5', '6', '7', '8', '9']],
  ['Nama benda', BENDA.map(b => b[1])],
  ['Hitung Yuk', BENDA.map(b => tanyaHitung(b[1]))],
  ['Tebak Huruf', KATA.map(k => tanyaHuruf(k[1]))],
  ['Soal TK', (bankTK?.questions || []).filter(q => q.o).map(q => bersih(bacaSoal(q)))]
];

let rekaman = null, pemutar = null, giliran = 0;
// kalau gagal dimuat, daftar yang sudah ada dipertahankan
export const muatRekaman = () => fetch('audio/daftar.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : Promise.reject())
  .catch(() => [...(rekaman || [])]).then(list => (rekaman = new Set(list)));
const siap = typeof window === 'undefined' ? null : muatRekaman();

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
