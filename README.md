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

Rekaman suara asli ada di `audio/`. Kalimat yang belum punya rekaman (misalnya hitungan acak di Jago Hitung dan soal SD) memakai suara bawaan perangkat.

Menambah atau mengganti rekaman:

1. Buka `#/rekam` di situs (tautannya ada di bawah halaman Bermain).
2. Rekam di tempat sepi, tunggu sekitar satu detik setelah menekan Rekam, lalu bicara.
3. Untuk hasil terbaik, pilih gaya **Asli**, unduh zip, ekstrak, lalu olah:
   `python3 tools/olah_audio.py folder_hasil_ekstrak audio --nada 1.18` (butuh numpy, scipy, ffmpeg). Angka nada: 1 asli, 1.18 imut, 1.35 kartun.
4. Tanpa diolah juga bisa: unggah isi zip ke folder `audio/`, termasuk `daftar.json`. File wav baru didahulukan daripada mp3 lama.

Kalau teks soal TK atau permainan diubah, kalimat yang berubah perlu direkam ulang.
