import numpy as np, wave, sys
SR = 44100; DUR = 44.0; N = int(SR * DUR)
t = np.arange(N) / SR
out = np.zeros(N)
rng = np.random.default_rng(3)

def env(a, b, fade=1.5):
    """smooth window between a and b seconds"""
    return np.clip((t - a) / fade, 0, 1) * np.clip((b - t) / fade, 0, 1)

def pad(freqs, a, b, vol, fade=1.5):
    s = np.zeros(N); w = env(a, b, fade)
    for i, f in enumerate(freqs):
        for d in (-0.6, 0.6):
            s += np.sin(2 * np.pi * (f + d) * t + i) * (1 + 0.25 * np.sin(2 * np.pi * 0.13 * t + i))
    return s / (2 * len(freqs)) * w * vol

def smooth(x, k):
    return np.convolve(x, np.ones(k) / k, mode='same')

def burst(at, dur, vol, k=1, decay=8):
    s = np.zeros(N); i0 = int(at * SR); n = int(dur * SR)
    nz = rng.standard_normal(n)
    if k > 1: nz = smooth(nz, k) * np.sqrt(k)
    s[i0:i0 + n] = nz * np.exp(-np.arange(n) / SR * decay) * vol
    return s

def tone(at, f, dur, vol, decay=4, f_end=None):
    s = np.zeros(N); i0 = int(at * SR); n = int(dur * SR); tt = np.arange(n) / SR
    fr = f if f_end is None else np.linspace(f, f_end, n)
    ph = 2 * np.pi * np.cumsum(np.broadcast_to(fr, (n,))) / SR
    s[i0:i0 + n] = np.sin(ph) * np.exp(-tt * decay) * vol * np.clip(tt / 0.005, 0, 1)
    return s

# --- hook (0-4.6): playful plucks, then crash + suspense
for i, f in enumerate([523.25, 659.25, 783.99, 659.25, 587.33, 698.46]):
    out += tone(0.05 + i * 0.27, f, 0.5, 0.07, decay=6)
out += pad([130.81, 164.81, 196.0], 0, 2.1, 0.12, fade=0.4)
out += tone(0.15, 120, 0.2, 0.35, decay=18, f_end=60)              # kick
out += tone(1.6, 1800, 0.5, 0.12, decay=8) + tone(1.6, 2400, 0.4, 0.08, decay=9)  # ball hits vase (clink)
out += burst(2.0, 0.5, 0.4, k=1, decay=9) + tone(2.0, 90, 0.4, 0.35, decay=9, f_end=45)  # shatter
for i in range(8): out += tone(2.0 + rng.random() * 0.3, 2500 + rng.random() * 3000, 0.4, 0.06, decay=10)
out += pad([55, 58.27], 2.4, 7.6, 0.17, fade=1.0)                   # suspense
for k in range(4): out += tone(4.65 + k * 0.45, 70, 0.18, 0.35, decay=20, f_end=45) + burst(4.65 + k * 0.45, 0.06, 0.08, k=10, decay=40)  # footsteps

# --- path A (7.5-19): dark drone + heartbeat
out += pad([55, 82.41, 87.31, 116.54], 7.3, 19.2, 0.2, fade=0.8)
for hb in np.arange(7.8, 18.8, 1.05):
    out += tone(hb, 60, 0.25, 0.4, decay=14, f_end=40) + tone(hb + 0.22, 55, 0.25, 0.28, decay=14, f_end=38)
out += burst(9.5, 0.5, 0.55, k=6, decay=10) + tone(9.5, 70, 0.6, 0.7, decay=6, f_end=35) + burst(9.5, 0.08, 0.35, k=1, decay=30)  # strike
out += burst(13.45, 0.35, 0.15, k=20, decay=8)                     # spill
out += tone(13.8, 90, 0.35, 0.45, decay=10, f_end=50) + burst(13.8, 0.2, 0.2, k=8, decay=14)  # shove
out += tone(16.5, 180, 0.7, 0.07, decay=2, f_end=260) + tone(16.5, 270, 0.7, 0.04, decay=2, f_end=330)  # creak
out += burst(18.12, 0.3, 0.5, k=6, decay=12) + tone(18.12, 65, 0.5, 0.6, decay=8, f_end=40)  # slam

# --- rewind 19.0-19.6
w = np.zeros(N); i0 = int(19.0 * SR); n = int(0.6 * SR)
nz = smooth(rng.standard_normal(n), 3) * np.sin(np.linspace(0, np.pi, n)) * 0.25
w[i0:i0 + n] = nz; out += w + tone(19.0, 1400, 0.6, 0.12, decay=2, f_end=300)

# --- path B (19.6-34): warm pad + chimes
out += pad([130.81, 164.81, 196.0, 261.63], 19.5, 34.4, 0.17, fade=0.8)
for at, f in [(20.6, 784), (20.9, 1046.5)]: out += tone(at, f, 1.5, 0.07, decay=2.5)
for i, f in enumerate([523.25, 659.25, 783.99, 1046.5, 1318.5]): out += tone(24.3 + i * 0.28, f, 1.6, 0.08, decay=2.2)
out += tone(25.7, 2093, 1.2, 0.05, decay=3) + tone(25.75, 2637, 1.2, 0.04, decay=3)  # sparkle
out += burst(28.95, 0.35, 0.12, k=20, decay=8)                     # small spill
for at, f in [(29.8, 659.25), (30.05, 987.77), (30.3, 1318.5)]: out += tone(at, f, 1.6, 0.07, decay=2.2)
for at, f in [(31.3, 523.25), (31.55, 783.99), (31.8, 1046.5)]: out += tone(at, f, 1.6, 0.06, decay=2.2)

# --- ending (34-44): F -> C resolve
out += pad([87.31, 130.81, 174.61, 220.0], 34.0, 39.5, 0.17, fade=1.0)
out += pad([65.41, 130.81, 164.81, 196.0, 261.63], 38.8, 44.0, 0.18, fade=1.2)
out += tone(34.3, 523.25, 2.0, 0.06, decay=1.5) + tone(39.5, 783.99, 2.5, 0.06, decay=1.2) + tone(39.5, 1046.5, 2.5, 0.05, decay=1.2)

# master: fade in/out, normalise
out *= np.clip(t / 0.05, 0, 1) * np.clip((DUR - t) / 2.0, 0, 1)
out = out / np.max(np.abs(out)) * 0.85
pcm = (out * 32767).astype(np.int16)
with wave.open(sys.argv[1], 'wb') as wf:
    wf.setnchannels(1); wf.setsampwidth(2); wf.setframerate(SR); wf.writeframes(pcm.tobytes())
print('ok', DUR)
