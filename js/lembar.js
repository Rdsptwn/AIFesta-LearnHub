// Aktivitas bergambar TK dan kelas 1: tarik garis, hitung, tandai, mewarnai, menebalkan, susun, cari kata.
// Isinya ada di data/aktivitas.json.
import { esc, teks, store } from './app.js';
import { shell, buddy, rounds, finishScreen, say, tone, confetti, acak } from './anak.js';
import { sapu, garisHuruf, bagiPapan, acakUrutan } from './soal-anak.js';
import { diam, PUJIAN, SEMANGAT } from './suara.js';

const kunci = (t, k) => `lembar-${t.id}-${k.id}`;
const gambar = (src, alt = '', kelas = '') => `<img src="${esc(src)}" alt="${esc(alt)}"${kelas ? ` class="${kelas}"` : ''}>`;
const angkaArab = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);

export function lembarTiles(data, topik) {
  const stars = store.get('ah-stars', {});
  const ubin = (href, ikon, judul, ket, lambang = 'اللَّه') => `<li><a href="#/bermain/lembar/${href}">
      ${ikon ? `<img src="${esc(ikon)}" alt="" loading="lazy">` : `<span lang="ar" dir="rtl" aria-hidden="true">${esc(lambang)}</span>`}
      <b>${esc(judul)}</b><small>${esc(ket)}</small></a></li>`;
  const bintang = n => n ? ` · ★ ${n}` : '';
  // tanpa topik: daftar topik saja, supaya halaman tidak berisi ratusan gambar
  if (!topik) return `<ul class="acts">${data.topik.map(t => ubin(t.id, t.kegiatan.find(k => k.ikon)?.ikon, t.judul,
    `${t.kegiatan.length} permainan${bintang(t.kegiatan.reduce((n, k) => n + (stars[kunci(t, k)] || 0), 0))}`, t.lambang)).join('')}</ul>`;
  return data.topik.filter(t => t.id === topik).map(t => `<h2>${esc(t.judul)}</h2>
    <ul class="acts">${t.kegiatan.map(k => ubin(`${t.id}/${k.id}`, k.ikon, k.judul, `${k.desc}${bintang(stars[kunci(t, k)])}`)).join('')}</ul>`).join('');
}

const art = s => s.tanda ? `<div class="art-sum">${gambar(s.gambar, s.alt)}<b>${teks(s.tanda)}</b></div>`
  : s.ikon ? `<p class="art-key">Contoh warna: ${gambar(s.ikon, 'contoh warna')}</p>${gambar(s.gambar, s.alt, 'art penuh')}`
    : s.gambar ? gambar(s.gambar, s.alt, 'art') : '';

// ketuk satu per satu, atau seret dari satu tombol ke tombol lain
function seret(board, sel, pilih, pasang, tarik = () => {}) {
  let awal = null, lewati = false;
  board.onpointerdown = e => { awal = e.target.closest(sel); lewati = false; };
  board.onpointermove = e => {
    if (awal && !e.buttons) { awal = null; return tarik(); } // dilepas di luar papan
    if (awal) tarik(awal, e);
  };
  board.onpointercancel = () => { awal = null; tarik(); };
  board.onpointerup = e => {
    const akhir = document.elementFromPoint(e.clientX, e.clientY)?.closest(sel);
    if (awal && akhir && akhir !== awal && board.contains(akhir)) { lewati = true; pasang(awal, akhir); }
    awal = null;
    tarik();
  };
  board.onclick = e => { const b = e.target.closest(sel); if (b && !lewati) pilih(b); lewati = false; };
}

const umpan = (stage, mood, text) => { stage.querySelector('#fb').innerHTML = buddy(mood, teks(text)); };
const salah = (stage, els, text = acak(SEMANGAT)) => {
  els.forEach(b => { b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); });
  tone([300, 240]);
  umpan(stage, 'coba', text);
  say(text);
};
// satu papan atau soal selesai: pujian dan tombol lanjut
function beres(stage, label, next, text = acak(PUJIAN)) {
  confetti(stage);
  tone([523, 659, 784]);
  say(text);
  stage.querySelector('#fb').innerHTML = `${buddy('senang', teks(text))}<button type="button" class="btn primary big" id="next">${label}</button>`;
  const b = stage.querySelector('#next');
  b.onclick = next;
  b.focus({ preventScroll: true });
  b.scrollIntoView({ block: 'nearest' });
}
const kepala = (stage, k, n, stars, kata) => `<p class="meta">${kata} ${k + 1} dari ${n} · ★ ${stars}</p><div class="bar"><span style="width:${k / n * 100}%"></span></div>`;

/* ---------- tarik garis ---------- */
function cocok(stage, key, k, on) {
  const papan = k.set || bagiPapan(k.pasangan, k.pasang, k.ronde);
  const max = papan.reduce((n, p) => n + p.length, 0);
  let r = 0, stars = 0;
  const isi = x => `${x.img ? gambar(x.img, x.alt || x.t) : ''}${x.t ? `<span>${teks(x.t)}</span>` : ''}${x.ar ? `<span lang="ar" dir="rtl">${esc(x.ar)}</span>` : ''}`;
  const tbl = (s, i, x) => `<button type="button" class="${(x.t || x.ar)?.length <= 2 ? 'pendek' : ''}" data-s="${s}" data-i="${i}" data-ucap="${esc(x.t || '')}" aria-pressed="false">${isi(x)}</button>`;
  const show = () => {
    const list = papan[r], kanan = acakUrutan(list.map((_, i) => i));
    const meleset = new Set();
    let pilihan = null, sisa = list.length;
    const prompt = 'Tarik garis ke pasangannya.';
    stage.innerHTML = `${kepala(stage, r, papan.length, stars, 'Papan')}
      <div class="card kid-q"><p class="kid-prompt">${prompt}</p><p class="meta">Sentuh kiri lalu kanan, atau geser jarimu.</p>
        <div class="cocok"><svg aria-hidden="true"></svg>
          <div>${list.map((p, i) => tbl('a', i, p.a)).join('')}</div>
          <div>${kanan.map(i => tbl('b', i, list[i].b)).join('')}</div></div></div>
      <div id="fb">${buddy('hai', 'Cari pasangannya ya.')}</div>`;
    say(prompt);
    const board = stage.querySelector('.cocok'), svg = board.querySelector('svg');
    const tombol = (s, i) => board.querySelector(`[data-s="${s}"][data-i="${i}"]`);
    const titik = b => { const o = board.getBoundingClientRect(), q = b.getBoundingClientRect(); return [(b.dataset.s === 'a' ? q.right : q.left) - o.left, q.top + q.height / 2 - o.top]; };
    const garis = ([x1, y1], [x2, y2], c = '') => `<line class="${c}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
    let sementara = '';
    const gambarGaris = () => { svg.innerHTML = [...board.querySelectorAll('[data-s="a"].yes')].map(a => garis(titik(a), titik(tombol('b', a.dataset.i)))).join('') + sementara; };
    on.amati(board, gambarGaris);
    const tandai = b => { pilihan?.setAttribute('aria-pressed', 'false'); pilihan = b; b?.setAttribute('aria-pressed', 'true'); };
    const periksa = (x, y) => {
      if (x.disabled || y.disabled || x.dataset.s === y.dataset.s) return tandai(y.disabled ? null : y);
      const [a, b] = x.dataset.s === 'a' ? [x, y] : [y, x];
      tandai(null);
      if (a.dataset.i !== b.dataset.i) { meleset.add(a.dataset.i); return salah(stage, [a, b]); }
      for (const el of [a, b]) { el.disabled = true; el.classList.remove('no'); el.classList.add('yes'); }
      if (!meleset.has(a.dataset.i)) stars++;
      gambarGaris();
      tone([523, 784]);
      if (--sisa) return umpan(stage, 'senang', 'Cocok!');
      beres(stage, r < papan.length - 1 ? 'Papan berikutnya' : 'Lihat bintangku', () => ++r < papan.length ? show() : finishScreen(stage, key, stars, max, `${stars} dari ${max} pasangan langsung benar.`, () => { r = 0; stars = 0; show(); }));
    };
    seret(board, 'button:not(:disabled)', b => {
      if (pilihan && pilihan.dataset.s !== b.dataset.s) return periksa(pilihan, b);
      tandai(b);
      if (b.dataset.ucap) say(b.dataset.ucap);
    }, periksa, (dari, e) => {
      const o = board.getBoundingClientRect();
      sementara = dari && !dari.disabled ? garis(titik(dari), [e.clientX - o.left, e.clientY - o.top], 'drag') : '';
      gambarGaris();
    });
  };
  show();
}

/* ---------- isi yang kosong: urutan, huruf, kalimat, dan potongan ayat ---------- */
const keping = (v, alt) => v.startsWith('img/') ? gambar(v, alt) : teks(v);
function susun(stage, key, soal) {
  let r = 0, stars = 0;
  const show = () => {
    const s = soal[r], kosong = new Set(s.kosong);
    let aktif = s.kosong[0], missed = false;
    stage.innerHTML = `${kepala(stage, r, soal.length, stars, 'Soal')}
      <div class="card kid-q"><p class="kid-prompt">${teks(s.q)}</p><button type="button" class="btn small" id="hear">Dengarkan soal</button>
        <div class="slots ${s.ltr ? 'angka' : s.rtl ? 'huruf' : s.baris ? 'baris' : s.bebas ? 'tegak' : ''}" ${s.rtl ? 'dir="rtl"' : ''}>${s.slot.map((v, i) => kosong.has(i)
          ? `<button type="button" class="slot kosong" data-i="${i}" aria-label="Kotak kosong${s.nomor ? ` nomor ${i + 1}` : ''}">${s.nomor ? `<i>${i + 1}</i>` : ''}<span>?</span></button>`
          : `<div class="slot">${s.nomor ? `<i>${i + 1}</i>` : ''}<span>${keping(v, `Potongan ke-${i + 1}`)}</span></div>`).join('')}</div>
        <div class="chipset ${s.ltr ? 'angka' : s.rtl ? 'huruf' : ''}" ${s.rtl ? 'dir="rtl"' : ''}>${(s.ulang ? s.chip : acakUrutan(s.chip)).map((v, i) => `<button type="button" class="chip" data-v="${esc(v)}"${s.nama ? ` aria-label="${esc(s.nama[v])}"` : ''}>${keping(v, `Pilihan ${i + 1}`)}</button>`).join('')}</div></div>
      <div id="fb">${buddy('hai', 'Sentuh jawaban untuk mengisi kotak.')}</div>`;
    stage.querySelector('#hear').onclick = () => say(s.say);
    say(s.say);
    const slot = i => stage.querySelector(`.slot[data-i="${i}"]`);
    const sorot = () => stage.querySelectorAll('.slot.kosong').forEach(b => b.classList.toggle('on', +b.dataset.i === aktif));
    sorot();
    stage.querySelector('.slots').onclick = e => { const b = e.target.closest('.kosong'); if (b) { aktif = +b.dataset.i; sorot(); } };
    stage.querySelector('.chipset').onclick = e => {
      const c = e.target.closest('.chip');
      if (!c || c.disabled || !kosong.size) return;
      const v = c.dataset.v;
      // bebas: urutan kotak tidak penting, yang penting namanya memang hilang
      const cocokSlot = s.bebas ? [...kosong].find(i => s.slot[i] === v) : s.slot[aktif] === v ? aktif : undefined;
      if (cocokSlot === undefined) { missed = true; return salah(stage, [c]); }
      const isi = slot(cocokSlot);
      isi.querySelector('span').innerHTML = keping(v, `Potongan ke-${cocokSlot + 1}`);
      isi.classList.remove('kosong', 'on');
      isi.classList.add('yes');
      isi.disabled = true;
      const ucapan = v.startsWith('img/') ? `Potongan ke-${cocokSlot + 1}` : s.nama?.[v] || v;
      isi.setAttribute('aria-label', ucapan);
      kosong.delete(cocokSlot);
      if (!s.ulang) c.disabled = true;
      tone([523, 784]);
      if (kosong.size) { aktif = [...kosong][0]; sorot(); say(s.latin || v.startsWith('img/') ? 'Benar' : ucapan); return umpan(stage, 'senang', 'Benar, lanjutkan.'); }
      if (!missed) stars++;
      beres(stage, r < soal.length - 1 ? 'Lanjut' : 'Lihat bintangku', () => ++r < soal.length ? show() : finishScreen(stage, key, stars, soal.length, `${stars} dari ${soal.length} soal tanpa salah.`, () => { r = 0; stars = 0; show(); }));
    };
  };
  show();
}

/* ---------- hitung dan warnai ---------- */
const CAT = [['Merah', '#ff8a75'], ['Kuning', '#ffd43b'], ['Hijau', '#6fdc8c'], ['Biru', '#74b9ff'], ['Ungu', '#c3a6ff']];
const palet = () => `<fieldset class="palet"><legend>Pilih warna</legend>${CAT.map(([n, c], i) => `<label style="--c:${c}"><input type="radio" name="cat" value="${c}" ${i ? '' : 'checked'}><span class="sr">${n}</span></label>`).join('')}</fieldset>`;

function warna(stage, key, soal) {
  let r = 0, stars = 0;
  const show = () => {
    const s = soal[r];
    let missed = false;
    stage.innerHTML = `${kepala(stage, r, soal.length, stars, 'Soal')}
      <div class="card kid-q"><p class="kid-prompt">${teks(s.q)}</p><button type="button" class="btn small" id="hear">Dengarkan soal</button>
        ${palet()}
        <div class="tokoh">${s.tokoh.map((t, i) => `<button type="button" aria-pressed="false" aria-label="Gambar ${i + 1}"><span>${gambar(t.img)}<i style="-webkit-mask-image:url(${esc(t.topeng)});mask-image:url(${esc(t.topeng)})"></i></span></button>`).join('')}</div>
        <button type="button" class="btn primary big" id="cek">Sudah selesai</button></div>
      <div id="fb">${buddy('hai', 'Sentuh gambar untuk mewarnai. Sentuh lagi untuk menghapus.')}</div>`;
    stage.querySelector('#hear').onclick = () => say(s.say);
    say(s.say);
    stage.querySelector('.tokoh').onclick = e => {
      const b = e.target.closest('button');
      if (!b) return;
      const on = b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed', on);
      b.style.setProperty('--c', stage.querySelector('[name="cat"]:checked').value);
      tone([on ? 600 : 360]);
    };
    stage.querySelector('#cek').onclick = () => {
      const n = stage.querySelectorAll('.tokoh [aria-pressed="true"]').length;
      if (n !== s.target) { missed = true; return salah(stage, [stage.querySelector('#cek')], n < s.target ? 'Masih kurang. Yuk hitung lagi.' : 'Kebanyakan. Yuk hitung lagi.'); }
      if (!missed) stars++;
      stage.querySelectorAll('.tokoh button, #cek').forEach(b => { b.disabled = true; });
      beres(stage, r < soal.length - 1 ? 'Lanjut' : 'Lihat bintangku', () => ++r < soal.length ? show() : finishScreen(stage, key, stars, soal.length, `${stars} dari ${soal.length} soal langsung pas.`, () => { r = 0; stars = 0; show(); }));
    };
  };
  show();
}

/* ---------- tandai semua yang benar ---------- */
function tandai(stage, key, soal) {
  let r = 0, stars = 0;
  const show = () => {
    const s = soal[r], banyak = s.benda.filter(b => b.ya).length;
    let missed = false;
    stage.innerHTML = `${kepala(stage, r, soal.length, stars, 'Soal')}
      <div class="card kid-q"><p class="kid-prompt">${teks(s.q)}</p><button type="button" class="btn small" id="hear">Dengarkan soal</button>
        <p class="meta">Ada ${banyak} yang harus dipilih.</p>
        <div class="tandai">${acakUrutan(s.benda).map(b => `<button type="button" aria-pressed="false" data-ya="${!!b.ya}" data-ucap="${esc(b.t)}">${b.img ? gambar(b.img) : ''}<span>${teks(b.t)}</span></button>`).join('')}</div>
        <button type="button" class="btn primary big" id="cek">Sudah selesai</button></div>
      <div id="fb">${buddy('hai', 'Sentuh yang benar. Sentuh lagi untuk membatalkan.')}</div>`;
    stage.querySelector('#hear').onclick = () => say(s.say);
    say(s.say);
    const grid = stage.querySelector('.tandai'), cek = stage.querySelector('#cek');
    grid.onclick = e => {
      const b = e.target.closest('button');
      if (!b) return;
      const on = b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed', on);
      tone([on ? 600 : 360]);
      if (on) say(b.dataset.ucap);
    };
    cek.onclick = () => {
      const salahPilih = [...grid.children].filter(b => b.getAttribute('aria-pressed') !== b.dataset.ya);
      if (salahPilih.length) {
        missed = true;
        return salah(stage, [cek], salahPilih.some(b => b.dataset.ya === 'false') ? 'Ada yang belum tepat. Coba cek lagi.' : 'Masih ada yang belum dipilih.');
      }
      if (!missed) stars++;
      stage.querySelectorAll('.tandai button, #cek').forEach(b => { b.disabled = true; });
      beres(stage, r < soal.length - 1 ? 'Lanjut' : 'Lihat bintangku', () => ++r < soal.length ? show() : finishScreen(stage, key, stars, soal.length, `${stars} dari ${soal.length} soal langsung pas.`, () => { r = 0; stars = 0; show(); }));
    };
  };
  show();
}

/* ---------- warnai dan tebalkan angka, huruf, atau gambar ---------- */
const muat = src => new Promise((ok, gagal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = gagal; i.src = src; });
// titik yang harus dilewati: bagian dalam topeng (warnai) atau titik hitam garis putus-putus (tebalkan)
async function titikSasaran(src, pakaiAlpha) {
  const img = await muat(src), c = document.createElement('canvas');
  c.width = img.width; c.height = img.height;
  const x = c.getContext('2d');
  x.drawImage(img, 0, 0);
  const d = x.getImageData(0, 0, c.width, c.height).data, out = [];
  for (let py = 3; py < c.height; py += 6) for (let px = 3; px < c.width; px += 6) {
    const i = (py * c.width + px) * 4;
    if (pakaiAlpha ? d[i + 3] > 128 : d[i] < 128) out.push([px, py]);
  }
  return { w: c.width, h: c.height, titik: out };
}

function lukis(stage, key, k, on) {
  const warnai = k.mode === 'warnai', selesai = new Set();
  const apa = k.apa || 'angka', Apa = apa[0].toUpperCase() + apa.slice(1);
  const nama = x => x.nama ?? x.angka;
  const wajah = x => x.huruf ? `<span lang="ar">${esc(x.huruf)}</span>` : x.angka != null ? `<span lang="ar">${angkaArab(x.angka)}</span>` : gambar(x.img);
  let r = 0;
  const show = async () => {
    const s = k.soal[r], nomor = r;
    const prompt = warnai ? `Warnai ${apa} ${nama(s)}.` : `Tebalkan ${apa} ${nama(s)}. Ikuti garisnya.`;
    stage.innerHTML = `<p class="meta">Sudah selesai ${selesai.size} dari ${k.soal.length}</p>
      <div class="pilih-angka" role="group" aria-label="Pilih ${apa}">${k.soal.map((x, i) => `<button type="button" data-i="${i}" class="${selesai.has(i) ? 'yes' : ''}" aria-label="${Apa} ${esc(nama(x))}${selesai.has(i) ? ', selesai' : ''}" ${i === r ? 'aria-current="true"' : ''}>${wajah(x)}</button>`).join('')}</div>
      <div class="card kid-q"><p class="kid-prompt">${prompt}</p><button type="button" class="btn small" id="hear">Dengarkan soal</button>
        ${warnai ? palet() : ''}
        <div class="kanvas ${k.mode}"></div>
        <div class="bar lebar" role="progressbar" aria-label="Kemajuan" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span style="width:0"></span></div>
        <div class="row"><button type="button" class="btn big" id="hapus">Hapus</button><button type="button" class="btn big" id="lain">${Apa} lain</button>${k.bebas ? '<button type="button" class="btn primary big" id="usai">Selesai mewarnai</button>' : ''}</div></div>
      <div id="fb">${buddy('hai', k.bebas ? 'Warnai sesukamu, ganti warna kapan saja.' : warnai ? `Gosok ${apa}nya pakai jarimu.` : 'Telusuri garis putus-putus pelan-pelan.')}</div>`;
    stage.querySelector('#hear').onclick = () => say(prompt);
    say(prompt);
    const pindah = i => { r = i; show(); };
    stage.querySelector('.pilih-angka').onclick = e => { const b = e.target.closest('button'); if (b) pindah(+b.dataset.i); };
    stage.querySelector('#lain').onclick = () => pindah((r + 1) % k.soal.length);
    const host = stage.querySelector('.kanvas');
    let data;
    try { data = await titikSasaran(warnai ? s.topeng : s.img, warnai); }
    catch { host.textContent = `Gambar gagal dimuat. Cek koneksi lalu coba ${apa} lain.`; return; }
    if (!on.hidup() || r !== nomor || !host.isConnected) return;
    host.style.aspectRatio = `${data.w} / ${data.h}`;
    host.style.setProperty('--lebar', `${Math.round(380 * data.w / data.h)}px`);
    host.innerHTML = `${gambar(s.img, apa === 'angka' ? `Angka Arab ${s.angka}` : `${Apa} ${nama(s)}`)}<canvas width="${data.w}" height="${data.h}" aria-label="Bidang gambar ${apa} ${esc(nama(s))}"${warnai ? ` style="-webkit-mask-image:url(${esc(s.topeng)});mask-image:url(${esc(s.topeng)})"` : ''}></canvas>`;
    const canvas = host.querySelector('canvas'), ctx = canvas.getContext('2d');
    const jari = warnai ? 24 : 26, bar = stage.querySelector('.bar.lebar');
    let kena = new Uint8Array(data.titik.length), lalu = null, langkah = 0, dijalur = 0, tamat = false;
    const maju = () => kena.reduce((a, b) => a + b, 0) / kena.length;
    const reset = () => { ctx.clearRect(0, 0, data.w, data.h); kena = new Uint8Array(data.titik.length); langkah = dijalur = 0; tamat = false; bar.firstElementChild.style.width = '0'; bar.setAttribute('aria-valuenow', 0); };
    stage.querySelector('#hapus').onclick = reset;
    const posisi = e => { const q = canvas.getBoundingClientRect(); return [(e.clientX - q.left) * data.w / q.width, (e.clientY - q.top) * data.h / q.height]; };
    const coret = p => {
      ctx.strokeStyle = warnai ? stage.querySelector('[name="cat"]:checked').value : '#2f6fe4';
      ctx.lineWidth = k.bebas ? 34 : warnai ? 44 : 20;
      ctx.lineCap = ctx.lineJoin = 'round';
      const dari = lalu || p;
      ctx.beginPath(); ctx.moveTo(...dari); ctx.lineTo(p[0] + .1, p[1]); ctx.stroke();
      const n = Math.max(1, Math.ceil(Math.hypot(p[0] - dari[0], p[1] - dari[1]) / 6));
      for (let i = 1; i <= n; i++) { langkah++; if (sapu(data.titik, kena, [dari[0] + (p[0] - dari[0]) * i / n, dari[1] + (p[1] - dari[1]) * i / n], jari)) dijalur++; }
      lalu = p;
      const persen = Math.min(100, Math.round(maju() / .85 * 100));
      bar.firstElementChild.style.width = `${persen}%`;
      bar.setAttribute('aria-valuenow', persen);
    };
    canvas.onpointerdown = e => { if (tamat) return; canvas.setPointerCapture(e.pointerId); lalu = null; coret(posisi(e)); };
    canvas.onpointermove = e => { if (!tamat && lalu) coret(posisi(e)); };
    canvas.onpointercancel = () => { lalu = null; };
    const tuntas = () => {
      tamat = true;
      selesai.add(r);
      stage.querySelector(`.pilih-angka [data-i="${r}"]`).classList.add('yes');
      stage.querySelector('.meta').textContent = `Sudah selesai ${selesai.size} dari ${k.soal.length}`;
      const semua = selesai.size === k.soal.length;
      beres(stage, semua ? 'Lihat bintangku' : `${Apa} berikutnya`, () => {
        if (semua) return finishScreen(stage, key, selesai.size, k.soal.length, `Semua ${apa} selesai.`, () => { selesai.clear(); pindah(0); });
        let i = (r + 1) % k.soal.length;
        while (selesai.has(i)) i = (i + 1) % k.soal.length;
        pindah(i);
      });
      // bintang tersimpan walau anak berhenti sebelum angka terakhir
      const best = store.get('ah-stars', {});
      if (!(best[key] >= selesai.size)) store.set('ah-stars', { ...best, [key]: selesai.size });
    };
    canvas.onpointerup = () => {
      lalu = null;
      if (tamat || k.bebas || maju() < .85) return;
      // coretan asal menutupi seluruh kertas tidak dihitung menebalkan
      if (!warnai && dijalur / langkah < .6) { reset(); return salah(stage, [stage.querySelector('#hapus')], 'Ikuti garisnya pelan-pelan, coba sekali lagi.'); }
      tuntas();
    };
    const usai = stage.querySelector('#usai');
    if (usai) usai.onclick = () => {
      if (tamat) return;
      if (maju() < .2) return salah(stage, [usai], 'Warnai lebih banyak dulu ya.');
      tuntas();
    };
  };
  show();
}

/* ---------- cari kata ---------- */
function cari(stage, key, s) {
  const ketemu = new Set();
  let awal = null, meleset = 0;
  const apa = s.apa || 'nama bulan';
  const prompt = `Cari ${s.kata.length} ${apa}.`;
  stage.innerHTML = `<div class="card kid-q"><p class="kid-prompt">${prompt}</p><p class="meta">Sentuh huruf pertama lalu huruf terakhir, atau geser jarimu.</p>
      <ul class="kata">${s.kata.map(([k, n]) => `<li data-k="${k}">${esc(n)}</li>`).join('')}</ul>
      <div class="cari" style="--kolom:${s.grid[0].length}">${s.grid.flatMap((row, r) => [...row].map((h, c) => `<button type="button" data-r="${r}" data-c="${c}" aria-label="${h}, baris ${r + 1} kolom ${c + 1}">${h}</button>`)).join('')}</div></div>
    <div id="fb">${buddy('mikir', 'Ada yang mendatar dan ada yang menurun.')}</div>`;
  say(prompt);
  const board = stage.querySelector('.cari');
  const letak = b => [+b.dataset.r, +b.dataset.c];
  const tandai = b => { awal?.classList.remove('on'); awal = b; b?.classList.add('on'); };
  const periksa = (a, b) => {
    tandai(null);
    const { huruf, kotak } = garisHuruf(s.grid, letak(a), letak(b));
    const hit = s.kata.find(([k]) => k === huruf || k === [...huruf].reverse().join(''));
    if (!hit || ketemu.has(hit[0])) { meleset++; return salah(stage, [a, b]); }
    ketemu.add(hit[0]);
    for (const [r, c] of kotak) board.querySelector(`[data-r="${r}"][data-c="${c}"]`).classList.add('yes');
    stage.querySelector(`[data-k="${hit[0]}"]`).classList.add('yes');
    tone([523, 784]);
    say(hit[1]);
    if (ketemu.size < s.kata.length) return umpan(stage, 'senang', `Ketemu: ${hit[1]}!`);
    const stars = Math.max(1, s.kata.length - Math.floor(meleset / 2));
    beres(stage, 'Lihat bintangku', () => finishScreen(stage, key, stars, s.kata.length, `Semua ${apa} ketemu.`, () => cari(stage, key, s)));
  };
  seret(board, 'button', b => {
    if (awal && awal !== b) return periksa(awal, b);
    tandai(b);
    say(b.textContent);
  }, periksa);
}

/* ---------- halaman ---------- */
// mengembalikan fungsi bersih-bersih, atau null kalau alamatnya tidak dikenal
export function lembarPage(main, data, topikId, kegId) {
  const t = data?.topik.find(t => t.id === topikId);
  if (!kegId) {
    if (topikId && !t) return null;
    main.innerHTML = `<section class="wrap kids"><a class="back" href="#/bermain${t ? '/lembar' : ''}">← ${t ? 'Semua topik' : 'Taman bermain'}</a><h1>Aktivitas bergambar</h1>
      ${data ? lembarTiles(data, topikId) : '<p class="note">Daftar aktivitas gagal dimuat. Muat ulang halaman.</p>'}</section>`;
    return () => {};
  }
  const k = t?.kegiatan.find(k => k.id === kegId);
  if (!k) return null;
  const stage = shell(main, k.judul, `#/bermain/lembar/${t.id}`);
  const key = kunci(t, k);
  let hidup = true, pengamat;
  const on = {
    hidup: () => hidup,
    amati(el, fn) { pengamat?.disconnect(); pengamat = new ResizeObserver(fn); pengamat.observe(el); }
  };
  const ambil = list => k.ambil ? acakUrutan(list).slice(0, k.ambil) : list;
  const jalan = {
    pilih: () => rounds(stage, key, ambil(k.soal).map(s => ({ prompt: s.q, say: s.say, options: s.o, answer: s.a, explain: s.e, art: art(s) })), true),
    cocok: () => cocok(stage, key, k, on),
    susun: () => susun(stage, key, ambil(k.soal)),
    warna: () => warna(stage, key, ambil(k.soal)),
    tandai: () => tandai(stage, key, ambil(k.soal)),
    lukis: () => lukis(stage, key, k, on),
    cari: () => cari(stage, key, k.soal[0])
  };
  jalan[k.jenis]();
  return () => { hidup = false; pengamat?.disconnect(); diam(); };
}
