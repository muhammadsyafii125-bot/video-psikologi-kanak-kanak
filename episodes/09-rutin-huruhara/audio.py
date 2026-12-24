"""Episode 09 (journey style): music-box lullaby over felt piano and pad, crickets, footsteps, bubble pops, alarm clock, sour string plucks for the tangle, knitting clicks and rising plucks for the scarf.
usage: python3 audio.py out.wav"""
import numpy as np, wave, sys, re, json, os
SR = 44100; DUR = 48.6; KEY = 0; N = int(SR * DUR); t = np.arange(N) / SR; rng = np.random.default_rng(9)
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
BAR = 3.2; CH = [(48, (55, 60, 64, 67)), (45, (57, 60, 64, 69)), (41, (57, 60, 65, 69)), (43, (55, 59, 62, 67))]
for b in range(int(DUR / BAR) + 1):
    r, ch = CH[b % 4]; at = b * BAR
    add(mus, at, .34 * tone(hz(r), 3.4, .9, (1, .5, .2))); add(mus, at, .2 * tone(hz(r - 12), 3.4, .7))
    for k, m in enumerate(ch): add(mus, at + .015 * k, .085 * tone(hz(m), 3.2, 1.2, (1, .4, .12)))
    for k, m in ((2, ch[1] + 12), (3, ch[3] + 0), (5, ch[2] + 12), (6, ch[0] + 12)):
        if b > 1: add(mus, at + k * BAR / 8, .05 * tone(hz(m), 2, 1.9, (1, .3, .08)))
    x = np.arange(int((BAR + .8) * SR)) / SR; env = np.clip(x / 1.1, 0, 1) * np.clip((BAR + .8 - x) / .9, 0, 1)
    add(mus, at, .021 * env * smooth(sum(np.sin(2 * np.pi * (hz(m) + d) * x) + .3 * np.sin(4 * np.pi * (hz(m) + d) * x) for m in ch for d in (-.4, .4)), 7))
# music box: a small lullaby figure, an octave up
for b in range(2, int(DUR / BAR)):
    ch = CH[b % 4][1]
    for k, i in ((0, 3), (1, 2), (3, 1), (4, 3), (7, 2)): add(mus, b * BAR + k * BAR / 8, .032 * tone(hz(ch[i] + 24), 1.6, 3.4, (1, 0, .3, 0, .12)))
# lead: one breathy voice sliding between notes
LEAD = [(6.4, 67), (7.6, 72), (8.8, 76), (9.6, 74), (11.2, None), (12.8, 79), (14, 76), (15.2, 72), (16, 76), (17.6, 72), (18.6, None), (19.2, 69), (20.4, 72), (21.6, 77), (22.4, 74), (24, 71), (25.6, 72), (26.8, 76), (28, None), (28.8, 77), (30.4, 76), (32, 74), (33.6, 79), (35.2, 71), (36, 74), (37.4, 79), (38.4, 84), (40, 79), (41.6, 76), (43.2, 72), (44.8, 77), (46.4, 74), (47.4, 72)]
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
for at in [T(q) for q in (2.45, 3.5, 4.95, 10.9, 12.5, 19.6, 21.1, 24.1, 27.8)] + [B(q) for q in (5.9, 14.1, 22.5, 25.5, 31)]: pop(at)
def knock(at, m, v=.2):   # wooden block
    add(fx, at, v * (tone(hz(m), .14, 34, (1, 0, .5)) + .5 * drop(420, 210, .14, 40))); add(fx, at, v * .5 * noise(.03, 3, 130))
def ping(at, m, v): add(fx, at, v * tone(hz(m), 1.5, 3.2, (1, 0, .35, 0, .2)))
for n, at in enumerate((4.9, 13.2, 22.3)):   # the tangle grows: a low thud and scratchy plucks tripping over each other
    v = (.2, .3, .42)[n]; add(fx, T(at), v * drop(110 - 12 * n, 40, .5 + .3 * n, 8 - 2 * n))
    for i in range(9 + 5 * n): add(fx, T(at) + i * .075 + .03 * rng.random(), (.05 + .012 * n) * tone(hz(64 + (0, 6, 1, 7, 3, 9, 2)[i * 3 % 7] - 2 * n), .4, 11, (1, .7, .5, .4, .3)))
def rustle(at, v=.1): add(fx, at, v * noise(.24, 3, 15, .03))
def thump(at, v=.2): add(fx, at, v * drop(170, 70, .16, 26)); rustle(at, .1)
for M in (T, B): thump(M(2.65))   # the teddy lands
rustle(B(4.7), .08); rustle(B(6.05), .1)   # teddy back, book opens
for M in (T, B):   # alarm clock (both lives, a shade apart)
    a, e = M(10.2), M(12.4); x = np.arange(int((e - a) * SR)) / SR
    add(fx, a, .045 * (np.sin(2 * np.pi * 2140 * x) + .6 * np.sin(2 * np.pi * 3270 * x)) * (.5 + .5 * np.sign(np.sin(2 * np.pi * 21 * x))) * ((x % .62) < .42) * np.clip(x / .01, 0, 1) * np.clip((e - a - x) / .5, 0, 1))
knock(B(13.1), 67, .16)
for i, q in enumerate((13.8, 14.4, 15)): add(fx, B(q), .07 * noise(.16, 3, 16, .03)); ping(B(q + .2), 79 + (0, 4, 7)[i], .07)   # each step is drawn, then ticked
for at in (T(18.4), B(21.8), B(26.9)): rustle(at, .08)
knock(T(23), 72, .22); knock(T(23) + .09, 70, .1)   # the phone slips from his hand
for n, (a0, d, k) in enumerate([(6.9, 1.2, 6), (15.1, 1.3, 9), (27.9, 1.9, 15)]):   # knitting: needle clicks in steady time under a rising run
    for i in range(k): add(fx, B(a0 + i / k * d), (.055 + .015 * n) * tone(hz((60, 64, 67, 72, 74)[i % 5] + 12 * (i // 5) + (0 if n == 2 else 7)), .7, 7, (1, .4, .15)))
    for i in range(int(d * 8)): add(fx, B(a0) + i / 8, .05 * tone(2300 + 500 * (i % 2), .05, 70, (1, .5)))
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
mus *= (1 - .6 * np.clip((t - T(22.2)) / .3, 0, 1) * np.clip((T(24.6) - t) / 1.2, 0, 1)) * np.clip(t / .2, 0, 1); 
o = (mus / np.max(np.abs(mus)) * .62 + fx) * np.clip((DUR - t) / 1.6, 0, 1); o = np.tanh(o * 1.1); o = o / np.max(np.abs(o)) * .9
with wave.open(sys.argv[1], 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((o * 32767).astype(np.int16).tobytes())
