// Lembar cetak bahasa Jepang: bagan huruf, lembar tulis berpetak, tes baca dan tes tulis (dengan kunci), tabel kosakata.
// Dibuat di browser lalu dicetak atau disimpan sebagai PDF lewat dialog cetak, jadi memakai font Jepang milik perangkat.
import { esc } from './app.js';

const acak = a => { a = [...a]; for (let i = a.length; i > 1; i--) { const j = Math.floor(Math.random() * i); [a[i - 1], a[j]] = [a[j], a[i - 1]]; } return a; };
let data;
const muat = async () => data ||= await (await fetch(new URL('../data/kata-jepang.json', import.meta.url))).json();
const JENIS = [['bagan', 'Bagan huruf (untuk dihafal)'], ['tulis', 'Lembar tulis berpetak'], ['baca', 'Tes baca: tulis cara bacanya'], ['tulisTes', 'Tes tulis: tulis hurufnya'], ['kosakata', 'Tabel kosakata (N5)']];

export function cetakPage(main) {
  document.title = 'Lembar cetak Jepang · AIFesta LearnHub';
  main.innerHTML = '<section class="wrap narrow"><p>Memuat...</p></section>';
  muat().then(d => {
    const st = { aksara: 'h', jenis: 'tulis', bagian: 'semua', seed: 0 };
    const sec = document.createElement('section'); sec.className = 'wrap cetak'; main.replaceChildren(sec);
    const bagianKana = a => d.tema.filter(t => t.kana && t.id.startsWith(a));
    const draw = () => {
      const kana = st.aksara !== 'v', ops = kana ? bagianKana(st.aksara) : [];
      if (!kana && !['kosakata'].includes(st.jenis)) st.jenis = 'kosakata';
      if (kana && st.jenis === 'kosakata') st.jenis = 'tulis';
      if (st.bagian !== 'semua' && !ops.some(t => t.id === st.bagian)) st.bagian = 'semua';
      const pakai = st.bagian === 'semua' ? ops : ops.filter(t => t.id === st.bagian);
      const huruf = pakai.flatMap(t => t.kata);
      sec.innerHTML = `<div class="noprint kontrol">
        <h1>Lembar cetak Jepang</h1>
        <p>Pilih huruf dan jenis lembar, lalu tekan Cetak. Di dialog cetak, pilih "Simpan sebagai PDF" kalau mau dalam bentuk file. Ukuran kertas A4.</p>
        <label>Huruf <select id="ak"><option value="h" ${st.aksara === 'h' ? 'selected' : ''}>Hiragana</option><option value="k" ${st.aksara === 'k' ? 'selected' : ''}>Katakana</option><option value="v" ${st.aksara === 'v' ? 'selected' : ''}>Kosakata N5</option></select></label>
        <label>Jenis <select id="js">${JENIS.filter(([k]) => kana ? k !== 'kosakata' : k === 'kosakata').map(([k, n]) => `<option value="${k}" ${st.jenis === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
        ${kana ? `<label>Bagian <select id="bg"><option value="semua">Semua (${bagianKana(st.aksara).reduce((n, t) => n + t.kata.length, 0)} huruf)</option>${ops.map(t => `<option value="${t.id}" ${st.bagian === t.id ? 'selected' : ''}>${esc(t.judul.split(': ')[1])}</option>`).join('')}</select></label>` : ''}
        <p><button type="button" class="btn primary" id="cetak">Cetak / simpan PDF</button> ${['baca', 'tulisTes'].includes(st.jenis) ? '<button type="button" class="btn" id="acak">Acak ulang</button>' : ''} <a class="btn" href="#/jalur/jepang">Kembali ke jalur</a></p>
        <p class="note">Urutan goresan belum ada di lembar ini. Lihat urutan goresan di buku atau video, lalu berlatih di petak. Tes baca dan tes tulis dicetak dengan lembar kunci di halaman terakhir.</p>
      </div>
      <div class="kertas">${lembar(st, d, huruf)}</div>`;
      sec.querySelector('#ak').onchange = e => { st.aksara = e.target.value; st.bagian = 'semua'; draw(); };
      sec.querySelector('#js').onchange = e => { st.jenis = e.target.value; draw(); };
      sec.querySelector('#bg')?.addEventListener('change', e => { st.bagian = e.target.value; draw(); });
      sec.querySelector('#cetak').onclick = () => print();
      sec.querySelector('#acak')?.addEventListener('click', draw);
    };
    draw();
  });
}

const kop = j => `<div class="kop"><b>${j}</b><span>Nama: ____________________ &nbsp; Tanggal: ____________</span></div>`;
const hal = (j, isi) => `<section class="halaman">${kop(j)}${isi}</section>`;
const potong = (a, n) => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, i * n + n));

function lembar(st, d, huruf) {
  const nama = st.aksara === 'h' ? 'Hiragana' : st.aksara === 'k' ? 'Katakana' : 'Kosakata N5';
  if (st.jenis === 'bagan') {
    const grup = d.tema.filter(t => t.kana && t.id.startsWith(st.aksara) && huruf.some(h => t.kata.includes(h)));
    return hal(`Bagan ${nama}`, `<div class="bagan">${grup.map(t => t.kata.map(([k, r]) => `<div class="sel"><b lang="ja">${esc(k)}</b><small>${esc(r)}</small></div>`).join('')).join('')}</div>`);
  }
  if (st.jenis === 'tulis') {
    return potong(huruf, 9).map((p, i) => hal(`Lembar tulis ${nama} (${i + 1})`, `<p class="pet">Tiru huruf abu-abu, lalu tulis ulang sendiri di petak kosong. Ucapkan bunyinya tiap kali menulis.</p>${p.map(([k, r]) => `<div class="baris"><span class="rom">${esc(r)}</span>${[0, 1, 2].map(() => `<i class="kotak pandu" lang="ja">${esc(k)}</i>`).join('')}${Array.from({ length: 8 }, () => '<i class="kotak"></i>').join('')}</div>`).join('')}`)).join('');
  }
  if (st.jenis === 'kosakata') {
    const t = d.tema.filter(x => !x.kana);
    return t.map((x, i) => hal(`Kosakata N5: ${x.judul}`, `<table class="kosa"><thead><tr><th>Jepang</th><th>Cara baca</th><th>Arti</th><th>Tulis lagi / tes</th></tr></thead><tbody>${x.kata.map(([j, a, r]) => `<tr><td lang="ja">${esc(j)}</td><td>${esc(r)}</td><td>${esc(a)}</td><td></td></tr>`).join('')}</tbody></table>${x.kalimat.length ? `<p class="pet">Kalimat contoh:</p><ul class="pet">${x.kalimat.map(([j, a]) => `<li><span lang="ja">${esc(j.replace(/ /g, ''))}</span> = ${esc(a)}</li>`).join('')}</ul>` : ''}`)).join('');
  }
  const soal = acak(huruf);
  const kunci = hal(`Kunci jawaban: ${nama}`, `<ol class="kunci">${soal.map(([k, r]) => `<li>${st.jenis === 'baca' ? `<span lang="ja">${esc(k)}</span> = ${esc(r)}` : `${esc(r)} = <span lang="ja">${esc(k)}</span>`}</li>`).join('')}</ol>`);
  if (st.jenis === 'baca') {
    return potong(soal, 24).map((p, i) => hal(`Tes baca ${nama} (${i + 1})`, `<p class="pet">Tulis cara baca (huruf latin) di samping tiap huruf.</p><div class="tes">${p.map(([k], n) => `<div class="no"><small>${i * 24 + n + 1}</small><b lang="ja">${esc(k)}</b><u></u></div>`).join('')}</div>`)).join('') + kunci;
  }
  return potong(soal, 15).map((p, i) => hal(`Tes tulis ${nama} (${i + 1})`, `<p class="pet">Tulis huruf ${nama} untuk bunyi berikut di dalam petak.</p><div class="tes">${p.map(([, r], n) => `<div class="no"><small>${i * 15 + n + 1}</small><span class="rom">${esc(r)}</span><i class="kotak besar"></i></div>`).join('')}</div>`)).join('') + kunci;
}
