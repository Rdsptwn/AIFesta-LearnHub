"""Membuat daftar teks yang perlu disuarakan (teks-suara.json) dari data/kata-*.json.
Jalankan dari folder repo:  python3 tools/suara/buat_manifest.py
Kunci berkas audio = FNV-1a 32-bit dari teks (sama persis dengan js/toefl.js), jadi jangan ubah cara normalisasinya."""
import json, re, pathlib
RAW = pathlib.Path(__file__).resolve().parents[2]
def norm(lang, t): return re.sub(r'\s+', '', t) if lang == 'ja' else t.strip()
def kunci(lang, t):
    h = 0x811c9dc5
    for b in f'{lang}|{norm(lang, t)}'.encode('utf-8'):
        h = ((h ^ b) * 0x01000193) & 0xffffffff
    return f'{h:08x}'
def kumpul(berkas, lang):
    d = json.load(open(RAW / 'data' / berkas, encoding='utf-8')); out = {}
    for t in d['tema']:
        for k in t['kata']: out[norm(lang, k[0])] = 1
        for k in t.get('kalimat', []): out[norm(lang, k[0])] = 1
    return list(out)
def tambahan_en():
    # teks Inggris tunggal (bukan dialog W:/M:) dari paket Listening dan latihan Speaking
    out = []
    for f in sorted((RAW / 'data').glob('toefl-ibt-listen-*.json')):
        for q in json.load(open(f, encoding='utf-8'))['questions']:
            t = q.get('say', '')
            if t and not re.search(r'^[WM]:', t, re.M): out.append(t.strip())
    d = json.load(open(RAW / 'data' / 'toefl-latihan.json', encoding='utf-8'))
    out += [k for s in d['repeat'] for k in s['kalimat']] + [w['tanya'] for w in d['wawancara']]
    return out
if __name__ == '__main__':
    hasil = {'ja': kumpul('kata-jepang.json', 'ja'), 'en': sorted(set(kumpul('kata-inggris.json', 'en') + kumpul('kata-toefl.json', 'en') + tambahan_en()))}
    items, seen = [], {}
    for lang, ts in hasil.items():
        for t in ts:
            k = kunci(lang, t); assert seen.setdefault((lang, k), t) == t, ('tabrakan kunci', t)
            items.append({'lang': lang, 'id': k, 'text': t})
    json.dump(items, open(pathlib.Path(__file__).with_name('teks-suara.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print({l: sum(i['lang'] == l for i in items) for l in hasil}, 'teks')
