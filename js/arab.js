// Tandai teks Arab supaya memakai huruf Arab yang besar. Panggil setelah teks di-escape.
// Tiap bilangan dibungkus sendiri (ltr), kalau digabung "٥ − ٢" bisa tampil terbalik.
const ARAB = /([٠-٩]+)|[ء-ٰٟ-ۿ](?:[ء-ٰٟ-ۿ، ]*[ء-ٰٟ-ۿ])?/g;
export const arab = html => html.replace(ARAB, (teks, angka) => `<span lang="ar" dir="${angka ? 'ltr' : 'rtl'}">${teks}</span>`);
