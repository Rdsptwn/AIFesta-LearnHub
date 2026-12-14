// Membaca JSON lowongan dari isi issue (env BODY) dan menambahkannya ke data/loker-saya.json. Menolak data yang tidak valid.
import { readFileSync, writeFileSync } from 'node:fs';
const F = new URL('../data/loker-saya.json', import.meta.url);
export function baca(body) {
  const m = /```json\s*([\s\S]*?)```/.exec(body || ''); if (!m) throw new Error('Tidak ada blok json');
  const j = JSON.parse(m[1]), t = s => String(s ?? '').replace(/<[^>]*>/g, '').trim().slice(0, 200);
  if (!t(j.judul)) throw new Error('judul kosong'); if (!/^(https:\/\/|mailto:)[^\s]+$/.test(String(j.url))) throw new Error('url harus https atau mailto');
  return { judul: t(j.judul), perusahaan: t(j.perusahaan), lokasi: t(j.lokasi), tipe: t(j.tipe), tanggal: new Date().toISOString(), url: /^mailto:/.test(j.url) ? `https://rdsptwn.github.io/AIFesta-LearnHub/#/info/lowongan?loker=${Date.now()}` : String(j.url).trim(), lamar: String(j.url).trim() };
}
if (process.env.BODY !== undefined) {
  const d = JSON.parse(readFileSync(F, 'utf8')), j = baca(process.env.BODY);
  d.jobs = [j, ...d.jobs.filter(x => x.url !== j.url)].slice(0, 200);
  writeFileSync(F, JSON.stringify(d, null, 1) + '\n'); console.log('Ditambahkan:', j.judul);
}
