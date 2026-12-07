"""Membuat file audio untuk situs lewat VoiceStudio yang berjalan di komputer ini (http://localhost:3900).
Hanya memakai pustaka standar Python. Bisa dihentikan (Ctrl+C) dan dilanjutkan: berkas yang sudah ada dilewati.

  python3 buat_suara.py --daftar                 tampilkan suara yang tersedia di VoiceStudio
  python3 buat_suara.py --coba ja guru_w         buat 1 contoh untuk dicek telinga
  python3 buat_suara.py                          buat semuanya sesuai suara.json
  python3 buat_suara.py --bahasa ja              hanya satu bahasa (ja atau en)
  python3 buat_suara.py --paralel 3              3 permintaan sekaligus (kalau VoiceStudio kuat)
"""
import json, sys, time, shutil, pathlib, subprocess, threading, urllib.request, urllib.error
from concurrent.futures import ThreadPoolExecutor
AWAL = pathlib.Path(__file__).resolve().parent
BASE = 'http://localhost:3900'
OUT = AWAL / 'suara'
kunci_cetak = threading.Lock()
def req(path, data=None, batas=300):
    r = urllib.request.Request(BASE + path, data=json.dumps(data).encode() if data else None, headers={'Content-Type': 'application/json'})
    return urllib.request.urlopen(r, timeout=batas).read()
def daftar():
    v = json.loads(req('/v1/audio/voices'))
    v = (v.get('voices') or v.get('data') or []) if isinstance(v, dict) else v
    (AWAL / 'daftar-suara.json').write_text(json.dumps(v, ensure_ascii=False, indent=1), encoding='utf-8')
    for x in v: print(json.dumps(x, ensure_ascii=False)[:200])
    print(f'\n{len(v)} suara. Daftar lengkap tersimpan di daftar-suara.json (kirim berkas itu kalau perlu bantuan memilih).')
def ke_mp3(b, tujuan):
    if b[:3] == b'ID3' or (len(b) > 1 and b[0] == 0xFF):
        tujuan.write_bytes(b); return
    if b[:4] == b'RIFF' and shutil.which('ffmpeg'):   # VoiceStudio mengirim WAV: ubah ke MP3
        tmp = tujuan.with_suffix('.wav'); tmp.write_bytes(b)
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', str(tmp), '-b:a', '64k', str(tujuan)], check=True); tmp.unlink(); return
    raise ValueError('bukan mp3 (dan ffmpeg tidak ada untuk mengubah WAV): ' + b[:60].decode('utf-8', 'replace'))
def buat(lang, suara, cfg, teks, idk):
    f = OUT / lang / suara / f'{idk}.mp3'
    if f.exists() and f.stat().st_size > 500: return 'lewat'
    c = cfg[lang][suara]; err = None
    for n in range(3):
        try:
            b = req('/v1/audio/speech', {'model': 'tts-1', 'voice': c['voice'], 'input': teks, 'response_format': 'mp3', 'speed': c.get('speed', 1.0), 'language': c.get('language', lang)})
            f.parent.mkdir(parents=True, exist_ok=True); ke_mp3(b, f)
            if f.stat().st_size < 500: raise ValueError('hasil terlalu kecil')
            return 'ok'
        except urllib.error.HTTPError as e:
            err = f'HTTP {e.code}: ' + e.read()[:200].decode('utf-8', 'replace'); time.sleep(2 * (n + 1))
        except (urllib.error.URLError, ValueError, TimeoutError, OSError, subprocess.CalledProcessError) as e:
            err = e; time.sleep(2 * (n + 1))
    with kunci_cetak: print(f'  GAGAL {lang}/{suara} "{teks}": {err}', flush=True)
    return 'gagal'
def tulis_indeks():
    idx = {}
    for lang in OUT.glob('*'):
        if lang.is_dir(): idx[lang.name] = {s.name: sorted(p.stem for p in s.glob('*.mp3') if p.stem != 'coba') for s in lang.glob('*') if s.is_dir()}
    OUT.mkdir(exist_ok=True); (OUT / 'index.json').write_text(json.dumps(idx), encoding='utf-8')
def menit(d): d = int(d); return f'{d // 3600}j{d % 3600 // 60:02d}m' if d >= 3600 else f'{d // 60}m{d % 60:02d}d'
if __name__ == '__main__':
    a = sys.argv[1:]
    try: json.loads(req('/health', batas=10))
    except Exception as e: sys.exit(f'VoiceStudio tidak menjawab di {BASE}. Jalankan aplikasinya dulu. ({e})')
    if a[:1] == ['--daftar']: sys.exit(daftar())
    cfg = json.load(open(AWAL / 'suara.json', encoding='utf-8'))
    items = json.load(open(AWAL / 'teks-suara.json', encoding='utf-8'))
    if a[:1] == ['--coba']:
        lang, s = a[1], a[2]; t = next(i for i in items if i['lang'] == lang and len(i['text']) > 3)
        print('mengirim permintaan... (permintaan pertama bisa lama karena model dimuat)'); t0 = time.time()
        print(buat(lang, s, cfg, t['text'], 'coba'), f'{time.time() - t0:.1f} dtk', '->', OUT / lang / s / 'coba.mp3', '| teks:', t['text']); sys.exit()
    bahasa = a[a.index('--bahasa') + 1] if '--bahasa' in a else None
    par = int(a[a.index('--paralel') + 1]) if '--paralel' in a else 1
    kerja = [(it['lang'], s, it['text'], it['id']) for it in items if not bahasa or it['lang'] == bahasa for s in ('guru_w', 'guru_p', 'remaja') if s in cfg.get(it['lang'], {})]
    n = {'ok': 0, 'lewat': 0, 'gagal': 0}; mulai = time.time(); sudah = [0]
    print(f'{len(kerja)} berkas. Ctrl+C untuk berhenti, jalankan lagi untuk melanjutkan.', flush=True)
    def tugas(k):
        r = buat(k[0], k[1], cfg, k[2], k[3])
        with kunci_cetak:
            n[r] += 1; sudah[0] += 1; dibuat = n['ok'] + n['gagal']
            if r != 'lewat':
                rata = (time.time() - mulai) / max(1, dibuat); sisa = rata * (len(kerja) - sudah[0])
                print(f'[{sudah[0]}/{len(kerja)}] {k[0]}/{k[1]} "{k[2][:30]}" {r} | {rata:.1f} dtk/berkas | sisa ~{menit(sisa)}', flush=True)
            if sudah[0] % 25 == 0: tulis_indeks()
        return r
    try:
        with ThreadPoolExecutor(par) as ex: list(ex.map(tugas, kerja))
    except KeyboardInterrupt: print('\nBerhenti. Jalankan lagi untuk melanjutkan.'); tulis_indeks(); sys.exit(1)
    for p in OUT.glob('*/*/coba.mp3'): p.unlink()
    tulis_indeks(); print('selesai', n, '-> salin folder suara/ ke akar repo LearnHub')
