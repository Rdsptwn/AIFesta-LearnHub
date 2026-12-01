// Dubbing taman bermain lewat VoiceStudio yang jalan di komputer sendiri. Butuh Node 18+ dan ffmpeg.
//   node tools/dubbing.mjs --csv naskah.csv                    daftar kalimat untuk pengisi suara
//   node tools/dubbing.mjs --contoh "cheerful little girl"     3 contoh suara baru dari deskripsi (VoxCPM2)
//   node tools/dubbing.mjs --suara "Festi" --batas 10          coba 10 kalimat dengan profil suara VoiceStudio
//   node tools/dubbing.mjs --suara "Festi"                     semua kalimat yang belum ada rekamannya
// Di PC tanpa GPU NVIDIA pakai Supertonic-3 (jalan di CPU, suara bawaan F3, F4, F5; --nada menaikkan nada):
//   node tools/dubbing.mjs --mesin supertonic3 --pratinjau
//   node tools/dubbing.mjs --mesin supertonic3 --suara F4 --nada 1.15
// Pilihan: --semua (timpa juga yang sudah ada), --grup "Pujian|Angka", --mesin voxcpm2, --seed 7,
//          --keluar audio. Alamat dan kunci: VOICESTUDIO_URL, VOICESTUDIO_KEY.
import { readFileSync, writeFileSync, renameSync, mkdirSync, existsSync, statSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { fileURLToPath } from 'node:url';
import { naskah, namaDasar, cariRekaman } from '../js/suara.js';

const { values: o } = parseArgs({ options: {
  csv: { type: 'string' }, suara: { type: 'string' }, mesin: { type: 'string', default: 'voxcpm2' }, seed: { type: 'string' },
  contoh: { type: 'string' }, grup: { type: 'string' }, batas: { type: 'string' }, semua: { type: 'boolean' }, keluar: { type: 'string' },
  pratinjau: { type: 'boolean' }, nada: { type: 'string', default: '1' }
} });
const stop = pesan => { console.error(pesan); process.exit(1); };
const root = new URL('../', import.meta.url);
const json = p => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
const grup = naskah(json('data/index.json').map(id => json(`data/${id}.json`)), json('data/aktivitas.json').topik)
  .filter(([judul]) => !o.grup || new RegExp(o.grup, 'i').test(judul));
// pathname URL tidak bisa dipakai di Windows ("/C:/...") dan merusak spasi
const folder = o.keluar || fileURLToPath(new URL('audio/', root));
const berkasDaftar = join(folder, 'daftar.json');
const daftar = new Set(existsSync(berkasDaftar) ? JSON.parse(readFileSync(berkasDaftar, 'utf8')) : []);

if (o.csv) {
  const sel = t => `"${String(t).replace(/"/g, '""')}"`;
  const baris = grup.flatMap(([judul, list]) => list.map(t => [judul, namaDasar(t) + '.mp3', t, cariRekaman(daftar, t) ? 'sudah' : 'belum']));
  // BOM supaya Excel membaca huruf khusus dengan benar
  writeFileSync(o.csv, '﻿' + [['grup', 'nama_file', 'kalimat', 'rekaman'], ...baris].map(r => r.map(sel).join(',')).join('\r\n') + '\r\n');
  console.log(`${baris.length} kalimat ditulis ke ${o.csv}`);
  process.exit(0);
}

// mesin dengan suara bawaan; nama di luar daftar diam-diam diganti mesin dengan suara lain
const PRESET = { supertonic3: ['F3', 'F4', 'F5', 'M1', 'M3', 'M4', 'M5'] };
const bawaan = PRESET[o.mesin], nada = Number(o.nada);
if (!(nada >= .8 && nada <= 1.6)) stop('--nada diisi angka 0.8 sampai 1.6, misalnya 1.15.');
if (o.pratinjau && !bawaan) stop('--pratinjau hanya untuk --mesin supertonic3.');
if (!o.suara && !o.contoh && !o.pratinjau) stop('Pakai --csv <file>, --pratinjau, --contoh "<deskripsi suara>", atau --suara "<nama suara>".');
try { execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' }); } catch { stop('ffmpeg belum terpasang atau belum ada di PATH.'); }
const alamat = (process.env.VOICESTUDIO_URL || 'http://localhost:3900').replace(/\/$/, '');
const kepala = { 'Content-Type': 'application/json', ...(process.env.VOICESTUDIO_KEY && { Authorization: `Bearer ${process.env.VOICESTUDIO_KEY}` }) };

const bicara = async isi => {
  const r = await fetch(`${alamat}/v1/audio/speech`, { method: 'POST', headers: kepala, signal: AbortSignal.timeout(600000),
    body: JSON.stringify({ model: o.mesin, language: 'id', response_format: 'wav', ...(o.seed && { seed: +o.seed }), ...isi }) })
    .catch(e => { throw new Error(e.name === 'TimeoutError' ? 'VoiceStudio kelamaan menjawab (lebih dari 10 menit)' : `VoiceStudio tidak bisa dihubungi di ${alamat}. Buka aplikasinya dulu`); });
  if (!r.ok) throw new Error(`${r.status} ${(await r.text()).slice(0, 300)}`);
  return Buffer.from(await r.arrayBuffer());
};

// potong hening di depan dan belakang, lalu samakan kerasnya; nada dinaikkan tanpa mengubah tempo
const potong = 'silenceremove=start_periods=1:start_threshold=-50dB';
const olah = (suara, tujuan, n = nada) => {
  const naik = n === 1 ? '' : `aresample=44100,asetrate=${Math.round(44100 * n)},atempo=${(1 / n).toFixed(4)},`;
  const sementara = tujuan + '.tmp';
  try {
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', 'pipe:0', '-af', `${naik}${potong},areverse,${potong},areverse,loudnorm=I=-16:TP=-1.5`,
      '-ar', '22050', '-ac', '1', '-b:a', '64k', '-f', 'mp3', sementara], { input: suara, stdio: ['pipe', 'ignore', 'pipe'] });
    if (statSync(sementara).size < 1500) throw new Error('hasilnya kosong atau hening');
    renameSync(sementara, tujuan);
  } finally { rmSync(sementara, { force: true }); }
};
const SAPAAN = 'Halo teman-teman, aku Festi si Kancil. Ayo kita belajar sambil bermain!';

if (o.pratinjau) {
  const tujuan = o.keluar || 'contoh-suara';
  mkdirSync(tujuan, { recursive: true });
  for (const voice of ['F3', 'F4', 'F5']) {
    try {
      const suara = await bicara({ voice, input: SAPAAN });
      for (const n of [1, 1.15, 1.25]) { const file = join(tujuan, `${voice}-nada-${n}.mp3`); olah(suara, file, n); console.log(file); }
    } catch (e) { stop(`Gagal membuat contoh: ${e.message}. VoiceStudio sudah dibuka, Supertonic-3 sudah dipasang dan lisensinya disetujui?`); }
  }
  console.log(`Dengarkan isi folder ${tujuan}, lalu catat suara (F3, F4, F5) dan nada yang paling enak.`);
  process.exit(0);
}

// contoh untuk dipilih satu, lalu dijadikan profil lewat kloning supaya suaranya sama di semua kalimat
if (o.contoh) {
  const tujuan = o.keluar || 'contoh-suara';
  mkdirSync(tujuan, { recursive: true });
  for (const seed of [1, 2, 3]) {
    const file = join(tujuan, `contoh-${seed}.wav`);
    try {
      writeFileSync(file, await bicara({ input: SAPAAN, description: o.contoh, seed }));
    } catch (e) { stop(`Gagal membuat contoh: ${e.message}. VoiceStudio sudah dibuka dan VoxCPM2 sudah terpasang?`); }
    console.log(file);
  }
  process.exit(0);
}

let voice = bawaan?.find(v => v.toLowerCase() === o.suara.toLowerCase());
if (bawaan && !voice) stop(`Suara "${o.suara}" tidak ada. Pilihan untuk ${o.mesin}: ${bawaan.join(', ')}.`);
if (!bawaan) {
  // nama yang salah ketik diam-diam dianggap preset mesin oleh VoiceStudio, jadi dicek dulu
  const res = await fetch(`${alamat}/v1/audio/voices`, { headers: kepala }).catch(() => stop(`VoiceStudio tidak bisa dihubungi di ${alamat}. Buka aplikasinya dulu.`));
  if (!res.ok) stop(`Daftar suara ditolak (${res.status}). Kalau VoiceStudio memakai kunci, isi VOICESTUDIO_KEY.`);
  const profil = (await res.json()).voices.filter(v => v.type === 'profile');
  const cocok = profil.filter(v => v.voice_id === o.suara || v.name.toLowerCase() === o.suara.toLowerCase());
  if (cocok.length !== 1) stop(`Profil suara "${o.suara}" ${cocok.length ? 'dobel, pakai id-nya' : 'tidak ada'}. Yang tersedia: ${profil.map(v => `${v.name} (${v.voice_id})`).join(', ') || 'belum ada'}`);
  voice = cocok[0].voice_id;
}

let antre = grup.flatMap(g => g[1]).filter(t => o.semua || !cariRekaman(daftar, t));
if (o.batas) antre = antre.slice(0, +o.batas);
mkdirSync(folder, { recursive: true });
console.log(`${antre.length} kalimat akan dibuat ke ${folder}`);

let gagal = 0, jadi = 0;
for (const [i, teks] of antre.entries()) {
  const nama = namaDasar(teks) + '.mp3';
  try {
    olah(await bicara({ voice, input: teks }), join(folder, nama));
    // rekaman .wav lama didahulukan situs, jadi dikeluarkan dari daftar (filenya tidak dihapus)
    daftar.delete(namaDasar(teks) + '.wav');
    daftar.add(nama);
    // penanda supaya situs menampilkan keterangan suara buatan AI (diwajibkan lisensi Supertonic-3)
    writeFileSync(join(folder, 'suara-ai.txt'), 'Sebagian suara di folder ini dibuat dengan mesin suara (AI).\n');
    daftar.add('suara-ai.txt');
    writeFileSync(berkasDaftar, JSON.stringify([...daftar].sort(), null, 1));
    jadi++; gagal = 0;
    console.log(`[${i + 1}/${antre.length}] ${nama}`);
  } catch (e) {
    console.error(`[${i + 1}/${antre.length}] GAGAL "${teks.slice(0, 60)}": ${e.stderr?.toString().trim() || e.message}`);
    if (++gagal === 3) stop('Tiga kali gagal berturut-turut, berhenti. Jalankan lagi setelah dibetulkan; yang sudah jadi tidak diulang.');
  }
}
console.log(`Selesai: ${jadi} dari ${antre.length}. Dengarkan dulu hasilnya, lalu commit folder ${o.keluar || 'audio'}.`);
