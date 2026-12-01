# Menyalakan papan peringkat

GitHub Pages hanya bisa menampilkan, tidak bisa menerima data. Jadi dipakai satu Cloudflare Worker kecil (gratis) sebagai penerima. Worker menulis skor ke cabang `skor` di repo ini, jadi setiap skor tercatat sebagai commit di GitHub kamu dan situs tidak ikut ter-deploy ulang.

## Langkah (sekitar 10 menit)

1. Buat token GitHub: GitHub > Settings > Developer settings > Personal access tokens > Fine-grained tokens > Generate new token.
   - Repository access: Only select repositories > `AIFesta-LearnHub`.
   - Permissions > Repository permissions > Contents: Read and write.
   - Salin tokennya (muncul sekali).
2. Buka https://dash.cloudflare.com > Workers & Pages > Create > Create Worker. Beri nama `aifesta-skor`, klik Deploy.
3. Klik Edit code, hapus isinya, tempel seluruh isi `worker/skor.js`, klik Deploy.
4. Settings > Variables and Secrets > Add: Type **Secret**, nama `GITHUB_TOKEN`, isi token dari langkah 1. Deploy.
5. Salin alamat Worker (misal `https://aifesta-skor.namamu.workers.dev`) dan kirim ke Claude, atau isi sendiri `SKOR_URL` di `js/config.js`, lalu push.

Kalau repo atau domain situsmu berbeda, tambahkan variabel `REPO` (`pemilik/nama-repo`) dan `ORIGIN` (misal `https://rdsptwn.github.io`).

## Perlu diketahui

- Kunci jawaban ada di berkas JSON publik, jadi papan peringkat ini bukan anti-curang. Nilai dan waktu dikirim dari browser peserta; Worker hanya memeriksa format dan batas wajar.
- Nama dan asal yang diisi peserta terlihat publik di repo.
- Batas 1000 catatan per paket; yang nilainya paling rendah dibuang.
