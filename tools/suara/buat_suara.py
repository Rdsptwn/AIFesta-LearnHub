"""Membuat file audio untuk situs lewat VoiceStudio yang berjalan di komputer ini (http://localhost:3900).
Hanya memakai pustaka standar Python. Bisa dihentikan dan dilanjutkan: berkas yang sudah ada dilewati.

  python3 buat_suara.py --daftar                 tampilkan suara yang tersedia di VoiceStudio
  python3 buat_suara.py --coba ja guru_w         buat 1 contoh untuk dicek telinga
  python3 buat_suara.py                          buat semuanya sesuai suara.json
"""
import json, sys, time, pathlib, urllib.request, urllib.error
AWAL = pathlib.Path(__file__).resolve().parent
BASE = 'http://localhost:3900'
OUT = AWAL / 'suara'
def req(path, data=None):
    r = urllib.request.Request(BASE + path, data=json.dumps(data).encode() if data else None, headers={'Content-Type': 'application/json'})
    return urllib.request.urlopen(r, timeout=180).read()
def daftar():
    v = json.loads(req('/v1/audio/voices'))
    for x in (v.get('data', v) if isinstance(v, dict) else v): print(x)
def buat(lang, suara, cfg, teks, idk):
    f = OUT / lang / suara / f'{idk}.mp3'
    if f.exists() and f.stat().st_size > 500: return 'lewat'
    c = cfg[lang][suara]
    for n in range(3):
        try:
            b = req('/v1/audio/speech', {'model': 'tts-1', 'voice': c['voice'], 'input': teks, 'response_format': 'mp3', 'speed': c.get('speed', 1.0)})
            if len(b) < 500 or not (b[:3] == b'ID3' or b[0] == 0xFF): raise ValueError('bukan mp3: ' + b[:80].decode('utf-8', 'replace'))
            f.parent.mkdir(parents=True, exist_ok=True); f.write_bytes(b); return 'ok'
        except (urllib.error.URLError, ValueError, TimeoutError) as e:
            err = e; time.sleep(2 * (n + 1))
    print('GAGAL', lang, suara, teks, err); return 'gagal'
def tulis_indeks():
    idx = {}
    for lang in OUT.glob('*'):
        idx[lang.name] = {s.name: sorted(p.stem for p in s.glob('*.mp3')) for s in lang.glob('*')}
    (OUT / 'index.json').write_text(json.dumps(idx), encoding='utf-8')
if __name__ == '__main__':
    a = sys.argv[1:]
    if a[:1] == ['--daftar']: sys.exit(daftar())
    cfg = json.load(open(AWAL / 'suara.json', encoding='utf-8'))
    items = json.load(open(AWAL / 'teks-suara.json', encoding='utf-8'))
    if a[:1] == ['--coba']:
        lang, s = a[1], a[2]; t = next(i for i in items if i['lang'] == lang and len(i['text']) > 3)
        print(buat(lang, s, cfg, t['text'], 'coba'), 'lihat', OUT / lang / s / 'coba.mp3', 'teks:', t['text']); sys.exit()
    n = {'ok': 0, 'lewat': 0, 'gagal': 0}; total = len(items) * 3
    for i, it in enumerate(items):
        for s in ('guru_w', 'guru_p', 'remaja'):
            if s in cfg.get(it['lang'], {}): n[buat(it['lang'], s, cfg, it['text'], it['id'])] += 1
        if i % 20 == 0: print(f'{i}/{len(items)} teks', n, flush=True)
    (OUT / 'coba.mp3').unlink(missing_ok=True)
    for p in OUT.glob('*/*/coba.mp3'): p.unlink()
    tulis_indeks(); print('selesai', n, '-> salin folder suara/ ke repo atau kirim ke Claude')
