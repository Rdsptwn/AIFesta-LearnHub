// Taman bermain TK dan SD: tombol besar, suara, bintang, dan maskot.
import { esc, teks, materiHtml, store } from './app.js';
import { mascot } from './mascot.js';
import { GENERATORS, memoryDeck } from './soal-anak.js';
import { ucap, diam, bacaSoal, soalAnak, PUJIAN, SEMANGAT, SELESAI } from './suara.js';

export const GAMES = [
  { id: 'hitung', title: 'Hitung Yuk', level: 'TK', icon: '🍎', desc: 'Sentuh dan hitung bendanya', speak: true },
  { id: 'huruf', title: 'Tebak Huruf', level: 'TK', icon: '🔤', desc: 'Cari huruf pertama', speak: true },
  { id: 'pasangan', title: 'Cari Pasangan', level: 'TK dan SD', icon: '🃏', desc: 'Buka kartu, ingat letaknya' },
  { id: 'hitungcepat', title: 'Jago Hitung', level: 'SD', icon: '✖️', desc: 'Tambah, kurang, dan kali' }
];
export const gameTiles = (lv = '') => `<ul class="games">${GAMES.filter(g => !lv || g.level.includes(lv)).map(g => `<li><a href="#/bermain/${g.id}" class="game g-${g.id}"><span aria-hidden="true">${g.icon}</span><b>${g.title}</b><small>${g.level} · ${g.desc}</small></a></li>`).join('')}</ul>`;

const ROUNDS = 8;
const muted = () => store.get('ah-mute', false);
let audio, memoryTimer;

export function tone(notes) {
  if (muted()) return;
  try {
    audio ||= new AudioContext();
    audio.resume();
    notes.forEach((freq, i) => {
      const osc = audio.createOscillator(), gain = audio.createGain(), at = audio.currentTime + i * .11;
      osc.type = 'triangle';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(.1, at);
      gain.gain.exponentialRampToValueAtTime(.001, at + .2);
      osc.connect(gain).connect(audio.destination);
      osc.start(at);
      osc.stop(at + .22);
    });
  } catch { /* perangkat tanpa audio */ }
}
export const say = text => { if (!muted()) ucap(String(text)); };
export const acak = list => list[Math.floor(Math.random() * list.length)];
const namaPaket = b => b.level !== 'TK' && b.kelas?.length === 1 ? `Kelas ${b.kelas[0]}` : b.id === 'sd-dasar' ? 'Matematika, IPA, B. Indonesia' : b.title.replace(/^[^:]+: (.)/, (_, c) => c.toUpperCase());
export function confetti(host) {
  const box = document.createElement('div');
  box.className = 'confetti';
  box.setAttribute('aria-hidden', 'true');
  const colors = ['#ff6b57', '#ffc233', '#2fd1c8', '#7d6bff', '#4fd68c'];
  box.innerHTML = Array.from({ length: 28 }, (_, i) => `<i style="--x:${Math.random() * 100}%;--d:${Math.random() * .35}s;--r:${Math.random() * 720 - 360}deg;background:${colors[i % 5]}"></i>`).join('');
  host.append(box);
  setTimeout(() => box.remove(), 1600);
}

export function shell(main, title, back) {
  main.innerHTML = `<section class="wrap narrow kids">
    <div class="kid-bar"><a class="back" href="${back}">← Kembali</a><button type="button" class="btn small" id="mute"></button></div>
    <h1>${esc(title)}</h1>
    <div id="stage"></div></section>`;
  const mute = main.querySelector('#mute');
  const label = () => { mute.textContent = muted() ? 'Suara: mati' : 'Suara: nyala'; };
  mute.onclick = () => { store.set('ah-mute', !muted()); if (muted()) diam(); label(); };
  label();
  return main.querySelector('#stage');
}
export const buddy = (mood, text) => `<div class="buddy">${mascot(mood, mood === 'senang' ? 'jump' : 'bob')}<p class="bubble" role="status">${text}</p></div>`;

export function finishScreen(stage, key, stars, max, note, again) {
  const best = store.get('ah-stars', {});
  if (!(best[key] >= stars)) store.set('ah-stars', { ...best, [key]: stars });
  const line = stars === max ? SELESAI.penuh : SELESAI.biasa;
  stage.innerHTML = `<div class="card kid-done">${buddy(stars >= max / 2 ? 'senang' : 'hai', line)}
    <p class="stars" aria-label="${stars} dari ${max} bintang">${'<span class="on">★</span>'.repeat(stars)}${'<span>★</span>'.repeat(max - stars)}</p>
    <p class="lead">${note}</p>
    <div class="row"><button type="button" class="btn primary big" id="again">Main lagi</button><a class="btn big" href="#/bermain">Permainan lain</a></div></div>`;
  confetti(stage);
  tone([523, 659, 784, 1047]);
  say(line);
  stage.querySelector('#again').onclick = again;
}

// permainan pilih jawaban; salah boleh dicoba lagi, bintang hanya untuk tebakan pertama
export function rounds(stage, key, list, autoSpeak) {
  let k = 0, stars = 0;
  const show = () => {
    const r = list[k];
    let missed = false;
    const picture = r.art ? r.art : r.count ? `<div class="things">${Array.from({ length: r.count }, () => `<button type="button" class="thing" aria-label="benda">${r.icon}</button>`).join('')}</div>`
      : r.blank ? `<p class="word"><span aria-hidden="true">${r.icon}</span> ${r.blank.split('').join(' ')}</p>` : '';
    stage.innerHTML = `<p class="meta">Soal ${k + 1} dari ${list.length} · ★ ${stars}</p>
      <div class="bar"><span style="width:${k / list.length * 100}%"></span></div>
      <div class="card kid-q"><p class="kid-prompt">${teks(r.prompt)}</p>
        <button type="button" class="btn small" id="hear">Dengarkan soal</button>
        ${picture}
        <div class="choices ${r.options.some(o => o.length > 4) ? 'long' : ''}">${r.options.map((o, i) => `<button type="button" class="choice c${i % 4}" data-i="${i}">${teks(o)}</button>`).join('')}</div></div>
      <div id="fb">${buddy('hai', 'Pilih jawabanmu ya.')}</div>`;
    stage.querySelector('#hear').onclick = () => say(r.say);
    if (autoSpeak) say(r.say);
    let counted = 0;
    stage.querySelectorAll('.thing').forEach(t => {
      t.onclick = () => { if (t.dataset.n) return say(t.dataset.n); t.dataset.n = ++counted; tone([440 + counted * 40]); say(counted); };
    });
    stage.querySelector('.choices').onclick = e => {
      const b = e.target.closest('.choice');
      if (!b || b.disabled) return;
      const fb = stage.querySelector('#fb');
      if (+b.dataset.i !== r.answer) {
        missed = true;
        b.disabled = true;
        b.classList.add('no');
        tone([300, 240]);
        const line = acak(SEMANGAT);
        fb.innerHTML = buddy('coba', line);
        say(line);
        return;
      }
      if (!missed) stars++;
      stage.querySelectorAll('.choice').forEach(c => { c.disabled = true; });
      b.classList.add('yes');
      confetti(stage);
      tone([523, 659, 784]);
      const line = acak(PUJIAN);
      say(line);
      fb.innerHTML = `${buddy('senang', `${line} ${r.explain ? teks(r.explain) : ''}`)}<button type="button" class="btn primary big" id="next">${k < list.length - 1 ? 'Lanjut' : 'Lihat bintangku'}</button>`;
      const next = fb.querySelector('#next');
      next.onclick = () => ++k < list.length ? show() : finishScreen(stage, key, stars, list.length, `${stars} dari ${list.length} soal langsung benar.`, () => { k = 0; stars = 0; show(); });
      next.focus();
    };
  };
  show();
}

function memory(stage) {
  const deck = memoryDeck();
  let open = [], found = 0, moves = 0;
  stage.innerHTML = `<p class="meta" id="moves">Langkah: 0</p>
    <div class="memory">${deck.map((_, i) => `<button type="button" data-i="${i}" aria-label="Kartu ${i + 1}, tertutup">?</button>`).join('')}</div>
    <div id="fb">${buddy('mikir', 'Buka dua kartu yang gambarnya sama.')}</div>`;
  const cards = [...stage.querySelectorAll('.memory button')];
  const face = (i, up) => {
    cards[i].classList.toggle('up', up);
    cards[i].textContent = up ? deck[i][0] : '?';
    cards[i].setAttribute('aria-label', `Kartu ${i + 1}, ${up ? deck[i][1] : 'tertutup'}`);
  };
  stage.querySelector('.memory').onclick = e => {
    const b = e.target.closest('button');
    if (!b || open.length === 2 || b.classList.contains('up')) return;
    const i = +b.dataset.i;
    face(i, true);
    tone([500]);
    say(deck[i][1]);
    open.push(i);
    if (open.length < 2) return;
    stage.querySelector('#moves').textContent = `Langkah: ${++moves}`;
    const [x, y] = open;
    if (deck[x][0] === deck[y][0]) {
      open = [];
      cards[x].classList.add('yes');
      cards[y].classList.add('yes');
      tone([523, 784]);
      stage.querySelector('#fb').innerHTML = buddy('senang', 'Ketemu pasangannya!');
      if (++found === deck.length / 2) {
        const stars = moves <= 9 ? 3 : moves <= 13 ? 2 : 1;
        memoryTimer = setTimeout(() => finishScreen(stage, 'pasangan', stars, 3, `Semua pasangan ketemu dalam ${moves} langkah.`, () => memory(stage)), 900);
      }
    } else {
      memoryTimer = setTimeout(() => { face(x, false); face(y, false); open = []; }, 900);
    }
  };
}

const shuffled = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(x => x[1]);

export function anakPage(main, game, bank, banks, bergambar = '') {
  if (bank) {
    const list = shuffled(soalAnak(bank))
      .slice(0, ROUNDS).map(q => ({ prompt: q.q, say: q.baca || bacaSoal(q), options: q.o, answer: q.a, explain: q.e }));
    const stage = shell(main, bank.title, `#/paket/${bank.id}`);
    stage.insertAdjacentHTML('beforebegin', materiHtml(bank));
    rounds(stage, bank.id, list, bank.level === 'TK');
  } else {
    const g = GAMES.find(g => g.id === game);
    if (!g) {
      const stars = store.get('ah-stars', {});
      const total = Object.values(stars).reduce((a, b) => a + b, 0);
      const tab = store.get('ah-anak-tab', 'TK');
      const pil = l => `<div class="row">${banks.filter(b => b.level === l && !b.kur).map(b => `<a class="btn big" href="#/bermain/paket/${b.id}">${esc(namaPaket(b))}</a>`).join('')}</div>`;
      main.innerHTML = `<section class="wrap kids"><h1>Taman bermain</h1>
        ${buddy('hai', `Halo, aku Festi si Kancil! Kamu kelas berapa?${total ? ` Bintangmu: ★ ${total}.` : ''}`)}
        <div class="tabs" role="tablist" aria-label="Pilih jenjang">${['TK', 'SD'].map(l => `<button type="button" role="tab" data-l="${l}" aria-selected="${l === tab}">Aku ${l}</button>`).join('')}</div>
        <div data-p="TK" ${tab === 'TK' ? '' : 'hidden'}>
          <h2>Main cepat</h2>${gameTiles('TK')}
          ${bergambar}
          <h2>Soal TK mode anak</h2>${pil('TK')}
        </div>
        <div data-p="SD" ${tab === 'SD' ? '' : 'hidden'}>
          <h2>Main cepat</h2>${gameTiles('SD')}
          <h2>Soal SD mode anak</h2>${pil('SD')}
          <a class="card promo act-link" href="#/bermain/lembar"><span><b>Lembar bergambar kelas 1</b><span>Tarik garis, pilih gambar, mewarnai, dan menyusun. Sama dengan lembar TK.</span></span></a>
        </div>
        <p class="meta">Untuk orang tua dan guru: <a href="#/rekam">ganti suara Festi dengan rekaman suara asli</a>.</p></section>`;
      main.querySelector('.tabs').onclick = e => {
        const l = e.target.closest('button')?.dataset.l; if (!l) return;
        store.set('ah-anak-tab', l);
        main.querySelectorAll('.tabs button').forEach(x => x.setAttribute('aria-selected', String(x.dataset.l === l)));
        main.querySelectorAll('[data-p]').forEach(x => { x.hidden = x.dataset.p !== l; });
      };
    } else {
      const stage = shell(main, g.title, '#/bermain');
      if (g.id === 'pasangan') memory(stage);
      else rounds(stage, g.id, Array.from({ length: ROUNDS }, () => GENERATORS[g.id]()), g.speak);
    }
  }
  return () => { clearTimeout(memoryTimer); diam(); };
}
