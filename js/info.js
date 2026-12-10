// Info karier: kerja luar negeri, kuliah, kursus gratis, portal lowongan, dan feed lowongan harian.
// Data ada di data/info-*.json (ditulis manual, ada tanggal "diperiksa"); feed lowongan dibuat GitHub Action.
import { esc } from './app.js';

const HAL = {
  'kerja-luar': ['Kerja di luar negeri', 'Jalur resmi, syarat, langkah daftar, dan hal yang perlu diwaspadai.'],
  kuliah: ['Kuliah di dalam dan luar negeri', 'Seleksi masuk, beasiswa, dan tes bahasa, dengan langkah dari situs resminya.'],
  kursus: ['Kursus dan pelatihan gratis', 'Platform dan program pemerintah yang bisa dipakai tanpa bayar, dalam negeri dan luar negeri.'],
  direktori: ['Direktori karir perusahaan dan instansi', 'Tautan langsung ke halaman rekrutmen puluhan perusahaan dan kementerian/lembaga (CPNS dan PPPK).'],
  portal: ['Situs karier dan portal lowongan', 'Portal pihak ketiga dan situs karier perusahaan, lengkap dengan cara melamarnya.'],
  lowongan: ['Lowongan terbaru', 'Daftar lowongan remote dan internasional yang diperbarui otomatis tiap hari.'],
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

async function lowongan(main) {
  const sec = document.createElement('section'); sec.className = 'wrap info-page'; main.replaceChildren(sec);
  sec.innerHTML = `${nav}<h1>${HAL.lowongan[0]}</h1><p class="lead">${HAL.lowongan[1]}</p><p class="muted">Memuat...</p>`;
  let d;
  for (const u of [FEED, new URL('../data/lowongan.json', import.meta.url)]) {
    try { const r = await fetch(u, { cache: 'no-cache' }); if (r.ok) { d = await r.json(); break; } } catch { /* coba sumber berikutnya */ }
  }
  if (!d?.jobs?.length) { sec.querySelector('.muted').textContent = 'Belum ada data lowongan. Feed ini diisi otomatis oleh GitHub Action setelah dijalankan pertama kali.'; return; }
  const st = { q: '' };
  const tgl = s => s ? new Date(s).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
  sec.insertAdjacentHTML('beforeend', `<div class="filter"><input type="search" placeholder="Cari posisi, perusahaan, atau lokasi" aria-label="Cari"></div><p class="muted" id="n"></p><div id="list"></div>
    <p class="note">Sumber: ${(d.sumber || []).map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.nama)}</a>`).join(', ')}. Diperbarui ${esc(tgl(d.diperbarui))}. Untuk lowongan dari situs perusahaan, tanggal berarti terakhir terlihat, bukan tanggal tayang, dan judul diambil otomatis sehingga bisa kurang rapi. Lowongan bisa sudah ditutup, jadi cek di halaman asalnya. Tidak ada biaya resmi untuk melamar; waspadai yang meminta uang.</p>`);
  sec.querySelector('.muted').remove();
  const draw = () => {
    const q = st.q.toLowerCase();
    const hit = d.jobs.filter(j => !q || [j.judul, j.perusahaan, j.lokasi, j.tipe].join(' ').toLowerCase().includes(q));
    sec.querySelector('#n').textContent = `${hit.length} lowongan`;
    sec.querySelector('#list').innerHTML = hit.slice(0, 300).map(j => `<a class="job" href="${esc(j.url)}" target="_blank" rel="noopener noreferrer"><b>${esc(j.judul)}</b><span>${esc([j.perusahaan, j.lokasi].filter(Boolean).join(' · '))}</span><small>${j.tipe ? esc(j.tipe) + ' · ' : ''}${esc(tgl(j.tanggal))} · via ${esc(j.sumber)}</small></a>`).join('');
  };
  sec.querySelector('input').oninput = e => { st.q = e.target.value; draw(); };
  draw();
}

export function infoPage(main, k) {
  if (!k) return hub(main);
  if (!HAL[k]) return false;
  document.title = `${HAL[k][0]} · AIFesta LearnHub`;
  if (k === 'lowongan') { lowongan(main); return; }
  main.innerHTML = '<section class="wrap narrow"><p>Memuat...</p></section>';
  muat(k).then(d => k === 'direktori' ? direktori(main, d) : daftar(main, k, d)).catch(() => { main.innerHTML = '<section class="wrap narrow"><p>Data gagal dimuat. Coba muat ulang halaman.</p></section>'; });
}
