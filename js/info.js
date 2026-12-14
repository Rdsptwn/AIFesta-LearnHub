// Info karier: kerja luar negeri, kuliah, kursus gratis, portal lowongan, dan feed lowongan harian.
// Data ada di data/info-*.json (ditulis manual, ada tanggal "diperiksa"); feed lowongan dibuat GitHub Action.
import { esc } from './app.js';

const HAL = {
  'kerja-luar': ['Kerja di luar negeri', 'Jalur resmi, syarat, langkah daftar, dan hal yang perlu diwaspadai.'],
  kuliah: ['Kuliah di dalam dan luar negeri', 'Seleksi masuk, beasiswa, dan tes bahasa, dengan langkah dari situs resminya.'],
  kursus: ['Kursus dan pelatihan gratis', 'Platform dan program pemerintah yang bisa dipakai tanpa bayar, dalam negeri dan luar negeri.'],
  direktori: ['Direktori karir perusahaan dan instansi', 'Tautan langsung ke halaman rekrutmen puluhan perusahaan dan kementerian/lembaga (CPNS dan PPPK).'],
  portal: ['Situs karier dan portal lowongan', 'Portal pihak ketiga dan situs karier perusahaan, lengkap dengan cara melamarnya.'],
  bkk: ['BKK sekolah dan penyalur resmi', 'Bursa Kerja Khusus SMK/SMA dan lembaga penyalur resmi, dengan alamat, biaya, dan mitra yang tertulis di situs mereka.'],
  lowongan: ['Lowongan terbaru', 'Lowongan Indonesia dan remote/luar negeri, diperbarui otomatis. Filter berdasarkan wilayah, tipe, dan sumber, lalu simpan yang menarik.'],
};
const FEED = 'https://raw.githubusercontent.com/Rdsptwn/AIFesta-LearnHub/main/data/lowongan.json';
const cache = {};
const muat = k => cache[k] ||= fetch(new URL(`../data/info-${k}.json`, import.meta.url)).then(r => r.json());
const ul = (a, kls = '') => a?.length ? `<ul class="${kls}">${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
const nav = '<p class="crumb"><a href="#/info">Info karier</a></p>';

function hub(main) {
  document.title = 'Info karier · AIFesta LearnHub';
  main.innerHTML = `<section class="wrap hub"><h1>Info karier</h1>
    <p class="lead">Kerja, kuliah, dan kursus gratis, di dalam dan luar negeri. Semua mengarah ke situs resminya, jadi daftar dan bayar (kalau ada) hanya lewat sana.</p>
    <div class="duo">${Object.entries(HAL).map(([k, [j, d]]) => `<a class="card promo" href="#/info/${k}"><b>${j}</b><span>${d}</span></a>`).join('')}</div>
    <p class="note">Persyaratan, kuota, dan tanggal sering berubah. Anggap isi di sini sebagai peta awal, lalu cek ulang di situs resmi sebelum mendaftar.</p></section>`;
}

function daftar(main, k, d) {
  const st = { q: '', w: '', j: '' };
  const uniq = f => [...new Set(d.item.map(i => i[f]).filter(Boolean))];
  const kartu = i => `<details class="info" id="${esc(i.id)}"><summary><b>${esc(i.nama)}</b><span class="tag">${esc(i.jenis)}</span><span class="tag alt">${esc(i.wilayah)}</span><small>${esc(i.ringkas)}</small></summary>
    <div class="isi"><p><small>Penyelenggara: ${esc(i.oleh)}</small></p>${i.sejarah ? `<p class="sejarah"><b>Sekilas sejarah:</b> ${esc(i.sejarah)}</p>` : ''}
    <p class="web">${i.web.map(w => `<a class="btn primary" href="${esc(w.url)}" target="_blank" rel="noopener noreferrer">${esc(w.label)}</a>`).join(' ')}</p>
    ${i.syarat?.length ? `<h4>Syarat umum</h4>${ul(i.syarat)}` : ''}
    ${i.langkah?.length ? `<h4>Langkah daftar</h4><ol>${i.langkah.map(x => `<li>${esc(x)}</li>`).join('')}</ol>` : ''}
    ${i.tips?.length ? `<h4>Tips</h4>${ul(i.tips, 'tips')}` : ''}
    ${i.hati?.length ? `<h4>Hati-hati</h4>${ul(i.hati, 'hati')}` : ''}
    <p class="muted"><small>Terakhir diperiksa: ${esc(i.diperiksa)}. Detail bisa berubah, cek situs resmi.</small></p></div></details>`;
  const opsi = (f, v, label) => `<select data-f="${f}" aria-label="${label}"><option value="">${label}: semua</option>${uniq(f === 'w' ? 'wilayah' : 'jenis').map(x => `<option ${x === v ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select>`;
  const sec = document.createElement('section'); sec.className = 'wrap info-page'; main.replaceChildren(sec);
  sec.innerHTML = `${nav}<h1>${esc(d.judul)}</h1><p class="lead">${esc(d.intro)}</p>
    <details class="umum" open><summary>Tips dan kewaspadaan umum</summary><div class="dua"><div><h4>Tips</h4>${ul(d.umum?.tips, 'tips')}</div><div><h4>Hati-hati</h4>${ul(d.umum?.hati, 'hati')}</div></div></details>
    <div class="filter"><input type="search" placeholder="Cari nama atau kata kunci" aria-label="Cari">${opsi('w', '', 'Wilayah')}${opsi('j', '', 'Jenis')}</div>
    <p class="muted" id="n"></p><div id="list"></div>`;
  const list = sec.querySelector('#list');
  const draw = () => {
    const q = st.q.toLowerCase();
    const hit = d.item.filter(i => (!st.w || i.wilayah === st.w) && (!st.j || i.jenis === st.j) && (!q || [i.nama, i.ringkas, i.oleh, i.jenis, i.wilayah].join(' ').toLowerCase().includes(q)));
    sec.querySelector('#n').textContent = `${hit.length} dari ${d.item.length} entri`;
    list.innerHTML = hit.map(kartu).join('') || '<p class="muted">Tidak ada yang cocok. Coba kata kunci lain.</p>';
  };
  sec.querySelector('input').oninput = e => { st.q = e.target.value; draw(); };
  sec.querySelectorAll('select').forEach(s => s.onchange = () => { st[s.dataset.f] = s.value; draw(); });
  draw();
}

function direktori(main, d) {
  const sec = document.createElement('section'); sec.className = 'wrap info-page'; main.replaceChildren(sec);
  sec.innerHTML = `${nav}<h1>${esc(d.judul)}</h1><p class="lead">${esc(d.intro)}</p>
    <details class="umum" open><summary>Tips dan kewaspadaan umum</summary><div class="dua"><div><h4>Tips</h4>${ul(d.umum.tips, 'tips')}</div><div><h4>Hati-hati</h4>${ul(d.umum.hati, 'hati')}</div></div></details>
    <div class="filter"><input type="search" placeholder="Cari perusahaan atau instansi" aria-label="Cari"></div><div id="list"></div><p class="muted"><small>Diperiksa: ${esc(d.diperiksa)}</small></p>`;
  const draw = q => sec.querySelector('#list').innerHTML = d.grup.map(g => {
    const it = g.item.filter(i => !q || (i.nama + ' ' + i.catatan).toLowerCase().includes(q));
    return it.length ? `<h2>${esc(g.nama)} (${it.length})</h2><div class="links">${it.map(i => `<a class="job" href="${esc(i.url)}" target="_blank" rel="noopener noreferrer"><b>${esc(i.nama)}</b>${i.catatan ? `<small>${esc(i.catatan)}</small>` : ''}${i.sejarah ? `<small class="sejarah">${esc(i.sejarah)}</small>` : ''}</a>`).join('')}</div>` : '';
  }).join('') || '<p class="muted">Tidak ada yang cocok.</p>';
  sec.querySelector('input').oninput = e => draw(e.target.value.toLowerCase());
  draw('');
}

function bkk(main, d) {
  const sec = document.createElement('section'); sec.className = 'wrap info-page'; main.replaceChildren(sec);
  sec.innerHTML = `${nav}<h1>${HAL.bkk[0]}</h1><p class="lead">${HAL.bkk[1]} Yang tidak tertulis di situsnya dikosongkan, bukan ditebak.</p>
    <p class="note"><b>Waspada:</b> ${esc(d.peringatan)}</p>
    <div class="filter"><input type="search" placeholder="Cari sekolah, kota, atau perusahaan mitra" aria-label="Cari"></div><div id="list"></div><p class="muted"><small>Diperiksa: ${esc(d.diperiksa)}. Data dari situs masing-masing lembaga; cek ulang sebelum mendaftar atau membayar.</small></p>`;
  const baris = (k, v) => v ? `<li><b>${k}:</b> ${esc(Array.isArray(v) ? v.join(', ') : v)}</li>` : '';
  const draw = q => sec.querySelector('#list').innerHTML = d.grup.map(g => {
    const it = g.item.filter(i => !q || JSON.stringify(i).toLowerCase().includes(q));
    return it.length ? `<h2>${esc(g.nama)} (${it.length})</h2><div class="links">${it.map(i => `<article class="card"><h3><a href="${esc(i.url)}" target="_blank" rel="noopener noreferrer">${esc(i.nama)}</a></h3>${i.catatan ? `<p>${esc(i.catatan)}</p>` : ''}<ul>${baris('Kota', i.kota)}${baris('Alamat', i.alamat)}${baris('Biaya', i.biaya || 'Tidak disebut di situsnya')}${baris('Mitra', i.mitra)}</ul><small><a href="${esc(i.sumber || i.url)}" target="_blank" rel="noopener noreferrer">Sumber data</a></small></article>`).join('')}</div>` : '';
  }).join('') || '<p class="muted">Tidak ada yang cocok.</p>';
  sec.querySelector('input').oninput = e => draw(e.target.value.toLowerCase());
  draw('');
}

async function lowongan(main) {
  const sec = document.createElement('section'); sec.className = 'wrap info-page'; main.replaceChildren(sec);
  sec.innerHTML = `${nav}<h1>${HAL.lowongan[0]}</h1><p class="lead">${HAL.lowongan[1]}</p><p class="muted">Memuat...</p>`;
  let d;
  for (const u of [FEED, new URL('../data/lowongan.json', import.meta.url)]) {
    try { const r = await fetch(u, { cache: 'no-cache' }); if (r.ok) { d = await r.json(); break; } } catch { /* coba sumber berikutnya */ }
  }
  if (!d?.jobs?.length) { sec.querySelector('.muted').textContent = 'Belum ada data lowongan. Feed ini diisi otomatis oleh GitHub Action setelah dijalankan pertama kali.'; return; }
  const tgl = s => s ? new Date(s).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
  const TIPE = t => /full/i.test(t) ? 'Full-time' : /contract|kontrak/i.test(t) ? 'Kontrak' : /free/i.test(t) ? 'Freelance' : /part/i.test(t) ? 'Part-time' : /SMA|SMK/i.test(t) ? 'SMA/SMK' : 'Lainnya';
  const PEND = j => !j.pendidikan ? 'Tidak disebut' : /S1|Sarjana|D4/i.test(j.pendidikan) ? 'D4/S1' : /D3|Diploma/i.test(j.pendidikan) ? 'D3' : /SMK|SMA|SLTA/i.test(j.pendidikan) ? 'SMA/SMK' : /SMP/i.test(j.pendidikan) ? 'SMP' : 'Lainnya';
  const JENIS = u => /^mailto:/.test(u) ? 'Email' : /wa\.me|whatsapp\.com/.test(u) ? 'WhatsApp' : /forms\.gle|docs\.google\.com\/forms/.test(u) ? 'Google Form' : 'Situs perusahaan';
  const CARA = j => j.lamar ? JENIS(j.lamar) : j.sumber === 'Situs perusahaan' ? 'Situs perusahaan' : j.sumber === 'AIFesta' ? JENIS(j.url) : j.sumber === 'BKKBISA' ? 'Lewat portal (login)' : 'Lewat halaman sumber';
  const WIL = j => /^(Jobicy|Remotive)$/.test(j.sumber) ? 'Remote / luar negeri' : 'Indonesia';
  const baru = j => j.tanggal && Date.now() - new Date(j.tanggal) < 3 * 864e5;
  let simpan = []; try { simpan = JSON.parse(localStorage.getItem('ah-loker') || '[]'); } catch { /* tanpa penyimpanan */ }
  const st = { q: '', wil: '', tipe: '', pend: '', sum: '', urut: 'baru', tersimpan: false };
  const hitungOpsi = (f, kunci) => { const m = {}; d.jobs.forEach(j => { const v = f(j); m[v] = (m[v] || 0) + 1; }); return Object.entries(m).sort((x, y) => y[1] - x[1]); };
  const chip = (nama, f, kunci) => `<div class="chips" role="group" aria-label="${nama}"><span class="muted">${nama}</span><button type="button" class="chip" data-k="${kunci}" data-v="" aria-pressed="true">Semua</button>${hitungOpsi(f).map(([v, n]) => `<button type="button" class="chip" data-k="${kunci}" data-v="${esc(v)}" aria-pressed="false">${esc(v)} (${n})</button>`).join('')}</div>`;
  sec.insertAdjacentHTML('beforeend', `<div class="filter"><input type="search" placeholder="Cari posisi, perusahaan, atau lokasi" aria-label="Cari"></div>
    ${chip('Wilayah', WIL, 'wil')}${chip('Cara lamar', CARA, 'cara')}${chip('Tipe', j => TIPE(j.tipe), 'tipe')}${chip('Pendidikan', PEND, 'pend')}${d.jobs.some(j => j.label) ? chip('Label', j => j.label ? j.label[0].toUpperCase() + j.label.slice(1) : 'Tanpa label', 'lbl') : ''}${chip('Sumber', j => j.sumber, 'sum')}
    <div class="chips"><label>Urutkan <select id="urut"><option value="baru">Terbaru</option><option value="az">Judul A-Z</option></select></label><label><input type="checkbox" id="ts"> Hanya yang disimpan (<span id="ns">${simpan.length}</span>)</label></div>
    <p class="muted" id="n" role="status"></p><div id="list"></div>
    <p class="note">Sumber: ${(d.sumber || []).map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.nama)}</a>`).join(', ')}. Diperbarui ${esc(tgl(d.diperbarui))}. Untuk lowongan dari situs perusahaan, tanggal berarti terakhir terlihat, bukan tanggal tayang, dan judul diambil otomatis sehingga bisa keliru. Selalu cek ulang di situs aslinya sebelum melamar.</p>`);
  sec.querySelector('.muted').remove();
  let saya = { saluran: [] }; try { saya = await (await fetch(new URL('../data/loker-saya.json', import.meta.url), { cache: 'no-cache' })).json(); } catch { /* tanpa saluran */ }
  const REPO = 'https://github.com/Rdsptwn/AIFesta-LearnHub';
  const tk = () => { try { return localStorage.getItem('ah-gh') || ''; } catch { return ''; } };
  sec.querySelector('.filter').insertAdjacentHTML('beforebegin', `${saya.saluran?.length ? `<h2>Saluran loker</h2><div class="links">${saya.saluran.map(x => `<a class="job" href="${esc(x.url)}" target="_blank" rel="noopener noreferrer"><b>${esc(x.nama)}</b><small>${esc(x.catatan || 'Gabung untuk lowongan terbaru')}</small></a>`).join('')}</div>` : ''}
    <details class="tambah"><summary>Tambah lowongan sendiri</summary><form id="tf"><p class="muted"><small>Khusus pemilik situs. Tekan Kirim, lowongan masuk otomatis dalam 2-3 menit. Pertama kali perlu token GitHub (<a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener noreferrer">buat di sini</a>: pilih hanya repo AIFesta-LearnHub, izin Issues = Read and write). Token disimpan di browser ini saja.</small></p>
    <label>Posisi<input name="judul" required></label><label>Perusahaan<input name="perusahaan"></label><label>Lokasi<input name="lokasi"></label><label>Tipe (Full-time, Kontrak, dst)<input name="tipe"></label><label>Tujuan lamaran: email HR, link WhatsApp, Google Form, atau situs perusahaan<input name="url" required placeholder="hr@perusahaan.com atau https://..."></label>${tk() ? '' : '<label>Token GitHub (sekali saja)<input name="token" type="password" autocomplete="off"></label>'}<button class="btn" type="submit">Kirim</button><p id="tfs" role="status"></p></form></details>`);
  // Form khusus pemilik: tampil hanya di browser yang pernah memasukkan token, atau lewat tautan dengan kata "admin" (mis. /?admin#/info/lowongan).
  try { if (/admin/.test(location.search)) localStorage.setItem('ah-admin', '1'); } catch { /* abaikan */ }
  let pemilik = false; try { pemilik = !!(localStorage.getItem('ah-admin') || localStorage.getItem('ah-gh')); } catch { /* abaikan */ }
  if (!pemilik) sec.querySelector('.tambah')?.remove();
  const tf = sec.querySelector('#tf'); if (tf) tf.onsubmit = async e => {
    e.preventDefault(); const f = Object.fromEntries(new FormData(e.target)), t = f.token || tk(), st = sec.querySelector('#tfs'); delete f.token; f.url = f.url.trim(); if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.url)) f.url = 'mailto:' + f.url;
    if (!t) { st.textContent = 'Isi token GitHub dulu (cukup sekali, tersimpan di browser ini).'; return; }
    st.textContent = 'Mengirim...';
    try {
      const r = await fetch('https://api.github.com/repos/Rdsptwn/AIFesta-LearnHub/issues', { method: 'POST', headers: { Authorization: `Bearer ${t}`, Accept: 'application/vnd.github+json' }, body: JSON.stringify({ title: 'Loker: ' + f.judul, body: '```json\n' + JSON.stringify(f, null, 1) + '\n```' }) });
      if (!r.ok) throw new Error(r.status === 401 || r.status === 403 || r.status === 404 ? 'Token ditolak atau tidak punya izin Issues (write) untuk repo ini.' : `GitHub membalas ${r.status}.`);
      try { localStorage.setItem('ah-gh', t); } catch { /* tidak tersimpan */ }
      e.target.reset(); st.textContent = 'Terkirim. Lowongan muncul di daftar dalam sekitar 2-3 menit.';
    } catch (x) { st.textContent = x.message.startsWith('Failed') ? 'Gagal terhubung ke GitHub. Cek internet.' : x.message; }
  };
  const draw = () => {
    const q = st.q.toLowerCase();
    const hit = d.jobs.filter(j => (!q || [j.judul, j.perusahaan, j.lokasi, j.tipe].join(' ').toLowerCase().includes(q)) && (!st.wil || WIL(j) === st.wil) && (!st.tipe || TIPE(j.tipe) === st.tipe) && (!st.cara || CARA(j) === st.cara) && (!st.pend || PEND(j) === st.pend) && (!st.lbl || (j.label ? j.label[0].toUpperCase() + j.label.slice(1) : 'Tanpa label') === st.lbl) && (!st.sum || j.sumber === st.sum) && (!st.tersimpan || simpan.includes(j.url)))
      .sort((a, b) => st.urut === 'az' ? a.judul.localeCompare(b.judul) : String(b.tanggal || '').localeCompare(String(a.tanggal || '')));
    sec.querySelector('#n').textContent = `${hit.length} dari ${d.jobs.length} lowongan`;
    sec.querySelector('#list').innerHTML = hit.slice(0, 300).map(j => `<div class="job-row"><a class="job" href="${esc(j.url)}" target="_blank" rel="noopener noreferrer"><b>${esc(j.judul)}${j.label === 'populer' ? ' <span class="baru pop">Populer</span>' : j.label === 'pilihan' ? ' <span class="baru pop">Pilihan</span>' : baru(j) ? ' <span class="baru">Baru</span>' : ''}</b><span>${esc([j.perusahaan, j.lokasi].filter(Boolean).join(' · '))}</span><small>${esc([j.pendidikan, TIPE(j.tipe) !== 'Lainnya' && TIPE(j.tipe)].filter(Boolean).join(' · ') || 'Pendidikan tidak disebut')} · ${esc(tgl(j.tanggal))} · via ${esc(j.sumber)}</small></a>${j.lamar ? `<a class="lamar" href="${esc(j.lamar)}" target="_blank" rel="noopener noreferrer">Lamar langsung: ${esc(JENIS(j.lamar))}</a>` : ''}<button type="button" class="simpan" data-u="${esc(j.url)}" aria-pressed="${simpan.includes(j.url)}" aria-label="Simpan lowongan ${esc(j.judul)}">${simpan.includes(j.url) ? 'Tersimpan' : 'Simpan'}</button></div>`).join('') || '<p class="muted">Tidak ada yang cocok. Longgarkan filternya.</p>';
  };
  sec.addEventListener('click', e => {
    const c = e.target.closest('.chip'), s = e.target.closest('.simpan');
    if (c) { st[c.dataset.k] = c.dataset.v; sec.querySelectorAll(`.chip[data-k="${c.dataset.k}"]`).forEach(x => x.setAttribute('aria-pressed', x === c)); draw(); }
    if (s) { const u = s.dataset.u; simpan = simpan.includes(u) ? simpan.filter(x => x !== u) : [...simpan, u]; try { localStorage.setItem('ah-loker', JSON.stringify(simpan)); } catch { /* tidak tersimpan permanen */ } sec.querySelector('#ns').textContent = simpan.length; draw(); }
  });
  sec.querySelector('input').oninput = e => { st.q = e.target.value; draw(); };
  sec.querySelector('#urut').onchange = e => { st.urut = e.target.value; draw(); };
  sec.querySelector('#ts').onchange = e => { st.tersimpan = e.target.checked; draw(); };
  draw();
}

export function infoPage(main, k) {
  if (!k) return hub(main);
  if (!HAL[k]) return false;
  document.title = `${HAL[k][0]} · AIFesta LearnHub`;
  if (k === 'lowongan') { lowongan(main); return; }
  main.innerHTML = '<section class="wrap narrow"><p>Memuat...</p></section>';
  muat(k).then(d => k === 'direktori' ? direktori(main, d) : k === 'bkk' ? bkk(main, d) : daftar(main, k, d)).catch(() => { main.innerHTML = '<section class="wrap narrow"><p>Data gagal dimuat. Coba muat ulang halaman.</p></section>'; });
}
