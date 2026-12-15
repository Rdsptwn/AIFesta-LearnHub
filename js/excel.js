// Latihan rumus Excel: mesin rumus mini (SUM, AVERAGE, IF, VLOOKUP, dst) untuk memeriksa jawaban di browser.
import { esc } from './app.js';

const KOL = 'ABCDEFGHIJKLMNO';
const DATA = [ // A No, B ID, C Nama, D Gender, E Jabatan (kosong, diisi VLOOKUP), F-H KPI Juni-Agustus
  [1, 1101, 'Andi Prakoso', 'L', null, 72, 87, 62], [2, 1102, 'Bella Anjani', 'P', null, 73, 65, 77],
  [3, 1103, 'Citra Lestari', 'P', null, 75, 82, 91], [4, 1104, 'Dimas Wibowo', 'L', null, 97, 68, 100],
  [5, 1105, 'Eka Putri', 'P', null, 90, 97, 71], [6, 1106, 'Fajar Nugroho', 'L', null, 97, 84, 78],
  [7, 1107, 'Gita Maharani', 'P', null, 71, 98, 77]
];
const DB = [[1101, 'Admin', 'Jakarta'], [1102, 'Kasir', 'Bandung'], [1103, 'Gudang', 'Surabaya'], [1104, 'Sales', 'Medan'], [1105, 'Admin', 'Semarang'], [1106, 'Kasir', 'Jakarta'], [1107, 'Gudang', 'Bandung']];
const HEAD = ['No', 'ID', 'Nama', 'Gender', 'Jabatan', 'Juni', 'Juli', 'Agustus', 'Rata-rata', 'Predikat', '', 'ID', 'Jabatan', 'Lokasi'];

const sel = {}; // sel['F2'] = nilai
HEAD.forEach((h, i) => { if (h) sel[KOL[i] + 1] = h; });
DATA.forEach((r, i) => r.forEach((v, j) => { if (v !== null) sel[KOL[j] + (i + 2)] = v; }));
DB.forEach((r, i) => r.forEach((v, j) => { sel[KOL[11 + j] + (i + 2)] = v; }));

const kolNo = s => [...s].reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0);
const kolHuruf = n => { let s = ''; for (; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + (n - 1) % 26) + s; return s; };
const rentang = (a, b) => {
  const [, ka, ra] = /^([A-Z]+)(\d+)$/.exec(a), [, kb, rb] = /^([A-Z]+)(\d+)$/.exec(b);
  const rows = [];
  for (let r = Math.min(+ra, +rb); r <= Math.max(+ra, +rb); r++) { const row = []; for (let k = Math.min(kolNo(ka), kolNo(kb)); k <= Math.max(kolNo(ka), kolNo(kb)); k++) row.push(env[kolHuruf(k) + r]); rows.push(row); }
  return { rows };
};
let env = sel;
const rata = v => v.rows ? v.rows.flat() : [v];
const angka = v => rata(v).filter(x => typeof x === 'number');
const sama = (a, b) => typeof a === 'string' && typeof b === 'string' ? a.trim().toLowerCase() === b.trim().toLowerCase() : a === b;
const FN = {
  SUM: a => angka({ rows: [a.flatMap(rata)] }).reduce((x, y) => x + y, 0),
  AVERAGE: a => { const n = a.flatMap(rata).filter(x => typeof x === 'number'); if (!n.length) throw new Error('#DIV/0!'); return n.reduce((x, y) => x + y, 0) / n.length; },
  MIN: a => Math.min(...a.flatMap(rata).filter(x => typeof x === 'number')),
  MAX: a => Math.max(...a.flatMap(rata).filter(x => typeof x === 'number')),
  COUNT: a => a.flatMap(rata).filter(x => typeof x === 'number').length,
  COUNTA: a => a.flatMap(rata).filter(x => x !== undefined && x !== null && x !== '').length,
  COUNTIF: ([r, k]) => rata(r).filter(x => sama(x, k)).length,
  SUMIF: ([r, k, s]) => { const a = rata(r), b = rata(s || r); return a.reduce((t, x, i) => sama(x, k) && typeof b[i] === 'number' ? t + b[i] : t, 0); },
  IF: ([c, y, n]) => c ? y : (n === undefined ? false : n),
  AND: a => a.every(Boolean), OR: a => a.some(Boolean),
  ROUND: ([x, d = 0]) => { const f = 10 ** d; return Math.sign(x) * Math.round(Math.abs(x) * f + 1e-9) / f; },
  LEN: ([s]) => String(s).length, UPPER: ([s]) => String(s).toUpperCase(), LOWER: ([s]) => String(s).toLowerCase(),
  LEFT: ([s, n = 1]) => String(s).slice(0, n), RIGHT: ([s, n = 1]) => String(s).slice(-n),
  VLOOKUP: ([k, t, kol, tepat = true]) => {
    const rows = t.rows;
    const baris = rows.find(r => (tepat === 0 || tepat === false) ? sama(r[0], k) : false);
    if (tepat === 0 || tepat === false) { if (!baris) throw new Error('#N/A'); return baris[kol - 1]; }
    let hit; for (const r of rows) if (r[0] <= k) hit = r; if (!hit) throw new Error('#N/A'); return hit[kol - 1];
  }
};

function hitung(teks, lingkungan) {
  env = lingkungan; teks = teks.replace(/^\s*=/, '');
  const t = []; const re = /\s*(?:(\d+(?:\.\d+)?)|"([^"]*)"|(\$?[A-Za-z]{1,2}\$?\d+)|([A-Za-z]+)\(|(TRUE|FALSE)\b|(<>|<=|>=|[-+*/&=<>(),;:])|(\S))/gy;
  let m; for (; re.lastIndex < teks.length && (m = re.exec(teks));) {
    if (m[1] !== undefined) t.push(['n', +m[1]]); else if (m[2] !== undefined) t.push(['s', m[2]]);
    else if (m[3]) t.push(['r', m[3].replace(/\$/g, '').toUpperCase()]); else if (m[4]) t.push(['f', m[4].toUpperCase()]);
    else if (m[5]) t.push(['b', m[5].toUpperCase() === 'TRUE']); else if (m[6]) t.push(['o', m[6] === ';' ? ',' : m[6]]); else throw new Error(`Karakter tidak dikenal: ${m[7]}`);
  }
  let i = 0;
  const ada = (...o) => t[i]?.[0] === 'o' && o.includes(t[i][1]);
  const ambil = () => t[i++];
  const nilai = v => v.rows ? v : v;
  const num = v => { if (typeof v === 'number') return v; if (typeof v === 'boolean') return +v; if (v === undefined || v === '') return 0; throw new Error('#VALUE!'); };
  function bandingkan() {
    let a = tambah();
    while (ada('=', '<>', '<', '>', '<=', '>=')) {
      const op = ambil()[1], b = tambah();
      a = op === '=' ? sama(a, b) : op === '<>' ? !sama(a, b) : op === '<' ? a < b : op === '>' ? a > b : op === '<=' ? a <= b : a >= b;
    }
    return a;
  }
  function tambah() {
    let a = kali();
    while (ada('+', '-', '&')) { const op = ambil()[1], b = kali(); a = op === '&' ? String(a ?? '') + String(b ?? '') : op === '+' ? num(a) + num(b) : num(a) - num(b); }
    return a;
  }
  function kali() {
    let a = unit();
    while (ada('*', '/')) { const op = ambil()[1], b = unit(); if (op === '/' && num(b) === 0) throw new Error('#DIV/0!'); a = op === '*' ? num(a) * num(b) : num(a) / num(b); }
    return a;
  }
  function unit() {
    const k = ambil(); if (!k) throw new Error('Rumus belum lengkap');
    if (k[0] === 'o' && k[1] === '-') return -num(unit());
    if (k[0] === 'o' && k[1] === '(') { const v = bandingkan(); if (!ada(')')) throw new Error('Kurung ")" kurang'); ambil(); return v; }
    if (k[0] === 'n' || k[0] === 's' || k[0] === 'b') return k[1];
    if (k[0] === 'r') {
      if (ada(':')) { ambil(); const b = ambil(); if (b?.[0] !== 'r') throw new Error('Rentang salah'); return rentang(k[1], b[1]); }
      return env[k[1]];
    }
    if (k[0] === 'f') {
      const f = FN[k[1]]; if (!f) throw new Error(`Fungsi ${k[1]} belum didukung di latihan ini`);
      const arg = [];
      if (!ada(')')) for (;;) { arg.push(bandingkan()); if (ada(',')) { ambil(); continue; } break; }
      if (!ada(')')) throw new Error('Kurung ")" kurang'); ambil();
      return f(arg);
    }
    throw new Error('Rumus tidak valid');
  }
  const v = bandingkan();
  if (i < t.length) throw new Error('Ada bagian rumus yang tidak terbaca');
  return nilai(v);
}

const TUGAS = [
  { sel: 'I2', judul: 'Rata-rata KPI Andi (Juni sampai Agustus)', petunjuk: 'AVERAGE dengan rentang F2:H2.', kunci: '=AVERAGE(F2:H2)' },
  { sel: 'E2', judul: 'Jabatan Andi, ambil dari tabel di kolom L sampai N berdasarkan ID', petunjuk: 'VLOOKUP(nilai cari, tabel, nomor kolom, 0). Kunci tabel dengan $.', kunci: '=VLOOKUP(B2,$L$2:$N$8,2,0)' },
  { sel: 'J2', judul: 'Predikat dari rata-rata: sampai 59 "Sangat Kurang", sampai 69 "Kurang", sampai 79 "Cukup", sampai 89 "Baik", selebihnya "Sangat Baik"', petunjuk: 'IF bertingkat (IF di dalam IF). Tulis teks dengan tanda kutip. Isi I2 dulu: pemeriksa memakai I2 yang sudah benar.', kunci: '=IF(I2<=59,"Sangat Kurang",IF(I2<=69,"Kurang",IF(I2<=79,"Cukup",IF(I2<=89,"Baik","Sangat Baik"))))' },
  { sel: 'F9', judul: 'Total KPI bulan Juni semua pegawai (di sel F9)', petunjuk: 'SUM atas F2:F8.', kunci: '=SUM(F2:F8)' },
  { sel: 'F10', judul: 'Nilai KPI Juni terendah', petunjuk: 'MIN.', kunci: '=MIN(F2:F8)' },
  { sel: 'F11', judul: 'Nilai KPI Juni tertinggi', petunjuk: 'MAX.', kunci: '=MAX(F2:F8)' },
  { sel: 'D13', judul: 'Jumlah pegawai laki-laki (kode L di kolom D)', petunjuk: 'COUNTIF(rentang, "L").', kunci: '=COUNTIF(D2:D8,"L")' },
  { sel: 'D14', judul: 'Total KPI Juli pegawai perempuan saja', petunjuk: 'SUMIF(rentang kriteria, kriteria, rentang yang dijumlah).', kunci: '=SUMIF(D2:D8,"P",G2:G8)' }
];

function dasar() { // lingkungan lengkap: I2, E2 sudah benar supaya tugas lain tidak bergantung jawaban pengguna
  const e = { ...sel };
  for (let r = 2; r <= 8; r++) {
    e['E' + r] = hitung(`=VLOOKUP(B${r},$L$2:$N$8,2,0)`, e);
    e['I' + r] = hitung(`=AVERAGE(F${r}:H${r})`, e);
  }
  return e;
}

export function excelPage(main) {
  document.title = 'Latihan rumus Excel · AIFesta LearnHub';
  const e0 = dasar();
  const tabel = `<div class="table-scroll"><table class="xl"><thead><tr><th></th>${[...KOL].map(k => `<th>${k}</th>`).join('')}</tr></thead><tbody>${
    Array.from({ length: 14 }, (_, r) => `<tr><th>${r + 1}</th>${[...KOL].map(k => { const v = (r + 1) === 1 || k >= 'L' || (r + 1) <= 8 ? sel[k + (r + 1)] : undefined; return `<td>${v === undefined ? '' : esc(String(v))}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div>`;
  main.innerHTML = `<section class="wrap" data-zone="karier"><h1>Latihan rumus Excel</h1>
  <p class="lead">Tes Excel untuk melamar kerja biasanya memakai rumus yang itu-itu saja. Ketik rumusnya di kolom, tekan Periksa, dan jawaban dicek dari hasilnya, jadi cara penulisan yang berbeda tetap benar. Koma atau titik koma sama-sama boleh. Datanya fiktif.</p>
  <h2>Lembar kerja</h2>${tabel}
  <p class="muted"><small>Kolom E, I, dan J kosong untuk dilatih. Kolom L sampai N adalah tabel jabatan. Baris 9 sampai 14 kosong untuk hasil ringkasan.</small></p>
  <h2>Tugas</h2><ol class="xl-tugas">${TUGAS.map((t, i) => `<li data-i="${i}"><b>Sel ${t.sel}:</b> ${esc(t.judul)}<br><small class="muted">${esc(t.petunjuk)}</small>
    <form><input name="f" autocomplete="off" spellcheck="false" aria-label="Rumus untuk sel ${t.sel}" placeholder="=..."> <button type="submit">Periksa</button> <button type="button" class="kunci">Lihat contoh</button></form><p class="hasil" role="status"></p></li>`).join('')}</ol></section>`;
  main.querySelectorAll('.xl-tugas li').forEach(li => {
    const t = TUGAS[li.dataset.i], out = li.querySelector('.hasil');
    li.querySelector('form').onsubmit = ev => {
      ev.preventDefault();
      const f = new FormData(ev.target).get('f').trim();
      if (!f.startsWith('=')) { out.textContent = 'Rumus diawali tanda sama dengan (=).'; return; }
      try {
        const got = hitung(f, e0), want = hitung(t.kunci, e0);
        const ok = typeof want === 'number' && typeof got === 'number' ? Math.abs(got - want) < 1e-9 : sama(got, want);
        out.textContent = ok ? `Benar. Hasilnya ${got}.` : `Belum tepat. Rumusmu menghasilkan ${got && got.rows ? '(rentang)' : got}, yang diminta soal berbeda. Cek rentang dan kriterianya.`;
      } catch (x) { out.textContent = `Rumus error: ${x.message}`; }
      out.dataset.ok = /^Benar/.test(out.textContent) ? '1' : '0';
    };
    li.querySelector('.kunci').onclick = () => { out.textContent = `Contoh: ${t.kunci}  (hasil ${hitung(t.kunci, e0)})`; };
  });
}
