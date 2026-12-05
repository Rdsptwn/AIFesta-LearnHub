// Simulator Kraepelin: jumlahkan dua angka berdekatan dari bawah ke atas.
const digit = () => Math.random() * 10 | 0;

function chart(cols) {
  const W = 600, H = 220, max = Math.max(1, ...cols.map(c => c.done));
  const x = i => 36 + i * (W - 52) / Math.max(1, cols.length - 1);
  const y = v => H - 30 - v / max * (H - 50);
  const line = key => cols.map((c, i) => `${x(i)},${y(c[key])}`).join(' ');
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Grafik jumlah hitungan dan jawaban benar tiap lajur">
    ${[0, max / 2, max].map(v => `<line x1="30" x2="${W - 10}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="24" y="${y(v) + 4}" text-anchor="end">${Math.round(v)}</text>`).join('')}
    <polyline points="${line('done')}" fill="none" stroke="var(--primary)" stroke-width="3"/>
    <polyline points="${line('right')}" fill="none" stroke="var(--ok)" stroke-width="3" stroke-dasharray="7 5"/>
    ${cols.map((c, i) => `<circle cx="${x(i)}" cy="${y(c.done)}" r="4" fill="var(--primary)"/><text x="${x(i)}" y="${H - 8}" text-anchor="middle">${i + 1}</text>`).join('')}
  </svg>`;
}

export function kraepelinPage(main) {
  let timer = 0, onKey = null;
  const stop = () => { clearInterval(timer); if (onKey) removeEventListener('keydown', onKey); onKey = null; };

  function setup() {
    stop();
    main.innerHTML = `<section class="wrap narrow"><h1>Simulator Kraepelin</h1>
      <p class="lead">Jumlahkan dua angka yang disorot, ketik angka satuannya saja. 8 + 7 = 15, ketik <b>5</b>. Hitungan bergerak dari bawah ke atas.</p>
      <p><a href="#/tutorial/kraepelin">Baca tips mengerjakannya</a></p>
      <h2>Pilih latihan</h2>
      <ul class="presets">${[['Latihan ringan', 5, 15, 'Kenalan dulu dengan pola hitungannya.'], ['Standar', 10, 30, 'Sekitar 5 menit, cukup buat melihat ritmemu.'], ['Seperti tes asli', 40, 15, '10 menit penuh, seperti tes kerja.']].map(([t, c, w, d]) => `<li><button type="button" class="preset" data-c="${c}" data-s="${w}"><b>${t}</b><span>${c} lajur · ${w} detik</span><small>${d}</small></button></li>`).join('')}</ul>
      <details class="card"><summary>Atur sendiri</summary>
      <form id="kr-setup">
        <fieldset><legend>Jumlah lajur</legend><div class="seg">${[5, 10, 20, 40].map(n => `<label><input type="radio" name="cols" value="${n}" ${n === 10 ? 'checked' : ''}><span>${n}</span></label>`).join('')}</div></fieldset>
        <fieldset><legend>Waktu per lajur</legend><div class="seg">${[15, 30, 60].map(n => `<label><input type="radio" name="secs" value="${n}" ${n === 30 ? 'checked' : ''}><span>${n} detik</span></label>`).join('')}</div></fieldset>
        <button class="btn primary">Mulai</button>
      </form></details></section>`;
    main.querySelectorAll('.preset').forEach(b => { b.onclick = () => run(+b.dataset.c, +b.dataset.s); });
    main.querySelector('form').onsubmit = e => { e.preventDefault(); const f = new FormData(e.target); run(+f.get('cols'), +f.get('secs')); };
  }

  function run(total, secs) {
    const cols = [];
    let nums, pos, answers, end;
    main.innerHTML = `<section class="wrap narrow kr"><p class="meta" id="kr-info"></p><p class="timer" id="kr-time" role="timer"></p>
      <div class="kr-stack" id="kr-stack" aria-live="off"></div>
      <div class="kr-pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(n => `<button type="button" class="btn" data-n="${n}">${n}</button>`).join('')}</div>
      <button type="button" class="link" id="kr-stop">Berhenti</button></section>`;
    const $ = id => main.querySelector('#' + id);

    const draw = () => {
      // nums[0] paling bawah; tampilkan jendela di sekitar pasangan aktif
      const rows = [];
      for (let i = pos + 3; i >= Math.max(0, pos - 1); i--) {
        const now = i === pos || i === pos + 1;
        rows.push(`<div class="kr-row ${now ? 'now' : ''}"><span>${nums[i]}</span><small></small></div>`);
        if (i > 0 && i <= pos) rows.push(`<div class="kr-row"><span></span><small>${answers[i - 1]}</small></div>`);
      }
      $('kr-stack').innerHTML = rows.join('');
    };
    const newColumn = () => {
      nums = [digit(), digit(), digit(), digit(), digit()];
      pos = 0; answers = []; end = Date.now() + secs * 1000;
      $('kr-info').textContent = `Lajur ${cols.length + 1} dari ${total}`;
      draw(); tick();
    };
    const closeColumn = () => cols.push({ done: answers.length, right: answers.filter((a, i) => a === (nums[i] + nums[i + 1]) % 10).length });
    const answer = n => { answers.push(n); pos++; nums.push(digit()); draw(); };
    const tick = () => {
      const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      $('kr-time').textContent = left;
      if (left) return;
      closeColumn();
      cols.length < total ? newColumn() : report(cols, secs);
    };

    main.querySelector('.kr-pad').onpointerdown = e => { const n = e.target.dataset.n; if (n !== undefined) { e.preventDefault(); answer(+n); } };
    // klik dari keyboard (Enter/Spasi) tidak memicu pointerdown
    main.querySelector('.kr-pad').onclick = e => { if (e.detail === 0 && e.target.dataset.n !== undefined) answer(+e.target.dataset.n); };
    onKey = e => { if (/^\d$/.test(e.key) && !e.ctrlKey && !e.metaKey) answer(+e.key); };
    addEventListener('keydown', onKey);
    $('kr-stop').onclick = () => { closeColumn(); report(cols, secs); };
    timer = setInterval(tick, 200);
    newColumn();
  }

  function report(cols, secs) {
    stop();
    const done = cols.reduce((n, c) => n + c.done, 0), right = cols.reduce((n, c) => n + c.right, 0);
    const counts = cols.map(c => c.done);
    main.innerHTML = `<section class="wrap narrow"><h1>Hasil latihan</h1>
      <div class="table-scroll"><table><tbody>
        <tr><th>Total hitungan</th><td>${done}</td></tr>
        <tr><th>Benar</th><td>${right} (${done ? Math.round(right / done * 100) : 0}%)</td></tr>
        <tr><th>Rata-rata per lajur</th><td>${(done / cols.length).toFixed(1)} dalam ${secs} detik</td></tr>
        <tr><th>Selisih lajur tercepat dan terlambat</th><td>${Math.max(...counts) - Math.min(...counts)}</td></tr>
      </tbody></table></div>
      <h2>Per lajur</h2>${chart(cols)}
      <p class="meta">Garis utuh: jumlah hitungan. Garis putus-putus: jawaban benar. Makin rata garisnya, makin stabil ritmemu. Angka ini untuk latihan, bukan penilaian psikologi.</p>
      <button type="button" class="btn primary" id="kr-again">Latihan lagi</button></section>`;
    main.querySelector('#kr-again').onclick = setup;
  }

  setup();
  return stop;
}
