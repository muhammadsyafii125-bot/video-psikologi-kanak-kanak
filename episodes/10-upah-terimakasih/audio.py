"""Episode 10 (journey style): warm felt piano and pad, plucked melody, footsteps, bubble pops, oranges tumbling, wind and broom strokes, a cash-till ring for each price tag, rising bells and a squeak for each balloon.
usage: python3 audio.py out.wav"""
import numpy as np, wave, sys, re, json, os
SR = 44100; DUR = 48.6; KEY = -3; N = int(SR * DUR); t = np.arange(N) / SR; rng = np.random.default_rng(10)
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
BAR = 3.2; CH = [(48, (55, 60, 64, 67)), (43, (55, 59, 62, 67)), (45, (57, 60, 64, 69)), (41, (57, 60, 65, 69))]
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
    for k, i in ((0, 1), (2, 2), (3, 3), (5, 2), (6, 3)): add(mus, b * BAR + k * BAR / 8, .032 * tone(hz(ch[i] + 24), 1.6, 3.4, (1, 0, .3, 0, .12)))
# lead: one breathy voice sliding between notes
LEAD = [(6.4, 76), (8, 74), (9.6, 71), (11.2, None), (12.8, 72), (14.4, 76), (16, 79), (17.6, 74), (18.6, None), (19.2, 76), (20.8, 72), (22.4, 69), (24, 72), (25.6, 76), (27.2, 72), (28, None), (28.8, 74), (30.4, 71), (32, 72), (33.6, 76), (35.2, 77), (36.8, 81), (38.4, 79), (40, 76), (41.6, 74), (43.2, 71), (44.8, 72), (46.4, 76), (47.4, 72)]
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
for M, s, e, d, v in [(T, .05, 1.95, .36, .2), (T, .15, 1.9, .22, .09), (T, 7.1, 10, .4, .19), (T, 7.6, 10.3, .27, .09), (B, 8.7, 10.6, .32, .12), (T, 15.8, 18.6, .39, .19), (T, 16.2, 19.3, .37, .13), (T, 27.5, 28.5, .4, .15), (B, 9, 10.7, .3, .16), (B, 18, 20.5, .32, .11)]:
    x = s; i = 0
    while x < e:
        add(fx, M(x), v * (drop(120, 62, .12, 38) + .35 * noise(.12, 9, 60)) * (1 if i % 2 else .8)); x += d; i += 1
# ---- moments
def pop(at): add(fx, at, .17 * tone(520, .09, 32) + .13 * tone(880, .09, 40)); add(fx, at + .035, .09 * tone(1240, .08, 50))
for at in [T(q) for q in (3.45, 5, 10.9, 12.15, 13.3, 20.55, 21.75, 24.7, 26.1, 29.2)] + [B(q) for q in (6.35, 14.4, 23.05, 27.4, 31)]: pop(at)
def knock(at, m, v=.2):   # wooden block
    add(fx, at, v * (tone(hz(m), .14, 34, (1, 0, .5)) + .5 * drop(420, 210, .14, 40))); add(fx, at, v * .5 * noise(.03, 3, 130))
def ping(at, m, v): add(fx, at, v * tone(hz(m), 1.5, 3.2, (1, 0, .35, 0, .2)))
def rustle(at, v=.1): add(fx, at, v * noise(.24, 3, 15, .03))
def till(at, n):   # cash till: clunk, two bright bells, a scatter of coins; heavier every time
    v = (.8, 1, 1.35)[n]; add(fx, at, v * .22 * drop(190 - 25 * n, 60, .3 + .1 * n, 16)); add(fx, at, v * .05 * noise(.06, 2, 70))
    for d in (.09, .2): add(fx, at + d, v * .075 * (tone(2093, 1, 5) + .6 * tone(3168, 1, 6)))
    for i in range(3 + 3 * n): add(fx, at + .3 + .07 * i + .03 * rng.random(), v * .03 * tone(3300 + 1500 * rng.random(), .16, 26, (1, .5)))
    if n == 2: add(fx, at, .4 * drop(75, 36, 1.1, 5))
for n, q in enumerate((5.7, 13.75, 21.95)): till(T(q), n)
def spill(at, k):   # basket tips, oranges bounce
    rustle(at - .05, .13)
    for i in range(k): add(fx, at + .43 + .07 * i, .17 * drop(260 - 18 * i, 120, .13, 30)); add(fx, at + .6 + .08 * i, .07 * drop(240 - 18 * i, 120, .1, 36))
spill(T(2.25), 3); spill(T(20.3), 5); spill(B(21), 4)
def pick(at): add(fx, at + .1, .08 * tone(620, .07, 40)); knock(at + .72, 60, .08)
for M, L in ((T, (3.4, 3.75, 4.15, 27.9, 29)), (B, (24.5, 25, 25.5, 26))): [pick(M(q)) for q in L]
x = np.arange(int(1.7 * SR)) / SR; add(fx, T(10), .16 * smooth(rng.standard_normal(len(x)), 40) * 6.3 * np.sin(np.pi * x / 1.7) ** 2)   # the gust
for q in (12.7, 13.2, 13.75, 14.25): add(fx, B(q), .09 * noise(.3, 4, 9, .1))   # two brooms
rustle(T(13.35), .09); knock(T(5.3), 76, .07)   # a crisp note, a lollipop
for n, a0 in enumerate((6.95, 14.75, 27.6)):   # balloons: soft inflating squeak, then bells climbing
    for i in range((1, 2, 4)[n]):
        x = np.arange(int(.3 * SR)) / SR; at = B(a0) + i * .13; add(fx, at, .035 * np.sin(2 * np.pi * np.cumsum(420 + 60 * i + 900 * x) / SR) * np.sin(np.pi * x / .3))
        add(fx, at + .26, .09 * tone(hz(79 + (0, 4, 7, 12)[i]), 1.2, 4, (1, .3, .1)))
def shimmer(at, base, v=.06):
    for i, m in enumerate((0, 4, 7, 12, 16)): add(fx, at + i * .065, v * tone(hz(base + m), 1.6, 2.6, (1, .25, .1)))
for i, at in enumerate((7.3, 15.2, 28.2)): shimmer(B(at), 84, .055 + .008 * i)
for at in (T(9.62), B(9.87), T(18.37), B(19.97)): add(fx, at, .075 * tone(hz(91), 1, 4.5, (1, 0, .4)))   # age signs
for at in (T(26.8), B(24.3)): add(fx, at, .1 * noise(.35, 30, 9, .08))                  # sitting down
for n, (c0, c1, c2, c3) in enumerate(CLOSE):   # close-ups: a soft inhale as the camera pushes in, then a heartbeat
    x = np.arange(int((c1 - c0 + .25) * SR)) / SR; d = c1 - c0 + .25; add(fx, c0, .085 * smooth(rng.standard_normal(len(x)), 12) * 3.4 * np.sin(np.pi * x / d) ** 2)
    b = c1; step = (9, .95, .95, 1.05)[n]
    while b < c2 - .15:
        for o, v in ((0, .3), (.2, .2)): add(fx, b + o, v * drop(82, 48, .25, 15))
        b += step
x = np.arange(int(1.1 * SR)) / SR; add(fx, 40.0, .11 * smooth(rng.standard_normal(len(x)), 10) * 3 * (x / 1.1) ** 2 * np.clip((1.1 - x) / .15, 0, 1)); add(fx, 41.05, .5 * drop(90, 36, 1.6, 2.8))
mus *= (1 - .6 * np.clip((t - T(21.9)) / .3, 0, 1) * np.clip((T(24.2) - t) / 1.2, 0, 1)) * np.clip(t / .2, 0, 1); 
o = (mus / np.max(np.abs(mus)) * .62 + fx) * np.clip((DUR - t) / 1.6, 0, 1); o = np.tanh(o * 1.1); o = o / np.max(np.abs(o)) * .9
with wave.open(sys.argv[1], 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((o * 32767).astype(np.int16).tobytes())
