// Isi tutorial. Tambah tutorial baru dengan menambah satu objek di bawah.
export const TUTORIALS = [
  {
    slug: 'cpns-2026', group: 'CPNS', title: 'CPNS 2026: jadwal, SKD, dan nilai ambang batas',
    desc: 'Tanggal penting, komposisi soal, dan cara membagi waktu 100 menit.',
    body: `
<p class="note">Ditulis 29 November 2026 dari pemberitaan media. Jadwal bisa berubah. Pastikan di <a href="https://sscasn.bkn.go.id" target="_blank" rel="noopener">sscasn.bkn.go.id</a> dan laman instansi yang kamu lamar.</p>
<h2>Jadwal utama</h2>
<div class="table-scroll"><table><tbody>
<tr><th>Pendaftaran</th><td>27 November – 21 Desember 2026</td></tr>
<tr><th>Seleksi administrasi</th><td>27 November 2026 – 4 Januari 2027</td></tr>
<tr><th>Tes SKD</th><td>2 – 21 Februari 2027</td></tr>
<tr><th>Hasil SKD</th><td>1 – 7 Maret 2027</td></tr>
<tr><th>SKB berbasis komputer</th><td>30 Maret – 6 April 2027</td></tr>
<tr><th>SKB non-komputer</th><td>3 – 12 April 2027</td></tr>
<tr><th>Pengumuman akhir</th><td>15 – 20 April 2027</td></tr>
</tbody></table></div>
<h2>Isi SKD</h2>
<p>110 soal dalam 100 menit, mengacu pada Keputusan Menteri PANRB Nomor 674 Tahun 2026.</p>
<div class="table-scroll"><table><thead><tr><th>Bagian</th><th>Soal</th><th>Nilai maksimal</th><th>Ambang batas formasi umum</th></tr></thead><tbody>
<tr><td>Wawasan Kebangsaan (TWK)</td><td>30</td><td>150</td><td>65</td></tr>
<tr><td>Intelegensia Umum (TIU)</td><td>35</td><td>175</td><td>80</td></tr>
<tr><td>Karakteristik Pribadi (TKP)</td><td>45</td><td>225</td><td>166</td></tr>
</tbody></table></div>
<p>TWK dan TIU bernilai 5 untuk jawaban benar, 0 untuk salah atau kosong. Di TKP tiap pilihan bernilai 1 sampai 5, dan yang kosong 0. Ketiga ambang batas harus terpenuhi. Formasi khusus punya aturan sendiri.</p>
<h2>Cara membagi waktu</h2>
<ol>
<li>Rata-ratanya kurang dari satu menit per soal. Soal hitungan yang macet lebih dari satu menit, tandai dan tinggalkan.</li>
<li>Jawab semua soal TKP. Pilihan apa pun masih memberi nilai.</li>
<li>Sisakan beberapa menit untuk kembali ke soal bertanda. Tidak ada pengurangan nilai, jadi jangan biarkan kosong.</li>
</ol>
<p><a class="btn primary" href="#/paket/cpns-simulasi">Coba simulasi SKD mini</a></p>
<p class="meta">Sumber: <a href="https://www.medcom.id/pendidikan/news-pendidikan/JKR2ZdpK-passing-grade-cpns-2026-ini-rincian-materi-jumlah-soal-dan-jadwalnya" target="_blank" rel="noopener">Medcom</a> dan <a href="https://www.detik.com/sumut/berita/d-8771883/menpan-rb-tetapkan-passing-grade-skd-cpns-2026-ini-rinciannya" target="_blank" rel="noopener">detikSumut</a>.</p>`
  },
  {
    slug: 'bumn', group: 'BUMN', title: 'Persiapan tes BUMN',
    desc: 'Tahapan yang umum dipakai dan apa yang perlu dilatih di tiap tahap.',
    body: `
<p class="note">Susunan tahap berbeda tiap tahun dan tiap perusahaan. Ikuti pengumuman rekrutmen resminya.</p>
<h2>Tahapan yang umum</h2>
<ol>
<li><b>Administrasi.</b> Cocokkan ijazah, usia, jurusan, dan dokumen dengan syarat. Banyak pelamar gugur karena berkas tidak lengkap.</li>
<li><b>Tes kemampuan dasar.</b> Verbal, numerik, dan logika gambar.</li>
<li><b>Core values AKHLAK.</b> Amanah, Kompeten, Harmonis, Loyal, Adaptif, Kolaboratif. Hafalkan kata kunci tiap nilai, lalu biasakan menerapkannya pada situasi kerja.</li>
<li><b>Bahasa Inggris dan tes bidang.</b> Structure, error recognition, reading, ditambah materi sesuai posisi.</li>
<li><b>Wawancara dan pemeriksaan kesehatan.</b></li>
</ol>
<h2>Rencana latihan dua minggu</h2>
<ul>
<li>Hari 1: kerjakan satu simulasi dalam mode ujian untuk tahu posisi awal.</li>
<li>Hari 2–10: satu jenis tes per hari dalam mode latihan, baca pembahasan soal yang meleset.</li>
<li>Hari 11–13: simulasi penuh dengan waktu.</li>
<li>Hari 14: istirahat, siapkan dokumen.</li>
</ul>
<p><a class="btn primary" href="#/latihan/bumn">Buka paket BUMN</a></p>`
  },
  {
    slug: 'wawancara', group: 'Kerja', title: 'Wawancara kerja',
    desc: 'Persiapan, jawaban untuk pertanyaan yang sering muncul, dan soal gaji.',
    body: `
<h2>Bentuk wawancara</h2>
<ul>
<li><b>Penyaringan awal</b>, singkat, sering lewat telepon atau video, untuk memastikan syarat dasar.</li>
<li><b>Satu lawan satu</b> atau <b>panel</b>. Saat panel, jawab ke arah penanya lalu sapu pandangan ke yang lain.</li>
<li><b>Berbasis perilaku.</b> Kamu diminta menceritakan kejadian nyata, misalnya saat berbeda pendapat dengan tim.</li>
<li><b>Bertekanan.</b> Pertanyaannya sengaja menyudutkan. Tarik napas, jawab faktanya, jangan terpancing.</li>
</ul>
<h2>Sebelum hari H</h2>
<ul>
<li>Baca profil perusahaan, produknya, dan uraian posisi.</li>
<li>Siapkan tiga cerita pengalaman: masalah yang kamu selesaikan, kerja tim, dan kegagalan yang kamu perbaiki.</li>
<li>Bawa CV, salinan ijazah, dan dokumen yang diminta.</li>
<li>Pilih pakaian rapi yang sesuai suasana kantornya. Parfum dan aksesori secukupnya.</li>
<li>Untuk wawancara daring, tes kamera, suara, dan internet. Cari tempat yang tenang.</li>
</ul>
<h2>Menyusun cerita dengan STAR</h2>
<p>Situasi (apa yang terjadi), Tugas (tanggung jawabmu), Aksi (yang kamu lakukan sendiri), Hasil (apa akibatnya, pakai angka kalau ada). Satu cerita cukup sekitar satu sampai dua menit.</p>
<h2>Pertanyaan yang sering muncul</h2>
<div class="table-scroll"><table><thead><tr><th>Pertanyaan</th><th>Cara menjawab</th></tr></thead><tbody>
<tr><td>Ceritakan tentang diri Anda.</td><td>Latar singkat, pengalaman yang relevan, alasan tertarik pada posisi ini.</td></tr>
<tr><td>Apa kelemahan Anda?</td><td>Sebut satu yang nyata, lalu apa yang sudah kamu lakukan untuk memperbaikinya.</td></tr>
<tr><td>Mengapa ingin bekerja di sini?</td><td>Kaitkan satu hal spesifik tentang perusahaan dengan kemampuan atau minatmu.</td></tr>
<tr><td>Mengapa kami harus menerima Anda?</td><td>Dua kemampuan yang paling dibutuhkan posisi itu, masing-masing dengan bukti.</td></tr>
<tr><td>Apa rencana jangka panjang Anda?</td><td>Arah yang masuk akal dan bisa ditempuh lewat posisi ini.</td></tr>
<tr><td>Ada pertanyaan?</td><td>Selalu siapkan. Contoh: seperti apa keberhasilan di posisi ini setelah enam bulan?</td></tr>
</tbody></table></div>
<h2>Bicara gaji</h2>
<ul>
<li>Cari kisaran gaji posisi serupa di kota itu dan hitung kebutuhanmu sebelum wawancara.</li>
<li>Sebut kisaran, dengan batas bawah yang memang bersedia kamu terima.</li>
<li>Tanyakan komponen lain: tunjangan, jaminan, lembur, masa percobaan.</li>
</ul>
<h2>Yang mengurangi nilai</h2>
<p>Datang terlambat, ponsel berbunyi, menghindari tatapan, memotong pembicaraan, menjelekkan tempat kerja lama, dan tidak tahu apa pun tentang perusahaan.</p>`
  },
  {
    slug: 'tes-gambar', group: 'Psikotes', title: 'Tes gambar: pohon, rumah, orang, Wartegg',
    desc: 'Apa yang diminta dan cara mengerjakannya dengan tenang.',
    body: `
<p>Tes gambar tidak menilai bakat seni. Psikolog membaca keseluruhan gambar bersama hasil tes lain, jadi tidak ada satu goresan yang menentukan lulus. Persiapan yang berguna adalah memahami instruksi dan terbiasa menggambar utuh dalam batas waktu.</p>
<h2>Tes pohon (Baum)</h2>
<p>Kamu diminta menggambar pohon berkayu, biasanya tidak boleh kelapa, pisang, bambu, atau semak, lalu menuliskan namanya. Gambar akar, batang, cabang, dan daun secara lengkap dan seimbang di kertas.</p>
<h2>Rumah, pohon, orang (HTP)</h2>
<p>Ketiganya digambar dalam satu lembar. Pastikan semua ada: rumah dengan atap, dinding, pintu, jendela, dan tanah; sebatang pohon; serta seorang manusia utuh.</p>
<h2>Gambar orang (DAP)</h2>
<p>Gambar satu orang selengkap mungkin, lalu tulis usia, jenis kelamin, pekerjaan, kegiatan yang sedang dilakukan, dan sifatnya. Orang yang sedang beraktivitas lebih mudah diceritakan.</p>
<h2>Wartegg</h2>
<p>Delapan kotak berisi tanda awal (titik, garis, lengkung, dan lainnya). Lanjutkan tiap tanda menjadi gambar, beri judul, dan tulis urutan pengerjaannya. Kamu juga biasa diminta menyebut gambar yang paling disukai, tidak disukai, tersulit, dan termudah.</p>
<h2>Tips umum</h2>
<ul>
<li>Tidur cukup. Garis yang gemetar sering hanya karena lelah.</li>
<li>Pakai waktu yang diberikan, tidak terburu-buru dan tidak berlama-lama di satu bagian.</li>
<li>Gambar dengan jujur. Meniru contoh hafalan membuat hasilnya kaku dan tidak sejalan dengan tes lain.</li>
</ul>`
  },
  {
    slug: 'kraepelin', group: 'Psikotes', title: 'Tes Kraepelin dan Pauli',
    desc: 'Menjumlah angka berurutan dengan ritme yang stabil.',
    body: `
<h2>Cara kerja</h2>
<p>Pada <b>Kraepelin</b> kamu menjumlahkan dua angka berdekatan dari <b>bawah ke atas</b> dan menulis angka satuannya saja: 8 + 7 = 15, tulis 5. Setiap ada aba-aba, pindah ke lajur berikutnya.</p>
<p>Pada <b>Pauli</b> penjumlahannya dari <b>atas ke bawah</b>, berlangsung lama, dan pada aba-aba tertentu kamu hanya memberi garis di posisi terakhir lalu terus menghitung.</p>
<h2>Yang diperhatikan penilai</h2>
<p>Banyaknya hitungan, ketelitian, kestabilan antarlajur, dan arah grafiknya. Lonjakan lalu anjlok terlihat lebih buruk daripada kecepatan sedang yang rata.</p>
<h2>Latihan</h2>
<ul>
<li>Mulai dari tempo yang nyaman, naikkan sedikit setelah salahnya jarang.</li>
<li>Hafalkan pasangan penjumlahan 0 sampai 9 sampai otomatis.</li>
<li>Kalau tertinggal, lanjutkan saja. Jangan kembali ke lajur lama.</li>
</ul>
<p><a class="btn primary" href="#/kraepelin">Buka simulator</a></p>`
  },
  {
    slug: 'ketelitian', group: 'Psikotes', title: 'Tes ketelitian',
    desc: 'Membandingkan huruf dan angka tanpa terkecoh.',
    body: `
<p>Dua deret ditampilkan berdampingan dan kamu memutuskan sama atau beda. Soalnya mudah, waktunya yang sempit.</p>
<ul>
<li>Baca per potongan dua atau tiga karakter, bukan seluruh deret sekaligus.</li>
<li>Waspadai huruf tertukar (XR dan RX), ejaan nama (Tjahyono dan Tjahjono), dan satu angka yang berubah di tengah.</li>
<li>Pada soal nama orang, baca hurufnya. Otak cenderung mengisi sendiri nama yang sudah dikenal.</li>
<li>Begitu ketemu satu beda, langsung jawab dan lanjut.</li>
</ul>
<p><a class="btn primary" href="#/paket/psikotes-ketelitian">Latihan ketelitian</a></p>`
  },
  {
    slug: 'cv-ats', group: 'Kerja', title: 'Menulis CV yang terbaca ATS',
    desc: 'Susunan, kata kunci, dan kapan memakai desain kreatif.',
    body: `
<p>ATS (applicant tracking system) adalah perangkat lunak yang menyimpan dan menyaring lamaran. Ia membaca teks. Tata letak rumit, teks di dalam gambar, dan ikon pengganti kata bisa membuat isinya terbaca kacau.</p>
<h2>Susunan yang aman</h2>
<ol><li>Nama dan kontak</li><li>Ringkasan dua sampai tiga kalimat</li><li>Pengalaman, dari yang terbaru</li><li>Pendidikan</li><li>Keahlian, bahasa, sertifikasi</li></ol>
<h2>Isi tiap pengalaman</h2>
<ul>
<li>Awali dengan kata kerja: menyusun, melayani, merancang.</li>
<li>Tambahkan hasil yang bisa diukur: "melayani sekitar 60 pelanggan per hari" lebih jelas daripada "melayani pelanggan".</li>
<li>Pakai istilah yang sama dengan iklan lowongan, selama memang kamu kuasai.</li>
<li>Jangan menulis hal yang tidak bisa kamu jelaskan saat wawancara.</li>
</ul>
<h2>Kapan desain kreatif</h2>
<p>Untuk dikirim langsung ke orang, misalnya portofolio desain atau melamar ke usaha kecil. Untuk portal lowongan, pakai ATS Profesional atau ATS Modern.</p>
<p><a class="btn primary" href="#/cv">Buat CV sekarang</a></p>`
  },
  {
    slug: 'toefl', group: 'Bahasa', title: 'Strategi TOEFL ITP',
    desc: 'Format tes dan cara menghadapi tiap bagian.',
    body: `
<h2>Format</h2>
<div class="table-scroll"><table><thead><tr><th>Bagian</th><th>Soal</th><th>Waktu</th></tr></thead><tbody>
<tr><td>Listening Comprehension</td><td>50</td><td>sekitar 35 menit</td></tr>
<tr><td>Structure and Written Expression</td><td>40</td><td>25 menit</td></tr>
<tr><td>Reading Comprehension</td><td>50</td><td>55 menit</td></tr>
</tbody></table></div>
<p>Skor totalnya 310 sampai 677. Format ini untuk TOEFL ITP; TOEFL iBT berbeda.</p>
<h2>Structure</h2>
<ul><li>Cari subjek dan kata kerja utama dulu.</li><li>Cek kecocokan tunggal dan jamak, tense, serta kesejajaran bentuk.</li><li>Di Written Expression, periksa empat bagian bertanda satu per satu: bentuk kata, preposisi, kata ganti.</li></ul>
<h2>Reading</h2>
<ul><li>Baca pertanyaan pertama, lalu pindai paragrafnya.</li><li>Untuk soal kosakata, ganti kata itu dengan tiap pilihan dan lihat mana yang paling masuk.</li><li>Jawaban harus didukung teks, bukan pengetahuanmu sendiri.</li></ul>
<h2>Listening</h2>
<p>Situs ini belum menyediakan audio. Latih dengan rekaman bahasa Inggris dan biasakan melirik pilihan jawaban sebelum suara diputar.</p>
<p><a class="btn primary" href="#/latihan/toefl">Latihan TOEFL</a></p>`
  }
];
