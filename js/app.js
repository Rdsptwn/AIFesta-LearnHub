import { isAnswered, isCorrect, points, maxPoints, scaledTarget, comboIdx } from './score.js';
import { aktif as skorAktif, ambil, kirim, tabel } from './skor.js';
import { analisis } from './analisis.js';
import { TUTORIALS } from './tutorial.js';
import { cvPage } from './cv.js';
import { kraepelinPage } from './kraepelin.js';
import { excelPage } from './excel.js';
import { anakPage, gameTiles } from './anak.js';
import { mascot } from './mascot.js';
import { rekamPage } from './rekam.js';
import { jalurPage } from './jalur.js';
import { cetakPage } from './cetak.js';
import { infoPage } from './info.js';
import { toeflPage, sayHtml, estimasiHtml } from './toefl.js';
import { arab } from './arab.js';
import { lembarPage, lembarTiles } from './lembar.js';

const CATS = {
  sekolah: 'Sekolah & kuliah', psikotes: 'Psikotes', bumn: 'BUMN', cpns: 'CPNS', pppk: 'PPPK', utbk: 'UTBK SNBT', toefl: 'TOEFL', luar: 'Luar negeri', k3: 'K3', dinas: 'Kedinasan, TNI, Polri', skill: 'Skill kerja'
};
const KELAS = { SD: [1, 2, 3, 4, 5, 6], SMP: [7, 8, 9], SMA: [10, 11, 12], SMK: [10, 11, 12] };
const GRUP = { SMA: ['SMA', 'SMA/SMK'], SMK: ['SMK', 'SMA/SMK'] }; // paket "SMA/SMK" (umum) tampil di keduanya
const BIDANG = ['Teknologi Informasi', 'Bisnis dan Manajemen', 'Teknologi Manufaktur dan Rekayasa', 'Energi dan Pertambangan', 'Teknologi Konstruksi dan Bangunan', 'Kesehatan dan Pekerjaan Sosial', 'Agribisnis dan Agriteknologi', 'Kemaritiman', 'Pariwisata', 'Seni dan Ekonomi Kreatif'];
const JUR = { SMA: ['IPA', 'IPS', 'Bahasa'], SMK: BIDANG };
const namaTingkat = l => l;
const rentang = k => k.length > 1 ? `${k[0]}–${k.at(-1)}` : k[0];
const LADDER = [
  ['TK', 'Angka, doa, dan huruf', 'latihan/sekolah/TK'], ['SD', 'Kelas 1–6', 'latihan/sekolah/SD'],
  ['SMP', 'Kelas 7–9', 'latihan/sekolah/SMP'], ['SMA', 'IPA, IPS, Bahasa', 'latihan/sekolah/SMA'], ['SMK', '10 bidang keahlian', 'latihan/sekolah/SMK'],
  ['Kuliah', 'TPA dan statistik', 'latihan/sekolah/Kuliah'], ['Kerja', 'Psikotes, BUMN, CPNS', 'latihan/psikotes']
];
const LETTERS = 'ABCDEFGH';
const main = document.getElementById('main');
const banks = new Map();
let cleanup = () => {};
let aktivitas = null;

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// teks soal: aman untuk HTML, teks Arab diberi huruf yang sesuai
export const teks = s => arab(esc(s));
export const materiHtml = b => b.materi ? `<details class="materi"><summary>Pelajari dulu (${b.materi.length} kartu)</summary><ul>${b.materi.map(m => `<li>
  ${m.img ? `<img src="${esc(m.img)}" alt="" loading="lazy">` : ''}<b>${esc(m.t)}</b>${m.ar ? `<p class="arab" lang="ar" dir="rtl">${esc(m.ar)}</p>` : ''}${m.latin ? `<p><i>${teks(m.latin)}</i></p>` : ''}${m.arti ? `<p>${esc(m.arti)}</p>` : ''}${m.ref ? `<small>${esc(m.ref)}</small>` : ''}</li>`).join('')}</ul></details>` : '';
export const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } },
  del(k) { try { localStorage.removeItem(k); } catch { /* mode privat */ } }
};
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const clock = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const list = () => [...banks.values()];
const bestOf = id => store.get('ah-history', []).filter(h => h.id === id).reduce((m, h) => Math.max(m, h.pct), -1);

function view(html, title) {
  main.innerHTML = html;
  document.title = title ? `${title} · AIFesta LearnHub` : 'AIFesta LearnHub: latihan soal TK sampai tes kerja';
}

/* ---------- beranda dan pintu masuk ---------- */
const jml = cat => list().filter(b => b.category === cat).reduce((n, b) => n + b.questions.length * !b.combine, 0);
const door = (zone, href, judul, ket, links, extra = '') => `<article class="door" data-zone="${zone}">${extra}<h2><a href="${href}">${judul}</a></h2><p>${ket}</p><ul>${links.map(([h, t]) => `<li><a href="${h}">${t}</a></li>`).join('')}</ul></article>`;
function home() {
  const total = list().reduce((n, b) => n + b.questions.length * !b.combine, 0);
  const s = loadSession();
  view(`
  <section class="wrap hero2">
    <h1>Mau belajar apa hari ini?</h1>
    <p class="lead">${total.toLocaleString('id-ID')} soal latihan dari TK sampai tes kerja. Gratis, tanpa akun. Pilih pintunya, sisanya kami tunjukkan.</p>
  </section>
  ${s ? `<section class="wrap resume card"><p>Kamu belum selesai di <b>${esc(s.title)}</b> (${s.v.filter(x => x !== null).length}/${s.items.length} terjawab).</p><a class="btn primary" href="#/kerjakan">Lanjutkan</a></section>` : ''}
  <section class="wrap doors" aria-label="Pilih tujuan">
    ${door('anak', '#/bermain', 'Anak TK dan SD', 'Belajar sambil bermain: hitung, huruf, hijaiyah, doa, dan lembar kerja bergambar.', [['#/bermain', 'Taman bermain'], ['#/latihan/sekolah/TK', 'Soal TK'], ['#/latihan/sekolah/SD', 'Soal SD 1–6']], mascot('hai', 'door-mascot'))}
    ${door('pelajar', '#/latihan/sekolah', 'Pelajar SMP, SMA, SMK', 'Soal per kelas dan jurusan, termasuk simulasi US dan UN per kurikulum.', [['#/latihan/sekolah/SMP', 'SMP'], ['#/latihan/sekolah/SMA', 'SMA (IPA, IPS, Bahasa)'], ['#/latihan/sekolah/SMK', 'SMK (10 bidang)'], ['#/latihan/sekolah/Kuliah', 'Kuliah']])}
    ${door('ujian', '#/ujian', 'Ujian dan seleksi', 'Simulasi CPNS, PPPK, BUMN, UTBK SNBT, TOEFL, dan tes luar negeri.', [['#/latihan/cpns', 'CPNS'], ['#/latihan/pppk', 'PPPK'], ['#/latihan/bumn', 'BUMN'], ['#/latihan/utbk', 'UTBK SNBT'], ['#/latihan/toefl', 'TOEFL'], ['#/latihan/luar', 'Luar negeri dan bahasa']])}
    ${door('karier', '#/karier', 'Karier dan CV', 'Pembuat CV ATS, psikotes, simulator Kraepelin, dan tutorial wawancara.', [['#/cv', 'Buat CV ATS'], ['#/latihan/psikotes', 'Psikotes'], ['#/kraepelin', 'Kraepelin'], ['#/info', 'Info karier'], ['#/tutorial', 'Tutorial']])}
    <a class="jbanner" href="#/jalur"><b>Baru: Jalur belajar bahasa</b><span>Bahasa Inggris dan TOEFL ala Duolingo. Dengar, cocokkan pasangan, susun kalimat, kumpulkan XP dan streak.</span></a>
  </section>
  <section class="wrap loker-depan" aria-label="Lowongan terbaru" id="lokerDepan"></section>
  <section class="wrap hero try-row">
    <div><h2>Coba satu soal dulu</h2><p class="lead">Belum yakin mulai dari mana? Jawab satu soal acak, lihat pembahasannya, lalu pilih pintu di atas.</p></div>
    <div class="try card" id="try" aria-live="polite"></div>
  </section>`);
  tryBox(); lokerDepan();
}

async function lokerDepan() {
  const box = document.getElementById('lokerDepan'); if (!box) return;
  try {
    const d = await (await fetch(new URL('data/lowongan.json', document.baseURI), { cache: 'no-cache' })).json();
    const per = {}; d.jobs.filter(x => x.tanggal).sort((x, y) => y.tanggal.localeCompare(x.tanggal)).forEach(x => (per[x.sumber] ||= []).push(x));
    const j = []; for (let i = 0; j.length < 4 && i < 10; i++) Object.values(per).forEach(l => l[i] && j.length < 4 && j.push(l[i])); // bergantian antar sumber supaya satu sumber tidak mendominasi
    if (!j.length || !document.body.contains(box)) return;
    box.innerHTML = `<div class="lk-head"><h2>Lowongan terbaru</h2><a href="#/info/lowongan">Lihat semua (${d.jobs.length})</a></div>${j.map(x => `<a class="job" href="${esc(x.url)}" target="_blank" rel="noopener noreferrer"><b>${esc(x.judul)}</b><span>${esc([x.perusahaan, x.lokasi].filter(Boolean).join(' · '))}</span><small>via ${esc(x.sumber)}</small></a>`).join('')}`;
  } catch { /* tanpa lowongan di beranda */ }
}

function ujianHub() {
  view(`<section class="wrap hub" data-zone="ujian"><h1>Ujian dan seleksi</h1><p class="lead">Pilih tes yang mau kamu tuju. Paket lengkap berwaktu dan berbobot seperti aslinya, ada juga latihan per bagian.</p>
  <ul class="tracks">${['cpns', 'pppk', 'bumn', 'utbk', 'toefl', 'luar', 'psikotes', 'dinas', 'k3', 'skill'].map(k => {
    const bs = list().filter(b => b.category === k);
    return `<li><a href="#/latihan/${k}" data-cat="${k}"><b>${CATS[k]}</b><span>${bs.map(b => esc(b.title.replace(/^[^:]+: /, ''))).slice(0, 4).join(' · ')}</span><i>${jml(k)} soal</i></a></li>`;
  }).join('')}</ul></section>`, 'Ujian dan seleksi');
}

function karierHub() {
  view(`<section class="wrap hub" data-zone="karier"><h1>Karier dan CV</h1><p class="lead">Alat bantu buat melamar kerja: CV, latihan psikotes, dan tutorial dari wawancara sampai tes gambar.</p>
  <div class="duo">
    <a class="card promo" href="#/cv"><b>Pembuat CV ATS</b><span>Ketik datamu, lihat hasilnya langsung, unduh sebagai PDF atau Word. Ada desain kreatif juga.</span></a>
    <a class="card promo" href="#/latihan/psikotes"><b>Latihan psikotes</b><span>${jml('psikotes')} soal: analogi, logika, deret, dan tes gambar.</span></a>
    <a class="card promo" href="#/excel"><b>Latihan rumus Excel</b><span>Ketik rumus SUM, IF, VLOOKUP, COUNTIF, dan kawan-kawan, lalu langsung diperiksa.</span></a>
    <a class="card promo" href="#/kraepelin"><b>Simulator Kraepelin</b><span>Menjumlah angka berkolom dengan waktu, lengkap dengan grafik kecepatan.</span></a>
    <a class="card promo" href="#/info"><b>Info karier</b><span>Kerja dan kuliah di luar negeri, kursus gratis, portal lowongan, lowongan terbaru.</span></a>
    <a class="card promo" href="#/tutorial"><b>Tutorial</b><span>Wawancara kerja, tes gambar, alur CPNS 2026, strategi TOEFL.</span></a>
  </div></section>`, 'Karier dan CV');
}

function tryBox() {
  const box = document.getElementById('try');
  const pool = ['cpns-tiu', 'toefl-structure', 'smp-campuran', 'sma-campuran'].flatMap(id => banks.get(id)?.questions || []);
  if (!box || !pool.length) return;
  const q = pool[Math.random() * pool.length | 0];
  box.innerHTML = `<p class="tag">Coba satu soal</p><p class="qtext">${esc(q.q)}</p>
    <div class="opts">${q.o.map((o, i) => `<button type="button" class="opt" data-i="${i}"><b>${LETTERS[i]}</b><span>${esc(o)}</span></button>`).join('')}</div><p class="fb"></p>`;
  box.querySelector('.opts').onclick = e => {
    const b = e.target.closest('.opt'); if (!b) return;
    const pick = +b.dataset.i;
    box.querySelectorAll('.opt').forEach((x, i) => { x.disabled = true; if (i === q.a) x.classList.add('ok'); });
    if (pick !== q.a) b.classList.add('bad');
    box.querySelector('.fb').innerHTML = `<b>${pick === q.a ? 'Benar.' : `Belum tepat, jawabannya ${LETTERS[q.a]}.`}</b> ${esc(q.e)} <button type="button" class="link">Soal lain</button>`;
    box.querySelector('.fb button').onclick = tryBox;
  };
}

/* ---------- katalog ---------- */
function catalog(cat, level, kelas, jur = '') {
  if (!JUR[level]) jur = '';
  const chips = cat === 'sekolah' ? [] : [['', 'Semua'], ...Object.entries(CATS).filter(([k]) => k !== 'sekolah')];
  const chip = (hash, label, on) => `<a href="#/latihan/sekolah${hash}" ${on ? 'aria-current="page"' : ''}>${label}</a>`;
  view(`<section class="wrap">
    <div class="cat-head"><h1>${level && cat === 'sekolah' ? `Soal ${level}${kelas ? ` kelas ${kelas}` : ''}` : cat ? CATS[cat] : 'Paket latihan'}</h1>
    <label class="search"><span class="sr">Cari paket</span><input type="search" id="find" placeholder="Cari paket, misalnya deret atau AKHLAK"></label></div>
    ${chips.length ? `<nav class="chips" aria-label="Kategori">${chips.map(([k, n]) => `<a href="#/latihan${k ? '/' + k : ''}" ${k === (cat || '') ? 'aria-current="page"' : ''}>${n}</a>`).join('')}</nav>`: ''}
    ${cat === 'sekolah' ? `<nav class="chips sub" aria-label="Tingkat">${['', 'TK', 'SD', 'SMP', 'SMA', 'SMK', 'Kuliah'].map(l => chip(l ? '/' + l : '', namaTingkat(l) || 'Semua tingkat', l === (level || ''))).join('')}</nav>` : ''}
    ${cat === 'sekolah' && KELAS[level] ? `<nav class="chips sub" aria-label="Kelas">${[0, ...KELAS[level]].map(k => chip(`/${level}${k || jur ? '/' + k : ''}${jur ? '/' + encodeURIComponent(jur) : ''}`, k ? `Kelas ${k}` : 'Semua kelas', k === (kelas || 0))).join('')}</nav>` : ''}
    ${cat === 'sekolah' && JUR[level] ? `<div class="jurgrid" role="group" aria-label="${level === 'SMK' ? 'Bidang keahlian' : 'Jurusan'}">${['', 'Umum', ...JUR[level]].map(j => { const n = list().filter(b => (GRUP[level] || [level]).includes(b.level) && (!kelas || b.kelas?.includes(kelas)) && (!j || (j === 'Umum' ? !b.jur?.length : b.jur?.includes(j)))).length; return `<a href="#/latihan/sekolah${`/${level}${j ? `/${kelas || 0}/${encodeURIComponent(j)}` : kelas ? '/' + kelas : ''}`}" ${j === jur ? 'aria-current="page"' : ''}><b>${j || (level === 'SMK' ? 'Semua bidang' : 'Semua jurusan')}</b><small>${n} paket</small></a>`; }).join('')}</div>` : ''}
    ${level === 'TK' || kelas === 1 ? aktivitasLink() : ''}
    ${cat === 'luar' ? `<div class="jurgrid" role="group" aria-label="Belajar bahasa"><a href="#/jalur/inggris"><b>Bahasa Inggris</b><small>Dari dasar: dengar, cocokkan, susun</small></a><a href="#/jalur/jepang"><b>Bahasa Jepang</b><small>Hiragana, katakana, N5, lembar cetak</small></a><a href="#/jalur/korea"><b>Bahasa Korea</b><small>Hangul, kata dan kalimat dasar</small></a><a href="#/jalur/jerman"><b>Bahasa Jerman</b><small>Dari nol: kata, artikel, kalimat A1</small></a><a href="#/jalur/belanda"><b>Bahasa Belanda</b><small>Dari nol: kata, de/het, kalimat A1</small></a><a href="#/jalur/melayu"><b>Bahasa Melayu</b><small>Kerja di Malaysia</small></a><a href="#/jalur/mandarin"><b>Bahasa Mandarin</b><small>Kerja di Taiwan, pinyin</small></a><a href="#/jalur/arab"><b>Bahasa Arab</b><small>Huruf hijaiyah dan kata dasar</small></a><a href="#/jalur/rusia"><b>Bahasa Rusia</b><small>Huruf Cyrillic dan kata dasar</small></a></div>` : ''}
    ${cat === 'toefl' ? `<div class="jurgrid" role="group" aria-label="Latihan TOEFL"><a href="#/jalur/toefl"><b>Jalur belajar TOEFL</b><small>Pelajaran pendek, XP, streak</small></a><a href="#/toefl/bicara"><b>Latihan Speaking</b><small>Listen and Repeat, Interview</small></a><a href="#/toefl/menulis"><b>Latihan Writing</b><small>Email dan Academic Discussion</small></a><a href="#/toefl/skor"><b>Perkiraan skor</b><small>iBT band 1–6 dan ITP</small></a></div>` : ''}
    <ul class="packs" id="packs"></ul>
  </section>`, cat ? CATS[cat] : 'Latihan');
  // paket TK yang ditandai kelas 1 ikut tampil di SD
  const setingkat = b => (GRUP[level] || [level]).includes(b.level) || (level === 'SD' && b.level === 'TK' && b.kelas?.includes(1));
  const cocokJur = b => !jur || (jur === 'Umum' ? !b.jur?.length : b.jur?.includes(jur));
  const rows = list().filter(b => (!cat || b.category === cat) && (!level || setingkat(b)) && (!kelas || b.kelas?.includes(kelas)) && cocokJur(b));
  if (level === 'SD') rows.sort((a, b) => (a.level === 'TK') - (b.level === 'TK')); // paket SD tetap paling atas
  const draw = (term = '') => {
    const t = term.toLowerCase();
    const found = rows.filter(b => `${b.title} ${b.desc} ${b.kur || ''} ${b.jur?.join(' ') || ''}`.toLowerCase().includes(t));
    const head = t => `<li class="group-h">${t}</li>`;
    const jalur = b => cat === 'toefl' ? (/^TOEFL Dasar/.test(b.title) ? 'Jalur 1: Dasar bahasa Inggris (mulai dari nol)' : /Kosakata|Vocab/i.test(b.title) ? 'Jalur 4: Kosakata akademik' : b.sek ? 'Jalur 2: TOEFL iBT 2026 (format terbaru, ada Listening)' : 'Jalur 3: TOEFL ITP (Structure, Written Expression, Reading)')
      : /lengkap|simulasi/i.test(b.title) ? 'Paket lengkap, berwaktu seperti aslinya' : found.some(x => /lengkap|simulasi/i.test(x.title)) ? 'Latihan per bagian' : '';
    const urut = [...new Set(found.map(jalur))].sort();
    found.sort((x, y) => urut.indexOf(jalur(x)) - urut.indexOf(jalur(y)));
    document.getElementById('packs').innerHTML = found.map((b, i) => {
      const best = bestOf(b.id);
      const h = jalur(b) && (i === 0 || jalur(b) !== jalur(found[i - 1])) && urut.length > 1 ? head(jalur(b)) : '';
      return `${h}<li><a href="#/paket/${b.id}" data-cat="${b.category}">
        <div><small>${CATS[b.category]}${b.level ? ' · ' + b.level : ''}${b.kur ? ' · ' + esc(b.kur) : ''}${b.jur?.length ? ' · ' + esc(b.jur.join(' / ')) : ''}${b.kelas ? `${b.level === 'TK' ? ' · SD' : ' ·'} kelas ${rentang(b.kelas)}` : ''}</small>
        <b>${esc(b.title)}</b><span>${esc(b.desc)}</span></div>
        <i><b>${size(b)}</b> soal<br>${b.minutes} menit${best >= 0 ? `<br><mark>terbaik ${best}%</mark>` : ''}</i></a></li>`;
    }).join('') || '<li class="empty">Tidak ada paket yang cocok. Coba kata lain atau pilih kategori Semua.</li>';
  };
  document.getElementById('find').oninput = e => draw(e.target.value);
  draw();
}

// ajakan ke aktivitas bergambar TK dan kelas 1
const aktivitasLink = t => {
  if (!aktivitas) return '';
  const ikon = (t || aktivitas.topik[0]).kegiatan.find(k => k.ikon)?.ikon;
  return `<a class="card promo act-link" href="#/bermain/lembar${t ? '/' + t.id : ''}">${ikon ? `<img src="${esc(ikon)}" alt="">` : `<i lang="ar" dir="rtl" aria-hidden="true">${esc(t?.lambang || 'اللَّه')}</i>`}
  <span><b>Aktivitas bergambar${t ? `: ${esc(t.judul)}` : ' TK dan kelas 1'}</b><span>Tarik garis, pilih gambar, mewarnai, menebalkan, dan menyusun.</span></span></a>`;
};

const size = b => b.combine ? b.combine.reduce((n, c) => n + comboIdx(c, banks.get(c.bank).questions.length).length, 0) : b.questions.length;

function pack(id) {
  const b = banks.get(id);
  if (!b) return notFound();
  const topik = aktivitas?.topik.find(t => t.paket.includes(b.id));
  const n = size(b);
  const fixedOrder = b.combine || b.questions.some(q => q.p || q.sec);
  const counts = [10, 25, 50].filter(x => x < n && !b.combine);
  const profil = store.get('ah-profil', {});
  view(`<section class="wrap packpage">
    <a class="back" href="#/latihan/${b.category}${b.level ? '/' + (b.level === 'SMA/SMK' ? 'SMA' : b.level) : ''}${b.level !== 'TK' && b.kelas?.length === 1 ? '/' + b.kelas[0] : ''}">← ${CATS[b.category]}</a>
    <header class="packhead" data-cat="${b.category}"><small>${CATS[b.category]}${b.level ? ' · ' + b.level : ''}${b.kur ? ' · ' + esc(b.kur) : ''}${b.jur?.length ? ' · ' + esc(b.jur.join(' / ')) : ''}</small>
    <h1>${esc(b.title)}</h1>
    <p class="lead">${esc(b.desc)}</p>
    <ul class="stats"><li><b>${n}</b> soal</li><li><b>${b.minutes}</b> menit</li>${b.combine ? '<li>Paket lengkap</li>' : ''}${bestOf(b.id) >= 0 ? `<li>Terbaikmu <b>${bestOf(b.id)}%</b></li>` : ''}</ul></header>
    <div class="packgrid"><div class="packinfo">
    ${materiHtml(b)}
    ${topik ? aktivitasLink(topik) : ''}
    ${b.combine?.some(c => c.pg) ? `<p class="note">Target tiap bagian mengikuti nilai ambang batas SKD formasi umum (TWK 65, TIU 80, TKP 166)${n < 110 ? ', dihitung proporsional. Ini simulasi mini, jumlah soalnya jauh di bawah 110 soal asli' : ''}.${b.combine.some(c => c.n) ? ' Susunan soal tetap dan berurutan TWK, TIU, TKP, jadi nilaimu adil dibandingkan di peringkat.' : ''}</p>` : ''}
    ${b.topik?.length ? `<h2>Isi paket</h2><ol class="topiklist">${b.topik.map(([t, i], k) => `<li>${esc(t)} <small>${(b.topik[k + 1]?.[1] ?? b.questions.length) - i} soal</small></li>`).join('')}</ol>` : ''}
    ${['TK', 'SD'].includes(b.level) ? `<div class="card kid-cta">${mascot('senang', 'bob')}<div><p><b>Mode anak</b><br>Tombol besar, soal bisa dibacakan, dan dapat bintang.</p><a class="btn primary big" href="#/bermain/paket/${b.id}">Main mode anak</a></div></div>` : ''}
    </div>
    <form id="start" class="card">
      <fieldset><legend>Cara mengerjakan</legend>
        <label class="pick"><input type="radio" name="mode" value="latihan" ${b.combine ? '' : 'checked'}><span><b>Latihan</b> Kunci dan pembahasan muncul setelah menjawab.</span></label>
        <label class="pick"><input type="radio" name="mode" value="ujian" ${b.combine ? 'checked' : ''}><span><b>Ujian</b> Pakai waktu mundur, nilai keluar di akhir.</span></label>
      </fieldset>
      <fieldset ${b.category === 'sekolah' ? 'hidden' : ''}><legend>Identitas peserta</legend>
        <label class="field"><span>Nama</span><input name="nama" maxlength="40" autocomplete="name" value="${esc(profil.nama || '')}" placeholder="Nama lengkap atau panggilan"></label>
        <label class="field"><span>Asal (kota atau instansi)</span><input name="asal" maxlength="40" autocomplete="address-level2" value="${esc(profil.asal || '')}" placeholder="Contoh: Bandung"></label>
        <p class="meta">${skorAktif ? 'Mode ujian dengan semua soal masuk peringkat publik: nama, asal, nilai, dan waktumu tampil untuk semua pengunjung.' : 'Nama dan asal tampil di lembar hasilmu.'}</p>
      </fieldset>
      <fieldset ${counts.length ? '' : 'hidden'}><legend>Jumlah soal</legend><div class="seg">
        ${[...counts, n].map(c => `<label><input type="radio" name="n" value="${c}" ${c === n ? 'checked' : ''}><span>${c === n ? `Semua (${n})` : c}</span></label>`).join('')}
      </div></fieldset>
      <label class="check" ${b.combine ? 'hidden' : ''}><input type="checkbox" name="acak" ${fixedOrder ? '' : 'checked'}> Acak urutan soal</label>
      <button class="btn primary" type="submit">Mulai</button>
    </form></div>
  </section>`, b.title);
  document.getElementById('start').onsubmit = e => {
    e.preventDefault();
    const f = new FormData(e.target);
    let items = b.combine
      ? b.combine.flatMap(c => comboIdx(c, banks.get(c.bank).questions.length).map(i => [c.bank, i]))
      : b.questions.map((_, i) => [b.id, i]);
    const nama = String(f.get('nama') || '').trim(), asal = String(f.get('asal') || '').trim();
    if (b.category !== 'sekolah' && f.get('mode') === 'ujian' && (nama.length < 2 || asal.length < 2)) {
      const bad = e.target.elements[nama.length < 2 ? 'nama' : 'asal'];
      bad.setCustomValidity('Isi minimal 2 huruf untuk mode ujian.'); bad.reportValidity(); bad.oninput = () => bad.setCustomValidity('');
      return;
    }
    store.set('ah-profil', { nama, asal });
    const take = +f.get('n') || n;
    if (take < items.length) items = shuffle([...items]).slice(0, take).sort((a, c) => a[1] - c[1]);
    if (f.get('acak')) shuffle(items);
    begin(b, items, f.get('mode'), { nama, asal, rank: skorAktif && f.get('mode') === 'ujian' && b.category !== 'sekolah' && items.length === n });
  };
}

/* ---------- sesi ---------- */
function begin(b, items, mode, extra = {}) {
  const old = loadSession();
  if (old && old.v.some(x => x !== null) && !confirm(`Latihan "${old.title}" belum selesai. Ganti dengan yang baru?`)) return;
  const secs = Math.max(60, Math.round(b.minutes * 60 * items.length / size(b)));
  save({ id: b.id, title: b.title, mode, items, v: items.map(() => null), lock: items.map(() => false), flag: items.map(() => false), cur: 0, ...extra, start: Date.now(), end: mode === 'ujian' ? Date.now() + secs * 1000 : 0 });
  location.hash = '#/kerjakan';
}
const save = s => store.set('ah-session', s);
function loadSession() {
  const s = store.get('ah-session', null);
  // data soal bisa berubah setelah situs diperbarui
  return s && s.items?.every(([b, i]) => banks.get(b)?.questions[i]) ? s : null;
}
function questionAt(s, k) {
  const [bank, i] = s.items[k];
  const q = banks.get(bank).questions[i];
  const c = banks.get(s.id)?.combine?.find(c => c.bank === bank);
  return c ? { ...q, sec: c.sec, per: 5 } : q;
}

function optionsHtml(q, v, reveal) {
  if (typeof q.a === 'string') {
    return `<form class="typed"><label><span class="sr">Jawabanmu</span><input name="v" autocomplete="off" inputmode="text" placeholder="Ketik jawaban" value="${esc(v ?? '')}" ${reveal ? 'readonly' : ''}></label>
      ${reveal ? `<p class="${isCorrect(q, v) ? 'ok' : 'bad'}">Kunci: <b>${esc(q.a)}</b></p>` : ''}</form>`;
  }
  const compact = q.img && q.o.every(o => o.length === 1);
  const chosen = [v].flat(), key = [q.a].flat();
  const best = q.s ? q.s.indexOf(Math.max(...q.s)) : null;
  return `<div class="opts ${compact ? 'compact' : ''}" role="group" aria-label="Pilihan jawaban">${q.o.map((o, i) => {
    const sel = chosen.includes(i);
    const good = reveal && (q.s ? i === best : key.includes(i));
    const bad = reveal && sel && !good;
    const mark = good ? '<em>benar</em>' : bad ? '<em>pilihanmu</em>' : '';
    return `<button type="button" class="opt ${sel ? 'sel' : ''} ${good ? 'ok' : ''} ${bad ? 'bad' : ''}" data-i="${i}" aria-pressed="${sel}" ${reveal ? 'disabled' : ''}>
      ${compact ? `<b>${esc(o)}</b>` : `<b>${LETTERS[i]}</b><span>${teks(o)}</span>`}${reveal && q.s ? `<em>${q.s[i]} poin</em>` : mark}</button>`;
  }).join('')}</div>`;
}

function questionHtml(q, v, reveal) {
  return `${q.p ? `<details class="passage" open><summary>Bacaan</summary><p>${esc(q.p)}</p></details>` : ''}
    ${sayHtml(q, reveal)}
    <p class="qtext">${teks(q.q)}</p>
    ${q.img ? `<img class="qimg" src="${esc(q.img)}" alt="Gambar soal beserta pilihan jawabannya">` : ''}
    ${Array.isArray(q.a) ? `<p class="hint">Pilih ${q.a.length} jawaban.</p>` : ''}
    ${optionsHtml(q, v, reveal)}
    ${reveal && (q.e || q.n) ? `<div class="explain">${q.e ? `<p><b>Pembahasan.</b> ${teks(q.e)}</p>` : ''}${q.n ? `<p class="editnote">Catatan editor: ${esc(q.n)}</p>` : ''}</div>` : ''}`;
}

function runner() {
  const s = loadSession();
  if (!s) { location.hash = '#/latihan'; return; }
  if (s.end && Date.now() >= s.end) return finish(s);
  view(`<section class="wrap quiz">
    <div class="qhead"><div><h1>${esc(s.title)}</h1><p class="meta" id="pos"></p></div><p class="timer" id="timer" role="timer" ${s.end ? '' : 'hidden'}></p></div>
    <div class="bar"><span id="bar"></span></div>
    <div class="qlayout">
      <article class="card" id="q" aria-live="polite"></article>
      <aside class="card map"><h2>Daftar soal</h2><div id="map"></div>
        <p class="legend"><span class="done">terjawab</span><span class="flag">ragu</span></p>
        <button type="button" class="btn primary" id="end">Selesai dan lihat nilai</button>
        <button type="button" class="link" id="quit">Batalkan latihan</button></aside>
    </div></section>`, s.title);
  const el = id => document.getElementById(id);

  const draw = () => {
    const k = s.cur, q = questionAt(s, k), reveal = s.lock[k];
    const needsCheck = s.mode === 'latihan' && !reveal && typeof q.a === 'string';
    el('pos').textContent = `Soal ${k + 1} dari ${s.items.length}${q.sec ? ' · ' + q.sec : ''} · mode ${s.mode}`;
    el('bar').style.width = `${s.v.filter(x => x !== null).length / s.items.length * 100}%`;
    el('q').innerHTML = `${questionHtml(q, s.v[k], reveal)}
      ${reveal && !q.s ? `<div class="verdict ${isCorrect(q, s.v[k]) ? 'ok' : 'bad'}">${mascot(isCorrect(q, s.v[k]) ? 'senang' : 'coba', 'mini')}<span>${isCorrect(q, s.v[k]) ? 'Jawabanmu benar.' : 'Jawabanmu belum tepat.'}</span></div>` : ''}
      <div class="qnav">
        <button type="button" class="btn" data-go="-1" ${k ? '' : 'disabled'}>Sebelumnya</button>
        <button type="button" class="btn flagbtn" aria-pressed="${s.flag[k]}">${s.flag[k] ? 'Hapus tanda ragu' : 'Tandai ragu'}</button>
        ${needsCheck ? '<button type="button" class="btn primary" id="cek">Cek jawaban</button>' : ''}
        <button type="button" class="btn ${needsCheck ? '' : 'primary'}" data-go="1" ${k < s.items.length - 1 ? '' : 'disabled'}>Berikutnya</button>
      </div>`;
    el('map').innerHTML = s.items.map((_, i) => {
      const st = s.lock[i] && !questionAt(s, i).s ? (isCorrect(questionAt(s, i), s.v[i]) ? 'ok' : 'bad') : s.v[i] !== null ? 'done' : '';
      const say = { ok: ', benar', bad: ', salah', done: ', terjawab' }[st] || '';
      return `<button type="button" data-k="${i}" class="${st} ${s.flag[i] ? 'flag' : ''}" ${i === k ? 'aria-current="true"' : ''} aria-label="Soal ${i + 1}${say}${s.flag[i] ? ', ragu' : ''}">${i + 1}</button>`;
    }).join('');
  };
  const go = k => { s.cur = Math.max(0, Math.min(s.items.length - 1, k)); save(s); draw(); const top = el('q').getBoundingClientRect().top; if (top < 0) scrollBy(0, top - 80); };
  const choose = i => {
    const k = s.cur, q = questionAt(s, k);
    if (s.lock[k] || i < 0 || i >= q.o.length) return;
    if (Array.isArray(q.a)) {
      const set = new Set(s.v[k] || []);
      set.has(i) ? set.delete(i) : set.add(i);
      while (set.size > q.a.length) set.delete(set.values().next().value);
      s.v[k] = set.size ? [...set] : null;
    } else s.v[k] = i;
    if (s.mode === 'latihan' && isAnswered(q, s.v[k])) s.lock[k] = true;
    save(s); draw();
  };

  el('q').onclick = e => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.i) choose(+t.dataset.i);
    else if (t.dataset.go) go(s.cur + +t.dataset.go);
    else if (t.classList.contains('flagbtn')) { s.flag[s.cur] = !s.flag[s.cur]; save(s); draw(); }
    else if (t.id === 'cek') { if (isAnswered(questionAt(s, s.cur), s.v[s.cur])) { s.lock[s.cur] = true; save(s); draw(); } else el('q').querySelector('input').focus(); }
  };
  el('q').oninput = e => { if (e.target.name === 'v') { s.v[s.cur] = e.target.value.trim() ? e.target.value : null; save(s); } };
  el('q').onsubmit = e => { e.preventDefault(); if (s.mode === 'latihan' && !s.lock[s.cur]) el('cek').click(); else go(s.cur + 1); };
  el('map').onclick = e => { const k = e.target.dataset.k; if (k) go(+k); };
  el('end').onclick = () => {
    const empty = s.v.filter(x => x === null).length;
    if (!empty || confirm(`Masih ada ${empty} soal kosong. Selesaikan sekarang?`)) finish(s);
  };
  el('quit').onclick = () => { if (confirm('Jawaban latihan ini akan dihapus. Batalkan?')) { store.del('ah-session'); location.hash = `#/paket/${s.id}`; } };

  const key = e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.target.matches('input')) return;
    const q = questionAt(s, s.cur);
    if (e.key === 'ArrowRight') go(s.cur + 1);
    else if (e.key === 'ArrowLeft') go(s.cur - 1);
    else if (q.o) {
      const c = e.key.toUpperCase();
      const compact = q.img && q.o.every(o => o.length === 1);
      const i = compact ? q.o.indexOf(c) : c.length === 1 ? LETTERS.indexOf(c) : -1;
      if (i >= 0) choose(i);
    }
  };
  addEventListener('keydown', key);
  const tick = () => {
    const left = Math.max(0, Math.round((s.end - Date.now()) / 1000));
    el('timer').textContent = clock(left);
    el('timer').classList.toggle('low', left < 60);
    if (!left) finish(s);
  };
  const timer = s.end ? setInterval(tick, 500) : 0;
  cleanup = () => { removeEventListener('keydown', key); clearInterval(timer); };
  draw(); if (s.end) tick();
}

function finish(s) {
  const qs = s.items.map((_, k) => questionAt(s, k));
  const got = qs.reduce((n, q, k) => n + points(q, s.v[k]), 0);
  const max = qs.reduce((n, q) => n + maxPoints(q), 0);
  const result = { ...s, got, max, pct: Math.round(got / max * 100), used: Math.round(((s.end ? Math.min(Date.now(), s.end) : Date.now()) - s.start) / 1000), at: Date.now() };
  const root = banks.get(s.id), secs = {};
  qs.forEach((q, k) => { if (q.sec) secs[q.sec] = (secs[q.sec] || 0) + points(q, s.v[k]); });
  const ok = !!root?.combine && root.combine.every(c => c.pg && secs[c.sec] >= scaledTarget(c.pg, c.max, qs.filter(q => q.sec === c.sec).reduce((n, q) => n + maxPoints(q), 0)));
  if (s.rank) result.rec = { id: (crypto.randomUUID?.() || String(Date.now()) + Math.random().toString(36).slice(2)), n: s.nama, a: s.asal, s: secs, g: got, m: max, p: result.pct, u: result.used, ok };
  store.set('ah-result', result);
  const h = store.get('ah-history', []);
  h.unshift({ id: s.id, title: s.title, mode: s.mode, n: qs.length, pct: result.pct, at: result.at, ...(Object.keys(secs).length ? { s: secs } : {}) });
  store.set('ah-history', h.slice(0, 50));
  store.del('ah-session');
  if (location.hash === '#/hasil') route(); else location.hash = '#/hasil';
}

function resultPage() {
  const r = store.get('ah-result', null);
  if (!r || !r.items.every(([b, i]) => banks.get(b)?.questions[i])) { location.hash = '#/latihan'; return; }
  const qs = r.items.map((_, k) => questionAt(r, k));
  const scored = qs.filter(q => !q.s);
  const right = qs.filter((q, k) => !q.s && isCorrect(q, r.v[k])).length;
  const empty = r.v.filter(x => x === null).length;
  const secs = [...new Set(qs.map(q => q.sec).filter(Boolean))];
  const combine = banks.get(r.id)?.combine;
  const table = secs.length > 1 ? `<table><thead><tr><th>Bagian</th><th>Nilai</th>${combine?.some(c => c.pg) ? '<th>Target</th><th>Status</th>' : ''}</tr></thead><tbody>${secs.map(sec => {
    const ks = qs.map((q, k) => [q, k]).filter(([q]) => q.sec === sec);
    const g = ks.reduce((n, [q, k]) => n + points(q, r.v[k]), 0), m = ks.reduce((n, [q]) => n + maxPoints(q), 0);
    const c = combine?.find(c => c.sec === sec);
    const t = c?.pg && scaledTarget(c.pg, c.max, m);
    return `<tr><td>${esc(sec)}</td><td>${g} / ${m}</td>${t ? `<td>${t}</td><td class="${g >= t ? 'ok' : 'bad'}">${g >= t ? 'Lolos' : 'Belum lolos'}</td>` : ''}</tr>`;
  }).join('')}</tbody></table>` : '';
  const rsec = {};
  qs.forEach((q, k) => { if (q.sec) rsec[q.sec] = (rsec[q.sec] || 0) + points(q, r.v[k]); });
  const wrong = k => qs[k].s ? points(qs[k], r.v[k]) < maxPoints(qs[k]) : !isCorrect(qs[k], r.v[k]);
  const wrongItems = r.items.filter((_, k) => wrong(k));

  view(`<section class="wrap narrow result">
    ${mascot(r.pct >= 80 ? 'senang' : r.pct >= 55 ? 'hai' : 'coba', 'hero-mascot bob')}
    <p class="meta">${esc(r.title)} · mode ${r.mode}</p>
    <h1><span class="score">${r.pct}%</span> ${r.pct >= 80 ? 'Mantap, pertahankan.' : r.pct >= 55 ? 'Sudah lumayan. Cek yang meleset.' : 'Pelan-pelan, baca pembahasannya dulu.'}</h1>
    <p class="lead">${scored.length === qs.length ? `${right} benar dari ${qs.length} soal` : `${r.got} dari ${r.max} poin`}${empty ? ` · ${empty} kosong` : ''} · waktu ${clock(r.used)}</p>
    ${r.nama ? `<table class="rank me-only"><thead><tr><th>Nama</th><th>Asal</th>${Object.keys(rsec).map(k => `<th class="num">${esc(k)}</th>`).join('')}<th class="num">${Object.keys(rsec).length ? 'Total' : 'Nilai'}</th><th class="num">Waktu</th></tr></thead><tbody><tr class="me"><td><b>${esc(r.nama)}</b></td><td>${esc(r.asal)}</td>${Object.values(rsec).map(v => `<td class="num">${v}</td>`).join('')}<td class="num tot">${Object.keys(rsec).length ? r.got : r.pct + '%'}</td><td class="num">${clock(r.used)}</td></tr></tbody></table>` : ''}
    ${table}
    ${estimasiHtml(banks.get(r.id), r.pct)}
    <div id="rank">${r.rec ? '<p class="meta">Mengirim skor ke peringkat...</p>' : ''}</div>
    ${analisis(r, qs, banks)}
    <div class="row">
      ${wrongItems.length ? `<button type="button" class="btn primary" id="retry">Ulangi ${wrongItems.length} soal yang meleset</button>` : ''}
      <a class="btn" href="#/paket/${r.id}">Coba lagi</a><a class="btn" href="#/latihan">Paket lain</a>
    </div>
    <h2>Pembahasan</h2>
    <div class="seg" id="filter">${[['salah', `Meleset (${wrongItems.length})`], ['ragu', `Ragu (${r.flag.filter(Boolean).length})`], ['semua', `Semua (${qs.length})`]].map(([v, t]) => `<label><input type="radio" name="f" value="${v}" ${v === (wrongItems.length ? 'salah' : 'semua') ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div>
    <div id="review"></div>
  </section>`, 'Hasil');
  const draw = f => {
    const ks = qs.map((_, k) => k).filter(k => f === 'semua' || (f === 'ragu' ? r.flag[k] : wrong(k)));
    document.getElementById('review').innerHTML = ks.map(k => `<article class="card"><p class="meta">Soal ${k + 1}${r.v[k] === null ? ' · tidak dijawab' : ''}</p>${questionHtml(qs[k], r.v[k], true)}</article>`).join('') || '<p class="empty">Tidak ada soal di filter ini.</p>';
    // bacaan panjang ditutup supaya daftar pembahasan tetap ringkas
    document.querySelectorAll('#review .passage').forEach(d => { d.open = false; });
  };
  if (r.rec) peringkat(r);
  document.getElementById('filter').onchange = e => draw(e.target.value);
  const retry = document.getElementById('retry');
  if (retry) retry.onclick = () => begin(banks.get(r.id), wrongItems, 'latihan');
  draw(wrongItems.length ? 'salah' : 'semua');
}

async function peringkat(r) {
  const box = document.getElementById('rank');
  let list;
  try {
    if (r.sent) list = await ambil(r.id);
    else { list = (await kirim(r.id, r.rec)).list; store.set('ah-result', { ...r, sent: true }); }
  } catch (e) {
    if (box?.isConnected) box.innerHTML = '';
    return;
  }
  if (!list.some(x => x.id === r.rec.id)) list.push(r.rec);
  const no = [...list].sort((a, b) => b.g - a.g || a.u - b.u).findIndex(x => x.id === r.rec.id) + 1;
  if (box?.isConnected) box.innerHTML = `<h2>Peringkat</h2><p class="lead">Kamu urutan <b>${no}</b> dari ${list.length} peserta. <a href="#/peringkat/${esc(r.id)}">Lihat semua</a></p>${tabel(list, r.rec.id, 10)}`;
}

async function rankPage(id) {
  const paket = [...banks.values()].filter(b => b.category !== 'sekolah');
  if (!id) {
    view(`<section class="wrap narrow"><h1>Peringkat</h1><p class="lead">Pilih paket untuk melihat siapa yang tertinggi dan waktu penyelesaiannya.</p>
      ${skorAktif ? '' : '<p class="note">Papan peringkat belum dinyalakan. Lihat worker/README.md.</p>'}
      <ul class="plain">${paket.filter(b => !b.combine || b.combine.some(c => c.n)).map(b => `<li><a href="#/peringkat/${esc(b.id)}">${esc(b.title)}</a></li>`).join('')}</ul></section>`, 'Peringkat');
    return;
  }
  const b = banks.get(id);
  if (!b) return notFound();
  view(`<section class="wrap rank-wrap"><a class="back" href="#/peringkat">← Semua peringkat</a><h1>${esc(b.title)}</h1><p class="lead">Peringkat peserta mode ujian.</p><div id="rank"><p class="meta">Memuat...</p></div><a class="btn primary" href="#/paket/${esc(id)}">Ikut mengerjakan</a></section>`, 'Peringkat');
  const me = store.get('ah-result', null)?.rec?.id;
  const list = await ambil(id);
  const box = document.getElementById('rank');
  if (box?.isConnected) box.innerHTML = tabel(list, me, 50);
}

function historyPage() {
  const h = store.get('ah-history', []);
  view(`<section class="wrap narrow"><h1>Riwayat latihan</h1>
    <p class="lead">Tersimpan hanya di perangkat dan browser ini.</p>
    ${h.length ? `<table><thead><tr><th>Paket</th><th>Tanggal</th><th>Soal</th><th>Nilai</th></tr></thead><tbody>${h.map(x => `<tr><td><a href="#/paket/${esc(x.id)}">${esc(x.title)}</a><small> ${esc(x.mode)}</small></td><td>${new Date(x.at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</td><td>${x.n}</td><td>${x.pct}%</td></tr>`).join('')}</tbody></table><button type="button" class="link" id="wipe">Hapus riwayat</button>`
    : mascot('mikir', 'hero-mascot') + '<p class="empty">Belum ada riwayat. <a href="#/latihan">Kerjakan satu paket</a> dan hasilnya muncul di sini.</p>'}
  </section>`, 'Riwayat');
  const w = document.getElementById('wipe');
  if (w) w.onclick = () => { if (confirm('Hapus semua riwayat?')) { store.del('ah-history'); historyPage(); } };
}

function tutorials(slug) {
  const t = TUTORIALS.find(t => t.slug === slug);
  if (slug && !t) return notFound();
  if (t) return view(`<article class="wrap narrow prose"><a class="back" href="#/tutorial">← Semua tutorial</a><h1>${t.title}</h1>${t.body}</article>`, t.title);
  view(`<section class="wrap narrow"><h1>Tutorial</h1><p class="lead">Panduan singkat sebelum tes: apa yang diuji dan cara mengerjakannya.</p><ul class="packs one tutlist">${TUTORIALS.map(t => `<li><a href="#/tutorial/${t.slug}"><div><small>${t.group}</small><b>${t.title}</b><span>${t.desc}</span></div></a></li>`).join('')}</ul></section>`, 'Tutorial');
}

function notFound() { view(`<section class="wrap narrow">${mascot('mikir', 'hero-mascot')}<h1>Halaman tidak ditemukan</h1><p><a class="btn primary" href="#/">Kembali ke beranda</a></p></section>`, 'Tidak ditemukan'); }

function route() {
  cleanup(); cleanup = () => {};
  const [page = '', a, b, c, d] = location.hash.replace(/^#\/?/, '').split('/');
  if (page === 'main') return; // tautan "lewati ke isi"
  const bank = page === 'paket' ? banks.get(a) : page === 'kerjakan' ? banks.get(store.get('ah-session', null)?.id) : page === 'hasil' ? banks.get(store.get('ah-result', null)?.id) : null;
  const sekolah = page === 'latihan' ? (a === 'sekolah' || !a) : bank?.category === 'sekolah';
  const zone = { '': '', bermain: 'anak', rekam: 'anak', ujian: 'ujian', karier: 'karier', cv: 'karier', kraepelin: 'karier', excel: 'karier', tutorial: 'karier', toefl: 'ujian', jalur: 'ujian', cetak: 'ujian', info: 'karier' }[page] ?? (page === 'latihan' || bank
    ? (['TK', 'SD'].includes(b) || ['TK', 'SD'].includes(bank?.level) ? 'anak' : sekolah ? 'pelajar' : 'ujian') : '');
  document.body.dataset.zone = zone;
  const navKey = { bermain: 'bermain', rekam: 'bermain', ujian: 'ujian', karier: 'karier', cv: 'karier', kraepelin: 'karier', excel: 'karier', tutorial: 'karier', toefl: 'ujian', jalur: 'ujian', cetak: 'ujian', info: 'karier', riwayat: 'riwayat' }[page] ?? (zone === 'anak' ? 'bermain' : { pelajar: 'belajar', ujian: 'ujian' }[zone] || '');
  document.querySelectorAll('[data-nav]').forEach(n => n.toggleAttribute('data-on', n.dataset.nav === navKey));
  const pages = {
    '': home, latihan: () => catalog(CATS[a] ? a : '', b, +c || 0, decodeURIComponent(d || '')), paket: () => pack(a), kerjakan: runner, hasil: resultPage,
    ujian: ujianHub, karier: karierHub, riwayat: historyPage, peringkat: () => rankPage(a), tutorial: () => tutorials(a),
    cetak: () => { cetakPage(main); },
    info: () => { if (infoPage(main, a) === false) notFound(); },
    jalur: () => { cleanup = jalurPage(main, banks, a, b) || cleanup; },
    toefl: () => { cleanup = toeflPage(main, a) || cleanup; },
    cv: () => { document.title = 'Pembuat CV ATS · AIFesta LearnHub'; cleanup = cvPage(main) || cleanup; },
    bermain: () => {
      if (a === 'lembar') {
        document.title = 'Aktivitas bergambar · AIFesta LearnHub';
        const beres = lembarPage(main, aktivitas, b, c);
        return beres ? void (cleanup = beres) : notFound();
      }
      const bank = a === 'paket' ? banks.get(b) : null;
      if (a === 'paket' && !['TK', 'SD'].includes(bank?.level)) return notFound();
      document.title = 'Taman bermain · AIFesta LearnHub';
      cleanup = anakPage(main, a, bank, list().filter(b => ['TK', 'SD'].includes(b.level)), aktivitas ? `<h2>Aktivitas bergambar</h2>${lembarTiles(aktivitas)}` : '');
    },
    rekam: () => {
      document.title = 'Studio suara · AIFesta LearnHub';
      cleanup = rekamPage(main, list(), aktivitas?.topik);
    },
    excel: () => { excelPage(main); },
    kraepelin: () => { document.title = 'Simulator Kraepelin · AIFesta LearnHub'; cleanup = kraepelinPage(main) || cleanup; }
  };
  (pages[page] || notFound)();
}

const isDark = () => { const t = document.documentElement.dataset.theme; return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; };
const markTheme = () => document.querySelectorAll('.theme-seg button').forEach(x => x.setAttribute('aria-pressed', String((x.dataset.t === 'dark') === isDark())));
document.querySelector('.theme-seg').onclick = e => {
  const t = e.target.closest('button')?.dataset.t;
  if (!t) return;
  document.documentElement.dataset.theme = t;
  try { localStorage.setItem('ah-theme', t); } catch { /* mode privat */ }
  markTheme();
};
markTheme();
document.querySelector('.skip').onclick = e => { e.preventDefault(); main.focus(); };

async function load() {
  const json = async url => { const r = await fetch(url); if (!r.ok) throw new Error(`${url}: ${r.status}`); return r.json(); };
  const ids = await json('data/index.json');
  const lembar = json('data/aktivitas.json').catch(e => { console.error(e); return null; });
  const got = await Promise.allSettled(ids.map(id => json(`data/${id}.json`)));
  got.forEach((g, i) => g.status === 'fulfilled' ? banks.set(g.value.id, g.value) : console.error(ids[i], g.reason));
  // paket gabungan hanya dipakai kalau semua bahannya termuat
  for (const b of list()) if (b.combine?.some(c => !banks.has(c.bank))) banks.delete(b.id);
  aktivitas = await lembar;
  addEventListener('hashchange', () => { route(); if (location.hash !== '#main') scrollTo(0, 0); });
  route();
}
load().catch(e => {
  console.error(e);
  view('<section class="wrap narrow"><h1>Bank soal gagal dimuat</h1><p>Cek koneksi lalu muat ulang. Kalau membuka berkas langsung dari komputer, jalankan dulu server lokal: <code>python3 -m http.server</code>, lalu buka <code>http://localhost:8000</code>.</p></section>');
});
