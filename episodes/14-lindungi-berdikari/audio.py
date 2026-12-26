"""Episode 14 (journey style): felt piano and pad, marimba figure, footsteps, bubble pops, a glass bubble that rings deeper each time it thickens, a bus, and jingling keys under rising bells.
usage: python3 audio.py out.wav"""
import numpy as np, wave, sys, re, json, os
SR = 44100; DUR = 49.4; KEY = 0; N = int(SR * DUR); t = np.arange(N) / SR; rng = np.random.default_rng(14)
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
BAR = 3.2; CH = [(41, (57, 60, 65, 69)), (48, (55, 60, 64, 67)), (43, (55, 59, 62, 67)), (45, (57, 60, 64, 69))]
for b in range(int(DUR / BAR) + 1):
    r, ch = CH[b % 4]; at = b * BAR
    add(mus, at, .34 * tone(hz(r), 3.4, .9, (1, .5, .2))); add(mus, at, .2 * tone(hz(r - 12), 3.4, .7))
    for k, m in enumerate(ch): add(mus, at + .015 * k, .085 * tone(hz(m), 3.2, 1.2, (1, .4, .12)))
    for k, m in ((2, ch[1] + 12), (3, ch[3] + 0), (5, ch[2] + 12), (6, ch[0] + 12)):
        if b > 1: add(mus, at + k * BAR / 8, .05 * tone(hz(m), 2, 1.9, (1, .3, .08)))
    x = np.arange(int((BAR + .8) * SR)) / SR; env = np.clip(x / 1.1, 0, 1) * np.clip((BAR + .8 - x) / .9, 0, 1)
    add(mus, at, .021 * env * smooth(sum(np.sin(2 * np.pi * (hz(m) + d) * x) + .3 * np.sin(4 * np.pi * (hz(m) + d) * x) for m in ch for d in (-.4, .4)), 7))
# music box: a skipping figure, an octave up
for b in range(2, int(DUR / BAR)):
    ch = CH[b % 4][1]
    for k, i in ((0, 3), (1, 2), (3, 1), (4, 3), (6, 2)): add(mus, b * BAR + k * BAR / 8, .032 * tone(hz(ch[i] + 24), 1.6, 3.4, (1, 0, .3, 0, .12)))
# lead: one breathy voice sliding between notes
LEAD = []
for b, ms in enumerate([(69, None), (72, 76), (74, 71), (72, None), (77, 76), (76, 72), (74, 79), (76, None), (72, 69), (67, 72), (71, 74), (72, 76), (81, 77), (79, 76), (74, 71), (72, 72)]): LEAD += [(b * 3.2, ms[0] if b > 1 else None), (b * 3.2 + 1.9, ms[1] if b > 1 else None)]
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
for M, s, e, d, v in [(T, .05, 1.85, .36, .2), (T, .15, 1.6, .22, .09), (T, 7.1, 9.9, .4, .19), (T, 7.5, 10, .27, .09), (B, 8.7, 10.6, .3, .16), (B, 8.7, 10.3, .27, .1), (B, 12.75, 13.7, .24, .13), (T, 12.75, 13.7, .28, .1), (T, 15.6, 19, .39, .19), (T, 15.7, 18.8, .37, .13), (B, 18.1, 20.8, .36, .15), (B, 18.3, 20.9, .34, .12)]:
    x = s; i = 0
    while x < e:
        add(fx, M(x), v * (drop(120, 62, .12, 38) + .35 * noise(.12, 9, 60)) * (1 if i % 2 else .8)); x += d; i += 1
# ---- moments
def pop(at): add(fx, at, .17 * tone(520, .09, 32) + .13 * tone(880, .09, 40)); add(fx, at + .035, .09 * tone(1240, .08, 50))
for at in [T(q) for q in (3.35, 4.75, 10.6, 11.7, 13.6, 20, 22.6, 24.6, 27.4)] + [B(q) for q in (4.65, 6.3, 10.6, 11.75, 14.3, 15.25, 21.6, 23.3, 25.3, 28.9, 31)]: pop(at)
def knock(at, m, v=.2):   # wooden block
    add(fx, at, v * (tone(hz(m), .14, 34, (1, 0, .5)) + .5 * drop(420, 210, .14, 40))); add(fx, at, v * .5 * noise(.03, 3, 130))
def ping(at, m, v): add(fx, at, v * tone(hz(m), 1.5, 3.2, (1, 0, .35, 0, .2)))
def rustle(at, v=.1): add(fx, at, v * noise(.24, 3, 15, .03))
def glass(at, m, v):   # the bubble closes: a swell, a wet glass ring, a low thump
    x = np.arange(int(.35 * SR)) / SR; add(fx, at, v * .5 * np.sin(2 * np.pi * np.cumsum(180 + 700 * (x / .35) ** 2) / SR) * np.sin(np.pi * x / .35) ** 2)
    for k, a in ((1, 1), (2.76, .45), (5.4, .2)): add(fx, at + .22, v * a * tone(hz(m) * k, 2.2, 2.2 * k ** .5)); add(fx, at + .22, v * a * .6 * tone(hz(m) * k * 1.006, 2.2, 2.2 * k ** .5))
    add(fx, at + .2, 1.6 * v * drop(130, 50, .3, 13))
for a, m, v in ((5.7, 76, .12), (11.8, 71, .15), (22.6, 64, .19)): glass(T(a), m, v)
for i in range(6): rustle(B(4.9) + i * .19, .06)     # she works at the shoe
for M, a in ((T, 5.5), (B, 6.1)): knock(M(a), 60, .16); rustle(M(a) - .12, .07)
for M, a in ((T, 13), (B, 13.75)): rustle(M(a), .1); ping(M(a) + .12, 93, .05); ping(M(a) + .2, 97, .05)   # bread and coins
def jingle(at, n, v=.05):
    for i in range(4 + 3 * n): add(fx, at + .35 * rng.random(), v * tone(hz(98 + 12 * rng.random()), .4, 13, (1, 0, .5, 0, .25)))
for i, a in enumerate((7.1, 15.5, 28)): jingle(B(a), i + 1); knock(B(a), 79, .1)
for q in (18.6, 19.4, 20.2): jingle(B(q), 1, .018)
def horn(at, v): [add(fx, at + o, v * sum(tone(hz(m), d, .5, (1, .5, .3, .15), .02) for m in (62, 66))) for o, d in ((0, .16), (.24, .34))]
horn(T(25.2), .05)
x = np.arange(int(3.2 * SR)) / SR; r = 46 + 22 * np.clip(x / 2.4, 0, 1); ph = 2 * np.pi * np.cumsum(r) / SR; add(fx, T(25.6), .12 * (np.sin(ph) + .6 * np.sin(2 * ph) + .35 * np.sin(3 * ph) + .5 * smooth(rng.standard_normal(len(x)), 40) * 3) * np.clip(x / .4, 0, 1) * np.clip((3.2 - x) / 2, 0, 1) ** 1.5)   # the bus leaves
def shimmer(at, base, v=.06):
    for i, m in enumerate((0, 4, 7, 12, 16)): add(fx, at + i * .065, v * tone(hz(base + m), 1.6, 2.6, (1, .25, .1)))
for i, at in enumerate((7.15, 15.55, 28.05)): shimmer(B(at), 84, .055 + .008 * i)
for at in (T(9.37), B(9.77), T(17.87), B(19.65)): add(fx, at, .075 * tone(hz(91), 1, 4.5, (1, 0, .4)))   # age signs
for n, (c0, c1, c2, c3) in enumerate(CLOSE):   # close-ups: a soft inhale as the camera pushes in, then a heartbeat
    x = np.arange(int((c1 - c0 + .25) * SR)) / SR; d = c1 - c0 + .25; add(fx, c0, .085 * smooth(rng.standard_normal(len(x)), 12) * 3.4 * np.sin(np.pi * x / d) ** 2)
    b = c1; step = (9, .95, .95, 1.05)[n]
    while b < c2 - .15:
        for o, v in ((0, .3), (.2, .2)): add(fx, b + o, v * drop(82, 48, .25, 15))
        b += step
x = np.arange(int(1.1 * SR)) / SR; add(fx, 40.8, .11 * smooth(rng.standard_normal(len(x)), 10) * 3 * (x / 1.1) ** 2 * np.clip((1.1 - x) / .15, 0, 1)); add(fx, 41.85, .5 * drop(90, 36, 1.6, 2.8))
mus *= (1 - .6 * np.clip((t - T(27.4)) / .3, 0, 1) * np.clip((T(29.2) - t) / 1.2, 0, 1)) * np.clip(t / .2, 0, 1); 
o = (mus / np.max(np.abs(mus)) * .62 + fx) * np.clip((DUR - t) / 1.6, 0, 1); o = np.tanh(o * 1.1); o = o / np.max(np.abs(o)) * .9
with wave.open(sys.argv[1], 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((o * 32767).astype(np.int16).tobytes())
