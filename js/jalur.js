// Jalur belajar ala Duolingo: pelajaran pendek berurutan, XP, streak, dan nyawa.
// Soalnya diambil dari bank yang sudah ada, jadi jalur bahasa lain tinggal menambah daftar di JALUR.
import { esc, teks, store } from './app.js';
import { isCorrect } from './score.js';
import { sayHtml, stopSuara } from './toefl.js';
import { mascot } from './mascot.js';

export const JALUR = {
  inggris: {
    nama: 'Bahasa Inggris', ket: 'Bahasa Inggris umum, dari dasar sampai dipakai di sekolah, kerja, dan tes.',
    unit: [
      ['Dasar: grammar dan kosakata', ['toefl-dasar-1', 'toefl-dasar-2', 'toefl-kosakata-dasar']],
      ['Sehari-hari: membaca dan mendengar', ['toefl-ibt-read-daily-life', 'toefl-ibt-listen-response', 'toefl-ibt-listen-conversation', 'toefl-ibt-listen-announcement']],
      ['Bahasa Inggris SMA', ['sma-bhs-ing-10', 'sma-bhs-ing-11', 'sma-bhs-ing-12']],
      ['Untuk kerja', ['english-interview', 'bumn-inggris']],
      ['Membaca dan menulis lanjut', ['toefl-ibt-complete-words', 'toefl-ibt-build-sentence', 'utbk-literasi-inggris']]
    ]
  },
  toefl: {
    nama: 'TOEFL', ket: 'Dari dasar bahasa Inggris sampai format iBT 2026 dan ITP.',
    unit: [
      ['Dasar bahasa Inggris', ['toefl-dasar-1', 'toefl-dasar-2', 'toefl-kosakata-dasar']],
      ['iBT 2026: Reading dan Writing', ['toefl-ibt-complete-words', 'toefl-ibt-read-daily-life', 'toefl-ibt-build-sentence']],
      ['iBT 2026: Listening', ['toefl-ibt-listen-response', 'toefl-ibt-listen-conversation', 'toefl-ibt-listen-announcement', 'toefl-ibt-listen-talk']],
      ['Grammar ITP', ['toefl-structure', 'toefl-structure-2', 'toefl-written', 'toefl-written-2']],
      ['Reading akademik', ['toefl-reading', 'toefl-reading-2', 'toefl-reading-3']],
      ['Kosakata akademik', ['toefl-vocab-akademik-1', 'toefl-vocab-akademik-2']]
    ]
  }
};
const UKURAN = 8, NYAWA = 5, KEY = 'ah-jalur';
const hari = (d = new Date()) => d.toLocaleDateString('sv');
const kemarin = () => hari(new Date(Date.now() - 864e5));
const awal = () => ({ xp: 0, streak: 0, last: '', selesai: {}, xpHari: {} });
const baca = () => ({ ...awal(), ...store.get(KEY, {}) });
const nama = t => t.replace(/^TOEFL (iBT 2026|ITP): /, '').replace(/^TOEFL /, '');

// Pecah tiap bank jadi pelajaran ±8 soal. Soal satu bacaan atau satu transkrip tidak dipisah.
export function susun(banks, kode) {
  const j = JALUR[kode];
  return j && j.unit.map(([judul, ids]) => ({
    judul, pel: ids.flatMap(id => {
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

export function jalurPage(main, banks, kode, pelId) {
  const j = JALUR[kode];
  if (!j) return hub(main);
  const units = susun(banks, kode), semua = units.flatMap(u => u.pel);
  document.title = `Jalur ${j.nama} · AIFesta LearnHub`;
  const pel = pelId && semua.find(p => p.id === decodeURIComponent(pelId));
  return pel ? pelajaran(main, banks, kode, pel, semua) : peta(main, kode, j, units, semua);
}

function hub(main) {
  document.title = 'Jalur belajar · AIFesta LearnHub';
  const p = baca();
  main.innerHTML = `<section class="wrap narrow jalur"><h1>Jalur belajar</h1><p>Pilih bahasa. Tiap jalur berisi pelajaran pendek berurutan, dengan XP dan streak harian.</p>
    <ul class="jstat"><li><b>${p.last === hari() || p.last === kemarin() ? p.streak : 0}</b> hari beruntun</li><li><b>${p.xp}</b> XP</li></ul>
    <div class="jurgrid">${Object.entries(JALUR).map(([k, j]) => `<a href="#/jalur/${k}"><b>${esc(j.nama)}</b><small>${esc(j.ket)}</small></a>`).join('')}</div>
    <p class="note">Bahasa Jepang menyusul.</p></section>`;
}

function peta(main, kode, j, units, semua) {
  const p = baca(), aktif = p.last === hari() || p.last === kemarin() ? p.streak : 0;
  const sudah = semua.filter(x => p.selesai[x.id]).length, lanjut = semua.find(x => !p.selesai[x.id]);
  main.innerHTML = `<section class="wrap narrow jalur">
    <div class="jhead">${mascot('hai', 'mini')}<div><h1>Jalur ${esc(j.nama)}</h1><p>${esc(j.ket)}</p></div></div>
    <ul class="jstat"><li><b>${aktif}</b> hari beruntun</li><li><b>${p.xp}</b> XP</li><li><b>${p.xpHari[hari()] || 0}</b> XP hari ini</li><li><b>${sudah}/${semua.length}</b> pelajaran</li></ul>
    <div class="bar"><span style="width:${sudah / semua.length * 100}%"></span></div>
    ${lanjut ? `<p><a class="btn primary" href="#/jalur/${kode}/${encodeURIComponent(lanjut.id)}">${sudah ? 'Lanjut' : 'Mulai'}: ${esc(lanjut.judul)}</a></p>` : '<p class="note">Semua pelajaran sudah selesai. Ulangi kapan saja untuk menjaga streak.</p>'}
    ${units.map((u, ui) => `<h2 class="junit">Unit ${ui + 1}: ${esc(u.judul)}</h2><ol class="jpath">${u.pel.map((x, i) => {
      const s = p.selesai[x.id], cur = x === lanjut;
      return `<li style="--off:${[0, 1, 2, 1][i % 4]}"><a href="#/jalur/${kode}/${encodeURIComponent(x.id)}" class="${s ? 'done' : ''} ${cur ? 'cur' : ''}" aria-label="${esc(x.judul)}${s ? `, ${s} bintang` : ''}"><b>${i + 1}</b><small>${esc(x.judul)}</small><span aria-hidden="true">${s ? '★'.repeat(s) + '☆'.repeat(3 - s) : ''}</span></a></li>`;
    }).join('')}</ol>`).join('')}
    <p class="note">Progres dan streak tersimpan di browser ini saja. Streak naik tiap hari kamu menyelesaikan minimal satu pelajaran. Nyawa ${NYAWA} per pelajaran, dan soal yang salah diulang di akhir.</p>
  </section>`;
}

function pelajaran(main, banks, kode, pel, semua) {
  const bank = banks.get(pel.bank), qs = pel.idx.map(i => bank.questions[i]);
  let antre = qs.map((_, i) => i), nyawa = NYAWA, awalBenar = 0, salah = new Set(), tertutup = false, pilih = null;
  const sec = document.createElement('section');
  sec.className = 'wrap narrow jalur lesson'; main.replaceChildren(sec);

  const gambar = () => {
    if (!antre.length) return selesai();
    if (nyawa <= 0) return habis();
    const q = qs[antre[0]], total = qs.length, maju = total - new Set(antre).size;
    const typed = typeof q.a === 'string';
    sec.innerHTML = `<div class="lbar"><a href="#/jalur/${kode}" aria-label="Keluar" class="x">×</a><div class="bar"><span style="width:${maju / total * 100}%"></span></div><b class="nyawa" aria-label="${nyawa} nyawa">♥ ${nyawa}</b></div>
      <div class="card">${sayHtml(q, tertutup)}${q.p ? `<details class="passage" open><summary>Bacaan</summary><p>${esc(q.p)}</p></details>` : ''}<p class="qtext">${teks(q.q)}</p>
      ${typed ? `<form class="typed"><input name="v" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Ketik jawaban" ${tertutup ? `value="${esc(pilih)}" readonly` : 'autofocus'}></form>`
        : `<div class="opts">${q.o.map((o, i) => `<button type="button" class="opt ${tertutup && i === q.a ? 'ok' : ''} ${tertutup && i === pilih && i !== q.a ? 'bad' : ''}" data-i="${i}" ${tertutup ? 'disabled' : ''}><b>${'ABCDEFGH'[i]}</b><span>${teks(o)}</span></button>`).join('')}</div>`}
      </div>
      <div class="lfoot ${tertutup ? (cocok(q) ? 'ok' : 'bad') : ''}">${tertutup ? `<p><b>${cocok(q) ? 'Benar.' : `Belum tepat${typed ? `, kuncinya ${esc(q.a)}` : ''}.`}</b> ${teks(q.e || '')}</p><button type="button" class="btn primary" id="lanjut">Lanjut</button>` : typed ? '<button type="button" class="btn primary" id="cek">Cek</button>' : '<small>Pilih satu jawaban.</small>'}</div>`;
    sec.querySelector('input')?.focus();
  };
  const cocok = q => typeof q.a === 'string' ? isCorrect(q, pilih) : pilih === q.a;
  const jawab = v => {
    const q = qs[antre[0]]; pilih = v;
    if (typeof q.a === 'string' && !String(v).trim()) return;
    tertutup = true;
    if (!cocok(q)) { nyawa--; salah.add(antre[0]); antre.push(antre[0]); } else if (!salah.has(antre[0])) awalBenar++;
    gambar();
  };
  sec.onclick = e => {
    const o = e.target.closest('.opt'), t = e.target;
    if (o && !tertutup) jawab(+o.dataset.i);
    else if (t.id === 'cek' && !tertutup) jawab(sec.querySelector('input').value);
    else if (t.id === 'lanjut') { stopSuara(); antre.shift(); tertutup = false; pilih = null; gambar(); }
  };
  sec.onsubmit = e => { e.preventDefault(); if (!tertutup) jawab(sec.querySelector('input').value); else sec.querySelector('#lanjut')?.click(); };

  const habis = () => {
    sec.innerHTML = `<div class="card jend">${mascot('coba', 'hero-mascot')}<h1>Nyawa habis</h1><p>Tenang, ini latihan. Baca lagi pembahasannya, lalu coba ulang pelajaran ini.</p><p><button type="button" class="btn primary" id="ulang">Coba lagi</button> <a class="btn" href="#/jalur/${kode}">Kembali ke peta</a></p></div>`;
    sec.querySelector('#ulang').onclick = () => { antre = qs.map((_, i) => i); nyawa = NYAWA; awalBenar = 0; salah = new Set(); tertutup = false; pilih = null; gambar(); };
  };
  const selesai = () => {
    const p = baca(), tgl = hari(), bintang = salah.size === 0 ? 3 : salah.size <= 2 ? 2 : 1;
    const xp = awalBenar * 10 + 5;
    p.streak = p.last === tgl ? p.streak : p.last === kemarin() ? p.streak + 1 : 1;
    p.last = tgl; p.xp += xp; p.xpHari[tgl] = (p.xpHari[tgl] || 0) + xp;
    p.xpHari = Object.fromEntries(Object.entries(p.xpHari).slice(-14));
    p.selesai[pel.id] = Math.max(p.selesai[pel.id] || 0, bintang);
    store.set(KEY, p);
    const i = semua.indexOf(pel), nx = semua[i + 1];
    sec.innerHTML = `<div class="card jend">${mascot('senang', 'hero-mascot bob')}<h1>Pelajaran selesai</h1><p class="stars" aria-label="${bintang} bintang">${'★'.repeat(bintang)}${'☆'.repeat(3 - bintang)}</p>
      <ul class="jstat"><li><b>+${xp}</b> XP</li><li><b>${p.streak}</b> hari beruntun</li><li><b>${qs.length - salah.size}/${qs.length}</b> benar di percobaan pertama</li></ul>
      <p>${nx ? `<a class="btn primary" href="#/jalur/${kode}/${encodeURIComponent(nx.id)}">Pelajaran berikutnya</a> ` : ''}<a class="btn" href="#/jalur/${kode}">Peta jalur</a></p></div>`;
  };
  gambar();
  return stopSuara;
}
