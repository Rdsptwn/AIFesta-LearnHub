// TOEFL iBT 2026: suara (TTS), latihan Speaking, latihan Writing, dan perkiraan skor.
import { esc, store } from './app.js';

// Tabel konversi resmi ETS (skala lama 0-30 per bagian ke band 1-6), batas bawah tiap band dari band 6 ke 1.
const BAND = [6, 5.5, 5, 4.5, 4, 3.5, 3, 2.5, 2, 1.5, 1];
const MIN = {
  reading: [29, 27, 24, 22, 18, 12, 6, 4, 3, 2, 0],
  listening: [28, 26, 22, 20, 17, 13, 9, 6, 4, 2, 0],
  writing: [29, 27, 24, 21, 17, 15, 13, 11, 7, 3, 0],
  speaking: [28, 27, 25, 23, 20, 18, 16, 13, 10, 5, 0],
  total: [114, 107, 95, 86, 72, 58, 44, 34, 24, 12, 0]
};
export const keBand = (sek, s) => BAND[MIN[sek].findIndex(m => s >= m)];
export const totalBand = arr => Math.round(arr.reduce((a, b) => a + b, 0) / arr.length * 2) / 2;
export const rentang120 = band => { const i = BAND.indexOf(band); return [MIN.total[i], i ? MIN.total[i - 1] - 1 : 120]; };
const NAMA = { reading: 'Reading', listening: 'Listening', writing: 'Writing', speaking: 'Speaking' };

// Perkiraan kasar dari persen benar satu bank latihan. Tabel mentah-ke-skala asli tidak dipublikasikan ETS.
export function estimasiHtml(bank, pct) {
  if (!bank?.sek) return '';
  const s = Math.round(pct * 0.3);
  return `<p class="note">Perkiraan kasar ${NAMA[bank.sek]}: setara skor ${s} dari 30, kira-kira <b>band ${keBand(bank.sek, s)}</b>. Ini hitungan sederhana dari persen benarmu di satu bank latihan, bukan skor resmi. <a href="#/toefl/skor">Hitung skor total</a></p>`;
}

// ---------- suara bahasa Inggris ----------
let batal = 0;
export const stopSuara = () => { batal++; globalThis.speechSynthesis?.cancel(); pemutar?.pause(); };
addEventListener('hashchange', stopSuara);

export function bisaSuara() { return !!globalThis.speechSynthesis || Object.keys(adaAudio).length > 0; }

// Tiga karakter suara. Suara asli bergantung pada perangkat, jadi pilihan jenis kelamin memakai nama suara
// yang terpasang dan nada (pitch) sebagai cadangan.
const WANITA = /(kyoko|haruka|ayumi|nanami|mizuki|sayaka|hikari|female|woman|zira|samantha|aria|jenny|susan|hazel|karen|moira|tessa|fiona|ava|allison|emma|libby|sonia|natasha|google (us|uk) english(?! male))/i;
const PRIA = /(ichiro|otoya|takumi|keita|(?<!fe)male|david|daniel|guy|mark|alex|fred|george|ryan|james|thomas|oliver|christopher|eric|brian)/i;
export const SUARA = {
  guru_w: { nama: 'Guru perempuan', ket: 'Tenang dan jelas, seperti guru les', rate: 0.82, pitch: 1.05, re: WANITA },
  guru_p: { nama: 'Guru laki-laki', ket: 'Tenang dan jelas, seperti guru les', rate: 0.82, pitch: 0.82, re: PRIA },
  remaja: { nama: 'Remaja ceria', ket: 'Cepat, tinggi, penuh semangat', rate: 1.0, pitch: 1.4, re: WANITA }
};
// Audio rekaman (folder suara/, dibuat dengan tools/suara). Kalau berkasnya ada dipakai, kalau tidak jatuh ke suara perangkat.
export const kunciAudio = (lang, t) => {
  const l = lang.slice(0, 2).toLowerCase(), n = (l === 'ja' || l === 'zh') ? String(t).replace(/\s+/g, '') : String(t).trim();
  let h = 0x811c9dc5; for (const b of new TextEncoder().encode(`${l}|${n}`)) h = Math.imul(h ^ b, 0x01000193) >>> 0;
  return h.toString(16).padStart(8, '0');
};
let adaAudio = {}, adaG = {}, pemutar;
fetch(new URL('../suara/g/index.json', import.meta.url)).then(r => r.ok ? r.json() : {}).then(j => adaG = j).catch(() => { }); // suara Google (tools/suara_google.mjs)
fetch(new URL('../suara/index.json', import.meta.url)).then(r => r.ok ? r.json() : {}).then(j => adaAudio = j).catch(() => { });
const fileAudio = (text, lang) => {
  const l = lang.slice(0, 2).toLowerCase(), v = suaraDipilih(), k = kunciAudio(l, text), g = { guru_p: 'p', remaja: 'r' }[v] || 'w';
  for (const x of [g, 'w']) if (adaG[l]?.[x]?.includes(k)) return new URL(`../suara/g/${l}/${x}/${k}.mp3`, import.meta.url).href; // suara remaja yang gagal dibuat diganti suara perempuan
  return adaAudio[l]?.[v]?.includes(k) ? new URL(`../suara/${l}/${v}/${k}.mp3`, import.meta.url).href : null;
};
export const suaraDipilih = () => { const k = store.get('ah-suara', 'guru_w'); return SUARA[k] ? k : 'guru_w'; };

export function ucapEn(text, selesai, lang = 'en-US') {
  const f = !/^[WM]:/m.test(text) && fileAudio(text, lang);
  if (f) { stopSuara(); const id = batal; pemutar = new Audio(f); pemutar.onended = () => id === batal && selesai?.(); pemutar.play().catch(() => { }); return true; }
  if (!globalThis.speechSynthesis) return false;
  stopSuara();
  const id = batal, sv = SUARA[suaraDipilih()];
  const en = speechSynthesis.getVoices().filter(v => v.lang.toLowerCase().replace('_', '-').startsWith(lang.slice(0, 2).toLowerCase()));
  const pilih = re => en.find(v => re.test(v.name)) || en[0];
  const baris = String(text).split('\n').map(l => l.trim()).filter(Boolean);
  baris.forEach((l, i) => {
    const m = /^([WM]):\s*/.exec(l);
    const u = new SpeechSynthesisUtterance(l.replace(/^[WM]:\s*/, ''));
    u.lang = lang;
    if (m) { u.rate = 0.92; u.pitch = m[1] === 'W' ? 1.15 : 0.85; const v = pilih(m[1] === 'W' ? WANITA : PRIA); if (v) u.voice = v; }
    else { u.rate = sv.rate; u.pitch = sv.pitch; const v = pilih(sv.re); if (v) u.voice = v; }
    if (i === baris.length - 1 && selesai) u.onend = () => id === batal && selesai();
    speechSynthesis.speak(u);
  });
  return true;
}

// pemilih suara; dipasang di halaman jalur
const CONTOH = { 'ja-JP': 'こんにちは', 'en-US': 'How are you today?', 'ko-KR': '안녕하세요', 'de-DE': 'Guten Tag', 'nl-NL': 'Goedemiddag', 'ms-MY': 'Selamat pagi', 'zh-TW': '你好', 'ar-SA': 'مرحبا', 'ru-RU': 'Здравствуйте' };
export function pilihSuaraHtml(lang = 'en-US') {
  if (!bisaSuara()) return '';
  const cur = suaraDipilih();
  return `<fieldset class="suara" data-lang="${lang}"><legend>Suara belajar</legend>${Object.entries(SUARA).map(([k, v]) => `<label class="${k === cur ? 'on' : ''}"><input type="radio" name="suara" value="${k}" ${k === cur ? 'checked' : ''}><b>${v.nama}</b><small>${v.ket}</small></label>`).join('')}<button type="button" class="btn" data-coba>Coba dengar</button></fieldset>`;
}
export function pasangSuara(root) {
  const coba = () => { const l = root.querySelector('.suara')?.dataset.lang || 'en-US'; ucapEn(CONTOH[l], undefined, l); };
  root.querySelectorAll('input[name=suara]').forEach(r => r.onchange = () => {
    store.set('ah-suara', r.value);
    root.querySelectorAll('.suara label').forEach(l => l.classList.toggle('on', l.contains(r) && r.checked));
    coba();
  });
  root.querySelector('[data-coba]')?.addEventListener('click', coba);
}

// tombol putar pada soal Listening (delegasi klik, dipasang sekali)
document.addEventListener('click', e => {
  const b = e.target.closest('[data-say]');
  if (!b) return;
  const on = b.getAttribute('aria-pressed') === 'true';
  document.querySelectorAll('[data-say][aria-pressed=true]').forEach(x => { x.setAttribute('aria-pressed', 'false'); x.textContent = 'Putar audio'; });
  if (on) return stopSuara();
  b.setAttribute('aria-pressed', 'true'); b.textContent = 'Berhenti';
  ucapEn(b.dataset.say, () => { b.setAttribute('aria-pressed', 'false'); b.textContent = 'Putar lagi'; });
});

export function sayHtml(q, reveal) {
  if (!q.say) return '';
  const ada = bisaSuara();
  return `<div class="say">${ada ? `<button type="button" class="btn" data-say="${esc(q.say)}" aria-pressed="false">Putar audio</button><small>Suara dari perangkatmu. Putar sebanyak perlu saat latihan.</small>` : '<p class="note">Perangkat ini tidak punya suara bahasa Inggris, jadi transkrip ditampilkan.</p>'}
    ${reveal || !ada ? `<details class="passage" ${ada ? '' : 'open'}><summary>Transkrip</summary><p>${esc(q.say)}</p></details>` : '<small>Transkrip muncul setelah kamu menjawab.</small>'}</div>`;
}

// ---------- penilaian ucapan (pengenalan suara bawaan browser) ----------
// Browser mengubah ucapan jadi teks, lalu teks itu dibandingkan dengan kalimat target. Ini menilai ketepatan kata,
// bukan intonasi. Butuh izin mikrofon dan internet, dan tidak ada di semua browser.
const SR = () => globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition;
export const bisaKenali = () => !!SR();
const lev = (a, b) => { const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]); for (let j = 1; j <= b.length; j++) d[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[a.length][b.length]; };
export function skorUcapan(target, dengar, lang) {
  const ja = /^(ja|zh)/.test(lang.toLowerCase()), bersih = t => ja ? t.replace(/[\s、。！？!?,.]/g, '') : t.normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f\u0670]/g, '').toLowerCase().replace(/[^\p{L}\p{N} ]/gu, '').replace(/\s+/g, ' ').trim();
  const A = bersih(target), B = bersih(dengar), kata = !ja && A.includes(' ');
  const x = kata ? A.split(' ') : [...A], y = kata ? B.split(' ') : [...B];
  return x.length ? Math.max(0, 1 - lev(x, y) / Math.max(x.length, y.length)) : 0;
}
export const LULUS = lang => /^(ja|zh)/.test(lang.toLowerCase()) ? 0.6 : 0.75;
let pengenal;
export function kenali(lang, target) {
  return new Promise(res => {
    let selesai = false; const fin = v => { if (!selesai) { selesai = true; res(v); } };
    try {
      stopSuara(); pengenal?.abort?.();
      const r = pengenal = new (SR())(); r.lang = lang; r.maxAlternatives = 5; r.interimResults = false; r.continuous = false;
      r.onresult = e => { let best = { teks: '', skor: -1 }; for (const a of e.results[0]) { const sk = Math.max(...[].concat(target).map(g => skorUcapan(g, a.transcript, lang))); if (sk > best.skor) best = { teks: a.transcript, skor: sk }; } fin(best); };
      r.onerror = e => fin({ galat: e.error });
      r.onend = () => fin({ galat: 'no-speech' });
      r.start();
    } catch { fin({ galat: 'tidak-didukung' }); }
  });
}
export const pesanGalat = g => ({ 'not-allowed': 'Izin mikrofon ditolak. Izinkan mikrofon di pengaturan browser, lalu coba lagi.', 'service-not-allowed': 'Izin mikrofon ditolak. Izinkan mikrofon di pengaturan browser, lalu coba lagi.', 'no-speech': 'Suaramu tidak terdengar. Dekatkan mikrofon dan coba lagi.', network: 'Pengenalan suara butuh internet.', 'language-not-supported': 'Browser ini belum mendukung pengenalan suara untuk bahasa ini.' })[g] || 'Pengenalan suara tidak bisa dipakai di browser ini.';

// ---------- rekam suara ----------
function perekam(box) {
  const rec = box.querySelector('[data-rec]'), audio = box.querySelector('audio'), info = box.querySelector('.recinfo');
  let mr, chunks = [];
  rec.onclick = async () => {
    if (mr?.state === 'recording') return mr.stop();
    if (!navigator.mediaDevices?.getUserMedia || !globalThis.MediaRecorder) { info.textContent = 'Perangkat ini tidak bisa merekam. Ucapkan jawabanmu keras-keras saja.'; return; }
    try {
      const st = await navigator.mediaDevices.getUserMedia({ audio: true });
      mr = new MediaRecorder(st); chunks = [];
      mr.ondataavailable = ev => chunks.push(ev.data);
      mr.onstop = () => { st.getTracks().forEach(t => t.stop()); audio.src = URL.createObjectURL(new Blob(chunks, { type: mr.mimeType })); audio.hidden = false; rec.textContent = 'Rekam ulang'; info.textContent = 'Rekaman hanya ada di perangkatmu dan hilang saat halaman ditutup.'; };
      mr.start(); rec.textContent = 'Berhenti'; info.textContent = 'Merekam...';
    } catch { info.textContent = 'Izin mikrofon ditolak. Ucapkan jawabanmu keras-keras saja.'; }
  };
}
const recHtml = `<div class="recbox"><button type="button" class="btn" data-rec>Rekam</button><audio controls hidden></audio><small class="recinfo"></small></div>`;

// ---------- halaman ----------
let data;
const muat = async () => data ||= await (await fetch(new URL('../data/toefl-latihan.json', import.meta.url))).json();
const acak = a => a[Math.floor(Math.random() * a.length)];
const tabs = (cur) => `<nav class="tabs" aria-label="Latihan TOEFL">${[['bicara', 'Speaking'], ['menulis', 'Writing'], ['skor', 'Perkiraan skor']].map(([k, n]) => `<a href="#/toefl/${k}" ${k === cur ? 'aria-current="page"' : ''}>${n}</a>`).join('')}<a href="#/latihan/toefl">Soal TOEFL</a></nav>`;

export function toeflPage(main, sub) {
  const t = { bicara, menulis, skor }[sub] || bicara;
  document.title = 'TOEFL iBT 2026 · AIFesta LearnHub';
  t(main);
  return stopSuara;
}

async function bicara(main) {
  main.innerHTML = `<section class="wrap narrow toefl"><h1>Latihan Speaking</h1>${tabs('bicara')}<p>Memuat...</p></section>`;
  const d = await muat();
  const sec = main.querySelector('.toefl');
  let mode = 'repeat', set = 0, wi = -1, timer;
  const draw = () => {
    clearInterval(timer);
    const modeNav = `<div class="presets"><button type="button" class="preset" data-m="repeat" ${mode === 'repeat' ? 'aria-pressed="true"' : ''}>Listen and Repeat (7 kalimat)</button><button type="button" class="preset" data-m="wawancara" ${mode === 'wawancara' ? 'aria-pressed="true"' : ''}>Take an Interview (4 pertanyaan)</button></div>`;
    let body;
    if (mode === 'repeat') {
      const s = d.repeat[set];
      body = `<p>Dengarkan satu kalimat, lalu ulangi persis sama. Di tes asli kalimat hanya diputar sekali dan makin panjang. Di sini boleh diulang.</p>
        <label>Set <select id="set">${d.repeat.map((x, i) => `<option value="${i}" ${i === set ? 'selected' : ''}>${esc(x.judul)}</option>`).join('')}</select></label>
        <ol class="lines">${s.kalimat.map((k, i) => `<li data-i="${i}"><button type="button" class="btn" data-ucap="${esc(k)}">Dengar</button>${bisaKenali() ? `<button type="button" class="btn" data-nilai="${esc(k)}">Ucapkan dan nilai</button><output class="hasilnilai" aria-live="polite"></output>` : ''}${recHtml}<details><summary>Lihat teks</summary><p>${esc(k)}</p></details></li>`).join('')}</ol>
        <p class="note">Nilai dirimu: apakah semua kata terulang, urutannya sama, dan pengucapannya jelas? Kalau ada kata yang terlewat, dengarkan lagi dan ulangi dari awal.</p>`;
    } else {
      const q = d.wawancara[wi < 0 ? (wi = Math.floor(Math.random() * d.wawancara.length)) : wi];
      body = `<p>Pewawancara menanyakan satu hal. Jawab langsung sekitar 45 detik, beri alasan atau contoh.</p>
        <div class="card"><p class="meta">${esc(q.tema)}</p><p class="qtext">${esc(q.tanya)}</p>
        <p><button type="button" class="btn" data-ucap="${esc(q.tanya)}">Dengar pertanyaan</button> <button type="button" class="btn" id="tm">Mulai 45 detik</button> <b id="tmv" role="timer"></b></p>${recHtml}
        <details><summary>Contoh jawaban dan tips</summary><p>${esc(q.contoh)}</p><p class="note">${esc(q.tips)}</p></details></div>
        <button type="button" class="btn primary" id="nx">Pertanyaan lain</button>`;
    }
    sec.innerHTML = `<h1>Latihan Speaking</h1>${tabs('bicara')}${modeNav}${body}`;
    sec.querySelectorAll('.recbox').forEach(perekam);
    sec.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { mode = b.dataset.m; draw(); });
    sec.querySelector('#set')?.addEventListener('change', e => { set = +e.target.value; draw(); });
    sec.querySelector('#nx')?.addEventListener('click', () => { wi = (wi + 1) % d.wawancara.length; draw(); });
    sec.querySelector('#tm')?.addEventListener('click', e => {
      let n = 45; const v = sec.querySelector('#tmv'); v.textContent = n + ' dtk'; e.target.disabled = true;
      timer = setInterval(() => { v.textContent = --n > 0 ? n + ' dtk' : 'Waktu habis'; if (n <= 0) { clearInterval(timer); e.target.disabled = false; } }, 1000);
    });
    sec.querySelectorAll('[data-nilai]').forEach(b => b.onclick = async () => {
      const o = b.nextElementSibling; o.textContent = 'Mendengarkan... ucapkan kalimatnya.';
      const h = await kenali('en-US', b.dataset.nilai);
      o.textContent = h.galat ? pesanGalat(h.galat) : `Terdengar: "${h.teks}" (${Math.round(h.skor * 100)}% cocok). ${h.skor >= LULUS('en') ? 'Bagus.' : 'Coba lagi, ucapkan semua kata.'}`;
    });
    sec.querySelectorAll('[data-ucap]').forEach(b => b.onclick = () => ucapEn(b.dataset.ucap) || alert('Perangkat ini tidak punya suara bahasa Inggris.'));
  };
  draw();
}

async function menulis(main) {
  main.innerHTML = `<section class="wrap narrow toefl"><h1>Latihan Writing</h1>${tabs('menulis')}<p>Memuat...</p></section>`;
  const d = await muat();
  const sec = main.querySelector('.toefl');
  let jenis = 'email', i = Math.floor(Math.random() * 10), timer;
  const draw = () => {
    clearInterval(timer);
    const e = d[jenis][i % d[jenis].length], menit = jenis === 'email' ? 7 : 10;
    sec.innerHTML = `<h1>Latihan Writing</h1>${tabs('menulis')}
      <p>Soal Build a Sentence ada di <a href="#/paket/toefl-ibt-build-sentence">paket Build a Sentence</a>. Di sini kamu berlatih dua tugas menulis.</p>
      <div class="presets"><button type="button" class="preset" data-j="email" ${jenis === 'email' ? 'aria-pressed="true"' : ''}>Write an Email</button><button type="button" class="preset" data-j="diskusi" ${jenis === 'diskusi' ? 'aria-pressed="true"' : ''}>Academic Discussion</button></div>
      <div class="card"><h2>${esc(e.judul)}</h2>
      ${jenis === 'email' ? `<p>${esc(e.situasi)}</p><p><b>${esc(e.tugas)}</b></p>` : `<p><b>Professor:</b> ${esc(e.dosen)}</p><p><b>Student A:</b> ${esc(e.a)}</p><p><b>Student B:</b> ${esc(e.b)}</p><p><b>Tugasmu:</b> tulis kontribusimu ke diskusi ini.</p>`}
      <p><button type="button" class="btn" id="tm">Mulai timer ${menit} menit</button> <b id="tmv" role="timer"></b></p>
      <label class="sr" for="tx">Jawabanmu</label><textarea id="tx" rows="10" spellcheck="false" style="width:100%"></textarea>
      <p class="meta"><span id="wc">0</span> kata</p>
      <details><summary>Contoh jawaban dan daftar cek</summary><p>${esc(e.contoh)}</p><ul>${e.cek.map(c => `<li><label><input type="checkbox"> ${esc(c)}</label></li>`).join('')}</ul></details></div>
      <button type="button" class="btn primary" id="nx">Soal lain</button>`;
    sec.querySelectorAll('[data-j]').forEach(b => b.onclick = () => { jenis = b.dataset.j; draw(); });
    sec.querySelector('#nx').onclick = () => { i++; draw(); };
    const tx = sec.querySelector('#tx');
    tx.oninput = () => sec.querySelector('#wc').textContent = (tx.value.trim().match(/\S+/g) || []).length;
    sec.querySelector('#tm').onclick = ev => {
      let n = menit * 60; ev.target.disabled = true; const v = sec.querySelector('#tmv');
      const f = () => { v.textContent = n > 0 ? `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}` : 'Waktu habis'; };
      f(); timer = setInterval(() => { n--; f(); if (n <= 0) clearInterval(timer); }, 1000);
    };
  };
  draw();
}

function skor(main) {
  const inp = (k, max) => `<label>${NAMA[k]} (0–${max}) <input type="number" min="0" max="${max}" inputmode="numeric" data-k="${k}" placeholder="0–${max}"></label>`;
  main.innerHTML = `<section class="wrap narrow toefl"><h1>Perkiraan skor TOEFL</h1>${tabs('skor')}
    <h2>iBT 2026 (skala 1–6)</h2>
    <p>Isi perkiraan skor tiap bagian dalam skala lama 0–30, misalnya dari hasil latihan atau tes percobaan. Tabel konversi ini dari ETS. Sejak 21 Januari 2026 skor dilaporkan dalam band 1–6, dan skor total adalah rata-rata empat bagian yang dibulatkan ke 0,5. ETS juga memberi padanan 0–120 selama dua tahun.</p>
    <div class="skorgrid">${inp('reading', 30)}${inp('listening', 30)}${inp('speaking', 30)}${inp('writing', 30)}</div>
    <div class="card" id="hasil" aria-live="polite"><p>Isi keempat bagian untuk melihat total.</p></div>
    <p class="note">Hasilnya perkiraan. Soal di situs ini bukan soal ETS, jadi persen benarmu tidak otomatis sama dengan skor tes asli. Kampus tujuan bisa punya syarat sendiri, jadi cek dulu persyaratannya.</p>
    <h2>TOEFL ITP (310–677)</h2>
    <p>Isi jumlah jawaban benar. Rumus ini hanya pendekatan linear: tabel konversi resmi ITP tidak dipublikasikan, jadi selisihnya bisa sekitar 20–40 poin.</p>
    <div class="skorgrid"><label>Listening benar (0–50) <input type="number" min="0" max="50" data-i="50"></label><label>Structure benar (0–40) <input type="number" min="0" max="40" data-i="40"></label><label>Reading benar (0–50) <input type="number" min="0" max="50" data-i="50"></label></div>
    <div class="card" id="itp" aria-live="polite"><p>Isi ketiga bagian.</p></div></section>`;
  const num = el => el.value === '' ? null : Math.max(0, Math.min(+el.max, +el.value));
  main.querySelectorAll('[data-k]').forEach(el => el.oninput = () => {
    const v = [...main.querySelectorAll('[data-k]')].map(num);
    const out = main.querySelector('#hasil');
    if (v.some(x => x === null)) return out.innerHTML = '<p>Isi keempat bagian untuk melihat total.</p>';
    const ks = ['reading', 'listening', 'speaking', 'writing'];
    const bands = ks.map((k, i) => keBand(k, v[i])), tot = totalBand(bands), [lo, hi] = rentang120(tot);
    out.innerHTML = `<p class="qtext">Total: band ${tot}</p><p>Padanan skala lama kira-kira ${lo}–${hi} dari 120.${tot >= 5 ? ' Band 5 ke atas setara level C1 (CEFR).' : ''}</p><ul>${ks.map((k, i) => `<li>${NAMA[k]}: band ${bands[i]}</li>`).join('')}</ul>`;
  });
  main.querySelectorAll('[data-i]').forEach(el => el.oninput = () => {
    const els = [...main.querySelectorAll('[data-i]')], v = els.map(num), out = main.querySelector('#itp');
    if (v.some(x => x === null)) return out.innerHTML = '<p>Isi ketiga bagian.</p>';
    const sk = v.map((x, i) => 31 + x / +els[i].max * 37), tot = Math.round(sk.reduce((a, b) => a + b, 0) * 10 / 3);
    out.innerHTML = `<p class="qtext">Perkiraan skor ITP: sekitar ${tot}</p><p>Bagian: ${sk.map(x => Math.round(x)).join(' / ')} (skala 31–68).</p>`;
  });
}
