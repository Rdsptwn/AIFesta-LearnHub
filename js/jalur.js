// Jalur belajar ala Duolingo: pelajaran pendek berurutan, XP, streak, dan nyawa.
// Soalnya diambil dari bank yang sudah ada, jadi jalur bahasa lain tinggal menambah daftar di JALUR.
import { esc, teks, store } from './app.js';
import { isCorrect } from './score.js';
import { sayHtml, stopSuara, ucapEn, bisaSuara, pilihSuaraHtml, pasangSuara, bisaKenali, kenali, LULUS, pesanGalat } from './toefl.js';
import { mascot } from './mascot.js';
import { confetti } from './anak.js';
const SAY = new Map();

export const JALUR = {
  inggris: {
    nama: 'Bahasa Inggris', ket: 'Bahasa Inggris umum, dari dasar sampai dipakai di sekolah, kerja, dan tes.',
    kata: 'data/kata-inggris.json',
    unit: [
      ['Kata dan kalimat pertama (dengar, cocokkan, susun)', ['salam', 'angka', 'keluarga', 'makanan', 'rumah', 'sekolah', 'tubuh', 'kota', 'pakaian', 'kerja', 'alam', 'kantor'].map(t => 'kosa:' + t)],
      ['Dasar: grammar dan kosakata', ['toefl-dasar-1', 'toefl-dasar-2', 'toefl-kosakata-dasar']],
      ['Sehari-hari: membaca dan mendengar', ['toefl-ibt-read-daily-life', 'toefl-ibt-listen-response', 'toefl-ibt-listen-conversation', 'toefl-ibt-listen-announcement']],
      ['Bahasa Inggris SMA', ['sma-bhs-ing-10', 'sma-bhs-ing-11', 'sma-bhs-ing-12']],
      ['Untuk kerja', ['english-interview', 'bumn-inggris']],
      ['Membaca dan menulis lanjut', ['toefl-ibt-complete-words', 'toefl-ibt-build-sentence', 'utbk-literasi-inggris']]
    ]
  },
  jepang: {
    nama: 'Bahasa Jepang', ket: 'Dari nol: hiragana, katakana, lalu kata dan kalimat dasar (JLPT N5). Ada lembar cetak untuk latihan menulis.',
    kata: 'data/kata-jepang.json', cetak: true,
    unit: [
      ['Hiragana', [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => 'kosa:h' + n)],
      ['Katakana', [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => 'kosa:k' + n)],
      ['Kata dan kalimat dasar (N5)', ['salam', 'angka', 'keluarga', 'makanan', 'tempat', 'kerja', 'sifat', 'waktu', 'benda', 'harian'].map(t => 'kosa:' + t)]
    ]
  },
  korea: {
    nama: 'Bahasa Korea', ket: 'Dari nol: huruf Hangul, lalu kata dan kalimat dasar setingkat TOPIK I.', suara: 'ko-KR',
    kata: 'data/kata-korea.json',
    unit: [
      ['Hangul: vokal', ['v1', 'v2'].map(n => 'kosa:' + n)],
      ['Hangul: konsonan', ['c1', 'c2'].map(n => 'kosa:' + n)],
      ['Kata dan kalimat dasar', ['salam', 'angka', 'keluarga', 'makanan', 'tempat', 'kerja', 'sifat', 'waktu', 'benda', 'harian'].map(t => 'kosa:' + t)]
    ]
  },
  jerman: {
    nama: 'Bahasa Jerman', ket: 'Dari nol: salam, angka, kata benda dengan artikel, lalu kalimat dasar setingkat A1.', suara: 'de-DE',
    kata: 'data/kata-jerman.json',
    unit: [
      ['Kata dan kalimat pertama', ['salam', 'angka', 'keluarga', 'makanan', 'rumah', 'sekolah', 'tubuh'].map(t => 'kosa:' + t)],
      ['Sehari-hari', ['kota', 'pakaian', 'kerja', 'alam', 'waktu', 'kantor', 'harian'].map(t => 'kosa:' + t)]
    ]
  },
  belanda: {
    nama: 'Bahasa Belanda', ket: 'Dari nol: salam, angka, kata benda dengan de/het, lalu kalimat dasar setingkat A1. Berguna untuk kerja dan hidup di Belanda.', suara: 'nl-NL',
    kata: 'data/kata-belanda.json',
    unit: [
      ['Kata dan kalimat pertama', ['salam', 'angka', 'keluarga', 'makanan', 'rumah', 'sekolah', 'tubuh'].map(t => 'kosa:' + t)],
      ['Sehari-hari', ['kota', 'pakaian', 'kerja', 'alam', 'waktu', 'kantor', 'harian'].map(t => 'kosa:' + t)]
    ]
  },
  melayu: {
    nama: 'Bahasa Melayu', ket: 'Dari nol, untuk kerja di Malaysia: kata yang beda dari bahasa Indonesia dan istilah tempat kerja.', suara: 'ms-MY',
    kata: 'data/kata-melayu.json',
    unit: [
      ['Dasar', ['salam', 'angka', 'keluarga', 'makanan', 'rumah', 'tubuh'].map(t => 'kosa:' + t)],
      ['Sehari-hari', ['kota', 'pakaian', 'kerja', 'waktu', 'harian'].map(t => 'kosa:' + t)],
      ['Tempat kerja dan kata yang beda', ['tempatkerja', 'beda1', 'beda2'].map(t => 'kosa:' + t)]
    ]
  },
  mandarin: {
    nama: 'Bahasa Mandarin', ket: 'Dari nol, untuk kerja di Taiwan: aksara tradisional dengan pinyin, termasuk istilah perawatan lansia.', suara: 'zh-TW',
    kata: 'data/kata-mandarin.json',
    unit: [
      ['Dasar', ['salam', 'angka', 'keluarga', 'makanan', 'rumah', 'tubuh'].map(t => 'kosa:' + t)],
      ['Sehari-hari', ['kota', 'pakaian', 'kerja', 'waktu', 'harian', 'pinyin1'].map(t => 'kosa:' + t)],
      ['Tempat kerja', ['tempatkerja', 'perawatan'].map(t => 'kosa:' + t)]
    ]
  },
  arab: {
    nama: 'Bahasa Arab', ket: 'Dari nol: huruf hijaiyah, lalu kata dan kalimat dasar, termasuk istilah kerja rumah tangga.', suara: 'ar-SA',
    kata: 'data/kata-arab.json',
    unit: [
      ['Huruf hijaiyah', ['a1', 'a2', 'a3'].map(t => 'kosa:' + t)],
      ['Dasar', ['salam', 'angka', 'keluarga', 'makanan', 'rumah', 'tubuh'].map(t => 'kosa:' + t)],
      ['Sehari-hari dan kerja', ['kota', 'kerja', 'waktu', 'rumahtangga', 'tempatkerja', 'harian'].map(t => 'kosa:' + t)]
    ]
  },
  rusia: {
    nama: 'Bahasa Rusia', ket: 'Dari nol: huruf Cyrillic, lalu kata dan kalimat dasar.', suara: 'ru-RU',
    kata: 'data/kata-rusia.json',
    unit: [
      ['Huruf Cyrillic', ['r1', 'r2', 'r3', 'r4'].map(t => 'kosa:' + t)],
      ['Kata dan kalimat dasar', ['salam', 'angka', 'keluarga', 'makanan', 'rumah', 'tubuh'].map(t => 'kosa:' + t)],
      ['Sehari-hari', ['kota', 'kerja', 'waktu', 'harian'].map(t => 'kosa:' + t)]
    ]
  },
  toefl: {
    nama: 'TOEFL', ket: 'Dari dasar bahasa Inggris sampai format iBT 2026 dan ITP.',
    kata: 'data/kata-toefl.json',
    unit: [
      ['Kosakata dan kalimat akademik (dengar, cocokkan, susun)', ['kampus', 'sains', 'sosial', 'lingkungan', 'teknologi', 'kesehatan', 'sejarah', 'argumen'].map(t => 'kosa:' + t)],
      ['Dasar bahasa Inggris', ['toefl-dasar-1', 'toefl-dasar-2', 'toefl-kosakata-dasar']],
      ['iBT 2026: Reading dan Writing', ['toefl-ibt-complete-words', 'toefl-ibt-read-daily-life', 'toefl-ibt-build-sentence']],
      ['iBT 2026: Listening', ['toefl-ibt-listen-response', 'toefl-ibt-listen-conversation', 'toefl-ibt-listen-announcement', 'toefl-ibt-listen-talk']],
      ['Grammar ITP', ['toefl-structure', 'toefl-structure-2', 'toefl-written', 'toefl-written-2']],
      ['Reading akademik', ['toefl-reading', 'toefl-reading-2', 'toefl-reading-3']],
      ['Kosakata akademik', ['toefl-vocab-akademik-1', 'toefl-vocab-akademik-2']]
    ]
  }
};
// Gambar untuk soal "pilih gambar": kunci = arti Indonesia, jadi berlaku untuk semua bahasa.
const GBR = Object.fromEntries(`nasi 🍚,roti 🍞,telur 🥚,ayam 🍗,ikan 🐟,susu 🥛,kopi ☕,buah 🍎,air 💧,daging 🥩,sayur 🥬,teh 🍵,rumah 🏠,pintu 🚪,jendela 🪟,tempat tidur 🛏️,kursi 🪑,kebun 🌻,buku 📖,pulpen 🖊️,guru 🧑‍🏫,siswa 🧑‍🎓,perpustakaan 📚,tangan ✋,mata 👁️,telinga 👂,mulut 👄,kaki 🦶,jantung ❤️,dokter 🧑‍⚕️,obat 💊,jalan 🛣️,pasar 🛒,bank 🏦,rumah sakit 🏥,stasiun 🚉,bandara ✈️,taman 🏞️,toko 🏪,jembatan 🌉,kota 🏙️,kemeja 👔,sepatu 👟,topi 🧢,gaun 👗,merah 🟥,biru 🟦,hijau 🟩,hitam ⬛,putih ⬜,kuning 🟨,matahari ☀️,hujan 🌧️,angin 💨,awan ☁️,gunung ⛰️,laut 🌊,pohon 🌳,panas 🔥,dingin ❄️,komputer 💻,surel 📧,rapat 👥,jadwal 📅,tidur 😴,makan 🍽️,minum 🥤,berlari 🏃,berjalan 🚶,mobil 🚗,telepon 📱,jam ⏰,tas 🎒,toilet 🚻,ibu 👩,ayah 👨,nenek 👵,kakek 👴,anak 🧒,keluarga 👪,teman 🧑‍🤝‍🧑,sekolah 🏫,kantor 🏢`.split(',').map(s => { const i = s.lastIndexOf(' '); return [s.slice(0, i), s.slice(i + 1)]; }));
const UKURAN = 8, NYAWA = 5, KEY = 'ah-jalur';
const hari = (d = new Date()) => d.toLocaleDateString('sv');
const kemarin = () => hari(new Date(Date.now() - 864e5));
const awal = () => ({ xp: 0, streak: 0, last: '', selesai: {}, xpHari: {}, lv: {}, kes: {} });
const MAXLV = 5, nyawaLv = lv => Math.max(3, NYAWA - Math.floor((lv || 0) / 2)); // makin tinggi level, makin sedikit nyawa
const lvUp = (p, id) => (p.lv[id] = Math.min(MAXLV, (p.lv[id] || 0) + 1));
const baca = () => ({ ...awal(), ...store.get(KEY, {}) });
const nama = t => t.replace(/^TOEFL (iBT 2026|ITP): /, '').replace(/^TOEFL /, '');

// Pecah tiap bank jadi pelajaran ±8 soal. Soal satu bacaan atau satu transkrip tidak dipisah.
// Id berawalan "kosa:" adalah tema kosakata (data kata) yang dimainkan sebagai latihan dengar, cocokkan, dan susun.
export function susun(banks, kode, kata) {
  const j = JALUR[kode];
  return j && j.unit.map(([judul, ids]) => ({
    judul, pel: ids.flatMap(id => {
      if (id.startsWith('kosa:')) {
        const t = kata?.tema.find(x => x.id === id.slice(5));
        return t ? [{ id: `${kode}-${id}`, kosa: t, judul: t.judul }] : [];
      }
      const b = banks.get(id); if (!b) return [];
      const idx = b.questions.map((q, i) => [q, i]).filter(([q]) => !Array.isArray(q.a) && !q.s);
      const grup = [];
      idx.forEach(([q, i]) => {
        const kunci = q.p || q.say || '', g = grup.at(-1);
        if (g && (g.idx.length < UKURAN || (kunci && g.kunci === kunci))) { g.idx.push(i); g.kunci = kunci; }
        else grup.push({ idx: [i], kunci });
      });
      return grup.map((g, n) => ({ id: `${id}:${g.idx[0]}`, bank: id, idx: g.idx, judul: `${nama(b.title)} ${n + 1}` }));
    })
  }));
}

const acak = a => { a = [...a]; for (let i = a.length; i > 1; i--) { const j = Math.floor(Math.random() * i); [a[i - 1], a[j]] = [a[j], a[i - 1]]; } return a; };
const norm = t => String(t).toLowerCase().replace(/[^\p{L}\p{N} ]/gu, '').replace(/\s+/g, ' ').trim();
let kataCache = {};
const muatKata = f => kataCache[f] ||= fetch(new URL('../' + f, import.meta.url)).then(r => r.json());

// bunyi singkat benar/salah, hanya setelah pengguna menyentuh layar
let ctx;
function bunyi(ok) {
  try {
    ctx ||= new (globalThis.AudioContext || globalThis.webkitAudioContext)();
    [ok ? [660, 880] : [220, 160]].flat().forEach((f, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = f; o.type = ok ? 'sine' : 'triangle';
      g.gain.setValueAtTime(.12, ctx.currentTime + i * .12); g.gain.exponentialRampToValueAtTime(.001, ctx.currentTime + i * .12 + .15);
      o.connect(g).connect(ctx.destination); o.start(ctx.currentTime + i * .12); o.stop(ctx.currentTime + i * .12 + .16);
    });
  } catch { /* tanpa suara */ }
}

// Latihan satu tema kata: cocokkan, dengar lalu pilih, terjemahkan, ketik yang didengar, dan susun kalimat.
function latihanKosa(t, kata) {
  kata.tema.forEach(x => x.kana && x.kata.forEach(w => w[2] && SAY.set(w[0], w[2]))); // huruf lepas dibaca dengan harakat supaya vokalnya jelas
  const lang = kata.lang, W = t.kana ? [...t.kata] : acak(t.kata), pool = kata.tema.filter(x => !t.kana || (x.kana && x.id[0] === t.id[0])).flatMap(x => x.kata), g = i => W[i % W.length];
  const opsi = (benar, i) => { // pilihan jawaban: kata benar + 3 pengecoh (dari tema sama dulu)
    const lain = acak([...t.kata, ...pool].filter(x => x[i] !== benar[i] && x[1] !== benar[1]).filter((x, n, a) => a.findIndex(y => y[i] === x[i]) === n)).slice(0, 3).map(x => x[i]);
    const o = acak([benar[i], ...lain]); return { o, a: o.indexOf(benar[i]) };
  };
  const ket = (w, i) => `${w[0]}${w[2] && !t.kana ? ` (${w[2]})` : ''} = ${w[1]}`;
  const dengar = w => ({ k: 'mcq', ucap: w[0], lang, auto: true, q: { q: t.kana ? 'Huruf apa yang kamu dengar? Pilih bunyinya' : 'Apa arti kata yang kamu dengar?', ...opsi(w, 1), e: ket(w) } });
  const terjemah = w => ({ k: 'mcq', lang, q: { q: t.kana ? `Pilih huruf untuk bunyi "${w[1]}"` : `Pilih kata untuk "${w[1]}"`, ...opsi(w, 0), e: ket(w) }, ucapJawab: true });
  const jwbKetik = w => t.kana ? w[1] : (w[2] || w[0]);
  const gambarSoal = w => { // pilih gambar: tiga gambar, kata asing sebagai keterangan
    const pakai = [...t.kata, ...pool].filter((x, n, a) => GBR[x[1]] && a.findIndex(y => y[1] === x[1]) === n);
    const lain = acak(pakai.filter(x => x[1] !== w[1] && GBR[x[1]] !== GBR[w[1]])).slice(0, 2);
    const o = acak([w, ...lain]);
    return { k: 'mcq', lang, ucapJawab: true, gbr: o.map(x => GBR[x[1]]), q: { q: `Mana gambar untuk "${w[1]}"?`, o: o.map(x => x[0]), a: o.indexOf(w), e: ket(w) } };
  };
  const ketik = w => ({ k: 'ketik', ucap: w[0], lang, auto: true, q: { q: /^(en|de|nl|ms)/.test(lang) ? (bisaSuara() ? 'Ketik kata yang kamu dengar' : `Ketik dalam bahasa asing: "${w[1]}"`) : (bisaSuara() ? 'Ketik yang kamu dengar dengan huruf latin' : `Ketik dengan huruf latin: ${w[0]}`), a: jwbKetik(w), e: ket(w) } });
  const cocok = ws => ({ k: 'match', lang, kana: t.kana, ws, m: { sel: null, done: [], bad: null, salah: false }, kanan: acak(ws.map((_, i) => i)) });
  const susunK = (k, i) => {
    const en = k[0].replace(/[.?!]$/, ''), kata = en.split(' '), ekstra = acak(t.kalimat.filter((_, n) => n !== i).flatMap(x => x[0].replace(/[.?!]$/, '').split(' ')).filter(x => !kata.includes(x))).slice(0, 2);
    return { k: 'susun', lang, ucap: k[0], target: en, chips: acak([...kata, ...ekstra]), pilih: [], id: k[1] };
  };
  const bicara = (teks, arti, rom) => ({ k: 'bicara', lang, ucap: teks, teks: /^(ja|zh)/.test(lang) ? teks.replace(/ /g, '') : teks, arti, rom });
  const lat = [cocok(W.slice(0, 5)), dengar(g(0)), terjemah(g(1)), dengar(g(2)), ketik(g(3)), terjemah(g(4)),
    cocok(W.slice(5)), dengar(g(5)), ketik(g(6)), terjemah(g(7)), dengar(g(8)), terjemah(g(9)),
    ...t.kalimat.map(susunK)];
  const bergbr = W.filter(w => GBR[w[1]]);
  if (!t.kana && bergbr.length >= 3) { lat.splice(1, 0, gambarSoal(bergbr[0])); lat.splice(9, 0, gambarSoal(bergbr[bergbr.length - 1])); }
  if (!t.kana && bisaKenali()) { // latihan bicara hanya muncul kalau browser bisa mengenali suara
    lat.splice(7, 0, bicara(g(2)[0], g(2)[1], g(2)[2]));
    lat.push(t.kalimat[0] ? bicara(t.kalimat[0][0], t.kalimat[0][1]) : bicara(g(8)[0], g(8)[1], g(8)[2]));
  }
  return lat;
}

export function jalurPage(main, banks, kode, pelId) {
  const j = JALUR[kode];
  if (!j) return hub(main);
  document.title = `Jalur ${j.nama} · AIFesta LearnHub`;
  let hidup = true;
  (j.kata ? muatKata(j.kata) : Promise.resolve(null)).then(kata => {
    if (!hidup) return;
    const units = susun(banks, kode, kata), semua = units.flatMap(u => u.pel);
    const pid = pelId && decodeURIComponent(pelId), kes = baca().kes[kode] || [];
    const pel = pid === 'salah' ? (kes.length ? { id: 'salah:' + kode, latihan: true, src: kes.slice(0, 10).map(k => k.split('#')), judul: 'Latihan dari kesalahan' } : null) : pid && semua.find(p => p.id === pid);
    pel ? pelajaran(main, banks, kode, pel, semua, kata) : peta(main, kode, j, units, semua, kes.length);
  });
  return () => { hidup = false; stopSuara(); };
}

function hub(main) {
  document.title = 'Belajar bahasa · AIFesta LearnHub';
  const p = baca(), kartu = k => `<a href="#/jalur/${k}"><b>${esc(JALUR[k].nama)}</b><small>${esc(JALUR[k].ket)}</small></a>`;
  main.innerHTML = `<section class="wrap narrow jalur"><h1>Belajar bahasa</h1><p>Pelajaran pendek berurutan, dengan XP dan streak harian. Jalur bahasa ada di bagian Luar negeri.</p>
    <ul class="jstat"><li><b>${p.last === hari() || p.last === kemarin() ? p.streak : 0}</b> hari beruntun</li><li><b>${p.xp}</b> XP</li></ul>
    <h2>Bahasa</h2><div class="jurgrid">${kartu('inggris')}${kartu('jepang')}${kartu('korea')}${kartu('jerman')}${kartu('belanda')}${kartu('melayu')}${kartu('mandarin')}${kartu('arab')}${kartu('rusia')}</div>
    <h2>Persiapan tes</h2><div class="jurgrid">${kartu('toefl')}</div></section>`;
}

function peta(main, kode, j, units, semua, nKes = 0) {
  const p = baca(), aktif = p.last === hari() || p.last === kemarin() ? p.streak : 0;
  const sudah = semua.filter(x => p.selesai[x.id]).length, lanjut = semua.find(x => !p.selesai[x.id]);
  main.innerHTML = `<section class="wrap narrow jalur">
    <div class="jhead">${mascot('hai', 'mini')}<div><h1>Jalur ${esc(j.nama)}</h1><p>${esc(j.ket)}</p></div></div>
    <ul class="jstat"><li><b>${aktif}</b> hari beruntun</li><li><b>${p.xp}</b> XP</li><li><b>${p.xpHari[hari()] || 0}</b> XP hari ini</li><li><b>${sudah}/${semua.length}</b> pelajaran</li></ul>
    <div class="bar"><span style="width:${sudah / semua.length * 100}%"></span></div>
    ${pilihSuaraHtml(j.suara || (kode === 'jepang' ? 'ja-JP' : 'en-US'))}
    ${j.cetak ? '<p class="cetakbar"><a class="btn" href="#/cetak">Lembar cetak: bagan, lembar tulis, tes</a> <small>Untuk latihan dengan pensil atau pulpen.</small></p>' : ''}
    ${lanjut ? `<p><a class="btn primary" href="#/jalur/${kode}/${encodeURIComponent(lanjut.id)}">${sudah ? 'Lanjut' : 'Mulai'}: ${esc(lanjut.judul)}</a></p>` : '<p class="note">Semua pelajaran sudah selesai. Ulangi kapan saja untuk menjaga streak.</p>'}
    ${nKes ? `<p><a class="btn" href="#/jalur/${kode}/salah">Latihan dari kesalahan (${nKes} soal)</a></p>` : ''}
    ${units.map((u, ui) => `<h2 class="junit">Unit ${ui + 1}: ${esc(u.judul)}</h2><ol class="jpath">${u.pel.map((x, i) => {
      const s = p.selesai[x.id], cur = x === lanjut;
      return `<li style="--off:${[0, 1, 2, 1][i % 4]}"><a href="#/jalur/${kode}/${encodeURIComponent(x.id)}" class="${s ? 'done' : ''} ${cur ? 'cur' : ''}" aria-label="${esc(x.judul)}${s ? `, ${s} bintang` : ''}${p.lv[x.id] ? `, level ${p.lv[x.id]}` : ''}"><b>${i + 1}</b><small>${esc(x.judul)}</small><span aria-hidden="true">${p.lv[x.id] ? `<em class="lv">Lv ${p.lv[x.id]}</em> ` : ''}${s ? '★'.repeat(s) + '☆'.repeat(3 - s) : ''}</span></a></li>`;
    }).join('')}</ol>`).join('')}
    <p class="note">Progres dan streak tersimpan di browser ini saja. Streak naik tiap hari kamu menyelesaikan minimal satu pelajaran. Nyawa ${NYAWA} per pelajaran, dan soal yang salah diulang di akhir.</p>
  </section>`;
  pasangSuara(main);
}

function pelajaran(main, banks, kode, pel, semua, kata) {
  const lv0 = pel.latihan ? 0 : baca().lv[pel.id] || 0, nyawaMax = nyawaLv(lv0);
  let ex = pel.kosa ? latihanKosa(pel.kosa, kata)
    : (pel.src || pel.idx.map(i => [pel.bank, i])).map(([b, i]) => ({ k: typeof banks.get(b).questions[i].a === 'string' ? 'ketik' : 'mcq', q: banks.get(b).questions[i], kunci: `${b}#${i}` }));
  if (lv0 >= 1 && !pel.src && !ex.some(e => e.q?.p || e.q?.say)) ex = acak(ex); // level 1+: urutan diacak (kecuali soal berbacaan)
  let antre, nyawa, awalBenar, salah, tertutup, pilih, ok, combo, dilewati = 0;
  const mulai = () => { antre = ex.map((_, i) => i); nyawa = nyawaMax; awalBenar = 0; salah = new Set(); tertutup = false; pilih = null; ok = null; combo = 0; dilewati = 0; ex.forEach(e => { if (e.m) Object.assign(e.m, { sel: null, done: [], bad: null, salah: false }); if (e.pilih) e.pilih = []; }); };
  mulai();
  const sec = document.createElement('section');
  sec.className = 'wrap narrow jalur lesson'; main.replaceChildren(sec);
  const ucap = (t, lang, fn) => { if (!ucapEn(SAY.get(t) || t, fn, lang)) { /* tanpa suara */ } };
  const tombolSuara = (e) => bisaSuara() && e.ucap ? `<button type="button" class="btn speak" data-ucap="${esc(e.ucap)}" data-lang="${e.lang || 'en-US'}" aria-label="Dengar">Dengar</button>` : '';

  const gambar = () => {
    if (!antre.length) return selesai();
    if (nyawa <= 0) return habis();
    const e = ex[antre[0]], total = ex.length, maju = total - new Set(antre).size, q = e.q;
    let isi = '', kontrol = '<small>Pilih satu jawaban.</small>';
    if (e.k === 'match') {
      const m = e.m, kls = (side, i) => `${m.done.includes(i) ? 'ok' : ''} ${m.sel && m.sel[0] === side && m.sel[1] === i ? 'sel' : ''} ${m.bad && m.bad.some(([sd, ii]) => sd === side && ii === i) ? 'bad' : ''}`;
      isi = `<p class="qtext">Cocokkan pasangan yang artinya sama</p><div class="match"><div>${e.ws.map((w, i) => `<button type="button" class="opt ${kls('l', i)}" data-side="l" data-i="${i}" ${m.done.includes(i) ? 'disabled' : ''}><span>${esc(w[0])}${w[2] && !e.kana ? `<small class="rom">${esc(w[2])}</small>` : ''}</span></button>`).join('')}</div><div>${e.kanan.map(i => `<button type="button" class="opt ${kls('r', i)}" data-side="r" data-i="${i}" ${m.done.includes(i) ? 'disabled' : ''}><span>${esc(e.ws[i][1])}</span></button>`).join('')}</div></div>`;
      kontrol = '<small>Ketuk satu kata, lalu pasangannya.</small>';
    } else if (e.k === 'bicara') {
      isi = `<p class="qtext">Ucapkan ini dengan keras</p><p class="prompt" lang="${e.lang.slice(0, 2)}">${esc(e.teks)}</p>${e.rom ? `<p class="rom2">${esc(e.rom)}</p>` : ''}<p class="meta">${esc(e.arti || '')}</p>${tombolSuara(e)}
        <p><button type="button" class="btn primary mic" id="mic" ${tertutup ? 'disabled' : ''}>Tekan lalu bicara</button></p><p class="status" id="stmic" aria-live="polite">${tertutup ? '' : 'Dengarkan contohnya dulu kalau perlu.'}</p>`;
      kontrol = tertutup ? '' : '<button type="button" class="btn" id="lewati">Tidak bisa bicara sekarang</button>';
    } else if (e.k === 'susun') {
      isi = `<p class="qtext">Susun kalimat ini dalam bahasa Inggris</p><div class="bicara">${mascot('hai', 'mini')}<p class="prompt gelembung">${esc(e.id)}</p></div>${tombolSuara(e)}
        <div class="susun jawab" aria-label="Jawabanmu">${e.pilih.map(i => `<button type="button" class="chip" data-un="${i}" ${tertutup ? 'disabled' : ''}>${esc(e.chips[i])}</button>`).join('')}</div>
        <div class="susun bank">${e.chips.map((c, i) => `<button type="button" class="chip" data-add="${i}" ${e.pilih.includes(i) || tertutup ? 'disabled' : ''}>${esc(c)}</button>`).join('')}</div>`;
      kontrol = tertutup ? '' : `<button type="button" class="btn primary" id="cekS" ${e.pilih.length ? '' : 'disabled'}>Cek</button>`;
    } else {
      const typed = e.k === 'ketik';
      isi = `${sayHtml(q, tertutup)}${q.p ? `<details class="passage" open><summary>Bacaan</summary><p>${esc(q.p)}</p></details>` : ''}<p class="qtext">${teks(q.q)}</p>${tombolSuara(e)}
        ${typed ? `<form class="typed"><input name="v" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Ketik jawaban" ${tertutup ? `value="${esc(pilih)}" readonly` : ''}></form>`
          : e.gbr ? `<div class="opts gbr">${q.o.map((o, i) => `<button type="button" class="opt ${tertutup && i === q.a ? 'ok' : ''} ${tertutup && i === pilih && i !== q.a ? 'bad' : ''}" style="--n:${i}" data-i="${i}" ${tertutup ? 'disabled' : ''}><i class="gmb" aria-hidden="true">${e.gbr[i]}</i><span>${esc(o)}</span><b>${i + 1}</b></button>`).join('')}</div>`
          : `<div class="opts">${q.o.map((o, i) => `<button type="button" class="opt ${tertutup && i === q.a ? 'ok' : ''} ${tertutup && i === pilih && i !== q.a ? 'bad' : ''}" data-i="${i}" ${tertutup ? 'disabled' : ''}><b>${i + 1}</b><span>${teks(o)}</span></button>`).join('')}</div>`}`;
      if (typed) kontrol = '<button type="button" class="btn primary" id="cek">Cek</button>';
    }
    const jwb = e.k === 'susun' ? e.target + '.' : typeof q?.a === 'string' ? q.a : '';
    sec.innerHTML = `<div class="lbar"><a href="#/jalur/${kode}" aria-label="Keluar" class="x">×</a><div class="bar"><span style="width:${maju / total * 100}%"></span></div><b class="nyawa" aria-label="${nyawa} nyawa">♥ ${nyawa}</b></div>
      <div class="card">${isi}</div>
      <div class="lfoot ${tertutup ? (ok ? 'ok' : 'bad') : ''}">${tertutup ? `<div class="fb">${mascot(ok ? 'senang' : 'coba', 'mini')}<p><b>${e.k === 'bicara' ? (ok ? 'Bagus!' : 'Belum cocok.') : ok ? (combo >= 3 ? `Benar! ${combo} beruntun` : 'Benar.') : `Belum tepat${jwb ? `, jawabannya: ${esc(jwb)}` : ''}.`}</b> ${e.k === 'match' ? '' : e.k === 'bicara' ? `Terdengar: "${esc(e.hasil.teks)}" (${Math.round(e.hasil.skor * 100)}% cocok)` : teks(q?.e || (e.k === 'susun' ? e.target + ' = ' + e.id : ''))}</p></div>${e.k === 'bicara' && !ok ? '<button type="button" class="btn" id="coba">Coba lagi</button> ' : ''}<button type="button" class="btn primary" id="lanjut">Lanjut</button>` : kontrol}</div>`;
    sec.querySelector('input')?.focus();
    if (e.auto && !tertutup && !e.diputar) { e.diputar = 1; ucap(e.ucap, e.lang); }
  };
  const akhiri = (okk, { ulang = true, bayar = true } = {}) => {
    const e = ex[antre[0]], key = antre[0];
    ok = okk; tertutup = true; combo = okk ? combo + 1 : 0; bunyi(okk);
    if (!okk) { if (bayar) nyawa--; salah.add(key); if (ulang) e.diputar = 0; } else if (!salah.has(key)) awalBenar++;
    gambar();
  };
  const lanjut = () => { const k = antre.shift(); if (!ok && !['match', 'bicara'].includes(ex[k].k)) antre.push(k); if (ex[k].pilih && !ok) ex[k].pilih = []; stopSuara(); tertutup = false; pilih = null; ok = null; gambar(); };
  const cocok = (e, v) => e.k === 'ketik' ? isCorrect(e.q, v) : v === e.q.a;

  sec.onclick = e => {
    const x = ex[antre[0]], t = e.target;
    const sp = t.closest('[data-ucap]'); if (sp) return ucap(sp.dataset.ucap, sp.dataset.lang);
    if (t.id === 'lanjut') return lanjut();
    if (t.id === 'coba') { tertutup = false; ok = null; return gambar(); }
    if (tertutup) return;
    if (x.k === 'bicara') {
      if (t.id === 'lewati') { dilewati++; antre.shift(); return gambar(); }
      if (t.id === 'mic') {
        const st = sec.querySelector('#stmic'); t.disabled = true; st.textContent = 'Mendengarkan... bicara sekarang.';
        kenali(x.lang, [x.teks, x.rom].filter(Boolean)).then(h => {
          if (h.galat) { t.disabled = false; st.textContent = pesanGalat(h.galat); return; }
          x.hasil = h; ok = h.skor >= LULUS(x.lang); tertutup = true; bunyi(ok); combo = ok ? combo + 1 : 0;
          if (ok) awalBenar++; else salah.add(antre[0]);
          gambar();
        });
      }
      return;
    }
    const o = t.closest('.opt');
    if (x.k === 'match' && o) {
      const m = x.m, side = o.dataset.side, i = +o.dataset.i;
      if (side === 'l') ucap(x.ws[i][0], x.lang);
      if (!m.sel || m.sel[0] === side) { m.sel = [side, i]; return gambar(); }
      const [l, r] = side === 'l' ? [i, m.sel[1]] : [m.sel[1], i];
      if (l === r) { m.done.push(l); m.sel = null; bunyi(true); if (m.done.length === x.ws.length) return akhiri(!m.salah, { ulang: false, bayar: false }); return gambar(); }
      m.bad = [[side, i], m.sel]; m.sel = null; m.salah = true; nyawa--; bunyi(false); combo = 0; gambar();
      setTimeout(() => { m.bad = null; if (nyawa > 0 && ex[antre[0]] === x && !tertutup) gambar(); }, 500);
      return;
    }
    if (x.k === 'susun') {
      if (t.dataset.add !== undefined) { x.pilih.push(+t.dataset.add); return gambar(); }
      if (t.dataset.un !== undefined) { x.pilih = x.pilih.filter(i => i !== +t.dataset.un); return gambar(); }
      if (t.id === 'cekS') return akhiri(norm(x.pilih.map(i => x.chips[i]).join(' ')) === norm(x.target));
      return;
    }
    if (x.k === 'ketik') { if (t.id === 'cek') { const v = sec.querySelector('input').value; if (v.trim()) { pilih = v; akhiri(cocok(x, v)); } } return; }
    if (o) { pilih = +o.dataset.i; if (x.ucapJawab) ucap(x.q.o[pilih], x.lang); akhiri(cocok(x, pilih)); }
  };
  // tombol keyboard: 1-9 memilih opsi, Enter melanjutkan setelah dijawab
  const kunci = ev => {
    if (!sec.isConnected) return document.removeEventListener('keydown', kunci);
    if (/input|textarea/i.test(ev.target.tagName) || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if (ev.key === 'Enter' && sec.querySelector('#lanjut')) { ev.preventDefault(); return sec.querySelector('#lanjut').click(); }
    if (/^[1-9]$/.test(ev.key)) sec.querySelectorAll('.opts .opt:not([disabled])')[+ev.key - 1]?.click();
  };
  document.addEventListener('keydown', kunci);
  sec.onsubmit = e => { e.preventDefault(); if (!tertutup) sec.querySelector('#cek')?.click(); else sec.querySelector('#lanjut')?.click(); };

  const habis = () => {
    sec.innerHTML = `<div class="card jend">${mascot('coba', 'hero-mascot')}<h1>Nyawa habis</h1><p>Tenang, ini latihan. Baca lagi pembahasannya, lalu coba ulang pelajaran ini.</p><p><button type="button" class="btn primary" id="ulang">Coba lagi</button> <a class="btn" href="#/jalur/${kode}">Kembali ke peta</a></p></div>`;
    sec.querySelector('#ulang').onclick = () => { mulai(); gambar(); };
  };
  const selesai = () => {
    const p = baca(), tgl = hari(), bintang = salah.size === 0 ? 3 : salah.size <= 2 ? 2 : 1;
    const xp = awalBenar * 10 + 5, lvLama = lv0;
    p.streak = p.last === tgl ? p.streak : p.last === kemarin() ? p.streak + 1 : 1;
    p.last = tgl; p.xp += xp; p.xpHari[tgl] = (p.xpHari[tgl] || 0) + xp;
    p.xpHari = Object.fromEntries(Object.entries(p.xpHari).slice(-14));
    if (!pel.latihan) { p.selesai[pel.id] = Math.max(p.selesai[pel.id] || 0, bintang); if (bintang >= 2) lvUp(p, pel.id); }
    // catat soal bank yang salah di percobaan pertama; yang kini benar dihapus dari daftar
    const kes = new Set(p.kes[kode] || []);
    ex.forEach((e, i) => { if (!e.kunci) return; if (salah.has(i)) kes.add(e.kunci); else kes.delete(e.kunci); });
    p.kes[kode] = [...kes].slice(-60);
    store.set(KEY, p);
    const lvBaru = p.lv[pel.id] || 0, naik = !pel.latihan && lvBaru > lvLama;
    const i = semua.indexOf(pel), nx = semua[i + 1], benar = ex.length - dilewati - salah.size, dari = ex.length - dilewati;
    bunyi(true);
    sec.innerHTML = `<div class="card jend">${mascot('senang', 'hero-mascot bob')}<h1>${pel.latihan ? 'Latihan selesai' : 'Pelajaran selesai'}</h1><p class="stars pop" aria-label="${bintang} bintang">${[0, 1, 2].map(n => `<span style="--n:${n}" class="${n < bintang ? 'on' : ''}">${n < bintang ? '★' : '☆'}</span>`).join('')}</p>
      ${naik ? `<p class="lvup">Level ${lvBaru} dari ${MAXLV}${lvBaru === MAXLV ? ': penuh!' : ''}${nyawaLv(lvBaru) < nyawaLv(lvLama) ? ` Nyawa jadi ${nyawaLv(lvBaru)}.` : ''}</p>` : ''}
      <ul class="minggu" aria-label="Tujuh hari terakhir">${[6, 5, 4, 3, 2, 1, 0].map(n => { const d = new Date(Date.now() - n * 864e5); return `<li class="${p.xpHari[hari(d)] ? 'on' : ''}"><i></i><small>${d.toLocaleDateString('id-ID', { weekday: 'narrow' })}</small></li>`; }).join('')}</ul>
      <ul class="jstat"><li><b class="hit" data-to="${xp}">+0</b> XP</li><li><b>${p.streak}</b> hari beruntun</li><li><b>${benar}/${dari}</b> benar di percobaan pertama</li></ul>
      <div class="bar akurasi" aria-label="Akurasi ${dari ? Math.round(benar / dari * 100) : 0} persen"><span style="--w:${dari ? benar / dari * 100 : 0}%"></span></div>
      <p>${nx && !pel.latihan ? `<a class="btn primary" href="#/jalur/${kode}/${encodeURIComponent(nx.id)}">Pelajaran berikutnya</a> ` : ''}${salah.size && !pel.latihan ? `<a class="btn" href="#/jalur/${kode}/salah">Latihan dari kesalahan</a> ` : ''}<a class="btn" href="#/jalur/${kode}">Peta jalur</a></p></div>`;
    const hit = sec.querySelector('.hit'), t0 = performance.now();
    const tik = now => { const f = Math.min(1, (now - t0) / 900); hit.textContent = '+' + Math.round(xp * f); if (f < 1) requestAnimationFrame(tik); };
    requestAnimationFrame(tik);
    if (bintang >= 2 || naik) confetti(sec);
  };
  gambar();
}
