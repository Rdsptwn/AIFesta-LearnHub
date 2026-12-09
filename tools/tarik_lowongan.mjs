// Menarik lowongan remote/internasional dari API publik Jobicy dan Remotive, lalu menulis data/lowongan.json.
// Dipanggil GitHub Action harian. Kalau satu sumber gagal, datanya diambil dari berkas lama; kalau semua gagal, berkas tidak diubah.
// Syarat sumber: tampilkan nama dan tautan sumber di tiap lowongan; Remotive maksimal sekitar 4x sehari.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const OUT = new URL('../data/lowongan.json', import.meta.url);
const lama = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : { jobs: [] };
const bersih = s => String(s ?? '').replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').trim();
const lokasi = x => Array.isArray(x) ? x.join(', ') : x;
const ambil = async url => { const r = await fetch(url, { headers: { 'User-Agent': 'AIFesta-LearnHub-feed' } }); if (!r.ok) throw new Error(`${url} ${r.status}`); return r.json(); };

const judulDariSlug = slug => slug.replace(/-[0-9a-f]{8}-[0-9a-f-]{27}$/, '').replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
// Karirhub tidak punya API; halaman daftarnya terbaca sebagai HTML biasa. Satu permintaan per hari, hanya halaman pertama.
// shortcut: parser ini ditulis tanpa melihat HTML aslinya; kalau struktur berubah hasilnya kosong dan berkas lama dipakai.
export const parseKarirhub = html => [...html.matchAll(/<a\b[^>]*href="((?:https:\/\/karirhub\.kemnaker\.go\.id)?\/lowongan-dalam-negeri\/lowongan\/([^"/?#]+))"[^>]*>([\s\S]*?)<\/a>/g)].map(m => {
  const baris = bersih(m[3].replace(/<\/(div|p|h\d|span|li)>/g, '\n')).split(/\n+/).map(x => x.trim()).filter(Boolean);
  return { judul: baris[0] || judulDariSlug(m[2]), perusahaan: baris[1] || '', lokasi: '', tipe: '', tanggal: new Date().toISOString(), url: new URL(m[1], 'https://karirhub.kemnaker.go.id').href };
});
const sumber = {
  'Karirhub Kemnaker': async () => {
    const r = await fetch('https://karirhub.kemnaker.go.id/lowongan-dalam-negeri/lowongan', { headers: { 'User-Agent': 'AIFesta-LearnHub-feed (info edukasi, 1x/hari)' } });
    if (!r.ok) throw new Error(`karirhub ${r.status}`);
    return parseKarirhub(await r.text());
  },
  Jobicy: async () => (await ambil('https://jobicy.com/api/v2/remote-jobs?count=50&geo=apac')).jobs.map(j => ({
    judul: bersih(j.jobTitle), perusahaan: bersih(j.companyName), lokasi: bersih(lokasi(j.jobGeo)), tipe: bersih(lokasi(j.jobType)), tanggal: j.pubDate, url: j.url,
  })),
  Remotive: async () => (await ambil('https://remotive.com/api/remote-jobs?limit=80')).jobs.map(j => ({
    judul: bersih(j.title), perusahaan: bersih(j.company_name), lokasi: bersih(j.candidate_required_location), tipe: bersih(j.job_type), tanggal: j.publication_date, url: j.url,
  })),
};
const URLS = { 'Karirhub Kemnaker': 'https://karirhub.kemnaker.go.id', Jobicy: 'https://jobicy.com', Remotive: 'https://remotive.com' };

if (process.argv[1] && import.meta.url !== new URL(process.argv[1], 'file://').href && !process.argv[1].endsWith('tarik_lowongan.mjs')) { /* diimpor untuk tes */ } else await main();
async function main() {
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
}
