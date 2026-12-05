// Pembuat CV: form di kiri, pratinjau di kanan, ekspor PDF (cetak) dan Word.
import { esc, store } from './app.js';
import { toModel, buildDocx } from './docx.js';

const KEY = 'ah-cv';
const TEMPLATES = [['ats', 'ATS Profesional'], ['modern', 'ATS Modern'], ['kreatif', 'Kreatif']];
// warna gelap saja, supaya teks putih di sisi kiri tetap terbaca
const COLORS = [['#1f4e79', 'Biru'], ['#17634b', 'Hijau'], ['#7a2e3a', 'Marun'], ['#4b3a8c', 'Ungu'], ['#2f3a45', 'Abu gelap']];
const GROUPS = {
  pengalaman: ['Pengalaman kerja', 'Jabatan', 'Perusahaan'],
  pendidikan: ['Pendidikan', 'Jurusan atau jenjang', 'Sekolah atau kampus'],
  organisasi: ['Organisasi dan proyek', 'Peran atau nama proyek', 'Organisasi']
};
const entry = (a = '', b = '', c = '', from = '', to = '', desc = '') => ({ a, b, c, from, to, desc });
const blank = () => ({
  template: 'ats', level: 'exp', color: COLORS[0][0], lang: 'id', nama: '', posisi: '', email: '', telp: '', kota: '', link: '', foto: '',
  ringkasan: '', pengalaman: [entry()], pendidikan: [entry()], organisasi: [], keahlian: '', bahasa: '', sertifikasi: ''
});
const sample = () => ({
  ...blank(), nama: 'Nadia Pratama', posisi: 'Staf Administrasi', email: 'nadia@example.com', telp: '0800-0000-0000', kota: 'Bandung', link: 'linkedin.com/in/contoh',
  ringkasan: 'Lulusan D3 Administrasi Bisnis dengan dua tahun pengalaman mengelola dokumen, jadwal, dan data pelanggan. Terbiasa memakai Excel dan Google Workspace.',
  pengalaman: [entry('Staf Administrasi', 'Toko Sumber Rejeki (contoh)', 'Bandung', 'Mar 2024', 'Sekarang', 'Mencatat dan merekap sekitar 80 transaksi per hari.\nMenyusun laporan stok mingguan untuk pemilik.\nMerapikan arsip sehingga pencarian dokumen lebih cepat.'),
    entry('Magang Administrasi', 'CV Mitra Contoh', 'Cimahi', 'Jul 2023', 'Des 2023', 'Membantu pembuatan surat dan penjadwalan rapat.')],
  pendidikan: [entry('D3 Administrasi Bisnis', 'Politeknik Contoh', 'Bandung', '2021', '2024', 'IPK 3,52')],
  organisasi: [entry('Sekretaris', 'Himpunan Mahasiswa', '', '2022', '2023', 'Mengelola notulen dan surat keluar.')],
  keahlian: 'Microsoft Excel, Google Workspace, Entri data, Surat-menyurat, Komunikasi pelanggan',
  bahasa: 'Indonesia (penutur asli), Inggris (menengah)', sertifikasi: 'Pelatihan Excel Dasar, 2023 (contoh)'
});

function load() {
  const d = { ...blank(), ...store.get(KEY, {}) };
  for (const k in GROUPS) if (!Array.isArray(d[k])) d[k] = [];
  return d;
}

const field = (d, key, label, attrs = '') => `<label>${label}<input data-k="${key}" value="${esc(d[key])}" ${attrs}></label>`;
const area = (key, label, value, rows, hint) => `<label>${label}<textarea data-k="${key}" rows="${rows}" placeholder="${hint}">${esc(value)}</textarea></label>`;
const radios = (name, items, current) => `<div class="seg">${items.map(([v, t]) => `<label><input type="radio" name="${name}" data-k="${name}" value="${v}" ${v === current ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div>`;

function groupHtml(d, key) {
  const [, aLabel, bLabel] = GROUPS[key];
  const input = (i, f, label, hint = '') => `<label>${label}<input data-k="${key}.${i}.${f}" value="${esc(d[key][i][f])}" placeholder="${hint}"></label>`;
  return d[key].map((e, i) => `<div class="entry">
    <div class="two">${input(i, 'a', aLabel)}${input(i, 'b', bLabel)}${input(i, 'c', 'Kota')}${input(i, 'from', 'Mulai', 'Jan 2024')}${input(i, 'to', 'Selesai', 'Sekarang')}</div>
    ${area(`${key}.${i}.desc`, 'Rincian, satu poin per baris', e.desc, 3, 'Melayani sekitar 60 pelanggan per hari')}
    <div class="entry-tools">${i ? `<button type="button" class="btn small" data-act="up" data-g="${key}" data-i="${i}">Naikkan</button>` : ''}<button type="button" class="btn small" data-act="del" data-g="${key}" data-i="${i}">Hapus entri</button></div>
  </div>`).join('') + `<button type="button" class="btn small" data-act="add" data-g="${key}">Tambah entri</button>`;
}

function formHtml(d, open) {
  const box = (id, title, body) => `<details data-id="${id}" ${open.has(id) ? 'open' : ''}><summary>${title}</summary>${body}</details>`;
  return box('tampilan', 'Tampilan', `
      <p><b>Desain</b></p>${radios('template', TEMPLATES, d.template)}
      <p><b>Kamu sekarang</b></p>${radios('level', [['fresh', 'Fresh graduate'], ['exp', 'Sudah berpengalaman']], d.level)}
      <p><b>Warna</b> (tidak dipakai ATS Profesional)</p>${radios('color', COLORS, d.color)}
      <p><b>Bahasa judul bagian</b></p>${radios('lang', [['id', 'Indonesia'], ['en', 'English']], d.lang)}`)
    + box('diri', 'Data diri', `<div class="two">${field(d, 'nama', 'Nama lengkap', 'autocomplete="name"')}${field(d, 'posisi', 'Posisi yang dilamar')}${field(d, 'email', 'Email', 'type="email" autocomplete="email"')}${field(d, 'telp', 'Telepon', 'type="tel" autocomplete="tel"')}${field(d, 'kota', 'Kota domisili')}${field(d, 'link', 'LinkedIn atau portofolio')}</div>
      <div class="photo">${d.foto ? `<img src="${esc(d.foto)}" alt="Foto terpasang">` : ''}
        <div><label>${d.foto ? 'Ganti foto' : 'Foto (boleh dikosongkan)'}<input type="file" id="cv-foto" accept="image/*"></label>
        <p class="meta" id="cv-foto-info" role="status">${d.foto ? 'Foto terpasang dan tampil di semua desain. Untuk portal lowongan, sering lebih aman tanpa foto.' : 'Pakai file JPG atau PNG.'}</p>
        ${d.foto ? '<button type="button" class="btn small" data-act="nofoto">Hapus foto</button>' : ''}</div></div>`)
    + box('ringkasan', 'Ringkasan', area('ringkasan', 'Dua sampai tiga kalimat tentang kamu', d.ringkasan, 4, 'Lulusan SMK Akuntansi dengan pengalaman magang di bagian keuangan.'))
    + Object.entries(GROUPS).map(([k, [title]]) => box(k, title, groupHtml(d, k))).join('')
    + box('lain', 'Keahlian, bahasa, sertifikasi',
      area('keahlian', 'Keahlian, pisahkan dengan koma', d.keahlian, 3, 'Excel, Desain grafis, Kasir')
      + area('bahasa', 'Bahasa, pisahkan dengan koma', d.bahasa, 2, 'Indonesia, Inggris (menengah)')
      + area('sertifikasi', 'Sertifikasi, satu per baris', d.sertifikasi, 3, 'Nama sertifikat, tahun'));
}

function paperHtml(d) {
  const m = toModel(d), creative = d.template === 'kreatif';
  const ul = items => items.length ? `<ul>${items.map(v => `<li>${esc(v)}</li>`).join('')}</ul>` : '';
  const photo = d.foto ? `<img src="${esc(d.foto)}" alt="Foto">` : '';
  const head = `<header>${creative ? '' : photo}<h1>${esc(m.name || 'Nama Kamu')}</h1>${m.role ? `<p class="role">${esc(m.role)}</p>` : ''}${!creative && m.contacts.length ? `<p>${m.contacts.map(esc).join('  |  ')}</p>` : ''}</header>`;
  const body = (m.summary ? `<section><h2>${m.titles.summary}</h2><p>${esc(m.summary)}</p></section>` : '')
    + m.groups.map(g => `<section><h2>${esc(g.title)}</h2>${g.entries.map(e => `<div class="item"><div class="item-head"><b>${esc(e.title || e.sub)}</b><span>${esc(e.date)}</span></div>${e.title && e.sub ? `<p><i>${esc(e.sub)}</i></p>` : ''}${ul(e.bullets)}</div>`).join('')}</section>`).join('');
  if (!creative) return head + body + m.lists.map(l => `<section><h2>${l.title}</h2>${l.inline ? `<p>${l.values.map(esc).join(', ')}</p>` : ul(l.values)}</section>`).join('');
  return `<aside>${photo}${m.contacts.length ? `<h2>${m.titles.contact}</h2>${ul(m.contacts)}` : ''}${m.lists.map(l => `<h2>${l.title}</h2>${ul(l.values)}`).join('')}</aside><div class="body">${head}${body}</div>`;
}

// potong tengah jadi persegi 400px supaya ringan disimpan.
// <img> dipakai karena membaca lebih banyak format daripada createImageBitmap.
async function squarePhoto(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const side = Math.min(img.naturalWidth, img.naturalHeight);
    if (!side) throw new Error('ukuran gambar tidak terbaca');
    const canvas = Object.assign(document.createElement('canvas'), { width: 400, height: 400 });
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, 400, 400);
    ctx.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, 400, 400);
    return canvas.toDataURL('image/jpeg', .85);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function cvPage(main) {
  let d = load();
  const open = new Set(['tampilan', 'diri']);
  main.innerHTML = `<section class="wrap">
    <div class="cv-title"><h1>Pembuat CV ATS</h1><p class="lead">Ketik datamu, lihat hasilnya, unduh sebagai PDF atau Word. Data disimpan hanya di browser ini dan tidak dikirim ke mana pun.</p></div>
    <div class="cv">
      <form class="cv-form" autocomplete="on"></form>
      <div class="cv-preview" id="cv-prev">
        <div class="cv-actions"><button type="button" class="btn primary" data-act="pdf">Unduh PDF</button><button type="button" class="btn primary" data-act="word">Unduh Word</button><button type="button" class="btn" data-act="sample">Isi contoh</button><button type="button" class="btn" data-act="reset">Hapus semua</button></div>
        <p class="cv-tip note" role="status"></p>
        <div class="paper-frame"><article class="paper" aria-label="Pratinjau CV"></article></div>
      </div>
    </div>
    <div class="cv-bar"><a class="btn" href="#cv-prev" data-scroll>Lihat pratinjau</a><button type="button" class="btn primary" data-act="pdf">Unduh PDF</button></div></section>`;
  const root = main.firstElementChild, form = root.querySelector('form'), frame = root.querySelector('.paper-frame'), paper = root.querySelector('.paper'), tip = root.querySelector('.cv-tip');
  const pageStyle = document.head.appendChild(document.createElement('style'));
  let saveFailed = false;

  const fit = () => {
    const s = Math.min(1, frame.clientWidth / 794);
    paper.style.transform = `scale(${s})`;
    frame.style.height = `${paper.offsetHeight * s}px`;
  };
  const preview = () => {
    paper.className = `paper ${d.template}`;
    paper.style.setProperty('--acc', d.template === 'ats' ? '#17171c' : d.color);
    paper.innerHTML = paperHtml(d);
    pageStyle.textContent = `@page { size: A4; margin: ${d.template === 'kreatif' ? '0' : '14mm'}; }`;
    tip.textContent = saveFailed ? 'Browser menolak menyimpan data. Unduh CV sebelum menutup halaman.'
      : d.template === 'kreatif' ? 'Desain Kreatif cocok dikirim langsung ke orang. Untuk portal lowongan, pakai ATS Profesional atau ATS Modern.'
      : 'Untuk PDF: di jendela cetak pilih "Simpan sebagai PDF" dan matikan header dan footer.';
    fit();
  };
  const save = () => { saveFailed = !store.set(KEY, d); preview(); };
  const rebuild = () => { form.innerHTML = formHtml(d, open); save(); };

  form.onsubmit = e => e.preventDefault();
  form.addEventListener('toggle', e => { const id = e.target.dataset.id; if (id) e.target.open ? open.add(id) : open.delete(id); }, true);
  form.oninput = e => {
    const path = e.target.dataset.k;
    if (!path) return;
    const keys = path.split('.'), last = keys.pop();
    keys.reduce((o, k) => o[k], d)[last] = e.target.value;
    save();
  };
  form.onchange = async e => {
    if (e.target.id !== 'cv-foto' || !e.target.files[0]) return;
    const info = form.querySelector('#cv-foto-info');
    info.textContent = 'Memproses foto...';
    try { d.foto = await squarePhoto(e.target.files[0]); rebuild(); }
    catch {
      info.textContent = 'Foto tidak bisa dibaca. Format HEIC dari iPhone belum didukung semua browser, jadi simpan dulu sebagai JPG atau PNG.';
      e.target.value = '';
    }
  };

  const fileName = () => `CV ${d.nama.trim() || 'AIFesta'}`.replace(/[\\/:*?"<>|]+/g, ' ');
  const actions = {
    add: ({ g }) => { d[g].push(entry()); rebuild(); },
    del: ({ g, i }) => { if (!Object.values(d[g][i]).some(Boolean) || confirm('Hapus entri ini?')) { d[g].splice(+i, 1); rebuild(); } },
    up: ({ g, i }) => { d[g].splice(i - 1, 0, ...d[g].splice(+i, 1)); rebuild(); },
    nofoto: () => { d.foto = ''; rebuild(); },
    sample: () => { if (!d.nama || confirm('Data yang sudah kamu isi akan diganti contoh. Lanjutkan?')) { d = { ...sample(), template: d.template, level: d.level, color: d.color, lang: d.lang }; rebuild(); } },
    reset: () => { if (confirm('Hapus semua isian CV di browser ini?')) { d = blank(); store.del(KEY); rebuild(); } },
    pdf: () => {
      const title = document.title;
      document.title = fileName();
      addEventListener('afterprint', () => { document.title = title; }, { once: true });
      print();
    },
    word: () => {
      const photo = d.foto ? Uint8Array.from(atob(d.foto.split(',')[1]), c => c.charCodeAt(0)) : null;
      const blob = new Blob([buildDocx(toModel(d), { template: d.template, color: d.color, photo })], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
      const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `${fileName()}.docx` });
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    }
  };
  root.onclick = e => { if (e.target.closest('[data-scroll]')) { e.preventDefault(); root.querySelector('#cv-prev').scrollIntoView({ behavior: 'smooth' }); return; } const b = e.target.closest('[data-act]'); if (b) actions[b.dataset.act](b.dataset); };

  const observer = new ResizeObserver(fit);
  observer.observe(frame);
  rebuild();
  return () => { observer.disconnect(); pageStyle.remove(); };
}
