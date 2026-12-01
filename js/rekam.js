// Studio rekaman: ganti suara Festi dengan suara asli, hasilnya diunduh sebagai zip.
import { esc } from './app.js';
import { mascot } from './mascot.js';
import { zip } from './docx.js';
import { RATE, rapikan, ubahNada, wav } from './olah-suara.js';
import { naskah, namaFile, cariRekaman, muatRekaman, diam } from './suara.js';

const GAYA = [['Asli', 1], ['Imut', 1.18], ['Kartun', 1.35]];
// disimpan di luar halaman supaya tidak hilang saat pindah menu
const hasil = new Map();
let gaya = 1.18, belumDiunduh = false;
addEventListener('beforeunload', e => { if (belumDiunduh) e.preventDefault(); });

export function rekamPage(main, banks, topik) {
  const groups = naskah(banks, topik);
  const texts = groups.flatMap(g => g[1]);
  let aktif = null, tutup = false, player = null, terpasang = new Set();
  diam();

  main.innerHTML = `<section class="wrap narrow studio">
    <a class="back" href="#/bermain">← Taman bermain</a>
    <h1>Studio suara Festi</h1>
    <div class="buddy">${mascot('hai')}<p class="bubble">Rekam suara asli, nanti aku bicara pakai suara itu!</p></div>
    <ol>
      <li>Pilih gaya suara, lalu tekan <b>Rekam</b> di tiap kalimat. Bicara ceria di tempat yang sepi, lalu tekan <b>Selesai</b>.</li>
      <li>Tekan <b>Putar</b> untuk cek. Kurang lucu? Rekam ulang. Boleh dicicil, mulai dari pujian dulu.</li>
      <li>Unduh paketnya, ekstrak, lalu unggah semua isinya ke folder <code>audio</code> di repo GitHub (timpa file lama).</li>
    </ol>
    <p class="note">Rekaman yang diunggah bisa didengar siapa saja. Kalau yang bicara anak-anak, minta izin orang tuanya dan jangan sebut nama atau alamat. Rekaman hilang kalau halaman ditutup sebelum diunduh.</p>
    <fieldset class="gaya"><legend>Gaya suara</legend>${GAYA.map(([n, f]) => `<label><input type="radio" name="gaya" value="${f}" ${f === gaya ? 'checked' : ''}> ${n}</label>`).join('')}</fieldset>
    <p id="status" role="status" class="note" hidden></p>
    ${groups.map(([title, list], g) => `<details ${g ? '' : 'open'}><summary>${title} (${list.length})</summary><ul class="lines">${list.map(t => `
      <li data-i="${texts.indexOf(t)}"><p>${esc(t)}<small></small></p>
        <button type="button" class="btn small" data-act="rekam">Rekam</button>
        <button type="button" class="btn small" data-act="putar" disabled>Putar</button></li>`).join('')}</ul></details>`).join('')}
    <div class="studio-bar"><span id="jumlah"></span><button type="button" class="btn primary" id="unduh">Unduh paket suara (.zip)</button></div>
  </section>`;

  const status = main.querySelector('#status');
  const pesan = t => { status.textContent = t; status.hidden = !t; if (t) status.scrollIntoView({ block: 'nearest' }); };
  const refresh = () => {
    main.querySelectorAll('.lines li').forEach(li => {
      const t = texts[li.dataset.i], baru = hasil.has(t);
      li.querySelector('small').textContent = baru ? 'Sudah direkam' : cariRekaman(terpasang, t) ? 'Sudah terpasang di situs' : '';
      li.classList.toggle('done', baru);
      li.querySelector('[data-act=putar]').disabled = !baru;
    });
    main.querySelector('#jumlah').textContent = `${hasil.size} dari ${texts.length} direkam`;
    main.querySelector('#unduh').disabled = !hasil.size;
  };
  refresh();
  muatRekaman().then(set => { terpasang = set; if (!tutup) refresh(); });

  async function rekam(text, button) {
    if (aktif) { if (aktif.button === button) aktif.stop(); return; }
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) return pesan('Browser ini belum bisa merekam. Buka lewat Chrome atau Safari versi baru.');
    pesan('');
    const sesi = aktif = { button, stop: () => {} };
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      aktif = null;
      return pesan('Mikrofon tidak bisa dipakai. Izinkan akses mikrofon di pengaturan browser, lalu coba lagi.');
    }
    if (tutup) return stream.getTracks().forEach(t => t.stop());
    const chunks = [], rec = new MediaRecorder(stream);
    const batas = setTimeout(() => sesi.stop(), 20000);
    sesi.stop = () => { clearTimeout(batas); if (rec.state !== 'inactive') rec.stop(); };
    rec.ondataavailable = e => chunks.push(e.data);
    rec.onstop = async () => {
      stream.getTracks().forEach(t => t.stop());
      try {
        // decodeAudioData sekaligus mengubah sampel ke RATE
        const audio = await new OfflineAudioContext(1, 1, RATE).decodeAudioData(await new Blob(chunks).arrayBuffer());
        const bersih = rapikan(audio.getChannelData(0));
        if (bersih) { hasil.set(text, bersih); belumDiunduh = true; }
        else pesan('Suaranya tidak terdengar. Dekatkan ke mikrofon lalu rekam ulang.');
      } catch {
        pesan('Rekaman gagal diproses. Coba rekam ulang.');
      }
      aktif = null;
      button.textContent = hasil.has(text) ? 'Rekam ulang' : 'Rekam';
      button.classList.remove('live');
      if (!tutup) refresh();
    };
    rec.start();
    button.textContent = 'Selesai';
    button.classList.add('live');
  }

  main.querySelector('.studio').onclick = e => {
    const b = e.target.closest('button[data-act]');
    if (!b) return;
    const text = texts[b.closest('li').dataset.i];
    if (b.dataset.act === 'rekam') return rekam(text, b);
    player?.pause();
    player = new Audio(URL.createObjectURL(new Blob([wav(ubahNada(hasil.get(text), gaya))], { type: 'audio/wav' })));
    player.onended = () => URL.revokeObjectURL(player.src);
    player.play().catch(() => pesan('Rekaman tidak bisa diputar di browser ini.'));
  };
  main.querySelector('.gaya').onchange = e => { gaya = +e.target.value; if (hasil.size) belumDiunduh = true; };
  main.querySelector('#unduh').onclick = async () => {
    // daftar lama ikut dibawa supaya rekaman sebelumnya tetap dipakai
    const daftar = new Set(await muatRekaman());
    const files = [...hasil].map(([text, samples]) => [namaFile(text), wav(ubahNada(samples, gaya))]);
    files.forEach(f => daftar.add(f[0]));
    const blob = new Blob([zip([...files, ['daftar.json', JSON.stringify([...daftar].sort(), null, 1)]])], { type: 'application/zip' });
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: 'suara-festi.zip' });
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    belumDiunduh = false;
  };

  return () => { tutup = true; aktif?.stop(); player?.pause(); };
}
