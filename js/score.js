// Penilaian jawaban. Dipakai app.js dan tools/check.mjs.
const clean = s => String(s).trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f]/g, '').replace(/\s+/g, '').replace(/:/g, '.');

export function isAnswered(q, v) {
  if (Array.isArray(q.a)) return Array.isArray(v) && v.length === q.a.length;
  if (typeof q.a === 'string') return typeof v === 'string' && v.trim() !== '';
  return Number.isInteger(v);
}

export function isCorrect(q, v) {
  if (!isAnswered(q, v)) return false;
  if (Array.isArray(q.a)) return [...v].sort().join() === [...q.a].sort().join();
  if (typeof q.a === 'string') {
    // dua angka berurutan: terima "21, 24", "21 24", atau "21 dan 24"
    if (/^-?\d+,-?\d+$/.test(q.a)) return (v.match(/-?\d+/g) || []).join() === q.a;
    return clean(v) === clean(q.a);
  }
  return v === q.a;
}

export const points = (q, v) => q.s ? (Number.isInteger(v) ? q.s[v] : 0) : (isCorrect(q, v) ? (q.per || 1) : 0);
export const maxPoints = q => q.s ? Math.max(...q.s) : (q.per || 1);

// Ambang batas SKD diskalakan ke jumlah soal simulasi.
export const scaledTarget = (pg, officialMax, simMax) => Math.ceil(pg / officialMax * simMax);

// Soal paket gabungan: kalau bagian punya `n`, ambil n soal berjarak rata (tetap sama untuk semua orang, urutan bank tetap).
export const pick = (n, len) => Array.from({ length: n }, (_, i) => Math.floor(i * len / n));
export const comboIdx = (c, len) => c.n ? pick(Math.min(c.n, len), len) : pick(len, len);
