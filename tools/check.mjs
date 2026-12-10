// Cek cepat tanpa dependency: node tools/check.mjs
import { readFileSync, existsSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { isCorrect, points, maxPoints, scaledTarget } from '../js/score.js';
import { toModel, buildDocx, crc32 } from '../js/docx.js';
import { GENERATORS, memoryDeck, sapu, garisHuruf, bagiPapan } from '../js/soal-anak.js';
import { naskah, semuaKalimat, namaFile, namaDasar, cariRekaman, bersih } from '../js/suara.js';
import { rapikan, ubahNada, wav } from '../js/olah-suara.js';
import { arab } from '../js/arab.js';

const root = new URL('../', import.meta.url);
const json = p => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
const ids = json('data/index.json');
const errors = [];
let total = 0;
const kelasTerisi = new Set();
const TINGKAT_KELAS = { TK: [1, 1], SD: [1, 6], SMP: [7, 9], SMA: [10, 12], SMK: [10, 12], 'SMA/SMK': [10, 12] };
for (const id of ids) {
  const b = json(`data/${id}.json`);
  const bad = msg => errors.push(`${id}: ${msg}`);
  if (b.id !== id) bad('id tidak sama dengan nama file');
  for (const k of ['title', 'category', 'desc', 'minutes']) if (!b[k]) bad(`tanpa ${k}`);
  if (b.category === 'sekolah' && !b.level) bad('paket sekolah tanpa level');
  if (b.level !== 'TK' && TINGKAT_KELAS[b.level] && !b.kelas?.length) bad('paket sekolah tanpa kelas');
  for (const k of b.kelas || []) {
    const [min, max] = TINGKAT_KELAS[b.level] || [];
    if (!(k >= min && k <= max)) bad(`kelas ${k} tidak cocok dengan level ${b.level}`);
    kelasTerisi.add(k);
  }
  (b.materi || []).forEach((m, i) => {
    if (!m.t || !(m.ar || m.arti)) bad(`materi ${i + 1} tidak lengkap`);
    if (m.img && !existsSync(new URL(m.img, root))) bad(`materi ${i + 1} gambar hilang ${m.img}`);
  });
  for (const c of b.combine || []) if (!ids.includes(c.bank)) bad(`combine ke paket tak dikenal ${c.bank}`);
  if (!b.combine && !b.questions.length) bad('kosong');
  b.questions.forEach((q, i) => {
    total++;
    const at = `soal ${i + 1}`;
    if (!q.q) bad(`${at} tanpa teks`);
    if (q.img && !existsSync(new URL(q.img, root))) bad(`${at} gambar hilang ${q.img}`);
    if (typeof q.a === 'string') { if (!q.a.trim()) bad(`${at} kunci kosong`); }
    else {
      const keys = [q.a].flat();
      if (!q.o || q.o.length < 2) bad(`${at} opsi kurang`);
      else if (!keys.every(k => Number.isInteger(k) && k >= 0 && k < q.o.length)) bad(`${at} kunci di luar opsi`);
      else if (!q.img && new Set(q.o.map(String)).size !== q.o.length) bad(`${at} opsi kembar`);
    }
    if (q.s && (q.s.length !== q.o.length || q.s[q.a] !== Math.max(...q.s))) bad(`${at} bobot TKP tidak cocok`);
    if (!errors.length && !isCorrect(q, q.a)) bad(`${at} kunci sendiri dinilai salah`);
  });
}
assert.deepEqual(errors, [], errors.join('\n'));
assert.deepEqual([...kelasTerisi].sort((a, b) => a - b), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], 'ada kelas tanpa paket');

// kunci hitungan angka Arab dihitung ulang dari teks soal
const keLatin = s => Number(s.replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)));
let dihitung = 0;
for (const q of json('data/tk-angka-arab.json').questions) {
  const m = q.q.match(/^([٠-٩]+) ([+−]) ([٠-٩]+) =/);
  if (!m) continue;
  assert.equal(keLatin(q.o[q.a]), m[2] === '+' ? keLatin(m[1]) + keLatin(m[3]) : keLatin(m[1]) - keLatin(m[3]), q.q);
  dihitung++;
}
assert.equal(dihitung, 10);
assert.equal(arab('٥ − ٢'), '<span lang="ar" dir="ltr">٥</span> − <span lang="ar" dir="ltr">٢</span>');
assert.equal(arab('Ar-Rahman (الرَّحْمَنُ) &amp;'), 'Ar-Rahman (<span lang="ar" dir="rtl">الرَّحْمَنُ</span>) &amp;');

assert.ok(isCorrect({ a: [0, 2], o: [] }, [2, 0]));
assert.ok(!isCorrect({ a: [0, 2], o: [] }, [0]));
assert.ok(isCorrect({ a: '21,24' }, '21 dan 24'));
assert.ok(isCorrect({ a: '10.30' }, ' 10:30 '));
assert.ok(!isCorrect({ a: '12' }, '21'));
assert.equal(points({ a: 0, s: [5, 3] }, 1), 3);
assert.equal(maxPoints({ a: 0, s: [5, 3] }), 5);
assert.equal(scaledTarget(65, 150, 30), 13);

assert.equal(crc32(new TextEncoder().encode('123456789')), 0xcbf43926);
const model = toModel({ lang: 'id', level: 'fresh', nama: 'A & <B>', keahlian: 'x, y', pendidikan: [{ a: 'S1', from: '2020', desc: '- satu\n\n- dua' }], pengalaman: [{ a: 'Staf' }], organisasi: [{}] });
assert.deepEqual(model.groups.map(g => g.title), ['Pendidikan', 'Pengalaman Kerja']);
assert.deepEqual(model.groups[0].entries[0].bullets, ['satu', 'dua']);
assert.deepEqual(model.lists[0].values, ['x', 'y']);
for (const template of ['ats', 'modern', 'kreatif']) {
  const file = buildDocx(model, { template, color: '#1f4e79' });
  assert.equal(String.fromCharCode(...file.slice(0, 2)), 'PK');
  if (process.argv[2]) writeFileSync(`${process.argv[2]}/${template}.docx`, file);
}
for (const [name, make] of Object.entries(GENERATORS)) for (let n = 0; n < 2000; n++) {
  const r = make();
  assert.equal(new Set(r.options).size, r.options.length, name);
  assert.ok(r.answer >= 0 && r.answer < r.options.length, name);
  if (name === 'hitung') assert.equal(+r.options[r.answer], r.count);
  if (name === 'hitungcepat') {
    const expected = r.op === '+' ? r.a + r.b : r.op === '−' ? r.a - r.b : r.a * r.b;
    assert.ok(expected >= 0 && +r.options[r.answer] === expected);
  }
}
const deck = memoryDeck();
assert.equal(deck.length, 12);
assert.equal(new Set(deck.map(c => c[0])).size, 6);

// suara: tiap kalimat punya nama file sendiri, dan teks yang diucapkan permainan ada di naskah
const bankSemua = ids.map(id => json(`data/${id}.json`)), topikSemua = json('data/aktivitas.json').topik;
const kalimat = naskah(bankSemua, topikSemua).flatMap(g => g[1]);
const nama = new Set(kalimat.map(namaFile));
assert.equal(nama.size, kalimat.length);
// dua kalimat berbeda tidak boleh berebut satu file (nama dipotong di 150 huruf, tulisan Arab tidak ikut)
const isi = new Map();
for (const t of semuaKalimat(bankSemua, topikSemua).flatMap(g => g[1])) {
  const n = namaDasar(t), utuh = bersih(t).toLowerCase().replace(/[^\p{L}\p{M}\p{N}\p{Sm}]+/gu, '-').replace(/^-|-$/g, '');
  if (!n) continue;
  assert.equal(isi.get(n) ?? utuh, utuh, `nama file suara bentrok: ${t}`);
  isi.set(n, utuh);
}
for (let n = 0; n < 500; n++) for (const g of ['hitung', 'huruf']) assert.ok(nama.has(namaFile(GENERATORS[g]().say)));
assert.equal(cariRekaman(new Set(['1.mp3']), '1'), '1.mp3');
assert.equal(cariRekaman(new Set(['1.mp3', '1.wav']), '1'), '1.wav');
assert.equal(cariRekaman(new Set(), '1'), undefined);
const terpasang = new Set(JSON.parse(readFileSync(new URL('../audio/daftar.json', import.meta.url))));
const belum = kalimat.filter(t => !cariRekaman(terpasang, t));
if (belum.length) console.log(`Catatan: ${belum.length} dari ${kalimat.length} kalimat belum ada rekamannya (suara perangkat).`);
assert.equal(bersih('Ada berapa apel? 🍎🍎. 2. 3'), 'Ada berapa apel? 2. 3');
for (const file of JSON.parse(readFileSync(new URL('../audio/daftar.json', import.meta.url)))) assert.ok(readFileSync(new URL('../audio/' + file, import.meta.url)).length > 44, file);
const nada = new Float32Array(2000).fill(0).map((_, i) => i > 500 && i < 1500 ? Math.sin(i / 5) * .3 : 0);
const rapi = rapikan(nada, 1000);
assert.ok(rapi.length > 998 && rapi.length < 1170 && Math.abs(Math.max(...rapi) - .9) < .01);
assert.equal(rapikan(new Float32Array(100)), null);
assert.equal(ubahNada(rapi, 1.25).length, Math.floor(rapi.length / 1.25));
const w = wav(rapi);
assert.equal(w.length, 44 + rapi.length * 2);
assert.equal(String.fromCharCode(...w.slice(0, 4)), 'RIFF');

// aktivitas bergambar
const arabAngka = n => String(n).replace(/[0-9]/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const aktivitas = json('data/aktivitas.json').topik;
let kegiatan = 0;
const cekGambar = x => {
  if (typeof x === 'string') { if (x.startsWith('img/')) assert.ok(existsSync(new URL(x, root)), `gambar hilang ${x}`); }
  else if (x && typeof x === 'object') Object.values(x).forEach(cekGambar);
};
cekGambar(aktivitas);
for (const t of aktivitas) {
  for (const p of t.paket) assert.ok(ids.includes(p), `${t.id}: paket ${p} tidak ada`);
  assert.equal(new Set(t.kegiatan.map(k => k.id)).size, t.kegiatan.length, `${t.id}: id kembar`);
  for (const k of t.kegiatan) {
    kegiatan++;
    const at = `${t.id}/${k.id}`;
    assert.ok(['pilih', 'cocok', 'susun', 'warna', 'tandai', 'lukis', 'cari'].includes(k.jenis), at);
    if (k.jenis === 'cocok') {
      const semua = k.set ? k.set.flat() : k.pasangan;
      const isi = x => x.t || x.img || x.ar;
      assert.ok(semua.length > 1 && semua.every(p => isi(p.a) && isi(p.b) && [p.a, p.b].every(x => !x.img || x.t || x.alt)), at);
      for (let n = 0; n < 200; n++) for (const papan of k.set || bagiPapan(k.pasangan, k.pasang, k.ronde)) {
        assert.ok(papan.length > 1, at);
        for (const s of ['a', 'b']) assert.equal(new Set(papan.map(p => isi(p[s]))).size, papan.length, `${at}: isi kembar sepapan`);
      }
      continue;
    }
    assert.ok(k.soal.length, at);
    for (const s of k.soal) {
      if (k.jenis === 'pilih') {
        assert.equal(new Set(s.o).size, s.o.length, `${at}: opsi kembar ${s.q}`);
        assert.ok(s.q && s.say && s.o[s.a] !== undefined, `${at}: kunci ${s.q}`);
        if (s.hitung) {
          const [x, op, y] = s.hitung;
          assert.equal(s.o[s.a], arabAngka(op === '+' ? x + y : x - y), `${at}: hitungan ${s.hitung.join(' ')}`);
          if (s.tanda) assert.equal(s.tanda, `${op} ${arabAngka(y)}`);
        }
      }
      if (k.jenis === 'susun') {
        assert.ok(s.kosong.length && s.kosong.every(i => s.slot[i] !== undefined), at);
        for (const i of s.kosong) assert.ok(s.chip.includes(s.slot[i]), `${at}: pilihan ${s.slot[i]} tidak ada`);
        if (s.latin !== undefined) assert.equal(s.slot.join(''), arabAngka(s.latin));
        if (s.nama) for (const v of s.chip) assert.ok(s.nama[v], `${at}: nama ${v}`);
      }
      if (k.jenis === 'warna') assert.ok(s.target >= 1 && s.target <= s.tokoh.length && s.q.includes(arabAngka(s.target)), at);
      if (k.jenis === 'lukis') assert.ok(s.img && (s.nama ?? s.angka) !== undefined && (k.mode === 'tebalkan' || s.topeng), at);
      if (k.jenis === 'tandai') {
        assert.ok(s.q && s.say && s.benda.some(b => b.ya) && s.benda.some(b => !b.ya) && s.benda.every(b => b.t), `${at}: ${s.q}`);
        assert.equal(new Set(s.benda.map(b => b.t)).size, s.benda.length, `${at}: label kembar ${s.q}`);
      }
      if (k.jenis === 'cari') for (const [kata] of s.kata) {
        const kotak = s.grid.flatMap((r, i) => [...r].map((_, j) => [i, j]));
        assert.ok(kotak.some(a => kotak.some(b => garisHuruf(s.grid, a, b).huruf === kata)), `${at}: ${kata} tidak ada di kotak`);
      }
    }
  }
}
assert.equal(garisHuruf(['AB', 'CD'], [1, 1], [0, 0]).huruf, 'DA');
assert.equal(garisHuruf(['ABC', 'DEF'], [0, 0], [1, 2]).huruf, '');
const kena = new Uint8Array(2);
assert.ok(sapu([[0, 0], [100, 0]], kena, [3, 4], 5));
assert.ok(!sapu([[0, 0], [100, 0]], kena, [50, 0], 5));
assert.deepEqual([...kena], [1, 0]);

for (const k of ['kerja-luar', 'kuliah', 'kursus', 'portal']) {
  const d = JSON.parse(readFileSync(new URL(`../data/info-${k}.json`, import.meta.url), 'utf8'));
  const idu = new Set();
  assert.ok(d.judul && d.intro && d.item.length, `info-${k}`);
  for (const i of d.item) {
    assert.ok(!idu.has(i.id), `info-${k}: id kembar ${i.id}`); idu.add(i.id);
    assert.ok(i.nama && i.wilayah && i.jenis && i.oleh && i.ringkas.length <= 280 && i.diperiksa, `info-${k}/${i.id}: field kurang`);
    assert.ok(i.web?.length && i.web.every(w => /^https:\/\//.test(w.url) && w.label), `info-${k}/${i.id}: url`);
  }
}

{
  const d = JSON.parse(readFileSync(new URL('../data/info-direktori.json', import.meta.url), 'utf8'));
  for (const g of d.grup) for (const i of g.item) assert.ok(i.nama && /^https?:\/\//.test(i.url), `direktori: ${i.nama}`);
}
console.log(`OK: ${ids.length} paket, ${total} soal, ${kegiatan} aktivitas bergambar, penilaian dan ekspor CV lolos.`);
