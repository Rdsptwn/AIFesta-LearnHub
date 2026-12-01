// Papan peringkat. Skor ditulis lewat Worker (worker/skor.js) ke cabang `skor` di GitHub, dibaca langsung dari GitHub.
import { SKOR_URL, SKOR_RAW } from './config.js';

export const aktif = !!SKOR_URL;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const clock = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const urut = (a, b) => b.g - a.g || a.u - b.u || a.t - b.t;

export async function ambil(bank) {
  try {
    const r = await fetch(`${SKOR_RAW}${encodeURIComponent(bank)}.json`, { cache: 'no-cache' });
    return r.ok ? await r.json() : [];
  } catch { return []; }
}

export async function kirim(bank, rec) {
  const r = await fetch(SKOR_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ bank, rec }) });
  if (!r.ok) throw new Error(`Gagal mengirim skor (${r.status})`);
  return r.json();
}

// Tabel gaya lembar nilai: peringkat, nama, asal, nilai per bagian, total, waktu. Baris milik `me` disorot kuning.
export function tabel(list, me, batas = 20) {
  const all = [...list].sort(urut);
  if (!all.length) return '<p class="empty">Belum ada yang tercatat. Jadilah yang pertama.</p>';
  const secs = [...new Set(all.flatMap(x => Object.keys(x.s || {})))];
  const top = all.slice(0, batas).map((x, i) => [x, i + 1]);
  const idx = all.findIndex(x => x.id === me);
  if (idx >= batas) top.push([all[idx], idx + 1]);
  const row = ([x, no]) => `<tr${x.id === me ? ' class="me" aria-current="true"' : ''}>
    <td class="no"><span class="medal m${no <= 3 ? no : 0}">${no}</span></td>
    <td class="nm"><b>${esc(x.n)}</b></td><td>${esc(x.a)}</td>
    ${secs.map(s => `<td class="num">${x.s?.[s] ?? '-'}</td>`).join('')}
    <td class="num tot">${secs.length ? x.g : x.p + '%'}</td><td class="num">${clock(x.u)}</td>
    ${secs.length ? `<td><span class="chip ${x.ok ? 'ok' : 'bad'}">${x.ok ? 'Lolos' : 'Belum'}</span></td>` : ''}</tr>`;
  return `<div class="table-scroll"><table class="rank"><caption class="sr">Peringkat skor</caption><thead><tr><th>#</th><th>Nama</th><th>Asal</th>${secs.map(s => `<th class="num">${esc(s)}</th>`).join('')}<th class="num">${secs.length ? 'Total' : 'Nilai'}</th><th class="num">Waktu</th>${secs.length ? '<th>Status</th>' : ''}</tr></thead>
    <tbody>${top.map(row).join('')}</tbody></table></div><p class="meta">${all.length} peserta tercatat. Urutan: nilai tertinggi, lalu waktu tercepat.</p>`;
}
