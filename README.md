# AIFesta LearnHub

Situs latihan soal interaktif dari TK sampai kuliah, psikotes, BUMN, CPNS, TOEFL, dan tes ke luar negeri, ditambah pembuat CV ATS (PDF dan Word), simulator Kraepelin, dan tutorial. Bagian dari CV AIFesta DigitalHub.

HTML, CSS, dan JavaScript biasa. Tanpa build, tanpa server, tanpa akun. Riwayat latihan dan isian CV disimpan di browser pengguna.

## Menyalakan GitHub Pages

1. Buka repo di GitHub, lalu **Settings → Pages**.
2. Di **Build and deployment**, pilih **Deploy from a branch**.
3. Pilih branch **main**, folder **/ (root)**, lalu **Save**.
4. Tunggu beberapa menit. Alamat situsnya muncul di halaman itu.

## Menjalankan di komputer

```sh
python3 -m http.server 8000
```

Buka `http://localhost:8000`. Membuka `index.html` langsung dari folder tidak jalan karena browser memblokir pemuatan data.

## Menambah soal

1. Buat `data/<id-paket>.json`.
2. Tambahkan `"<id-paket>"` ke `data/index.json`.
3. Jalankan `node tools/check.mjs` untuk memeriksa kunci, gambar, dan format.

```json
{
  "id": "contoh-paket",
  "title": "Contoh paket",
  "category": "psikotes",
  "desc": "Satu kalimat tentang isi paket.",
  "minutes": 10,
  "source": "Asal soal",
  "questions": [
    { "q": "2 + 3 = ...", "o": ["4", "5", "6"], "a": 1, "e": "2 ditambah 3 sama dengan 5." },
    { "q": "Pilih dua bilangan genap.", "o": ["2", "3", "4"], "a": [0, 2] },
    { "q": "Lanjutkan: 3, 6, 9, ...", "a": "12" }
  ]
}
```

| Kolom | Arti |
|---|---|
| `category` | `sekolah`, `psikotes`, `bumn`, `cpns`, `toefl`, atau `luar` |
| `level` | wajib untuk `sekolah`: `TK`, `SD`, `SMP`, `SMA`, `SMK`, `SMA/SMK`, `Kuliah` |
| `kelas` | wajib untuk SD sampai SMK: daftar kelas, misalnya `[4]` atau `[10, 11, 12]`; paket TK boleh `[1]` supaya ikut tampil di SD kelas 1 |
| `materi` | kartu "Pelajari dulu": daftar `{ "t": "judul", "ar": "teks Arab", "latin": "bacaan", "arti": "arti", "ref": "sumber" }`; `t` wajib, ditambah `ar`, `arti`, atau `img` |
| `baca` | per soal: kalimat yang dibacakan di mode anak, kalau teks soalnya tidak enak dibaca suara perangkat |
| `q` | teks soal |
| `o` | pilihan jawaban |
| `a` | indeks jawaban mulai dari 0; daftar indeks untuk pilih beberapa; teks untuk isian |
| `e` | pembahasan |
| `n` | catatan editor |
| `p` | teks bacaan |
| `sec` | nama bagian, dipakai di tabel nilai |
| `img` | path gambar, misalnya `img/soal/nama.webp` |
| `s` | bobot poin tiap pilihan (gaya TKP) |

## Isi folder

| Path | Isi |
|---|---|
| `js/app.js` | beranda, katalog, kuis, hasil, riwayat |
| `js/score.js` | penilaian jawaban |
| `js/anak.js`, `js/soal-anak.js` | taman bermain TK dan SD, pembuat soal permainan |
| `js/lembar.js` | aktivitas bergambar TK dan kelas 1 (tarik garis, pilih, tandai, mewarnai, menebalkan, susun, cari kata) |
| `data/aktivitas.json`, `img/tk/`, `img/anak/` | isi dan gambar aktivitas bergambar |
| `js/mascot.js` | maskot Festi si Kancil (SVG) |
| `js/suara.js`, `js/rekam.js`, `js/olah-suara.js` | suara Festi dan studio rekaman |
| `audio/` | rekaman suara asli dan `daftar.json` |
| `tools/olah_audio.py` | membersihkan rekaman |
| `tools/dubbing.mjs` | daftar naskah suara dan dubbing lewat VoiceStudio |
| `js/cv.js`, `js/docx.js` | pembuat CV dan ekspor Word |
| `js/kraepelin.js` | simulator Kraepelin |
| `js/tutorial.js` | isi tutorial |
| `data/` | bank soal |
| `KOREKSI.md` | soal sumber yang dibuang atau diperbaiki |

## Catatan

Soal di sini untuk latihan, bukan soal resmi. Sebagian disadur dari berkas latihan pihak lain; pastikan kamu punya hak memakainya sebelum situs disebarluaskan.

## Aktivitas bergambar

Semua isinya ada di `data/aktivitas.json`, dikelompokkan per topik. Topik punya `id`, `judul`, `paket` (id paket soal yang menautkan ke topik ini), `kegiatan`, dan opsional `lambang` (teks Arab untuk ubin topik yang tidak punya gambar). Tiap kegiatan punya `jenis`:

| `jenis` | Isi yang dibutuhkan |
|---|---|
| `pilih` | `soal`: `q`, `say` (dibacakan), `o`, `a`, opsional `gambar`, `alt`, `tanda` (misalnya `+ ٢`) |
| `cocok` | `pasangan` (diacak per papan, ditambah `pasang` dan `ronde`) atau `set` (papan tetap). Tiap sisi `a` dan `b` punya `t`, `img`, atau `ar`; gambar wajib punya `t` atau `alt` |
| `tandai` | `soal`: `q`, `say`, `benda` berisi `{ "t", "img", "ya" }`; anak menyentuh semua yang `ya` |
| `susun` | `soal`: `slot` (jawaban lengkap), `kosong` (indeks yang harus diisi), `chip` (pilihan). Isi boleh path gambar (beri `nama`), `rtl` untuk huruf Arab, `baris` untuk susunan ke bawah |
| `warna` | `soal`: `target` dan `tokoh` berisi gambar serta topeng PNG bagian yang diwarnai |
| `lukis` | `mode` `warnai` atau `tebalkan`; `soal`: `angka` atau `nama`, `img`, dan `topeng` untuk mewarnai. `apa` mengganti sebutan "angka"; `bebas` untuk mewarnai gambar tanpa harus penuh |
| `cari` | `soal`: `grid` huruf, `kata`, dan opsional `apa` |

`ambil` membatasi jumlah soal yang diacak tiap main. Setelah mengubahnya, jalankan `node tools/check.mjs`.

## Suara Festi

Rekaman suara ada di `audio/`. Kalimat taman bermain yang belum punya rekaman, juga hitungan acak di Jago Hitung, memakai suara bawaan perangkat. `node tools/check.mjs` menampilkan berapa yang belum.

Menambah atau mengganti rekaman:

1. Buka `#/rekam` di situs (tautannya ada di bawah halaman Bermain).
2. Rekam di tempat sepi, tunggu sekitar satu detik setelah menekan Rekam, lalu bicara.
3. Untuk hasil terbaik, pilih gaya **Asli**, unduh zip, ekstrak, lalu olah:
   `python3 tools/olah_audio.py folder_hasil_ekstrak audio --nada 1.18` (butuh numpy, scipy, ffmpeg). Angka nada: 1 asli, 1.18 imut, 1.35 kartun.
4. Tanpa diolah juga bisa: unggah isi zip ke folder `audio/`, termasuk `daftar.json`. File wav baru didahulukan daripada mp3 lama.

Kalau teks soal atau permainan diubah, kalimat yang berubah perlu direkam ulang.

### Daftar naskah untuk pengisi suara

`node tools/dubbing.mjs --csv naskah.csv` menulis semua kalimat taman bermain beserta nama filenya (bisa dibuka di Excel). Simpan hasil rekaman sebagai mp3 dengan nama itu di `audio/`, lalu tambahkan namanya ke `audio/daftar.json`.

### Dubbing dengan VoiceStudio

Jalan di komputer sendiri, butuh Node 18 ke atas, ffmpeg, dan [VoiceStudio](https://github.com/debpalash/VoiceStudio).

#### Windows tanpa GPU NVIDIA: Supertonic-3

[Supertonic-3](https://huggingface.co/Supertone/supertonic-3) jalan di CPU dan mendukung bahasa Indonesia. Suaranya suara bawaan orang dewasa (F3, F4, F5) yang dinaikkan nadanya supaya lebih muda, jadi dengarkan dulu contohnya.

1. Pasang Node (`winget install OpenJS.NodeJS.LTS`), ffmpeg (`winget install Gyan.FFmpeg`), dan VoiceStudio dari halaman rilisnya.
2. Di VoiceStudio buka **Model Catalogue**, **Install** Supertonic-3, lalu setujui lisensinya. Unduhan model sekitar 400 MB pada pemakaian pertama.
3. Unduh atau clone repo ini, lalu klik dua kali `dubbing.bat` selagi VoiceStudio terbuka. Pilih 1 untuk contoh suara, 2 untuk tes, 3 untuk memproses semua.

Lisensi modelnya [OpenRAIL-M](https://huggingface.co/Supertone/supertonic-3/blob/main/LICENSE): hasil suara wajib diberi keterangan buatan mesin. Skrip menaruh penanda `audio/suara-ai.txt` dan situs menampilkan keterangannya di bagian bawah halaman.

Untuk mengunggah hasilnya pakai GitHub Desktop atau git. Unggah lewat web GitHub dibatasi 100 file sekali kirim.

#### Komputer dengan GPU: VoxCPM2

Mesin yang disarankan VoxCPM2: mendukung bahasa Indonesia, bisa membuat suara dari deskripsi, lisensi Apache-2.0. Di komputer tanpa GPU yang cocok, satu kalimat bisa makan waktu bermenit-menit.

1. Di VoiceStudio buka **Model Catalogue**, pasang VoxCPM2, lalu pilih **Use**.
2. Buat contoh suara: `node tools/dubbing.mjs --contoh "cheerful Indonesian little girl, about seven years old, warm and clear voice"`. Dengarkan tiga file di `contoh-suara/`; ubah deskripsinya kalau belum cocok.
3. Di VoiceStudio, kloning suara dari contoh terbaik (transkripnya: "Halo teman-teman, aku Festi si Kancil. Ayo kita belajar sambil bermain!") dan simpan dengan nama `Festi`. Kloning dari rekaman orang asli hanya dengan izinnya (untuk anak, izin orang tua).
4. Coba dulu: `node tools/dubbing.mjs --suara Festi --batas 20 --grup "Aktivitas: Angka"`. Dengarkan hasilnya di `audio/`.
5. Lanjutkan: `node tools/dubbing.mjs --suara Festi`. Boleh dihentikan kapan saja, yang sudah jadi tidak diulang. Tambahkan `--semua` kalau rekaman lama juga mau diganti supaya suaranya seragam.

Dengan mesin apa pun, periksa dengan telinga bacaan doa, nama huruf hijaiyah, dan soal hitungan sebelum diunggah.
