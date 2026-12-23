# Đồ nghề âm thanh chung của phim 3D. Đầu file: import os; os.environ["DAI"]="58"; from goc import *; ...; ket_thuc("ten")
import os, subprocess, wave
import numpy as np
from scipy.signal import fftconvolve
DAY = os.environ.get('PHIM3D_AM', os.getcwd())
K = [d for d in os.environ.get('PHIM3D_TIENG', '').split(os.pathsep) if d]  # các kho tiếng động CC0
SR = 48000; DAI = float(os.environ.get('DAI', 67)); L = int(SR * DAI); T = np.arange(L) / SR; R = np.random.default_rng(7)
kho = np.zeros((2, L)); uot = np.zeros((2, L))  # khô, gửi vang
def loc(x, lo=None, hi=None):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); m = np.ones_like(f)
    if lo: m /= 1 + (lo / np.maximum(f, 1)) ** 4
    if hi: m /= 1 + (f / hi) ** 4
    return np.fft.irfft(X * m, len(x))
def chuan(x): return x / (np.abs(x).max() + 1e-9)
def dat(x, t, g, pan=0., v=.3):
    i = int(t * SR);
    if i < 0: x = x[-i:]; i = 0
    n = min(len(x), L - i)
    if n <= 0: return
    for c, k in ((0, 1 - max(0, pan)), (1, 1 + min(0, pan))): kho[c, i:i + n] += x[:n] * g * k; uot[c, i:i + n] += x[:n] * g * k * v
def mau(ten, toc=1., a=0, b=None):
    f = next((p for k in K for d in ('.mp3', '.wav', '.ogg') if os.path.exists(p := os.path.join(k, ten + d))), None)
    if not f: raise SystemExit(f'Thieu tieng dong "{ten}". Them file vao kho (--kho) hoac doi ten trong file am.')
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).astype(float)
    x = x[int(a * SR):None if b is None else int(b * SR)]; x = np.interp(np.arange(0, len(x) - 1, toc), np.arange(len(x)), x); x = chuan(x)
    n = min(len(x) // 4, 900); x[:n] *= np.linspace(0, 1, n); x[-n:] *= np.linspace(1, 0, n); return x
def dinh(x): return np.argmax(np.convolve(x ** 2, np.ones(480) / 480, 'same')) / SR
def hz(n): return 440 * 2 ** ((n - 69) / 12)
E = lambda d: np.interp(T, *zip(*d))

def dem(HA, tu, g=.011, sang=1.7):
    """Đệm hợp âm: HA = [(giây, [nốt MIDI])...], phần tử cuối là điểm hết"""
    for (a, nt), (b, _) in zip(HA, HA[1:]):
        d = b - a + 2.6; n = int(d * SR); t = np.arange(n) / SR; ev = np.sin(np.minimum(1, t / 1.6) * np.minimum(1, np.maximum(0, d - t) / 2.6) * np.pi / 2) ** 2
        for j, m in enumerate(nt):
            for s in (-1, 1):
                f = hz(m) * (1 + s * .0021 * (1 + .3 * j)); p = R.random() * 6.28; vb = 1 + .25 * np.sin(2 * np.pi * (.11 + .05 * j) * t + p)
                x = sum(np.sin(2 * np.pi * f * h * t + p * h + .15 * np.sin(2 * np.pi * .3 * t)) / h ** (sang if j else 2.4) for h in range(1, 7 if j else 5)); dat(x * ev * vb, a - .6, g if j else g * 2.3, pan=s * min(.85, .16 * j), v=.35)
    k = E(tu); kho[:] *= k; uot[:] *= k
def rai(HA, a, b, buoc, g, kieu='chuong', mau_=(0, 2, 1, 3, 2, 1), len_=12):
    """Nốt rải theo hợp âm; g là số hoặc đường [(t, giá trị)]"""
    t0 = a; i = 0
    while t0 < b:
        nt = [h for h in HA if h[0] <= t0][-1][1]; m = nt[2 + mau_[i % len(mau_)] % (len(nt) - 2)] + len_; d = 2.4 if kieu == 'chuong' else 1.; t = np.arange(int(d * SR)) / SR; f = hz(m)
        x = (np.sin(2 * np.pi * f * t) + .35 * np.sin(2 * np.pi * f * 2.004 * t) * np.exp(-t * 5) + .12 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 14)) * np.exp(-t * 2.6) if kieu == 'chuong' else sum(np.sin(2 * np.pi * f * h * t) / h * np.exp(-t * (4 + 3 * h)) for h in range(1, 8))
        k = g if np.isscalar(g) else np.interp(t0, *zip(*g)); dat(x * np.minimum(1, t / .005), t0, k * (.7 + .3 * R.random()), pan=.6 * np.sin(i * 1.7), v=1.); t0 += buoc; i += 1
def sub(f, g): kho[:] += np.sin(np.cumsum(E(f)) / SR * 2 * np.pi) * E(g)
def gio(lo, hi, g, lay=0, run=0.):
    """Nền ồn lọc dải, hai kênh khác nhau; g là đường âm lượng"""
    for c in (0, 1):
        n = chuan(loc(R.standard_normal(L), lo, hi))
        if run: q = loc(R.standard_normal(L), None, run); q = (q - q.min()) / np.ptp(q); n = n * (.35 + 1.3 * q)
        kho[c] += n * E(g)
def trong(t0, g, f=46, d=.9, v=.4):
    t = np.arange(int(d * SR)) / SR; dat(np.sin(2 * np.pi * (f * t + 6 * (1 - np.exp(-t * 24)))) * np.exp(-t * 6 / d), t0, g, v=v)
def go(ten, t, g, toc=1., pan=0., v=.35): x = mau(ten, toc); dat(x, t - dinh(x), g, pan=pan, v=v)
def lao(ds, g=.30, nen=True):
    for i, t in enumerate(ds):
        go('vut_deep' if i % 2 else 'sk-air-whoosh', t, g, .6, v=.6)
        if nen: go('sk-distant-bass-boom', t + .08, g * .9, .8, v=.5); z = mau('sk-reverse-whoosh', .5); dat(z, t - len(z) / SR + .05, .12, v=.6)
def keo(t, g=.2, toc=.6): x = mau('sk-cymbal-reverse-riser', toc); dat(x, t - len(x) / SR, g, v=.6)
def ket_thuc(ten, vang=1.6, hut=1.8):
    t = np.arange(int(4.2 * SR)) / SR
    for c in (0, 1): ir = loc(R.standard_normal(len(t)) * np.exp(-t * vang), 180, 5200); ir /= np.sqrt((ir ** 2).sum()); kho[c] += fftconvolve(uot[c], ir)[:L] * .55
    k = kho * E([(0, 0), (.8, 1), (DAI - hut, 1), (DAI, 0)]); k = np.tanh(k / np.percentile(np.abs(k), 99.97) * .95)
    with wave.open(os.path.join(DAY, ten + '.wav'), 'wb') as f: f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((k.T / np.abs(k).max() * .9 * 32767).astype('<i2').tobytes())
