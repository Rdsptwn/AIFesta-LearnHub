// Analisis hasil: kurang berapa poin per bagian, topik terlemah, dan saran belajar.
import { points, maxPoints, isCorrect, scaledTarget } from './score.js';

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const SARAN = {
  'Nasionalisme': 'Hafalkan urutan peristiwa 1908, 1928, 1945 dan tokoh pentingnya. Buat garis waktu satu halaman, lalu uji dengan soal sebab-akibat.',
  'Integritas': 'Pelajari nilai dasar ASN, bentuk gratifikasi, dan pasal pokok UU Tipikor. Pada soal kasus, pilih jawaban yang menolak dan melaporkan.',
  'Bela negara': 'Hafal isi Pasal 27 ayat 3, 30, dan UU TNI/Polri, serta ancaman militer dan nonmiliter. Ingat bedanya hak dan kewajiban.',
  'Pilar negara': 'Ini topik terbesar TWK. Kuasai sila Pancasila, perubahan UUD 1945, lembaga negara dan wewenangnya, serta Bhinneka Tunggal Ika.',
  'Bahasa Indonesia': 'Latih kata baku, huruf kapital, tanda baca, dan kalimat efektif. Biasakan membaca PUEBI dan KBBI sepuluh menit sehari.',
  'Analogi verbal': 'Tentukan dulu hubungan pasangan kata (fungsi, jenis, lawan, bagian) lalu terapkan ke pasangan kedua.',
  'Silogisme': 'Gambar diagram lingkaran untuk "semua", "sebagian", "tidak ada". Jangan menyimpulkan lebih dari yang diberikan premis.',
  'Penalaran induktif': 'Cari pola dari kasus yang ada dan pilih simpulan yang paling didukung data, bukan yang paling masuk akal menurut perasaan.',
  'Penalaran analitis': 'Buat tabel posisi atau hubungan, lalu isi satu per satu dari petunjuk paling pasti. Jangan menebak sebelum tabel penuh.',
  'Berhitung': 'Perkuat pecahan, persen, dan operasi campuran. Hafal kuadrat 1 sampai 20 dan pola perkiraan supaya tidak menghitung panjang.',
  'Deret angka': 'Cek selisih, selisih dari selisih, pola kali, dan dua deret berselang-seling. Biasanya empat suku pertama cukup untuk mengetahui polanya.',
  'Perbandingan kuantitatif': 'Sederhanakan kedua nilai ke bentuk yang sama sebelum membandingkan. Hitung hanya sampai perbedaannya terlihat.',
  'Soal cerita': 'Tulis yang diketahui dan ditanya, ubah ke persamaan, lalu cek satuannya. Diskon bertingkat dihitung berurutan, bukan dijumlahkan.',
  'Figural': 'Amati satu perubahan dalam satu waktu: posisi, jumlah, arah putar, lalu warna. Coret opsi yang jelas salah.',
  'Pelayanan publik': 'Jawaban terbaik: ramah, cepat, tetap sesuai aturan, dan memastikan pemohon terlayani. Hindari menolak tanpa solusi atau melanggar prosedur.',
  'Jejaring kerja': 'Pilih jawaban yang membangun kerja sama lintas pihak dan berbagi informasi, bukan bekerja sendiri atau menyalahkan.',
  'Sosial budaya': 'Pilih sikap yang menghargai perbedaan dan menjaga kerukunan tanpa mengabaikan aturan.',
  'Adaptasi TIK': 'Pilih yang mau belajar teknologi baru, memakainya aman, dan membantu rekan. Tolak sikap alergi teknologi atau memakainya sembarangan.',
  'Profesionalisme': 'Pilih tanggung jawab, kejujuran, disiplin, dan penyelesaian tugas tepat waktu sesuai standar, walau tidak ada yang mengawasi.',
  'pppk:Integritas': "Pilih jawaban yang jujur, menolak gratifikasi dan manipulasi dokumen, serta melapor lewat jalur resmi.",
  'pppk:Kerja sama': "Pilih jawaban yang menggali kendala rekan, membantu, dan menyepakati pembagian tugas, bukan menyalahkan atau bekerja sendiri.",
  'pppk:Komunikasi': "Pilih jawaban yang mengonfirmasi pemahaman, jelas, sopan, dan disesuaikan dengan lawan bicara.",
  'pppk:Orientasi pada hasil': "Pilih jawaban yang menganalisis penyebab, menyusun rencana perbaikan, dan melapor secara terbuka.",
  'pppk:Pengembangan diri dan orang lain': "Pilih jawaban yang menyusun rencana belajar, meminta bimbingan, dan berbagi ilmu dengan rekan.",
  'pppk:Mengelola perubahan': "Pilih jawaban yang memahami tujuan perubahan, beradaptasi, dan memberi masukan konstruktif.",
  'pppk:Pengambilan keputusan': "Pilih jawaban yang menimbang data dan aturan, mengambil risiko terkecil, lalu bertanggung jawab dan melapor.",
  'pppk:Keberagaman agama': "Pilih sikap yang menghormati ibadah dan keyakinan orang lain dan menegur candaan SARA dengan santun.",
  'pppk:Keberagaman suku dan budaya': "Pilih jawaban yang menghargai adat dan logat, meluruskan stereotip, dan memberi kesempatan berdasarkan kompetensi.",
  'pppk:Kesetaraan gender': "Pilih jawaban yang menilai berdasarkan kompetensi, menolak candaan seksis, dan melindungi korban pelecehan.",
  'pppk:Inklusi disabilitas': "Pilih jawaban yang menanyakan kebutuhan, menyediakan akses, dan menegur perundungan.",
  'pppk:Toleransi di ruang digital': "Pilih jawaban yang tidak menyebarkan hoaks atau ujaran kebencian, memeriksa sumber, dan berpendapat santun.",
  'pppk:Mediasi konflik': "Pilih jawaban yang netral, mendengar semua pihak, mengumpulkan fakta, dan memfasilitasi kesepakatan.",
  'pppk:Kearifan lokal': "Pilih jawaban yang menghormati adat dan melibatkan tokoh setempat tanpa melanggar aturan.",
  'pppk:Perekat bangsa': "Pilih jawaban yang menekankan tujuan bersama, netralitas, dan menolak paham yang memecah belah.",
  'pppk:Motivasi': "Jawab dengan motivasi pengabdian dan pengembangan, tunjukkan bahwa kamu mengenal instansi, dan siap ditempatkan.",
  'pppk:Pengalaman dan prestasi': "Ceritakan dengan pola situasi, peran, tindakan, hasil. Sertakan angka atau dampak yang nyata.",
  'pppk:Kelebihan dan kekurangan': "Kelebihan disertai bukti; kekurangan disebut jujur dengan upaya perbaikan. Jangan mengaku tanpa kekurangan.",
  'pppk:Sikap kerja dan disiplin': "Tekankan taat aturan, menjaga data, netralitas ASN, dan menolak perintah yang melanggar dengan sopan.",
  'pppk:Kerja sama dan konflik': "Tunjukkan mendengar, mencari akar masalah, dan mengutamakan solusi bersama, bukan menyalahkan.",
  'pppk:Integritas dan etika': "Tegas menolak suap dan gratifikasi, melaporkan kecurangan, dan menyatakan konflik kepentingan.",
  'pppk:Visi dan pengembangan diri': "Sampaikan rencana belajar yang terukur, pemanfaatan teknologi, dan kontribusi yang realistis.",
  'pppk:Situasi mendesak': "Utamakan keselamatan, komunikasikan dengan atasan, ikuti prosedur, dan cari solusi sementara.",
  'pppk:Perkembangan peserta didik': "Hafalkan tahap Piaget, Erikson, Kohlberg, Maslow, dan konsep ZPD Vygotsky beserta contohnya.",
  'pppk:Teori belajar dan model pembelajaran': "Bedakan behaviorisme, kognitivisme, konstruktivisme, serta model PBL, PjBL, Jigsaw, dan penemuan. Hafal level Bloom revisi.",
  'pppk:Kurikulum dan capaian pembelajaran': "Pahami CP, TP, ATP, fase A sampai F, modul ajar, enam dimensi Profil Pelajar Pancasila, dan P5.",
  'pppk:Pembelajaran berdiferensiasi dan inklusif': "Pahami diferensiasi konten, proses, produk, serta akomodasi untuk ADHD, disleksia, dan disabilitas lain.",
  'pppk:Asesmen': "Bedakan asesmen diagnostik, formatif, sumatif, serta validitas, reliabilitas, daya beda, remedial, dan pengayaan.",
  'pppk:Manajemen kelas dan karakter': "Pilih tindakan yang mendidik: dialog, aturan yang disepakati, penguatan positif, dan menolak kekerasan.",
  'pppk:Literasi, numerasi, dan teknologi': "Pahami literasi, numerasi, asesmen nasional, dan penggunaan teknologi yang aman serta etis.",
  'pppk:Profesionalisme dan etika guru': "Hafalkan empat kompetensi guru, hak dan kewajiban, kode etik, penolakan gratifikasi, dan perlindungan anak.",
  'Anti radikalisme': 'Pilih jawaban yang menolak paham yang memecah bangsa, tetap santun, dan mengikuti jalur resmi, bukan membenarkan kekerasan.'
};

const topikDari = (b, i) => { const t = b?.topik; if (!t) return null; let n = null; for (const [nama, mulai] of t) if (i >= mulai) n = nama; return n; };
const warna = p => p >= 80 ? 'kuat' : p >= 60 ? 'cukup' : 'lemah';
const label = { kuat: 'Kuat', cukup: 'Cukup', lemah: 'Perlu dilatih' };
const bar = (p, t) => `<div class="bar" role="img" aria-label="${p}%${t != null ? `, target ${t}%` : ''}"><i class="${warna(p)}" style="width:${p}%"></i>${t != null ? `<u style="left:${t}%"></u>` : ''}</div>`;

export function analisis(r, qs, banks) {
  const root = banks.get(r.id);
  const combine = root?.combine;
  const hit = new Map(); // "bagian|topik" -> {sec, topik, bank, got, max, ok, n}
  const sec = new Map(); // bagian -> {got, max}
  r.items.forEach(([bank, i], k) => {
    const q = qs[k], g = points(q, r.v[k]), m = maxPoints(q);
    if (q.sec) { const s = sec.get(q.sec) || { got: 0, max: 0 }; s.got += g; s.max += m; sec.set(q.sec, s); }
    const t = topikDari(banks.get(bank), i);
    if (!t) return;
    const key = `${q.sec || ''}|${t}`;
    const x = hit.get(key) || { sec: q.sec, topik: t, bank, got: 0, max: 0, n: 0, benar: 0 };
    x.got += g; x.max += m; x.n++; x.benar += (q.s ? g === m : isCorrect(q, r.v[k])) ? 1 : 0;
    hit.set(key, x);
  });
  const topik = [...hit.values()].map(x => ({ ...x, p: Math.round(x.got / x.max * 100) })).sort((a, b) => a.p - b.p);
  if (!topik.length && !combine) return '';

  let html = '<h2>Analisis kelemahan</h2>';
  if (combine && sec.size) {
    const cek = combine.filter(c => sec.has(c.sec)).map(c => { const s = sec.get(c.sec), t = c.pg ? scaledTarget(c.pg, c.max, s.max) : null; return { ...c, ...s, t, selisih: t == null ? 0 : s.got - t }; });
    const gagal = cek.filter(c => c.selisih < 0);
    html += !cek.some(c => c.t != null) ? '' : `<div class="card vonis2 ${gagal.length ? 'bad' : 'ok'}"><p class="meta">Ambang batas per bagian</p>
      <h3>${gagal.length ? 'Belum lolos ambang batas' : 'Semua bagian tembus ambang batas'}</h3>
      <p>${gagal.length ? `Yang masih kurang: ${gagal.map(c => `${esc(c.sec)} <b>${-c.selisih} poin</b>`).join(', ')}.` : 'Jaga konsistensi, jangan turun di hari ujian.'}</p></div>
      <div class="secs">${cek.map(c => `<div class="card sec"><div class="row2"><b>${esc(c.sec)}</b><span class="num">${c.got} <small>/ ${c.max}</small></span></div>
        ${bar(Math.round(c.got / c.max * 100), c.t == null ? null : Math.round(c.t / c.max * 100))}
        <p class="${c.selisih < 0 ? 'bad' : 'ok'}">${c.t == null ? `${Math.round(c.got / c.max * 100)}% dari poin maksimal.` : c.selisih < 0 ? `Kurang ${-c.selisih} poin dari target ${c.t}.${c.sec === 'TKP' ? ' Naikkan beberapa jawaban ke pilihan bobot tertinggi.' : ` Setara ${Math.ceil(-c.selisih / 5)} soal benar lagi.`}` : `Lebih ${c.selisih} poin dari target ${c.t}.`}</p></div>`).join('')}</div>`;
  }
  if (topik.length) {
    html += `<h3>Per topik, dari yang terlemah</h3><div class="card"><ul class="topik">${topik.map(x => `<li><div class="row2"><span>${x.sec ? `<small>${esc(x.sec)}</small> ` : ''}<b>${esc(x.topik)}</b></span><span class="num">${x.p}% <small>${x.benar}/${x.n} soal</small></span></div>${bar(x.p)}<small class="${warna(x.p)}">${label[warna(x.p)]}</small></li>`).join('')}</ul></div>`;
    const saran = x => SARAN[(x.bank.startsWith('pppk') ? 'pppk:' : '') + x.topik] || 'Ulangi materi ini, baca pembahasan soal yang salah, lalu kerjakan lagi.';
    const lemah = topik.filter(x => x.p < 80).slice(0, 3);
    html += `<h3>Saran belajar</h3>` + (lemah.length ? `<ol class="saran">${lemah.map(x => `<li><b>${esc(x.topik)}</b> (${x.p}%). ${esc(saran(x))} <a href="#/paket/${esc(x.bank)}">Latih ${esc(x.sec || 'soal')}</a></li>`).join('')}</ol>` : '<p>Semua topik sudah di atas 80%. Naikkan kecepatan dengan mengerjakan paket tahun lain.</p>');
  }
  const kosong = r.v.filter(x => x === null).length, per = r.used / r.items.length, jatah = r.end ? (r.end - r.start) / 1000 / r.items.length : 0;
  const tips = [];
  if (jatah) tips.push(per > jatah * .95 ? `Waktu hampir habis (rata-rata ${Math.round(per)} detik per soal, jatahnya ${Math.round(jatah)}). Lewati soal yang menjebak, kembali di akhir.` : `Tempo aman: rata-rata ${Math.round(per)} detik per soal dari jatah ${Math.round(jatah)}.`);
  if (kosong) tips.push(`${kosong} soal tidak dijawab. Di SKD tidak ada pengurangan untuk jawaban salah, jadi isi semuanya.`);
  if (tips.length) html += `<h3>Catatan waktu dan strategi</h3><ul class="tips">${tips.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`;
  return html;
}
