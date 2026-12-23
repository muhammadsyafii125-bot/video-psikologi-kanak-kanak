"""Episode 03b (journey style): felt piano + pad + gliding lead, crickets, footsteps, bubble pops, crown chimes, cracking glass, water drops, growing plucks.
usage: python3 audio.py out.wav"""
import numpy as np, wave, sys, re, json, os
SR = 44100; DUR = 48.6; KEY = -2; N = int(SR * DUR); t = np.arange(N) / SR; rng = np.random.default_rng(3)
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
BAR = 3.2; CH = [(41, (57, 60, 64, 67)), (43, (59, 62, 67, 69)), (40, (55, 59, 64, 67)), (45, (57, 60, 64, 71))]
for b in range(int(DUR / BAR) + 1):
    r, ch = CH[b % 4]; at = b * BAR
    add(mus, at, .34 * tone(hz(r), 3.4, .9, (1, .5, .2))); add(mus, at, .2 * tone(hz(r - 12), 3.4, .7))
    for k, m in enumerate(ch): add(mus, at + .015 * k, .085 * tone(hz(m), 3.2, 1.2, (1, .4, .12)))
    for k, m in ((2, ch[1] + 12), (3, ch[3] + 0), (5, ch[2] + 12), (6, ch[0] + 12)):
        if b > 1: add(mus, at + k * BAR / 8, .05 * tone(hz(m), 2, 1.9, (1, .3, .08)))
    x = np.arange(int((BAR + .8) * SR)) / SR; env = np.clip(x / 1.1, 0, 1) * np.clip((BAR + .8 - x) / .9, 0, 1)
    add(mus, at, .021 * env * smooth(sum(np.sin(2 * np.pi * (hz(m) + d) * x) + .3 * np.sin(4 * np.pi * (hz(m) + d) * x) for m in ch for d in (-.4, .4)), 7))
# lead: one breathy voice sliding between notes
LEAD = [(6.4, 79), (7.2, 76), (8.4, 74), (9.6, 72), (11.2, None), (12.8, 72), (13.6, 76), (14.8, 79), (16, 74), (17.2, 71), (18.4, None), (19.2, 71), (20, 74), (21.2, 76), (22.4, 72), (24, 69), (25.6, 72), (26.4, 76), (27.6, None), (28.8, 74), (30.4, 79), (32, 76), (33.2, 71), (35.2, 72), (36.4, 76), (37.4, 81), (38.4, 79), (40, 74), (41.6, 74), (43.2, 71), (44.8, 71), (46.4, 72), (48, None)]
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
for at in [T(q) for q in (2.3, 3.7, 10.9, 12.5, 14.15, 21.2, 23.3, 28)] + [B(q) for q in (5.5, 14.2, 24.7, 26.3, 31)]: pop(at)
def knock(at, m, v=.2):   # wooden block
    add(fx, at, v * (tone(hz(m), .14, 34, (1, 0, .5)) + .5 * drop(420, 210, .14, 40))); add(fx, at, v * .5 * noise(.03, 3, 130))
def ping(at, m, v): add(fx, at, v * tone(hz(m), 1.5, 3.2, (1, 0, .35, 0, .2)))
for at, b, v in ((5.0, 86, .07), (13.3, 81, .09), (18.5, 74, .11)):   # the crown lands, then gets bigger and lower
    for i, m in enumerate((0, 5, 9)): ping(T(at) + i * .055, b + m, v * (1 - .2 * i))
    add(fx, T(at), 1.6 * v * drop(190 - 4 * b * .5, 60, .3, 14))
def rustle(at, v=.1): add(fx, at, v * noise(.24, 3, 15, .03))
for at in (T(10.25), B(10.25) + .02, T(19.55), B(21.95), T(5.0), T(14.0), T(23.6)): rustle(at, .08)
for i, at in enumerate((19.95, 20.15, 20.3, 20.42, 20.5)): add(fx, T(at), (.1 + .03 * i) * (noise(.06, 2, 90) + tone(2100 + 350 * i, .06, 60)))   # cracks
add(fx, T(20.6), .7 * drop(125, 36, 1.2, 4.5)); add(fx, T(20.6), .3 * noise(.5, 2, 11))                                                   # it shatters
for i in range(26): add(fx, T(20.6) + .02 + rng.random() ** 1.6 * 1.5, .055 * rng.uniform(.4, 1) * tone(rng.uniform(2200, 6200), .35, 14, (1, .4)))
for i in range(13): add(fx, B(5.7) + i * .115, .05 * drop(rng.uniform(900, 1500), rng.uniform(600, 800), .1, 40))                         # watering
x = np.arange(int(.7 * SR)) / SR
for k in range(5): add(fx, B(15.0) + k * .13, .05 * noise(.09, 3, 30, .02))                                                              # pencil
for i, m in enumerate((76, 81)): add(fx, B(15.75) + i * .1, .09 * tone(hz(m), .7, 5, (1, .3)))                                           # right answer
for n, (a0, d, k) in enumerate([(5.9, 1.5, 6), (15.1, 1.3, 9), (27.9, 1.9, 15)]):                                                         # growing: a rising run of plucks
    for i in range(k): add(fx, B(a0 + i / k * d), (.06 + .02 * n) * tone(hz((60, 64, 67, 69, 72)[i % 5] + 12 * (i // 5) + (0 if n == 2 else 7)), .6, 8, (1, .5, .2)))
    x = np.arange(int(d * SR)) / SR; add(fx, B(a0), (.02 + .015 * n) * smooth(rng.standard_normal(len(x)), 8) * 2.8 * np.sin(np.pi * x / d))
def shimmer(at, base, v=.06):
    for i, m in enumerate((0, 4, 7, 12, 16)): add(fx, at + i * .065, v * tone(hz(base + m), 1.6, 2.6, (1, .25, .1)))
for i, at in enumerate((7.4, 16.4, 29.8)): shimmer(B(at), 84, .055 + .008 * i)
for at in (T(9.62), B(9.87), T(18.37), B(19.97)): add(fx, at, .075 * tone(hz(91), 1, 4.5, (1, 0, .4)))   # age signs
for at in (T(25.3), B(27.4)): add(fx, at, .1 * noise(.35, 30, 9, .08))                  # sitting down
for n, (c0, c1, c2, c3) in enumerate(CLOSE):   # close-ups: a soft inhale as the camera pushes in, then a heartbeat
    x = np.arange(int((c1 - c0 + .25) * SR)) / SR; d = c1 - c0 + .25; add(fx, c0, .085 * smooth(rng.standard_normal(len(x)), 12) * 3.4 * np.sin(np.pi * x / d) ** 2)
    b = c1; step = (9, .95, .95, 1.05)[n]
    while b < c2 - .15:
        for o, v in ((0, .3), (.2, .2)): add(fx, b + o, v * drop(82, 48, .25, 15))
        b += step
for i, m in enumerate((79, 84)): add(fx, 3.25 + i * .16, .05 * tone(hz(m), 1.2, 3, (1, .3)))   # hope
x = np.arange(int(1.1 * SR)) / SR; add(fx, 40.0, .11 * smooth(rng.standard_normal(len(x)), 10) * 3 * (x / 1.1) ** 2 * np.clip((1.1 - x) / .15, 0, 1)); add(fx, 41.05, .5 * drop(90, 36, 1.6, 2.8))
mus *= (1 - .6 * np.clip((t - T(20.6)) / .3, 0, 1) * np.clip((T(23.4) - t) / 1.2, 0, 1)) * np.clip(t / .2, 0, 1); 
o = (mus / np.max(np.abs(mus)) * .62 + fx) * np.clip((DUR - t) / 1.6, 0, 1); o = np.tanh(o * 1.1); o = o / np.max(np.abs(o)) * .9
with wave.open(sys.argv[1], 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((o * 32767).astype(np.int16).tobytes())
