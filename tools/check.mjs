// Cek cepat tanpa dependency: node tools/check.mjs
import { readFileSync, existsSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { isCorrect, points, maxPoints, scaledTarget } from '../js/score.js';
import { toModel, buildDocx, crc32 } from '../js/docx.js';
import { GENERATORS, memoryDeck } from '../js/soal-anak.js';
import { naskah, namaFile, namaDasar, cariRekaman, bersih, bacaSoal } from '../js/suara.js';
import { rapikan, ubahNada, wav } from '../js/olah-suara.js';
import { arab } from '../js/arab.js';

const root = new URL('../', import.meta.url);
const json = p => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
const ids = json('data/index.json');
const errors = [];
let total = 0;
const kelasTerisi = new Set();
const TINGKAT_KELAS = { SD: [1, 6], SMP: [7, 9], SMA: [10, 12], SMK: [10, 12], 'SMA/SMK': [10, 12] };
for (const id of ids) {
  const b = json(`data/${id}.json`);
  const bad = msg => errors.push(`${id}: ${msg}`);
  if (b.id !== id) bad('id tidak sama dengan nama file');
  for (const k of ['title', 'category', 'desc', 'minutes']) if (!b[k]) bad(`tanpa ${k}`);
  if (b.category === 'sekolah' && !b.level) bad('paket sekolah tanpa level');
  if (TINGKAT_KELAS[b.level] && !b.kelas?.length) bad('paket sekolah tanpa kelas');
  for (const k of b.kelas || []) {
    const [min, max] = TINGKAT_KELAS[b.level] || [];
    if (!(k >= min && k <= max)) bad(`kelas ${k} tidak cocok dengan level ${b.level}`);
    kelasTerisi.add(k);
  }
  (b.materi || []).forEach((m, i) => { if (!m.t || !(m.ar || m.arti)) bad(`materi ${i + 1} tidak lengkap`); });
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
const bankTK = JSON.parse(readFileSync(new URL('../data/tk-ceria.json', import.meta.url)));
const kalimat = naskah(bankTK).flatMap(g => g[1]);
const nama = new Set(kalimat.map(namaFile));
assert.equal(nama.size, new Set(kalimat).size);
for (const q of bankTK.questions) assert.ok(nama.has(namaFile(bacaSoal(q))), q.q);
for (let n = 0; n < 500; n++) for (const g of ['hitung', 'huruf']) assert.ok(nama.has(namaFile(GENERATORS[g]().say)));
assert.equal(cariRekaman(new Set(['1.mp3']), '1'), '1.mp3');
assert.equal(cariRekaman(new Set(['1.mp3', '1.wav']), '1'), '1.wav');
assert.equal(cariRekaman(new Set(), '1'), undefined);
const terpasang = new Set(JSON.parse(readFileSync(new URL('../audio/daftar.json', import.meta.url))));
const belum = kalimat.filter(t => !cariRekaman(terpasang, t));
if (belum.length) console.log(`Catatan: ${belum.length} kalimat belum ada rekamannya: ${belum.map(namaDasar).join(', ')}`);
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

console.log(`OK: ${ids.length} paket, ${total} soal, penilaian dan ekspor CV lolos.`);
