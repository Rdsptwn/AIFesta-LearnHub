// Menarik lowongan remote/internasional dari API publik Jobicy dan Remotive, lalu menulis data/lowongan.json.
// Dipanggil GitHub Action harian. Kalau satu sumber gagal, datanya diambil dari berkas lama; kalau semua gagal, berkas tidak diubah.
// Syarat sumber: tampilkan nama dan tautan sumber di tiap lowongan; Remotive maksimal sekitar 4x sehari.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const OUT = new URL('../data/lowongan.json', import.meta.url);
const lama = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : { jobs: [] };
const bersih = s => String(s ?? '').replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').trim();
const lokasi = x => Array.isArray(x) ? x.join(', ') : x;
const ambil = async url => { const r = await fetch(url, { headers: { 'User-Agent': 'AIFesta-LearnHub-feed' } }); if (!r.ok) throw new Error(`${url} ${r.status}`); return r.json(); };

const sumber = {
  Jobicy: async () => (await ambil('https://jobicy.com/api/v2/remote-jobs?count=50&geo=apac')).jobs.map(j => ({
    judul: bersih(j.jobTitle), perusahaan: bersih(j.companyName), lokasi: bersih(lokasi(j.jobGeo)), tipe: bersih(lokasi(j.jobType)), tanggal: j.pubDate, url: j.url,
  })),
  Remotive: async () => (await ambil('https://remotive.com/api/remote-jobs?limit=80')).jobs.map(j => ({
    judul: bersih(j.title), perusahaan: bersih(j.company_name), lokasi: bersih(j.candidate_required_location), tipe: bersih(j.job_type), tanggal: j.publication_date, url: j.url,
  })),
};
const URLS = { Jobicy: 'https://jobicy.com', Remotive: 'https://remotive.com' };

const jobs = [], ok = [];
for (const [nama, fn] of Object.entries(sumber)) {
  try {
    const hasil = (await fn()).filter(j => j.judul && /^https:\/\//.test(j.url)).map(j => ({ ...j, sumber: nama }));
    jobs.push(...hasil); ok.push(nama);
  } catch (e) {
    console.error(`Gagal ${nama}: ${e.message}`);
    jobs.push(...(lama.jobs || []).filter(j => j.sumber === nama)); // shortcut: data lama dipakai apa adanya, bisa sudah basi
  }
}
if (!ok.length) { console.error('Semua sumber gagal, berkas lama dipertahankan.'); process.exit(0); }
const unik = [...new Map(jobs.map(j => [j.url, j])).values()].sort((a, b) => String(b.tanggal).localeCompare(String(a.tanggal))).slice(0, 200);
const baru = { diperbarui: new Date().toISOString(), sumber: Object.keys(sumber).map(nama => ({ nama, url: URLS[nama] })), jobs: unik };
writeFileSync(OUT, JSON.stringify(baru, null, 1) + '\n');
console.log(`Tersimpan ${unik.length} lowongan dari ${ok.join(', ')}.`);
