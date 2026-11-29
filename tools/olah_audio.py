"""Rapikan rekaman suara Festi: kurangi desis, potong hening, jernihkan, samakan volume.

Pakai rekaman gaya "Asli" dari studio, supaya nadanya tidak dinaikkan dua kali.
    python3 tools/olah_audio.py <folder_wav_asli> audio --nada 1.18
Butuh numpy, scipy, dan ffmpeg.
"""
import argparse, glob, json, os, subprocess, wave
import numpy as np
from scipy import signal

R = 22050
N, HOP = 1024, 256


def baca(path):
    with wave.open(path) as w:
        assert (w.getframerate(), w.getnchannels(), w.getsampwidth()) == (R, 1, 2), path
        return np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768


def kurangi_desis(x, lantai=0.16):
    """Filter Wiener dengan estimasi decision-directed, supaya tidak muncul bunyi 'berair'."""
    _, _, X = signal.stft(x, R, nperseg=N, noverlap=N - HOP)
    daya = np.abs(X) ** 2
    energi = daya[8:200].sum(0)
    sunyi = (energi <= np.percentile(energi, 14)) & (energi > 1e-9)
    derau = daya[:, sunyi].mean(1) + 1e-12
    gain = np.empty_like(daya)
    bersih = np.zeros_like(derau)
    for t in range(daya.shape[1]):
        gamma = daya[:, t] / derau
        xi = 0.96 * bersih / derau + 0.04 * np.maximum(gamma - 1, 0)
        g = np.maximum(xi / (1 + xi), lantai)
        gain[:, t] = g
        bersih = g ** 2 * daya[:, t]
    gain = signal.convolve2d(gain, np.array([[.25], [.5], [.25]]), mode='same', boundary='symm')
    _, y = signal.istft(X * gain, R, nperseg=N, noverlap=N - HOP)
    return y[:len(x)]


def bingkai_db(x, langkah=0.01):
    n = int(R * langkah)
    sos = signal.butter(4, [150, 5000], 'bandpass', fs=R, output='sos')
    y = signal.sosfilt(sos, x)
    return np.array([10 * np.log10(np.mean(y[i:i + n] ** 2) + 1e-12) for i in range(0, len(y) - n + 1, n)]), n


def awal_suara(x):
    """Perekam HP sering menaikkan desis sebelum orang bicara (auto gain).
    Kalau bagian awalnya rata dan jauh di bawah suara, kembalikan titik mulai bicara."""
    db, n = bingkai_db(x)
    hasil = []
    # dua jendela acuan (detik 0,08-0,24 dan 0,15-0,28); yang paling awal dipakai agar kata pertama aman
    for a, b in ((8, 24), (15, 28)):
        awal = db[a:b]
        dasar = np.median(awal)
        if awal.std() > 3.5 or dasar > db.max() - 9:
            continue
        mulai = next((i for i in range(b, len(db) - 5) if np.all(db[i:i + 5] > dasar + 6)), None)
        if mulai is not None:
            hasil.append(max(0, mulai * n - int(.12 * R)))
    return min(hasil, default=0)


def potong(x):
    """Buang hening di tepi. Bunyi sangat pendek (klik tombol) tidak dihitung sebagai suara."""
    db, n = bingkai_db(x)
    ambang = max(np.percentile(db, 10) + 12, db.max() - 34)
    aktif = db > ambang
    ruas, mulai = [], None
    for i, a in enumerate(list(aktif) + [False]):
        if a and mulai is None:
            mulai = i
        elif not a and mulai is not None:
            if i - mulai >= 5:
                ruas.append((mulai, i))
            mulai = None
    if not ruas:
        return x
    a = max(0, ruas[0][0] * n - int(.12 * R))
    b = min(len(x), ruas[-1][1] * n + int(.25 * R))
    y = x[a:b].copy()
    masuk, keluar = int(.015 * R), int(.06 * R)
    y[:masuk] *= np.linspace(0, 1, masuk)
    y[-keluar:] *= np.linspace(1, 0, keluar)
    return y


def redam_jeda(x, kurang_db=-7):
    """Sisa desis di sela kata diturunkan pelan-pelan, tidak dibuat bisu total."""
    db, n = bingkai_db(x)
    ambang = max(np.percentile(db, 10) + 10, db.max() - 38)
    buka = np.convolve((db > ambang).astype(float), np.ones(15), mode='same') > 0
    g = np.where(buka, 1.0, 10 ** (kurang_db / 20))
    g = np.repeat(g, n)
    g = np.pad(g, (0, max(0, len(x) - len(g))), mode='edge')[:len(x)]
    halus = np.ones(int(.03 * R)) / int(.03 * R)
    return x * np.convolve(np.pad(g, len(halus), mode='edge'), halus, mode='same')[len(halus):-len(halus)]


def ffmpeg(x, args, filter_):
    pcm = (np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes()
    cmd = ['ffmpeg', '-v', 'error', '-f', 's16le', '-ar', str(R), '-ac', '1', '-i', 'pipe:0', '-af', filter_, *args]
    return subprocess.run(cmd, input=pcm, capture_output=True, check=True).stdout


def warnai(x, nada):
    """EQ ringan dan kompresor, lalu nada dinaikkan dengan resampling (tanpa efek robot)."""
    rantai = ['highpass=f=100', 'equalizer=f=320:t=q:w=1:g=-2.5', 'equalizer=f=2800:t=q:w=1:g=3.5',
              'highshelf=f=5000:g=2', 'acompressor=threshold=-22dB:ratio=2.5:attack=6:release=120:makeup=2']
    if nada != 1:
        rantai += [f'asetrate={round(R * nada)}', f'aresample={R}:filter_size=64']
    keluar = ffmpeg(x * 0.7, ['-f', 's16le', 'pipe:1'], ','.join(rantai))
    return np.frombuffer(keluar, np.int16) / 32768


def samakan_volume(x, target_db=-17.0):
    db, _ = bingkai_db(x)
    keras = db[db > db.max() - 25]
    x = x * 10 ** ((target_db - 10 * np.log10(np.mean(10 ** (keras / 10)))) / 20)
    # pembatas lembut: hanya puncak di atas batas yang ditekan
    batas, atap = 0.6, 0.93
    lebih = np.abs(x) > batas
    x[lebih] = np.sign(x[lebih]) * (batas + (atap - batas) * np.tanh((np.abs(x[lebih]) - batas) / (atap - batas)))
    return x


def olah(x, nada):
    mulai = awal_suara(x)
    y = kurangi_desis(x)[mulai:]
    return samakan_volume(warnai(redam_jeda(potong(y)), nada))


def main():
    p = argparse.ArgumentParser()
    p.add_argument('masuk')
    p.add_argument('keluar')
    p.add_argument('--nada', type=float, default=1.18)
    a = p.parse_args()
    files = sorted(glob.glob(os.path.join(a.masuk, '*.wav')))
    assert files, 'tidak ada file wav'
    os.makedirs(a.keluar, exist_ok=True)
    daftar_path = os.path.join(a.keluar, 'daftar.json')
    daftar = set(json.load(open(daftar_path))) if os.path.exists(daftar_path) else set()
    for f in files:
        dasar = os.path.splitext(os.path.basename(f))[0]
        mp3 = ffmpeg(olah(baca(f), a.nada), ['-codec:a', 'libmp3lame', '-b:a', '64k', '-f', 'mp3', 'pipe:1'], 'anull')
        with open(os.path.join(a.keluar, dasar + '.mp3'), 'wb') as out:
            out.write(mp3)
        # rekaman wav lama untuk kalimat yang sama diganti
        daftar.discard(dasar + '.wav')
        lama = os.path.join(a.keluar, dasar + '.wav')
        if os.path.exists(lama):
            os.remove(lama)
        daftar.add(dasar + '.mp3')
    with open(daftar_path, 'w') as out:
        json.dump(sorted(daftar), out, indent=1)
    print(len(files), 'rekaman diolah')


if __name__ == '__main__':
    main()
