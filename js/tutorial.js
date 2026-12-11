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
<p><a class="btn primary" href="#/paket/skd-lengkap">Simulasi SKD 110 soal</a> <a class="btn" href="#/paket/cpns-simulasi">Versi mini</a> <a class="btn" href="#/tutorial/materi-skd">Baca ringkasan materi</a></p>
<p class="meta">Sumber: <a href="https://www.medcom.id/pendidikan/news-pendidikan/JKR2ZdpK-passing-grade-cpns-2026-ini-rincian-materi-jumlah-soal-dan-jadwalnya" target="_blank" rel="noopener">Medcom</a> dan <a href="https://www.detik.com/sumut/berita/d-8771883/menpan-rb-tetapkan-passing-grade-skd-cpns-2026-ini-rinciannya" target="_blank" rel="noopener">detikSumut</a>.</p>`
  },
  {
    slug: 'materi-skd', group: 'CPNS', title: 'Ringkasan materi TWK, TIU, dan TKP',
    desc: 'Fakta yang sering ditanyakan, rumus hitungan, dan cara membaca soal sikap.',
    body: `
<p class="note">Ringkasan ini untuk mengulang cepat. Untuk bunyi pasal yang persis, baca naskah resmi UUD 1945 dan undang-undangnya.</p>
<h2>TWK: Pancasila dan sejarah</h2>
<div class="table-scroll"><table><thead><tr><th>Sila</th><th>Isi</th><th>Lambang</th></tr></thead><tbody>
<tr><td>1</td><td>Ketuhanan Yang Maha Esa</td><td>Bintang</td></tr>
<tr><td>2</td><td>Kemanusiaan yang adil dan beradab</td><td>Rantai</td></tr>
<tr><td>3</td><td>Persatuan Indonesia</td><td>Pohon beringin</td></tr>
<tr><td>4</td><td>Kerakyatan yang dipimpin oleh hikmat kebijaksanaan dalam permusyawaratan/perwakilan</td><td>Kepala banteng</td></tr>
<tr><td>5</td><td>Keadilan sosial bagi seluruh rakyat Indonesia</td><td>Padi dan kapas</td></tr>
</tbody></table></div>
<ul>
<li>20 Mei 1908: Budi Utomo berdiri.</li>
<li>28 Oktober 1928: Sumpah Pemuda.</li>
<li>29 Mei – 1 Juni 1945: sidang pertama BPUPK. Pidato Soekarno 1 Juni menjadi Hari Lahir Pancasila.</li>
<li>22 Juni 1945: Piagam Jakarta.</li>
<li>17 Agustus 1945: Proklamasi. 18 Agustus 1945: PPKI mengesahkan UUD 1945.</li>
<li>18–24 April 1955: Konferensi Asia-Afrika di Bandung, menghasilkan Dasasila Bandung.</li>
</ul>
<h2>TWK: UUD 1945</h2>
<ul>
<li>Diubah empat kali, 1999 sampai 2002.</li>
<li>Tujuan negara (alinea keempat Pembukaan): melindungi segenap bangsa dan seluruh tumpah darah Indonesia, memajukan kesejahteraan umum, mencerdaskan kehidupan bangsa, dan ikut melaksanakan ketertiban dunia.</li>
<li>Pasal 1: negara kesatuan berbentuk republik, kedaulatan di tangan rakyat, Indonesia negara hukum.</li>
<li>Pasal 7: Presiden menjabat lima tahun dan dapat dipilih kembali hanya untuk satu kali masa jabatan.</li>
<li>Pasal 24C: Mahkamah Konstitusi menguji UU terhadap UUD, memutus sengketa kewenangan lembaga negara, pembubaran partai politik, dan perselisihan hasil pemilu.</li>
<li>Pasal 30: bela pertahanan dan keamanan adalah hak dan kewajiban warga negara, lewat sistem pertahanan dan keamanan rakyat semesta.</li>
<li>Pasal 37 ayat (5): bentuk Negara Kesatuan Republik Indonesia tidak dapat diubah.</li>
<li>Urutan peraturan (UU 12/2011): UUD 1945, Tap MPR, UU atau Perppu, Peraturan Pemerintah, Peraturan Presiden, Perda Provinsi, Perda Kabupaten/Kota.</li>
</ul>
<h2>TWK: bela negara, integritas, bahasa</h2>
<ul>
<li>Nilai dasar bela negara (UU 23/2019): cinta tanah air, sadar berbangsa dan bernegara, setia pada Pancasila, rela berkorban, dan kemampuan awal bela negara.</li>
<li>Hari Bela Negara, 19 Desember, mengenang Pemerintah Darurat Republik Indonesia (1948).</li>
<li>Gratifikasi dilaporkan ke KPK paling lambat 30 hari kerja sejak diterima.</li>
<li>Nasionalisme mencintai bangsa sambil menghormati bangsa lain. Chauvinisme merendahkan bangsa lain.</li>
<li>Kata baku yang sering keliru: analisis, praktik, nasihat, izin, apotek, risiko.</li>
<li><i>Di</i> sebagai kata depan dipisah (<i>di lemari</i>), sebagai awalan disambung (<i>disimpan</i>).</li>
</ul>
<h2>TIU: hitungan</h2>
<div class="table-scroll"><table><thead><tr><th>Jenis</th><th>Cara</th><th>Contoh</th></tr></thead><tbody>
<tr><td>Harga sebelum diskon</td><td>harga akhir ÷ (100% − diskon)</td><td>160.000 ÷ 80% = 200.000</td></tr>
<tr><td>Bunga tunggal</td><td>modal × bunga setahun × bulan/12</td><td>2 juta × 6% × 6/12 = 60.000</td></tr>
<tr><td>Pekerja dan hari</td><td>pekerja × hari tetap sama</td><td>6 orang × 10 hari = 5 orang × 12 hari</td></tr>
<tr><td>Berpapasan</td><td>jarak ÷ jumlah kecepatan</td><td>150 ÷ (40 + 35) = 2 jam</td></tr>
</tbody></table></div>
<p>Untuk deret, cek berurutan: selisihnya, selisih dari selisih, perkaliannya, lalu kemungkinan dua deret yang berselang-seling.</p>
<h2>TIU: logika dan gambar</h2>
<ul>
<li>Jika P maka Q. P terjadi, berarti Q. Q tidak terjadi, berarti P tidak terjadi.</li>
<li>Jika P maka Q, jika Q maka R, berarti jika P maka R.</li>
<li>"Semua A adalah B" tidak berarti semua B adalah A.</li>
<li>Dua premis dengan "sebagian" hanya menghasilkan kesimpulan "sebagian", itu pun kalau kedua premis tersambung.</li>
<li>Soal gambar: periksa putaran, pencerminan, jumlah unsur, dan arsiran satu per satu. Gambar yang dicerminkan tidak bisa didapat hanya dengan memutar.</li>
</ul>
<h2>TKP: soal sikap kerja</h2>
<p>Aspek yang diuji: pelayanan publik, jejaring kerja, sosial budaya, teknologi informasi, profesionalisme, dan anti radikalisme. Pilihan bernilai tinggi biasanya bertindak sendiri sebatas wewenang, tetap sesuai aturan, memikirkan orang yang dilayani, dan melibatkan atasan atau rekan saat memang perlu. Pilihan yang diam, menyalahkan, atau melanggar aturan demi cepat selesai nilainya rendah.</p>
<p><a class="btn primary" href="#/paket/skd-lengkap">Kerjakan simulasi SKD</a></p>`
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
    slug: 'wawancara-pertanyaan', group: 'Kerja', title: '25 pertanyaan wawancara dan pola jawabannya',
    desc: 'Pertanyaan yang paling sering keluar, apa yang sebenarnya dinilai, dan kerangka jawabannya.',
    body: `
<p>Pewawancara jarang mencari jawaban "benar". Mereka menilai tiga hal: kamu cocok dengan posisinya, kamu bisa bekerja dengan orang lain, dan kamu jujur serta bisa dipercaya. Hafalkan kerangkanya, bukan kalimatnya.</p>
<h2>Tentang dirimu</h2>
<div class="table-scroll"><table><thead><tr><th>Pertanyaan</th><th>Yang dinilai</th><th>Kerangka jawaban</th></tr></thead><tbody>
<tr><td>Ceritakan tentang diri Anda</td><td>Kemampuan merangkum</td><td>Sekarang, dulu, rencana: kegiatan terbaru, pengalaman yang relevan, alasan melamar. Maksimal dua menit.</td></tr>
<tr><td>Apa kelebihan Anda?</td><td>Kecocokan dengan posisi</td><td>Pilih yang dibutuhkan posisi itu, tambah satu contoh nyata.</td></tr>
<tr><td>Apa kelemahan Anda?</td><td>Kesadaran diri</td><td>Satu kelemahan nyata yang tidak fatal untuk posisi itu, plus langkah perbaikan yang sedang berjalan.</td></tr>
<tr><td>Prestasi terbesar Anda?</td><td>Ukuran keberhasilan</td><td>Satu cerita STAR dengan hasil terukur.</td></tr>
<tr><td>Apa yang membuat Anda bangga akhir-akhir ini?</td><td>Nilai pribadi</td><td>Hal kecil yang jujur lebih meyakinkan daripada klaim besar.</td></tr>
</tbody></table></div>
<h2>Tentang pekerjaan dan perusahaan</h2>
<div class="table-scroll"><table><thead><tr><th>Pertanyaan</th><th>Yang dinilai</th><th>Kerangka jawaban</th></tr></thead><tbody>
<tr><td>Mengapa melamar ke sini?</td><td>Keseriusan</td><td>Satu hal spesifik tentang perusahaan, hubungkan dengan kemampuanmu.</td></tr>
<tr><td>Apa yang Anda ketahui tentang kami?</td><td>Persiapan</td><td>Produk, pelanggan, berita terbaru, lalu satu pertanyaan balik.</td></tr>
<tr><td>Mengapa kami harus memilih Anda?</td><td>Nilai tambah</td><td>Dua kemampuan paling relevan, masing-masing dengan bukti.</td></tr>
<tr><td>Apa gambaran pekerjaan ini menurut Anda?</td><td>Pemahaman peran</td><td>Ulangi tugas utama dari lowongan dengan bahasamu sendiri.</td></tr>
<tr><td>Rencana lima tahun ke depan?</td><td>Arah dan komitmen</td><td>Berkembang di bidang yang sama, mengambil tanggung jawab lebih besar. Jangan menyebut "pindah dari sini".</td></tr>
<tr><td>Kapan Anda bisa mulai?</td><td>Kesiapan</td><td>Sebut tanggal nyata, hitung masa pemberitahuan di tempat lama.</td></tr>
</tbody></table></div>
<h2>Perilaku dan situasi</h2>
<div class="table-scroll"><table><thead><tr><th>Pertanyaan</th><th>Yang dinilai</th><th>Kerangka jawaban</th></tr></thead><tbody>
<tr><td>Ceritakan saat Anda gagal</td><td>Tanggung jawab</td><td>Akui bagianmu, jelaskan pelajaran, tunjukkan perubahan setelahnya.</td></tr>
<tr><td>Pernah berselisih dengan rekan?</td><td>Cara mengelola konflik</td><td>Dengarkan dulu, cari kepentingan bersama, jangan menjelekkan orang itu.</td></tr>
<tr><td>Bagaimana menghadapi tekanan dan tenggat?</td><td>Daya tahan</td><td>Prioritaskan, komunikasikan lebih awal kalau ada risiko, beri contoh.</td></tr>
<tr><td>Saat atasan memberi perintah yang Anda anggap keliru?</td><td>Sikap profesional</td><td>Sampaikan data dengan sopan, ikuti keputusan akhir selama tidak melanggar aturan atau keselamatan.</td></tr>
<tr><td>Kerja sendiri atau tim?</td><td>Fleksibilitas</td><td>Sebut keduanya punya tempat, beri satu contoh masing-masing.</td></tr>
<tr><td>Pernah memimpin?</td><td>Inisiatif</td><td>Kepanitiaan, kelompok tugas, dan kerja lapangan juga dihitung.</td></tr>
<tr><td>Bagaimana Anda belajar hal baru dengan cepat?</td><td>Kemauan belajar</td><td>Cara konkret: dokumentasi, bertanya ke senior, latihan kecil, lalu contoh.</td></tr>
</tbody></table></div>
<h2>Pertanyaan yang licin</h2>
<ul>
<li><b>Mengapa keluar dari tempat lama?</b> Bicara soal apa yang kamu cari, bukan soal keburukan tempat lama.</li>
<li><b>Kenapa ada jeda di CV?</b> Jujur dan singkat: apa yang terjadi, apa yang kamu pelajari atau kerjakan selama itu.</li>
<li><b>Lembur dan penempatan di luar kota?</b> Jawab sesuai kondisimu sebenarnya. Janji palsu akan ketahuan saat bekerja.</li>
<li><b>Sudah punya tawaran lain?</b> Jujur jika ada, katakan posisi ini tetap pilihan utamamu bila memang begitu.</li>
<li><b>Ada pertanyaan untuk kami?</b> Selalu ada. Lihat tutorial <a href="#/tutorial/wawancara-lanjutan">Wawancara: etika, gaji, daring, dan diskusi kelompok</a>.</li>
</ul>
<p class="note">Latih dengan suara keras, bukan hanya di kepala. Rekam dirimu, lalu dengar ulang. Jawaban lebih dari dua menit biasanya terlalu panjang.</p>
<p><a class="btn" href="#/tutorial/wawancara">Dasar wawancara</a> <a class="btn" href="#/tutorial/star">Metode STAR</a></p>`
  },
  {
    slug: 'star', group: 'Kerja', title: 'Metode STAR dengan contoh jawaban',
    desc: 'Cara menyusun cerita pengalaman yang rapi, ditambah contoh sebelum dan sesudah dirapikan.',
    body: `
<p>Pertanyaan yang diawali "ceritakan saat Anda..." menuntut kejadian nyata. STAR membantu kamu bercerita tanpa berputar.</p>
<div class="table-scroll"><table><thead><tr><th>Huruf</th><th>Isi</th><th>Porsi</th></tr></thead><tbody>
<tr><td><b>S</b>ituasi</td><td>Latar singkat: kapan, di mana, apa masalahnya.</td><td>15%</td></tr>
<tr><td><b>T</b>ugas</td><td>Bagianmu dan targetnya.</td><td>10%</td></tr>
<tr><td><b>A</b>ksi</td><td>Langkah yang kamu ambil, pakai kata "saya", bukan "kami".</td><td>50%</td></tr>
<tr><td><b>H</b>asil</td><td>Akibatnya, angka bila ada, dan pelajarannya.</td><td>25%</td></tr>
</tbody></table></div>
<h2>Contoh: kerja sama tim</h2>
<p><b>Kurang kuat:</b> "Dulu saya sering kerja kelompok dan kami selalu kompak, jadi tugasnya selesai."</p>
<p><b>Lebih kuat:</b> "Di semester lima, kelompok saya terlambat dua minggu untuk proyek akhir karena dua anggota sibuk magang (situasi). Saya ditunjuk memegang koordinasi (tugas). Saya membagi pekerjaan ulang per bagian kecil, membuat lembar pantau yang diperbarui tiap dua hari, dan mengambil bagian analisis yang tertunda (aksi). Proyek selesai tiga hari sebelum tenggat dan mendapat nilai A. Sejak itu saya selalu menanyakan kapasitas tiap orang di awal (hasil)."</p>
<h2>Contoh: kegagalan</h2>
<p>Pilih kegagalan kecil sampai sedang yang kamu pelajari, bukan kegagalan yang menunjukkan kamu tidak jujur. Fokuskan separuh jawaban pada apa yang kamu ubah sesudahnya.</p>
<h2>Cara membuat bank cerita</h2>
<ul>
<li>Tulis 6 kejadian: satu tentang tim, konflik, tekanan waktu, kesalahan, inisiatif, dan pelanggan.</li>
<li>Untuk tiap kejadian, tulis empat kalimat, satu untuk tiap huruf STAR.</li>
<li>Setiap cerita bisa dipakai untuk beberapa pertanyaan. Siapkan tiga sudut berbeda.</li>
<li>Tidak punya pengalaman kerja? Pakai organisasi, magang, proyek kuliah atau sekolah, kerja paruh waktu, dan kegiatan keluarga.</li>
</ul>
<p class="note">Jangan mengarang. Pewawancara sering menggali dengan "lalu apa yang Anda lakukan?" dan "apa hasilnya?". Cerita palsu runtuh di pertanyaan kedua.</p>
<p><a class="btn" href="#/tutorial/wawancara-pertanyaan">25 pertanyaan wawancara</a></p>`
  },
  {
    slug: 'wawancara-lanjutan', group: 'Kerja', title: 'Wawancara: etika, gaji, daring, dan diskusi kelompok',
    desc: 'Pertanyaan balik, etika, wawancara video, diskusi tanpa pemimpin, dan penutup yang rapi.',
    body: `
<h2>Pertanyaan yang kamu ajukan</h2>
<ul>
<li>Seperti apa pekerjaan sehari-hari di posisi ini?</li>
<li>Apa tantangan terbesar tim dalam enam bulan ke depan?</li>
<li>Bagaimana kinerja dinilai pada masa percobaan?</li>
<li>Apa tahap seleksi berikutnya dan kapan kabarnya?</li>
</ul>
<p>Tunda pertanyaan soal cuti dan fasilitas sampai pembicaraan sudah mengarah ke penawaran.</p>
<h2>Etika dan sikap</h2>
<ul>
<li>Datang 10 sampai 15 menit lebih awal. Sapa semua orang dengan ramah, termasuk resepsionis.</li>
<li>Jabat tangan seperlunya, duduk tegak, tatap mata secara wajar.</li>
<li>Dengarkan sampai pertanyaan selesai. Boleh diam beberapa detik sebelum menjawab.</li>
<li>Kalau tidak tahu jawabannya, katakan, lalu jelaskan bagaimana kamu akan mencarinya.</li>
<li>Jangan membicarakan gaji lebih dulu, politik, atau agama kecuali ditanya dan relevan.</li>
<li>Kirim ucapan terima kasih singkat lewat surel dalam 24 jam.</li>
</ul>
<h2>Wawancara daring</h2>
<ul>
<li>Uji kamera, mikrofon, dan koneksi sehari sebelumnya. Siapkan paket data cadangan.</li>
<li>Kamera sejajar mata, cahaya dari depan, latar belakang rapi.</li>
<li>Pakaian lengkap dari atas sampai bawah, siapa tahu harus berdiri.</li>
<li>Tutup notifikasi. Catatan boleh ada, tapi jangan dibaca sambil menunduk.</li>
<li>Kalau terputus, hubungi lewat kontak yang diberikan dan jelaskan singkat.</li>
</ul>
<h2>Gaji</h2>
<p>Riset kisaran gaji untuk posisi dan kota yang sama. Sebutkan kisaran, bukan satu angka kaku. Bila ditanya lebih dulu, balik tanya kisaran yang disiapkan perusahaan. Lihat juga <a href="#/tutorial/wawancara">Wawancara kerja</a>.</p>
<h2>Diskusi kelompok tanpa pemimpin (LGD)</h2>
<p>Beberapa pelamar diberi kasus dan diminta mencapai kesepakatan sambil diamati. Yang dinilai bukan siapa paling keras, tapi siapa yang membuat diskusi bergerak.</p>
<ul>
<li>Baca kasus dengan teliti, catat dua atau tiga poin sendiri sebelum bicara.</li>
<li>Bicara di awal sekali agar terlihat, tapi tidak mendominasi.</li>
<li>Sebut nama rekan saat menanggapi: "Setuju dengan Dina, saya tambahkan...".</li>
<li>Ajak peserta yang diam untuk bicara, dan rangkum saat diskusi mulai berputar.</li>
<li>Jaga waktu. Usulkan kesimpulan sebelum waktu habis.</li>
<li>Bila tidak setuju, bantah argumennya, bukan orangnya.</li>
</ul>
<p><a class="btn" href="#/tutorial/wawancara-pertanyaan">25 pertanyaan wawancara</a> <a class="btn" href="#/paket/psikotes-situasi-kerja">Latihan penilaian situasi kerja</a></p>`
  },
  {
    slug: 'psikotes-kerja', group: 'Psikotes', title: 'Psikotes kerja: jenis tes dan cara menyiapkannya',
    desc: 'Tes kemampuan, kepribadian, dan situasi kerja, dengan strategi per jenis dan jalur latihan di situs ini.',
    body: `
<p>Psikotes kerja biasanya terdiri atas beberapa bagian. Urutannya berbeda-beda, tapi jenisnya mirip.</p>
<div class="table-scroll"><table><thead><tr><th>Jenis</th><th>Contoh</th><th>Strategi</th></tr></thead><tbody>
<tr><td>Kemampuan hitung</td><td>Deret angka, soal cerita, hitung cepat</td><td>Kuasai tabel kali dan persen. Lewati soal yang menghabiskan lebih dari satu menit, kembali bila ada waktu.</td></tr>
<tr><td>Kemampuan verbal</td><td>Sinonim, antonim, analogi</td><td>Perbanyak bacaan. Bila ragu, eliminasi dua pilihan yang jelas salah.</td></tr>
<tr><td>Logika</td><td>Silogisme, urutan, jika-maka</td><td>Gambar diagram atau tabel kecil di kertas coretan.</td></tr>
<tr><td>Ketelitian dan ketahanan</td><td>Koran, Kraepelin, Pauli</td><td>Ritme stabil lebih baik daripada ngebut lalu kendur.</td></tr>
<tr><td>Kepribadian</td><td>Pilihan pernyataan, Enneagram, DISC</td><td>Jawab jujur dan konsisten.</td></tr>
<tr><td>Tes gambar</td><td>Pohon, orang, rumah, Wartegg</td><td>Gambar dengan tenang dan lengkap.</td></tr>
<tr><td>Situasi kerja</td><td>Kasus di kantor atau lapangan</td><td>Pilih tindakan yang jujur, aman, dan bertanggung jawab.</td></tr>
</tbody></table></div>
<h2>Tes kepribadian: jujur, bukan sempurna</h2>
<ul>
<li>Pernyataan yang mirip akan diulang dengan kata berbeda untuk mengecek konsistensi.</li>
<li>Jawaban "paling sempurna" justru mencurigakan. Tidak ada orang tanpa kelemahan.</li>
<li>Jangan menebak profil yang diinginkan. Perusahaan biasanya mencari kecocokan, bukan satu tipe.</li>
<li>Tidur cukup dan makan dulu. Kondisi tubuh memengaruhi hasil lebih besar daripada yang disangka.</li>
</ul>
<h2>Hari tes</h2>
<ul>
<li>Bawa pensil, penghapus, dan alat tulis cadangan. Cek ketentuan di undangan.</li>
<li>Dengarkan instruksi sampai selesai, jangan mulai sebelum aba-aba.</li>
<li>Tes bertingkat waktu: pegang jam dan bagi waktu per bagian.</li>
<li>Jangan membandingkan dengan peserta lain di tengah tes.</li>
</ul>
<h2>Latihan di situs ini</h2>
<ul>
<li><a href="#/paket/psikotes-deret-2">Deret angka dan huruf 2</a> dan <a href="#/paket/psikotes-numerik-2">Soal cerita dan hitungan kerja</a></li>
<li><a href="#/paket/psikotes-logika-2">Logika penalaran 2</a> dan <a href="#/paket/psikotes-verbal-2">Verbal dan bahasa kerja</a></li>
<li><a href="#/paket/psikotes-situasi-kerja">Penilaian situasi kerja</a></li>
</ul>
<p>Tutorial terkait: <a href="#/tutorial/tes-gambar">tes gambar</a>, <a href="#/tutorial/kraepelin">Kraepelin dan Pauli</a>, <a href="#/tutorial/ketelitian">ketelitian</a>, <a href="#/tutorial/wawancara-pertanyaan">wawancara</a>.</p>`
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
    slug: 'toefl-peta', group: 'Bahasa', title: 'Peta belajar TOEFL dari nol',
    desc: 'Urutan belajar dari dasar sampai siap tes, dan paket mana yang dikerjakan dulu.',
    body: `
<p>TOEFL bukan cuma hafalan. Ada tiga hal yang dilatih: tata bahasa, kosakata, dan membaca cepat. Kerjakan berurutan supaya tidak kewalahan.</p>
<h2>Jalur 1: Dasar bahasa Inggris</h2>
<p>Untuk yang masih sering ragu soal <i>to be</i>, tense, dan artikel. Kerjakan <a href="#/latihan/toefl">TOEFL Dasar: Grammar 1, Grammar 2, dan Kosakata sehari-hari</a>. Targetnya benar 80% sebelum lanjut.</p>
<h2>Jalur 2: TOEFL ITP</h2>
<p>ITP adalah tes kertas yang dipakai banyak kampus dan lembaga di Indonesia. Isinya tiga bagian:</p>
<ul><li><b>Listening</b> (50 soal): percakapan pendek, percakapan panjang, lalu talk satu orang.</li><li><b>Structure and Written Expression</b> (40 soal): melengkapi kalimat dan mencari bagian yang salah.</li><li><b>Reading</b> (50 soal): bacaan akademik.</li></ul>
<p>Mulai dari Structure dan Written Expression karena paling bisa dilatih lewat aturan. Lalu Reading. Listening butuh audio dan belum ada di situs ini, jadi latih lewat rekaman bahasa Inggris sendiri.</p>
<h2>Jalur 3: Kosakata akademik</h2>
<p>Kosakata dibaca dari konteks. Kerjakan paket kosakata akademik selang-seling dengan Reading, jangan sekaligus.</p>
<h2>Rencana 4 minggu</h2>
<div class="table-scroll"><table><thead><tr><th>Minggu</th><th>Kerjakan</th></tr></thead><tbody>
<tr><td>1</td><td>Grammar 1 dan 2, Kosakata sehari-hari</td></tr>
<tr><td>2</td><td>Structure dan Structure lanjutan</td></tr>
<tr><td>3</td><td>Written Expression dan Written Expression lanjutan</td></tr>
<tr><td>4</td><td>Reading akademik 1 dan 2, Kosakata akademik 1 dan 2</td></tr>
</tbody></table></div>
<p>Tiap selesai satu paket, baca pembahasan soal yang salah dan catat aturannya. Ulangi paket itu 3 hari kemudian.</p>
<p><a class="btn primary" href="#/latihan/toefl">Mulai latihan TOEFL</a></p>`
  },
  {
    slug: 'toefl-2026', group: 'Bahasa', title: 'Format TOEFL iBT 2026 dan cara membaca skor',
    desc: 'Jenis soal tiap bagian, lama tes, tabel band 1–6 ke 0–30, dan latihan yang tersedia di sini.',
    body: `
<p>Tes iBT versi baru berlangsung sekitar 1 jam 23 sampai 29 menit. Reading dan Listening bersifat adaptif: soal tahap kedua menyesuaikan hasil tahap pertama. Writing dan Speaking tidak adaptif. Rincian bisa direvisi ETS, jadi cek <a href="https://www.in.ets.org/toefl/test-takers/ibt/upcoming-updates-jan-2026.html" rel="noopener">halaman resmi ETS</a>.</p>
<h2>Isi tiap bagian</h2>
<table><thead><tr><th>Bagian</th><th>Jenis tugas</th><th>Latihan di sini</th></tr></thead><tbody>
<tr><td>Reading</td><td>Complete the Words, Read in Daily Life, Read an Academic Passage</td><td><a href="#/paket/toefl-ibt-complete-words">Complete the Words</a>, <a href="#/paket/toefl-ibt-read-daily-life">Daily Life</a>, <a href="#/paket/toefl-reading">bacaan akademik</a></td></tr>
<tr><td>Listening</td><td>Listen and Choose a Response, Conversation, Announcement, Academic Talk</td><td><a href="#/paket/toefl-ibt-listen-response">Response</a>, <a href="#/paket/toefl-ibt-listen-conversation">Conversation</a>, <a href="#/paket/toefl-ibt-listen-announcement">Announcement</a>, <a href="#/paket/toefl-ibt-listen-talk">Talk</a></td></tr>
<tr><td>Writing</td><td>Build a Sentence, Write an Email, Write for an Academic Discussion (sekitar 23 menit)</td><td><a href="#/paket/toefl-ibt-build-sentence">Build a Sentence</a>, <a href="#/toefl/menulis">Email dan Discussion</a></td></tr>
<tr><td>Speaking</td><td>Listen and Repeat (7 kalimat), Take an Interview (4 pertanyaan), sekitar 8 menit</td><td><a href="#/toefl/bicara">Latihan Speaking</a></td></tr></tbody></table>
<h2>Membaca skor</h2>
<p>Skor bagian dan total memakai band 1 sampai 6 dalam kelipatan 0,5. Skor total adalah rata-rata empat bagian yang dibulatkan ke 0,5. Band 5 di bagian mana pun setara level C1.</p>
<table><thead><tr><th>Band</th><th>Reading</th><th>Listening</th><th>Writing</th><th>Speaking</th><th>Padanan 0–120</th></tr></thead><tbody>
<tr><td>6</td><td>29–30</td><td>28–30</td><td>29–30</td><td>28–30</td><td>114+</td></tr><tr><td>5</td><td>24–26</td><td>22–25</td><td>24–26</td><td>25–26</td><td>95+</td></tr><tr><td>4</td><td>18–21</td><td>17–19</td><td>17–20</td><td>20–22</td><td>72+</td></tr><tr><td>3</td><td>6–11</td><td>9–12</td><td>13–14</td><td>16–17</td><td>44+</td></tr></tbody></table>
<p>Tabel lengkap (semua band setengah) dipakai di <a href="#/toefl/skor">kalkulator perkiraan skor</a>.</p>
<h2>Tips per tugas</h2>
<ul><li><b>Complete the Words:</b> baca seluruh kalimat dulu, tebak kata dari konteks, lalu cek ejaan.</li><li><b>Listen and Choose a Response:</b> pilih jawaban yang menanggapi maksud pembicara, bukan yang mengulang kata-katanya.</li><li><b>Build a Sentence:</b> cari kata kerja dan subjeknya dulu, lalu susun sisanya.</li><li><b>Email:</b> jawab semua poin tugas, buka dengan salam, tutup dengan permintaan atau terima kasih.</li><li><b>Academic Discussion:</b> ambil posisi jelas, tanggapi satu pendapat teman, tambah satu alasan atau contoh sendiri.</li><li><b>Listen and Repeat:</b> ulangi seluruh kalimat dengan urutan yang sama, jangan berhenti di tengah.</li><li><b>Interview:</b> jawab langsung di kalimat pertama, lalu beri alasan dan contoh.</li></ul>
<p class="note">Soal di situs ini orisinal buatan kami, bukan soal ETS. Suara Listening berasal dari suara bawaan perangkatmu, jadi aksennya bisa berbeda dari tes asli.</p>
<p><a class="btn" href="#/toefl/skor">Hitung skor</a> <a class="btn primary" href="#/latihan/toefl">Latihan TOEFL</a></p>`
  },
  {
    slug: 'toefl-ibt', group: 'Bahasa', title: 'TOEFL iBT: bedanya dan cara daftar',
    desc: 'Beda iBT dengan ITP, perubahan format Januari 2026, dan hal yang perlu disiapkan saat mendaftar.',
    body: `
<h2>iBT dan ITP beda</h2>
<ul><li><b>iBT</b> (Internet-based Test) dilaksanakan resmi oleh ETS di pusat tes. Dipakai untuk daftar kuliah dan beasiswa luar negeri.</li><li><b>ITP</b> (Institutional Testing Program) diselenggarakan institusi, biasanya kampus, dan hasilnya umumnya berlaku untuk keperluan institusi itu.</li></ul>
<p>Cek dulu ke kampus atau pemberi beasiswa mana yang mereka terima.</p>
<h2>Perubahan iBT mulai 21 Januari 2026</h2>
<ul><li>Format baru berlaku di seluruh dunia mulai 21 Januari 2026.</li><li>Tes memakai teknologi adaptif yang menyesuaikan tingkat kemampuanmu saat mengerjakan.</li><li>Topiknya lebih modern, misalnya cuplikan majalah dan situs, serta percakapan sehari-hari di kampus.</li><li>Skor memakai skala 1 sampai 6 yang selaras dengan CEFR. ETS menyebut hasil yang sebanding dengan skala 0 sampai 120 tetap disediakan selama dua tahun.</li></ul>
<p>Detail jenis soal per bagian dan lama tes bisa berubah, jadi lihat halaman resmi ETS sebelum belajar dari buku lama. Banyak buku persiapan dari 2009 sampai 2014 masih berguna untuk melatih dasar, tetapi bentuk soalnya bukan format iBT yang sekarang.</p>
<h2>Saat mendaftar</h2>
<ul><li>Nama di profil harus sama persis dengan nama di dokumen identitas yang dibawa ke tempat tes.</li><li>Daftar jauh hari supaya dapat jadwal dan lokasi yang kamu mau. Panduan resmi lama menyarankan sekitar empat bulan sebelumnya.</li><li>Siapkan data penerima skor (kampus tujuan) dan cara pembayaran sebelum mulai mengisi.</li><li>Jangan klik tombol pembayaran dua kali.</li></ul>
<p>Panduan pendaftaran yang kami pakai sebagai acuan terbit tahun 2007, jadi langkah dan biayanya mungkin sudah berbeda. Daftar dan cek biaya hanya lewat situs resmi ETS.</p>
<p><a class="btn" href="#/tutorial/toefl-peta">Peta belajar</a> <a class="btn primary" href="#/latihan/toefl">Latihan TOEFL</a></p>`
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
