"""Episode 08 (journey style): felt piano + pad + gliding lead, crickets, footsteps, bubble pops, spill, breaking pot, uneasy eye stings, butterfly flutters.
usage: python3 audio.py out.wav"""
import numpy as np, wave, sys, re, json, os
SR = 44100; DUR = 48.6; KEY = -2; N = int(SR * DUR); t = np.arange(N) / SR; rng = np.random.default_rng(8)
mus = np.zeros(N); fx = np.zeros(N)
hz = lambda m: 440 * 2 ** ((m - 69 + KEY) / 12)
smooth = lambda x, k: np.convolve(x, np.ones(k) / k, mode='same')
def add(buf, at, s):
    i = int(at * SR); n = min(len(s), N - i)
    if n > 0 and i >= 0: buf[i:i + n] += s[:n]
def tone(f, d, dec, part=(1,), att=.005):
    x = np.arange(int(d * SR)) / SR
    return sum(a * np.sin(2 * np.pi * f * k * x) * np.exp(-x * dec * (1 + .4 * (k - 1))) for k, a in enumerate(part, 1)) * np.clip(x / att, 0, 1) * np.clip((d - x) / .05, 0, 1)
def drop(f0, f1, d, dec): # pitched thump
    x = np.arange(int(d * SR)) / SR; f = f1 + (f0 - f1) * np.exp(-x * 30); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * dec) * np.clip(x / .002, 0, 1)
def noise(d, k, dec, att=.002):
    x = np.arange(int(d * SR)) / SR; return smooth(rng.standard_normal(len(x)), k) * k ** .5 * np.exp(-x * dec) * np.clip(x / att, 0, 1)
# story time -> video time, per panel, from main.js
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'main.js')).read()
grab = lambda n: np.array(json.loads(re.search(r'const ' + n + r' = (\[\[.*?\]\]);', src).group(1)))
WT, WB, CLOSE = grab('WARP_T'), grab('WARP_B'), json.loads(re.search(r'const CLOSE = (\[\[.*?\]\]);', src).group(1))
T = lambda x: float(np.interp(x, WT[:, 1], WT[:, 0])); B = lambda x: float(np.interp(x, WB[:, 1], WB[:, 0]))
# ---- music: 3.2 s bars
BAR = 3.2; CH = [(45, (57, 60, 64, 67)), (41, (57, 60, 65, 69)), (36, (55, 60, 64, 67)), (43, (55, 59, 62, 69))]
for b in range(int(DUR / BAR) + 1):
    r, ch = CH[b % 4]; at = b * BAR
    add(mus, at, .34 * tone(hz(r), 3.4, .9, (1, .5, .2))); add(mus, at, .2 * tone(hz(r - 12), 3.4, .7))
    for k, m in enumerate(ch): add(mus, at + .015 * k, .085 * tone(hz(m), 3.2, 1.2, (1, .4, .12)))
    for k, m in ((2, ch[1] + 12), (3, ch[3] + 0), (5, ch[2] + 12), (6, ch[0] + 12)):
        if b > 1: add(mus, at + k * BAR / 8, .05 * tone(hz(m), 2, 1.9, (1, .3, .08)))
    x = np.arange(int((BAR + .8) * SR)) / SR; env = np.clip(x / 1.1, 0, 1) * np.clip((BAR + .8 - x) / .9, 0, 1)
    add(mus, at, .021 * env * smooth(sum(np.sin(2 * np.pi * (hz(m) + d) * x) + .3 * np.sin(4 * np.pi * (hz(m) + d) * x) for m in ch for d in (-.4, .4)), 7))
# lead: one breathy voice sliding between notes
LEAD = [(6.4, 76), (7.6, 72), (8.8, 74), (9.6, 72), (11.2, None), (12.8, 72), (14, 79), (15.2, 76), (16.4, 74), (17.6, 71), (18.6, None), (19.2, 72), (20.4, 76), (21.6, 69), (22.8, 72), (24, 77), (25.6, 76), (26.8, 72), (28, None), (28.8, 71), (30.4, 74), (32, 76), (33.6, 79), (35.2, 77), (36.4, 81), (37.6, 79), (38.4, 76), (40, 79), (41.6, 74), (43.2, 71), (44.8, 69), (46.4, 72), (48, None)]
f = np.zeros(N); a = np.zeros(N); cur = 79
for i, (s, m) in enumerate(LEAD):
    e = LEAD[i + 1][0] if i + 1 < len(LEAD) else DUR; q = (t >= s) & (t < e)
    cur = m or cur; f[q] = cur; a[q] = 1 if m else 0
f = smooth(np.where(f == 0, 76, f), int(.13 * SR)); a = smooth(a, int(.35 * SR)); ph = 2 * np.pi * np.cumsum(440 * 2 ** ((f + .18 * np.sin(2 * np.pi * 4.8 * t) - 69 + KEY) / 12)) / SR
mus += .05 * a * (np.sin(ph) + .22 * np.sin(2 * ph) + .06 * np.sin(3 * ph))
# ---- ambience
nz = rng.standard_normal(N); fx += .012 * smooth(nz, 60) * 4
trill = (np.sin(2 * np.pi * 17 * t) > 0) * ((t % 1.3) < .55); fx += .006 * smooth(trill.astype(float), 300) * np.sin(2 * np.pi * 4850 * t)
# ---- footsteps: (start, end, interval, volume)
for M, s, e, d, v in [(T, .05, 1.95, .36, .2), (T, .15, 1.9, .22, .09), (T, 7.1, 10, .4, .19), (T, 7.6, 10.3, .27, .09), (B, 8.7, 10.6, .32, .12), (T, 15.8, 18.6, .39, .19), (T, 16.2, 19.3, .37, .13), (B, 18, 20.5, .32, .11)]:
    x = s; i = 0
    while x < e:
        add(fx, M(x), v * (drop(120, 62, .12, 38) + .35 * noise(.12, 9, 60)) * (1 if i % 2 else .8)); x += d; i += 1
# ---- moments
def pop(at): add(fx, at, .17 * tone(520, .09, 32) + .13 * tone(880, .09, 40)); add(fx, at + .035, .09 * tone(1240, .08, 50))
for at in [T(q) for q in (2.45, 3.7, 10.9, 12.5, 19.6, 21, 23.3, 28)] + [B(q) for q in (5.3, 14.1, 24.5, 26.3, 31)]: pop(at)
def knock(at, m, v=.2):   # wooden block
    add(fx, at, v * (tone(hz(m), .14, 34, (1, 0, .5)) + .5 * drop(420, 210, .14, 40))); add(fx, at, v * .5 * noise(.03, 3, 130))
def ping(at, m, v): add(fx, at, v * tone(hz(m), 1.5, 3.2, (1, 0, .35, 0, .2)))
for n, at in enumerate((4.5, 13.2, 21.9)):   # each wave of eyes: a low thud, a sour cluster, one tick per eye
    v = (.2, .3, .45)[n]; add(fx, T(at), v * drop(110 - 12 * n, 40, .5 + .3 * n, 8 - 2 * n))
    for m in (0, 1, 6): add(fx, T(at) + .02, .04 * (1 + .4 * n) * tone(hz(64 - 3 * n + m), 1.8, 2.2, (1, .5, .3, .2), .08))
    for i in range((3, 4, 7)[n]): add(fx, T(at + .09 * (i + (0, 3, 0)[n] % 7)), .07 * tone(hz(86 - 2 * i), .12, 30, (1, .4)))
def rustle(at, v=.1): add(fx, at, v * noise(.24, 3, 15, .03))
def splash(at): add(fx, at, .22 * noise(.35, 4, 11)); [add(fx, at + .05 * i, .06 * tone(700 + 260 * (i * 3 % 5), .08, 40)) for i in range(6)]
def crash(at): add(fx, at, .3 * noise(.22, 2, 20)); add(fx, at, .28 * drop(300, 120, .2, 22)); [add(fx, at + .02 + .045 * i, (.12 - .013 * i) * tone(1500 + 420 * (i * 3 % 7), .16, 26, (1, .5, .3))) for i in range(8)]
splash(T(2.55)); splash(B(2.55) + .01); knock(T(2.55), 84, .14)
crash(T(10.38)); crash(B(10.38) + .02); knock(T(10.2), 50, .2); knock(B(10.2) + .02, 50, .2)
for i in range(6): rustle(B(5.3 + .28 * i), .06); rustle(B(13.5 + .28 * i), .04)   # wiping, then mending
for i in range(3): knock(B(14.55 + .17 * i), 76 + 3 * i, .1)
for at in (T(18.4), T(19.4), B(21.95)): rustle(at, .08)
knock(T(23), 72, .22); knock(T(23) + .09, 70, .1)   # the hidden phone lands
for n, (a0, d, k) in enumerate([(6.9, 1.2, 6), (15.1, 1.3, 9), (27.9, 1.9, 15)]):   # butterflies: a rising run of plucks over soft flutter
    for i in range(k): add(fx, B(a0 + i / k * d), (.06 + .02 * n) * tone(hz((60, 64, 67, 69, 72)[i % 5] + 12 * (i // 5) + (0 if n == 2 else 7)), .6, 8, (1, .5, .2)))
    for i in range(int(d * 14)): add(fx, B(a0) + i / 14, .035 * noise(.05, 14, 40, .012))
def shimmer(at, base, v=.06):
    for i, m in enumerate((0, 4, 7, 12, 16)): add(fx, at + i * .065, v * tone(hz(base + m), 1.6, 2.6, (1, .25, .1)))
for i, at in enumerate((8.0, 16.4, 29.8)): shimmer(B(at), 84, .055 + .008 * i)
for at in (T(9.62), B(9.87), T(18.37), B(19.97)): add(fx, at, .075 * tone(hz(91), 1, 4.5, (1, 0, .4)))   # age signs
for at in (T(25.3), B(27.4)): add(fx, at, .1 * noise(.35, 30, 9, .08))                  # sitting down
for n, (c0, c1, c2, c3) in enumerate(CLOSE):   # close-ups: a soft inhale as the camera pushes in, then a heartbeat
    x = np.arange(int((c1 - c0 + .25) * SR)) / SR; d = c1 - c0 + .25; add(fx, c0, .085 * smooth(rng.standard_normal(len(x)), 12) * 3.4 * np.sin(np.pi * x / d) ** 2)
    b = c1; step = (9, .95, .95, 1.05)[n]
    while b < c2 - .15:
        for o, v in ((0, .3), (.2, .2)): add(fx, b + o, v * drop(82, 48, .25, 15))
        b += step
x = np.arange(int(1.1 * SR)) / SR; add(fx, 40.0, .11 * smooth(rng.standard_normal(len(x)), 10) * 3 * (x / 1.1) ** 2 * np.clip((1.1 - x) / .15, 0, 1)); add(fx, 41.05, .5 * drop(90, 36, 1.6, 2.8))
mus *= (1 - .6 * np.clip((t - T(21.8)) / .3, 0, 1) * np.clip((T(24) - t) / 1.2, 0, 1)) * np.clip(t / .2, 0, 1); 
o = (mus / np.max(np.abs(mus)) * .62 + fx) * np.clip((DUR - t) / 1.6, 0, 1); o = np.tanh(o * 1.1); o = o / np.max(np.abs(o)) * .9
with wave.open(sys.argv[1], 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((o * 32767).astype(np.int16).tobytes())
