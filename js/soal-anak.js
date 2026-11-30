// Pembuat soal permainan anak. Tanpa DOM, supaya bisa dites dengan node.
const int = (rand, min, max) => min + Math.floor(rand() * (max - min + 1));
const mix = (rand, list) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (rand, list) => list[Math.floor(rand() * list.length)];

export const BENDA = [['🍎', 'apel'], ['🐟', 'ikan'], ['⭐', 'bintang'], ['🎈', 'balon'], ['🐥', 'anak ayam'], ['🍓', 'stroberi'], ['🚗', 'mobil'], ['🌸', 'bunga']];
export const KATA = [['🍎', 'APEL'], ['⚽', 'BOLA'], ['🐑', 'DOMBA'], ['🐘', 'GAJAH'], ['🐟', 'IKAN'], ['🍊', 'JERUK'], ['🐱', 'KUCING'], ['🚗', 'MOBIL'], ['🍌', 'PISANG'], ['🏠', 'RUMAH'], ['🐄', 'SAPI'], ['🎩', 'TOPI'], ['🐍', 'ULAR'], ['🥕', 'WORTEL']];

export const tanyaHitung = name => `Ada berapa ${name}? Sentuh satu-satu.`;
export const tanyaHuruf = word => `${word.toLowerCase()}. Huruf pertamanya apa?`;

// angka pilihan: jawaban benar ditambah tetangga terdekat, tidak ada yang negatif
function numbers(rand, answer, count) {
  const set = new Set([answer]);
  while (set.size < count) {
    const n = answer + int(rand, -4, 4);
    if (n >= 0) set.add(n);
  }
  return mix(rand, [...set]);
}
const round = (prompt, say, options, correct, extra = {}) => ({ prompt, say, options: options.map(String), answer: options.map(String).indexOf(String(correct)), ...extra });

export const GENERATORS = {
  hitung(rand = Math.random) {
    const [icon, name] = pick(rand, BENDA), n = int(rand, 1, 9);
    const prompt = tanyaHitung(name);
    return round(prompt, prompt, numbers(rand, n, 3), n, { icon, count: n });
  },
  huruf(rand = Math.random) {
    const [icon, word] = pick(rand, KATA), first = word[0];
    const others = mix(rand, 'ABDGIJKMPRSTUW'.split('').filter(c => c !== first)).slice(0, 2);
    return round('Huruf apa yang hilang?', tanyaHuruf(word), mix(rand, [first, ...others]), first, { icon, blank: '_' + word.slice(1) });
  },
  hitungcepat(rand = Math.random) {
    const op = pick(rand, ['+', '−', '×']);
    let a = int(rand, 3, 40), b = int(rand, 2, 30);
    if (op === '−' && b > a) [a, b] = [b, a];
    if (op === '×') { a = int(rand, 2, 10); b = int(rand, 2, 10); }
    const n = op === '+' ? a + b : op === '−' ? a - b : a * b;
    const words = { '+': 'ditambah', '−': 'dikurangi', '×': 'dikali' };
    return round(`${a} ${op} ${b} = ?`, `${a} ${words[op]} ${b} sama dengan berapa?`, numbers(rand, n, 4), n, { a, b, op });
  }
};

export const memoryDeck = (rand = Math.random, pairs = 6) => mix(rand, mix(rand, BENDA).slice(0, pairs).flatMap(x => [x, x]));

// mewarnai dan menebalkan: tandai titik sasaran di sekitar jari; hasilnya true kalau jari masih di jalur
export function sapu(sasaran, kena, [x, y], r) {
  let dekat = false;
  sasaran.forEach(([sx, sy], i) => { if ((sx - x) ** 2 + (sy - y) ** 2 <= r * r) { kena[i] = 1; dekat = true; } });
  return dekat;
}

// cari kata: huruf dari kotak a ke kotak b ([baris, kolom]) kalau segaris, kalau tidak string kosong
export function garisHuruf(grid, a, b) {
  const db = b[0] - a[0], dk = b[1] - a[1], n = Math.max(Math.abs(db), Math.abs(dk));
  if (db && dk && Math.abs(db) !== Math.abs(dk)) return { huruf: '', kotak: [] };
  const kotak = Array.from({ length: n + 1 }, (_, i) => [a[0] + Math.sign(db) * i, a[1] + Math.sign(dk) * i]);
  return { huruf: kotak.map(([r, c]) => grid[r][c]).join(''), kotak };
}

// tarik garis: ambil beberapa pasangan per papan; teks atau makna yang mirip tidak boleh sepapan
export function bagiPapan(pool, pasang, ronde, rand = Math.random) {
  let sisa = mix(rand, pool);
  const mirip = (x, y) => x.b.t === y.b.t || [...(x.mirip || '')].some(c => (y.mirip || '').includes(c));
  return Array.from({ length: ronde }, () => {
    const papan = [];
    for (const p of sisa) if (papan.length < pasang && !papan.some(q => mirip(p, q))) papan.push(p);
    sisa = sisa.filter(p => !papan.includes(p));
    return papan;
  }).filter(p => p.length > 1);
}
export const acakUrutan = (list, rand = Math.random) => mix(rand, list);
