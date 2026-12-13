// Membuat audio suara (Google Cloud Text-to-Speech, atau edge-tts tanpa akun/kartu) untuk semua kata, kalimat, dan soal dengar.
// Hanya teks yang belum punya berkas yang dikirim, jadi aman dijalankan berulang (dan otomatis oleh GitHub Action).
// Pakai: GOOGLE_TTS_KEY=... node tools/suara_google.mjs   |   node tools/suara_google.mjs --hitung (hanya menghitung)
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const KEY = process.env.GOOGLE_TTS_KEY, BASE = process.env.TTS_BASE || 'https://texttospeech.googleapis.com/v1';
const MAX_CHAR = +(process.env.MAX_CHAR || 150000); // pagar per jalan supaya kuota gratis tidak jebol
const ENGINE = process.env.ENGINE || (KEY ? 'google' : 'edge'); // tanpa kunci Google dipakai edge-tts (pip install edge-tts)
const EDGE = { en: ['en-US-AriaNeural', 'en-US-GuyNeural'], ja: ['ja-JP-NanamiNeural', 'ja-JP-KeitaNeural'], ko: ['ko-KR-SunHiNeural', 'ko-KR-InJoonNeural'], de: ['de-DE-KatjaNeural', 'de-DE-ConradNeural'], nl: ['nl-NL-ColetteNeural', 'nl-NL-MaartenNeural'], ms: ['ms-MY-YasminNeural', 'ms-MY-OsmanNeural'], zh: ['zh-TW-HsiaoChenNeural', 'zh-TW-YunJheNeural'], ar: ['ar-SA-ZariyahNeural', 'ar-SA-HamedNeural'], ru: ['ru-RU-SvetlanaNeural', 'ru-RU-DmitryNeural'] };
const OUT = 'suara/g', HITUNG = process.argv.includes('--hitung');
const KODE = { en: 'en-US', ja: 'ja-JP', ko: 'ko-KR', de: 'de-DE', nl: 'nl-NL', ms: 'ms-MY', zh: 'cmn-TW', ar: 'ar-XA', ru: 'ru-RU' };
const TINGKAT = ['Chirp3-HD', 'Neural2', 'Wavenet', 'Standard']; // suara terbaik dulu
const baca = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return d; } };

// Kunci sama persis dengan kunciAudio() di js/toefl.js (FNV-1a atas "bahasa|teks").
export const norm = (l, t) => (l === 'ja' || l === 'zh') ? String(t).replace(/\s+/g, '') : String(t).trim();
export const kunci = (l, t) => {
  let h = 0x811c9dc5; for (const b of Buffer.from(`${l}|${norm(l, t)}`)) h = Math.imul(h ^ b, 0x01000193) >>> 0;
  return h.toString(16).padStart(8, '0');
};

function kumpulkan() {
  const peta = new Map(), tambah = (l, t) => { t = norm(l, t); if (t) peta.set(`${l}|${kunci(l, t)}`, { l, t }); };
  for (const f of fs.readdirSync('data')) {
    if (!f.endsWith('.json')) continue;
    const d = baca(`data/${f}`);
    if (f.startsWith('kata-') && d?.tema) {
      const l = d.lang.slice(0, 2).toLowerCase();
      for (const t of d.tema) { t.kata.forEach(w => tambah(l, t.kana && w[2] ? w[2] : w[0])); t.kalimat.forEach(k => tambah(l, k[0])); }
    } else if (Array.isArray(d?.questions)) {
      // soal dengar berbahasa Inggris; dialog "W:/M:" sudah punya rekaman sendiri
      for (const q of d.questions) if (q.say && !/^[WM]:/m.test(q.say) && q.say.length <= 600) tambah('en', q.say);
    }
  }
  return [...peta.values()];
}

const items = kumpulkan();
// kalimat contoh pada pemilih suara (CONTOH di js/toefl.js) juga harus punya rekaman
const contoh = /const CONTOH = (\{[^}]*\});/.exec(fs.readFileSync('js/toefl.js', 'utf8'));
if (contoh) for (const [lg, t] of Object.entries(Function(`return ${contoh[1]}`)())) { const l = lg.slice(0, 2).toLowerCase(); if (KODE[l] && !items.some(i => i.l === l && i.t === norm(l, t))) items.push({ l, t: norm(l, t) }); }
const idx = baca(`${OUT}/index.json`, {}), suara = baca(`${OUT}/suara.json`, {});
const ada = (l, v, k) => { try { return fs.statSync(`${OUT}/${l}/${v}/${k}.mp3`).size > 200; } catch { return false; } }; // berkas kosong dianggap belum ada
const kurang = [];
for (const it of items) for (const v of ['w', 'p', 'r']) { const k = kunci(it.l, it.t); if (!ada(it.l, v, k)) kurang.push({ ...it, v, k }); }
const huruf = kurang.reduce((a, x) => a + x.t.length, 0);
console.log(`Teks unik: ${items.length}. Berkas belum ada: ${kurang.length} (${huruf} karakter).`);
if (HITUNG || !kurang.length) process.exit(0);
if (ENGINE === 'google' && !KEY) { console.log('GOOGLE_TTS_KEY belum diisi, dilewati.'); process.exit(0); }

const api = async (url, body) => {
  for (let i = 0; i < 4; i++) {
    const r = await fetch(`${BASE}${url}${url.includes('?') ? '&' : '?'}key=${KEY}`, body && { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
    if (r.ok) return r.json();
    if (r.status === 429 || r.status >= 500) { await new Promise(s => setTimeout(s, 1500 * (i + 1))); continue; }
    const e = new Error(`${r.status} ${(await r.text()).slice(0, 200)}`); e.status = r.status; throw e;
  }
  throw new Error('gagal setelah beberapa percobaan');
};
// pilih satu suara perempuan (w) dan satu laki-laki (p) per bahasa, lalu ingat supaya konsisten
async function pilihSuara(l) {
  if (suara[l]?.w && suara[l]?.p) return suara[l];
  const { voices = [] } = await api(`/voices?languageCode=${KODE[l]}`);
  const cari = g => { for (const t of TINGKAT) { const c = voices.filter(v => v.name.includes(t) && v.ssmlGender === g).map(v => v.name).sort(); if (c.length) return c[0]; } };
  const w = cari('FEMALE') || cari('MALE'), p = cari('MALE') || w;
  if (!w) throw new Error(`tidak ada suara untuk ${KODE[l]}`);
  return suara[l] = { kode: KODE[l], w, p };
}
const sintesis = async (s, v, t) => {
  const body = ext => ({ input: { text: t }, voice: { languageCode: s.kode, name: s[v === 'p' ? 'p' : 'w'] }, audioConfig: { audioEncoding: 'MP3', ...ext } });
  const ext = v === 'r' ? { speakingRate: 1.05, pitch: 3 } : { speakingRate: 0.9 }; // r = remaja: suara perempuan lebih tinggi dan cepat
  try { return (await api('/text:synthesize', body(ext))).audioContent; } catch (e) { if (e.status !== 400) throw e; return (await api('/text:synthesize', body({}))).audioContent; }
};

let dipakai = 0, jadi = 0, gagal = 0;
const antre = kurang.filter(x => KODE[x.l]);
await Promise.all(Array.from({ length: 4 }, async () => {
  while (antre.length) {
    const x = antre.shift();
    if (dipakai + x.t.length > MAX_CHAR) { antre.length = 0; console.log('Batas karakter per jalan tercapai; sisanya di jalan berikutnya.'); break; }
    dipakai += x.t.length;
    try {
      const f = `${OUT}/${x.l}/${x.v}/${x.k}.mp3`; fs.mkdirSync(path.dirname(f), { recursive: true });
      if (ENGINE === 'edge') {
        const nama = EDGE[x.l][x.v === 'p' ? 1 : 0]; suara[x.l] = { kode: 'edge', w: EDGE[x.l][0], p: EDGE[x.l][1] };
        for (let i = 0; ; i++) { // edge-tts kadang gagal sesaat; coba lagi dengan jeda
          try { await promisify(execFile)('edge-tts', ['--voice', nama, ...(x.v === 'r' ? ['--rate=+5%', '--pitch=+30Hz'] : [x.t.length <= 4 ? '--rate=-30%' : '--rate=-10%']), `--text=${x.t}`, '--write-media', f]); break; } catch (e) { if (i >= 3) { fs.rmSync(f, { force: true }); throw e; } await new Promise(r => setTimeout(r, 2000 * (i + 1))); }
        }
        if (!fs.existsSync(f) || !fs.statSync(f).size) throw new Error('berkas kosong');
      } else { const s = await pilihSuara(x.l); fs.writeFileSync(f, Buffer.from(await sintesis(s, x.v, x.t), 'base64')); }
      ((idx[x.l] ??= {})[x.v] ??= []).push(x.k); jadi++;
    } catch (e) { gagal++; console.log(`Gagal "${x.t.slice(0, 30)}": ${e.message}`); }
  }
}));
for (const l in idx) for (const v in idx[l]) idx[l][v] = [...new Set(idx[l][v])].sort();
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(`${OUT}/index.json`, JSON.stringify(idx)); fs.writeFileSync(`${OUT}/suara.json`, JSON.stringify(suara, null, 1));
console.log(`Selesai: ${jadi} berkas dibuat, ${gagal} gagal, ${dipakai} karakter dikirim.`);
process.exitCode = gagal ? 1 : 0;
