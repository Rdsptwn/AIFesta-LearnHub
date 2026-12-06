# Membuat suara untuk AIFesta LearnHub

Situs memutar `suara/<bahasa>/<suara>/<kunci>.mp3` kalau ada, dan jatuh ke suara bawaan perangkat kalau tidak ada.
Tiga suara: `guru_w` (perempuan dewasa, tenang seperti guru les), `guru_p` (laki-laki dewasa, tenang), `remaja` (remaja ceria).
Bahasa: `ja` (306 teks) dan `en` (260 teks), jadi 566 teks x 3 suara = 1698 berkas pendek.

## Langkah (di komputer yang menjalankan VoiceStudio)
1. Jalankan VoiceStudio (alamat bawaan http://localhost:3900). Pastikan sudah ada model untuk Jepang dan Inggris.
2. `python3 buat_suara.py --daftar` untuk melihat id suara. Pilih 3 suara untuk Jepang dan 3 untuk Inggris. Kalau VoiceStudio bisa merancang suara (voice design), buat yang "guru: tenang, jelas, pelan" dan "remaja: ceria, bersemangat".
3. Isi id suara di `suara.json`.
4. Coba satu dulu dan dengarkan: `python3 buat_suara.py --coba ja guru_w` (file ada di `suara/ja/guru_w/coba.mp3`). Ulangi untuk `guru_p` dan `remaja`, serta `en`.
5. Kalau sudah cocok: `python3 buat_suara.py`. Proses bisa dihentikan dan dilanjutkan, berkas yang sudah ada dilewati. Di akhir terbentuk `suara/index.json`.
6. Kirim folder `suara/` (zip) ke Claude, atau taruh di repo pribadi lalu kabari namanya.

Catatan: kunci berkas adalah FNV-1a dari teks, jadi kalau teks soal berubah, jalankan `python3 tools/suara/buat_manifest.py` (dari folder repo) lalu `buat_suara.py` lagi; hanya teks baru yang dibuat.
Satu huruf kana yang dibaca sendirian kadang terdengar aneh pada model TTS tertentu (misalnya は, を). Dengarkan contohnya sebelum membuat semuanya.
