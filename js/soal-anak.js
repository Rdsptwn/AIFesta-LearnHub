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
