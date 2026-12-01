// Cloudflare Worker: menerima skor dari situs dan mencatatnya ke cabang `skor` di GitHub (skor/<paket>.json).
// Variabel yang perlu diisi di Cloudflare: GITHUB_TOKEN (Secret). Opsional: REPO, ORIGIN.
const MAKS = 1000; // catatan per paket; yang terendah dibuang

export default {
  async fetch(req, env) {
    const origin = env.ORIGIN || 'https://rdsptwn.github.io';
    const dari = req.headers.get('Origin') || '';
    const boleh = dari === origin || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(dari);
    const cors = { 'Access-Control-Allow-Origin': boleh ? dari : origin, 'Access-Control-Allow-Headers': 'Content-Type', 'Vary': 'Origin' };
    const out = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (req.method === 'GET') return out({ ok: true, token: !!env.GITHUB_TOKEN });
    if (req.method !== 'POST') return out({ error: 'POST saja' }, 405);
    if (!boleh) return out({ error: 'asal tidak diizinkan' }, 403);
    try { return await simpan(req, env, out); } catch (e) { return out({ error: 'galat: ' + e.message }, 500); }
  }
};

async function simpan(req, env, out) {
  {

    let d;
    try { d = await req.json(); } catch { return out({ error: 'JSON rusak' }, 400); }
    const bank = String(d.bank || '');
    const r = d.rec || {};
    const str = (v, min, max) => typeof v === 'string' && v.trim().length >= min && v.trim().length <= max;
    const num = (v, max) => Number.isInteger(v) && v >= 0 && v <= max;
    if (!/^[a-z0-9-]{1,60}$/.test(bank)) return out({ error: 'paket tidak valid' }, 400);
    if (!str(r.id, 8, 64) || !str(r.n, 2, 40) || !str(r.a, 2, 40)) return out({ error: 'nama atau asal tidak valid' }, 400);
    if (!num(r.g, 5000) || !num(r.m, 5000) || r.g > r.m || r.m < 1 || !num(r.p, 100) || !num(r.u, 36000) || r.u < 20) return out({ error: 'nilai tidak valid' }, 400);
    const s = {};
    for (const [k, v] of Object.entries(r.s || {})) { if (!/^[A-Za-z0-9 ]{1,20}$/.test(k) || !num(v, 5000)) return out({ error: 'bagian tidak valid' }, 400); s[k] = v; }
    const rec = { id: r.id.trim(), n: r.n.trim(), a: r.a.trim(), s, g: r.g, m: r.m, p: r.p, u: r.u, ok: !!r.ok, t: Date.now() };

    const repo = env.REPO || 'Rdsptwn/AIFesta-LearnHub';
    const url = `https://api.github.com/repos/${repo}/contents/skor/${bank}.json`;
    const h = { Authorization: `Bearer ${env.GITHUB_TOKEN}`, 'User-Agent': 'aifesta-skor', Accept: 'application/vnd.github+json' };
    for (let i = 0; i < 3; i++) {
      const cur = await fetch(`${url}?ref=skor`, { headers: h });
      let list = [], sha;
      if (cur.ok) { const j = await cur.json(); sha = j.sha; list = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(j.content.replace(/\n/g, '')), c => c.charCodeAt(0)))); }
      else if (cur.status !== 404) return out({ error: 'GitHub menolak membaca' }, 502);
      if (!list.some(x => x.id === rec.id)) list.push(rec);
      list.sort((a, b) => b.g - a.g || a.u - b.u);
      list = list.slice(0, MAKS);
      const body = JSON.stringify({ message: `skor ${bank}: ${rec.n}`, branch: 'skor', sha, content: btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(list)))) });
      const put = await fetch(url, { method: 'PUT', headers: h, body });
      if (put.ok) return out({ list });
      if (put.status !== 409 && put.status !== 422) return out({ error: 'GitHub menolak menulis' }, 502);
    }
    return out({ error: 'sibuk, coba lagi' }, 503);
  }
}
