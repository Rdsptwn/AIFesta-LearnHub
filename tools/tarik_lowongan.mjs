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

// Situs karir perusahaan/instansi dari data/info-direktori.json. Satu permintaan per situs per hari, patuh robots.txt.
// shortcut: heuristik umum (JSON-LD JobPosting lalu tautan yang mirip lowongan); situs yang dirender JavaScript atau butuh login akan menghasilkan 0 lowongan. Perbaiki per situs bila perlu.
const UMUM = /^(lowongan|karir|karier|career|careers|jobs?|vacanc(y|ies)|lihat semua|selengkapnya|read more|daftar|masuk|login|home|beranda|apply|info lebih lanjut|more|cari karir|loker)$/i;
const POSISI = /(staff|staf|operator|officer|manager|manajer|engineer|supervisor|analyst|admin|sales|driver|teknisi|technician|specialist|leader|executive|inspector|accounting|marketing|programmer|developer|guru|dokter|perawat|apoteker|penjaga|kasir|helper|cleaning|security|magang|intern|trainee|fresh ?graduate|management trainee|cpns|pppk|formasi|pengumuman)/i;
// judul yang bukan lowongan: arsip, acara internal, tahun lama (2017-2025), unggah berkas peserta, atau cuma kata "Pengumuman"
const BUANG = /(arsip|event|award|unggah|internal|leadership|\b20(1\d|2[0-5])\b|^pengumuman$|^formasi$|^kebutuhan formasi$)/i;
const PATH = /(job|vacanc|lowongan|career|karir|karier|posisi|recruit|rekrut|cpns|pppk|pengumuman)/i;
export function ekstrakSitus(html, base, nama) {
  const hasil = [];
  for (const m of html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const walk = n => {
        if (Array.isArray(n)) return n.forEach(walk);
        if (!n || typeof n !== 'object') return;
        if (String(n['@type']).includes('JobPosting') && n.title) {
          hasil.push({ judul: bersih(n.title), perusahaan: bersih(n.hiringOrganization?.name) || nama, lokasi: bersih(n.jobLocation?.address?.addressLocality || ''), tipe: bersih(lokasi(n.employmentType) || ''), tanggal: n.datePosted ? new Date(n.datePosted).toISOString() : '', url: new URL(n.url || base, base).href });
        }
        Object.values(n).forEach(walk);
      };
      walk(JSON.parse(m[1]));
    } catch { /* JSON-LD rusak, lewati */ }
  }
  if (!hasil.length) for (const m of html.matchAll(/<a\b[^>]*href="([^"#][^"]*)"[^>]*>([\s\S]*?)<\/a>/gi)) {
    const teks = bersih(m[2].replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ');
    let u; try { u = new URL(m[1].replace(/&amp;/g, '&'), base); } catch { continue; }
    if (!/^https?:$/.test(u.protocol) || u.href.replace(/[#/]+$/, '') === base.replace(/[#/]+$/, '')) continue;
    if (teks.length < 5 || teks.length > 90 || UMUM.test(teks) || BUANG.test(teks) || !POSISI.test(teks) || !(PATH.test(u.pathname + u.search) || u.origin === new URL(base).origin)) continue;
    hasil.push({ judul: teks, perusahaan: nama, lokasi: '', tipe: '', tanggal: new Date().toISOString(), url: u.href });
  }
  return [...new Map(hasil.map(j => [j.url, j])).values()].slice(0, 15);
}
async function bolehAmbil(u) {
  const r = await fetch(new URL('/robots.txt', u), { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(15000) });
  if (r.status === 404) return true;
  if (!r.ok) return false; // robots tidak terbaca: jangan ambil
  let berlaku = false; const tolak = [];
  for (const b of (await r.text()).split(/\r?\n/)) {
    const [k, ...v] = b.split('#')[0].split(':'); const nilai = v.join(':').trim();
    if (/^user-agent$/i.test(k.trim())) berlaku = nilai === '*';
    else if (berlaku && /^disallow$/i.test(k.trim()) && nilai) tolak.push(nilai);
  }
  const p = new URL(u).pathname + new URL(u).search;
  return !tolak.some(t => new RegExp('^' + t.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\\\$$/, '$')).test(p)); // wildcard * dan akhiran $ sesuai aturan robots
}
const UA = 'AIFesta-LearnHub-feed (info edukasi, 1x/hari)';
async function situsPerusahaan() {
  const dir = JSON.parse(readFileSync(new URL('../data/info-direktori.json', import.meta.url), 'utf8'));
  const semua = [];
  for (const g of dir.grup) for (const i of g.item) {
    try {
      if (!(await bolehAmbil(i.url))) { console.error(`Lewati ${i.nama}: robots`); continue; }
      const r = await fetch(i.url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(20000) });
      if (!r.ok) { console.error(`Lewati ${i.nama}: ${r.status}`); continue; }
      const hasil = ekstrakSitus(await r.text(), r.url, i.nama);
      console.log(`${i.nama}: ${hasil.length}`); semua.push(...hasil);
    } catch (e) { console.error(`Lewati ${i.nama}: ${e.message}`); }
    await new Promise(z => setTimeout(z, 1500));
  }
  return semua;
}
// Karirhub tidak punya API; halaman daftarnya terbaca sebagai HTML biasa. Satu permintaan per hari, hanya halaman pertama.
// shortcut: parser ini ditulis tanpa melihat HTML aslinya; kalau struktur berubah hasilnya kosong dan berkas lama dipakai.
export const parseKarirhub = html => [...html.matchAll(/<a\b[^>]*href="((?:https:\/\/karirhub\.kemnaker\.go\.id)?\/lowongan-dalam-negeri\/lowongan\/([^"/?#]+))"[^>]*>([\s\S]*?)<\/a>/g)].map(m => {
  const baris = bersih(m[3].replace(/<\/(div|p|h\d|span|li)>/g, '\n')).split(/\n+/).map(x => x.trim()).filter(Boolean);
  return { judul: baris[0] || judulDariSlug(m[2]), perusahaan: baris[1] || '', lokasi: '', tipe: '', tanggal: new Date().toISOString(), url: new URL(m[1], 'https://karirhub.kemnaker.go.id').href };
});
// Bukajobs: situs WordPress dengan RSS resmi (/feed/, robots.txt mengizinkan). Judul item = nama perusahaan; kategori campur lokasi, pendidikan, posisi.
export const parseBukajobs = xml => [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(m => {
  const f = t => (m[1].match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`)) || [])[1] ?? '';
  const x = v => bersih(v.replace(/<!\[CDATA\[|\]\]>/g, ''));
  const kat = [...m[1].matchAll(/<category[^>]*>([\s\S]*?)<\/category>/g)].map(c => x(c[1])).filter(c => c && !/^(uncategorized|via online|via email|via pos)$/i.test(c));
  const pend = kat.filter(c => /^(SMA|SMK|D3|D4|S1|S2)$/i.test(c));
  const tgl = new Date(x(f('pubDate')));
  return { judul: x(f('title')), perusahaan: '', lokasi: kat.filter(c => !pend.includes(c)).slice(0, 4).join(', '), tipe: pend.join('/'), tanggal: isNaN(tgl) ? '' : tgl.toISOString(), url: x(f('link')) };
});
// Telegram: channel publik punya pratinjau web di t.me/s/<channel> (tanpa login). Ambil judul (baris pertama) dan tautan; isi lengkap tetap di sumbernya.
// shortcut: parser ditulis dari struktur halaman yang umum (tgme_widget_message), belum diuji ke halaman hidup; kalau berubah hasilnya kosong dan data lama dipakai.
const IKLAN = /(chatgpt|claude|sewa|jasa|jual|promo|diskon|pinjol|judi|slot|top.?up)/i, LOKER = /(hiring|loker|lowongan|rekrutmen|vacanc|dicari|open recruitment|\bjob\b|karir|karier)/i;
export const parseTelegram = (html, kanal, ambilTautanLuar) => html.split('tgme_widget_message_wrap').slice(1).map(b => {
  const id = (b.match(/data-post="([^"/]+\/\d+)"/) || [])[1], teks = (b.match(/tgme_widget_message_text[^>]*>([\s\S]*?)<\/div>/) || [])[1] || '';
  const luar = (teks.match(/href="(https:\/\/(?!t\.me)[^"]+)"/) || [])[1];
  const baris = bersih(teks.replace(/<br\s*\/?>/gi, '\n')).split(/\n+/).map(x => x.trim()).filter(x => x && !/^(forwarded from|#)/i.test(x));
  const tgl = (b.match(/<time[^>]*datetime="([^"]+)"/) || [])[1];
  const em = (teks.match(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/) || [])[0], wa = (teks.match(/https:\/\/(?:wa\.me|api\.whatsapp\.com)\/[^"'\s<]+/) || [])[0], fm = (teks.match(/https:\/\/(?:forms\.gle|docs\.google\.com\/forms)\/[^"'\s<]+/) || [])[0];
  return { lamar: fm || wa || (em ? `mailto:${em}` : ''), judul: (baris[0] || '').slice(0, 140), perusahaan: '', lokasi: [...teks.matchAll(/#(jakarta|bandung|surabaya|yogyakarta|semarang|medan|bali|bekasi|tangerang|depok|bogor|remote|wfh|wfo)/gi)].map(m => m[1]).join(', '), tipe: '', tanggal: tgl ? new Date(tgl).toISOString() : '', url: ambilTautanLuar && luar ? luar : `https://t.me/${id}` };
}).filter(j => j.judul && j.url && !j.url.endsWith('/undefined') && LOKER.test(j.judul + ' ' + j.url) && !IKLAN.test(j.judul));
const telegram = kanal => async () => {
  const u = `https://t.me/s/${kanal}`;
  if (!(await bolehAmbil(u))) throw new Error('robots.txt melarang');
  const r = await fetch(u, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error(`telegram ${kanal} ${r.status}`);
  return parseTelegram(await r.text(), kanal, kanal === 'lokerbumncom');
};
// BKKBISA: halaman depan memuat kartu lowongan (judul, perusahaan, kota, pendidikan, "N hari yang lalu"). robots.txt mengizinkan; satu permintaan per hari, hanya judul dan tautan yang diambil.
// shortcut: parser membaca teks di dalam tautan /jobs/...; kalau tata letak situs berubah, hasilnya kosong dan data lama dipakai.
export const parseBkkbisa = html => {
  const peta = new Map(), ambil = (b, kls) => bersih(((new RegExp(`class="${kls}"[^>]*>([\\s\\S]*?)</div>`)).exec(b) || [])[1] || '').replace(/\s+/g, ' ');
  for (const b of html.split('class="job-card').slice(1)) {
    const u = /href="((?:https:\/\/www\.bkkbisa\.com)?\/jobs\/[^"#?]+)"/.exec(b); if (!u) continue;
    const url = new URL(u[1], 'https://www.bkkbisa.com').href, judul = ambil(b, 'job-title');
    const meta = [...(/class="job-meta"[^>]*>([\s\S]*?)<\/div>/.exec(b) || [, ''])[1].matchAll(/<span[^>]*>([\s\S]*?)<\/span>/g)].map(m => bersih(m[1]).replace(/\s+/g, ' '));
    const lalu = (/(\d+)\s*(menit|jam|hari|minggu|bulan)\s+yang lalu/i.exec(b.replace(/<[^>]*>/g, ' ')) || []);
    const satuan = { menit: 6e4, jam: 36e5, hari: 864e5, minggu: 6048e5, bulan: 2592e6 };
    const tgl = lalu[1] ? new Date(Date.now() - lalu[1] * satuan[lalu[2].toLowerCase()]) : new Date();
    if (judul && !peta.has(url)) peta.set(url, { judul, perusahaan: ambil(b, 'job-company'), lokasi: meta.find(x => /,/.test(x)) || meta[0] || '', pendidikan: meta.find(x => /(SMP|SMA|SMK|SLTA|D3|D4|S1|Diploma|Sarjana)/i.test(x)) || '', tipe: '', tanggal: tgl.toISOString(), url, label: ((/class="badge-(populer|pilihan|baru)"/i.exec(b) || [])[1] || '').toLowerCase() });
  }
  return [...peta.values()];
};
const sumber = {
  AIFesta: async () => JSON.parse(readFileSync(new URL('../data/loker-saya.json', import.meta.url), 'utf8')).jobs, // lowongan yang ditambah sendiri (lihat .github/workflows/tambah-loker.yml)
  'Situs perusahaan': situsPerusahaan,
  BKKBISA: async () => {
    // halaman depan lalu halaman per kota (/lowongan-kerja/<kota>, daftar kota dari /lowongan). Jeda 1,5 detik, maksimal 20 kota.
    const peta = new Map(), tunggu = () => new Promise(res => setTimeout(res, 1500));
    const buka = async u => {
      if (!(await bolehAmbil(u))) throw new Error('robots.txt melarang');
      const r = await fetch(u, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(20000) });
      if (!r.ok) throw new Error(`bkkbisa ${r.status} ${u}`);
      return r.text();
    };
    const kota = [...new Set([...(await buka('https://www.bkkbisa.com/lowongan')).matchAll(/href="(?:https:\/\/www\.bkkbisa\.com)?\/lowongan-kerja\/([a-z0-9-]+)"/g)].map(m => m[1]))].filter(k => !/^lulusan|^smk|^sma|^d3|^s1|^fresh/i.test(k)).slice(0, 20);
    console.log(`BKKBISA: ${kota.length} kota`, kota.join(','));
    for (const u of ['https://www.bkkbisa.com/', ...kota.map(k => `https://www.bkkbisa.com/lowongan-kerja/${k}`)]) {
      await tunggu();
      let html; try { html = await buka(u); } catch (e) { console.error(e.message); continue; }
      const h = parseBkkbisa(html), baru = h.filter(j => !peta.has(j.url));
      console.log(`BKKBISA ${u}: ${h.length} kartu, ${baru.length} baru`);
      if (!h.length) { const i = html.indexOf('/jobs/'); console.log('BKKBISA debug halaman:', html.length, i, JSON.stringify(html.slice(Math.max(0, i - 600), i + 900).replace(/\s+/g, ' '))); }
      h.forEach(j => { const a = peta.get(j.url); peta.set(j.url, a ? { ...a, label: a.label || j.label } : j); });
    }
    const hasil = [...peta.values()];
    console.log(`BKKBISA: ${hasil.length} lowongan`, JSON.stringify(hasil[0] || null));
    return hasil;
  },
  Bukajobs: async () => {
    const r = await fetch('https://bukajobs.com/feed/', { headers: { 'User-Agent': 'AIFesta-LearnHub-feed (info edukasi, 1x/jam)' } });
    if (!r.ok) throw new Error(`bukajobs ${r.status}`);
    return parseBukajobs(await r.text());
  },
  'Karirhub Kemnaker': async () => {
    const r = await fetch('https://karirhub.kemnaker.go.id/lowongan-dalam-negeri/lowongan', { headers: { 'User-Agent': 'AIFesta-LearnHub-feed (info edukasi, 1x/hari)' } });
    if (!r.ok) throw new Error(`karirhub ${r.status}`);
    return parseKarirhub(await r.text());
  },
  'Telegram Lokerbumn': telegram('lokerbumncom'),
  'Telegram LokerDeveloper': telegram('LokerDeveloper'),
  Jobicy: async () => (await ambil('https://jobicy.com/api/v2/remote-jobs?count=50&geo=apac')).jobs.map(j => ({
    judul: bersih(j.jobTitle), perusahaan: bersih(j.companyName), lokasi: bersih(lokasi(j.jobGeo)), tipe: bersih(lokasi(j.jobType)), tanggal: j.pubDate, url: j.url,
  })),
  Remotive: async () => (await ambil('https://remotive.com/api/remote-jobs?limit=80')).jobs.map(j => ({
    judul: bersih(j.title), perusahaan: bersih(j.company_name), lokasi: bersih(j.candidate_required_location), tipe: bersih(j.job_type), tanggal: j.publication_date, url: j.url,
  })),
};
const URLS = { BKKBISA: 'https://www.bkkbisa.com', AIFesta: 'https://rdsptwn.github.io/AIFesta-LearnHub/#/info/lowongan', 'Situs perusahaan': 'https://rdsptwn.github.io/AIFesta-LearnHub/#/info/direktori', Bukajobs: 'https://bukajobs.com', 'Karirhub Kemnaker': 'https://karirhub.kemnaker.go.id', 'Telegram Lokerbumn': 'https://t.me/lokerbumncom', 'Telegram LokerDeveloper': 'https://t.me/LokerDeveloper', Jobicy: 'https://jobicy.com', Remotive: 'https://remotive.com' };

if (process.argv[1] && import.meta.url !== new URL(process.argv[1], 'file://').href && !process.argv[1].endsWith('tarik_lowongan.mjs')) { /* diimpor untuk tes */ } else await main();
async function main() {
const jobs = [], ok = [];
const cepat = process.argv.includes('--cepat'); // tiap jam: hanya Bukajobs; sumber lain dipakai dari berkas lama (Remotive maks ~4x sehari)
for (const [nama, fn] of Object.entries(sumber)) {
  const hanya = (process.argv.find(a => a.startsWith('--hanya=')) || '').slice(8);
  if (hanya ? nama !== hanya : cepat && nama !== 'Bukajobs' && nama !== 'AIFesta') { jobs.push(...(lama.jobs || []).filter(j => j.sumber === nama)); continue; }
  try {
    const hasil = (await fn()).filter(j => j.judul && /^https:\/\//.test(j.url)).map(j => ({ ...j, sumber: nama }));
    jobs.push(...hasil); ok.push(nama);
  } catch (e) {
    console.error(`Gagal ${nama}: ${e.message}`);
    jobs.push(...(lama.jobs || []).filter(j => j.sumber === nama)); // shortcut: data lama dipakai apa adanya, bisa sudah basi
  }
}
if (!ok.length) { console.error('Semua sumber gagal, berkas lama dipertahankan.'); process.exit(0); }
const unik = [...new Map(jobs.map(j => [j.url, j])).values()].sort((a, b) => String(b.tanggal).localeCompare(String(a.tanggal))).slice(0, 800);
if (JSON.stringify(unik) === JSON.stringify(lama.jobs)) { console.log('Tidak ada perubahan.'); process.exit(0); } // supaya tidak commit kosong tiap jam
const baru = { diperbarui: new Date().toISOString(), sumber: Object.keys(sumber).map(nama => ({ nama, url: URLS[nama] })), jobs: unik };
writeFileSync(OUT, JSON.stringify(baru, null, 1) + '\n');
console.log(`Tersimpan ${unik.length} lowongan dari ${ok.join(', ')}.`);
}
