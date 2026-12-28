"""Episode 19 (journey style): piano, pad and marimba, footsteps, bubble pops, a wind-up key that ratchets and runs down, cardboard knocks, and a chime chord that gains a note group for each creation.
usage: python3 audio.py out.wav"""
import numpy as np, wave, sys, re, json, os
SR = 44100; DUR = 49.4; KEY = -1; N = int(SR * DUR); t = np.arange(N) / SR; rng = np.random.default_rng(19)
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
BAR = 3.2; CH = [(45, (57, 60, 64, 69)), (41, (57, 60, 65, 69)), (48, (55, 60, 64, 67)), (43, (55, 59, 62, 67))]
for b in range(int(DUR / BAR) + 1):
    r, ch = CH[b % 4]; at = b * BAR
    add(mus, at, .34 * tone(hz(r), 3.4, .9, (1, .5, .2))); add(mus, at, .2 * tone(hz(r - 12), 3.4, .7))
    for k, m in enumerate(ch): add(mus, at + .015 * k, .085 * tone(hz(m), 3.2, 1.2, (1, .4, .12)))
    for k, m in ((2, ch[1] + 12), (3, ch[3] + 0), (5, ch[2] + 12), (6, ch[0] + 12)):
        if b > 1: add(mus, at + k * BAR / 8, .05 * tone(hz(m), 2, 1.9, (1, .3, .08)))
    x = np.arange(int((BAR + .8) * SR)) / SR; env = np.clip(x / 1.1, 0, 1) * np.clip((BAR + .8 - x) / .9, 0, 1)
    add(mus, at, .021 * env * smooth(sum(np.sin(2 * np.pi * (hz(m) + d) * x) + .3 * np.sin(4 * np.pi * (hz(m) + d) * x) for m in ch for d in (-.4, .4)), 7))
# marimba: a rolling figure
for b in range(2, int(DUR / BAR)):
    ch = CH[b % 4][1]
    for k, i in ((0, 0), (2, 2), (3, 3), (5, 1), (6, 2), (7, 3)): add(mus, b * BAR + k * BAR / 8, .05 * tone(hz(ch[i] + 12), .7, 7, (1, 0, 0, .22)))
# lead: one breathy voice sliding between notes
LEAD = []
for b, ms in enumerate([(76, None), (72, None), (72, 76), (74, 72), (69, 72), (76, 74), (72, 74), (67, None), (76, 77), (79, 76), (72, 69), (77, 76), (74, 71), (76, 79), (81, 79), (76, 76)]): LEAD += [(b * 3.2, ms[0] if b > 1 else None), (b * 3.2 + 1.9, ms[1] if b > 1 else None)]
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
for M, s, e, d, v in [(M, .05, 1.4, .22, .11) for M in (T, B)] + [(M, s + o, s + 2.8, d, v) for M in (T, B) for s in (10, 20.8) for o, d, v in ((0, .38, .12), (.1, .3, .07))]:
    x = s; i = 0
    while x < e:
        add(fx, M(x), v * (drop(120, 62, .12, 38) + .35 * noise(.12, 9, 60)) * (1 if i % 2 else .8)); x += d; i += 1
# ---- moments
def pop(at): add(fx, at, .17 * tone(520, .09, 32) + .13 * tone(880, .09, 40)); add(fx, at + .035, .09 * tone(1240, .08, 50))
say = re.findall(r"say\('([TB])(\w+)', '[^']*', ([\d.]+), ([\d.]+)", src)
for at in sorted({round((T if p == 'T' else B)(float(s)), 2) for p, who, s, e in say}): pop(at)
def knock(at, m, v=.2):   # wooden block
    add(fx, at, v * (tone(hz(m), .14, 34, (1, 0, .5)) + .5 * drop(420, 210, .14, 40))); add(fx, at, v * .5 * noise(.03, 3, 130))
def ping(at, m, v): add(fx, at, v * tone(hz(m), 1.5, 3.2, (1, 0, .35, 0, .2)))
def rustle(at, v=.1): add(fx, at, v * noise(.24, 3, 15, .03))
clack = lambda at, v=.16, m=76: knock(at, m, v)
# top: each time mum fills the gap the key is wound (quick ratchet), then the clockwork runs down and stops
WIND = json.loads(re.search(r'const WIND = (\[.*?\])', src).group(1))
for n, q in enumerate(WIND):
    x = T(q); v = .07 + .018 * n
    for i in range(11): add(fx, x + i * .052, v * tone(hz(88 - 3 * n + i * .5), .06, 60, (1, .5, .3))); add(fx, x + i * .052, v * noise(.02, 2, 180, .001))
    add(fx, x, (.16 + .05 * n) * drop(150, 52, .4, 9)); x += .65; d = .085
    while d < .42: q2 = v * .55 * (.085 / d) ** .4; add(fx, x, q2 * tone(hz(79 - 3 * n), .06, 60, (1, .4))); add(fx, x, .6 * q2 * noise(.02, 2, 180, .001)); x += d; d *= 1.115
add(fx, T(23.4), .24 * drop(110, 45, .6, 7))
# toys land; the car whirrs for a moment
clack(T(4.3), .15, 67); x = np.arange(int(1.5 * SR)) / SR; add(fx, T(4.35), .022 * np.sign(np.sin(2 * np.pi * np.cumsum(170 * np.exp(-x * .5)) / SR)) * (.6 + .4 * np.sin(2 * np.pi * 9 * x)) * np.clip((1.5 - x) / .8, 0, 1))
for i, q in enumerate((9.0, 9.4, 9.75)): add(fx, T(q), (.2 - .05 * i) * drop(170, 85, .16, 24))
rustle(T(13.95), .08); rustle(T(14.2), .06)
# bottom: cardboard becomes a ship, a robot, a bird
rustle(B(7.95)); add(fx, B(8.35), .18 * drop(130, 70, .2, 20)); rustle(B(8.45), .12); clack(B(8.6), .14, 79)
for i in range(3): add(fx, B(8.9 + i * .45), .05 * noise(.5, 14, 5, .18))   # little waves
for at, m in ((14.3, 60), (14.9, 64), (15.6, 60), (16.2, 67), (16.75, 72), (17.3, 76)): clack(B(at), .17, m)
for i, m in enumerate((84, 88, 91)): add(fx, B(17.75) + i * .08, .06 * tone(hz(m), .09, 18, (1, 0, .33, 0, .2)))   # robot switches on
for at, m in ((24.65, 60), (26.65, 67), (28.55, 72), (29.55, 76)): rustle(B(at) - .05, .08); clack(B(at), .16, m)
x = 30.45
while x < 35: add(fx, B(x), .05 * noise(.13, 10, 14, .03) * (1 if x < 33 else .6)); x += .785 / (1 if x < 33.5 else 2.3)
# chalk drawings fly up and come alive
def ping(at, m, v): add(fx, at, v * tone(hz(m), 1.5, 3.2, (1, 0, .35, 0, .2)))
FREE = json.loads(re.search(r'FREE = (\[.*?\])', src).group(1))
for n, q in enumerate(FREE):
    for i in range(8): ping(B(q) + i * .11, (72, 74, 76, 79, 81, 84, 86, 88)[i] + 2 * n, .035 + .006 * n)
    for m in ((84, 88), (84, 88, 91), (84, 88, 91, 96))[n]: ping(B(q + 1.1), m, .05)
def shimmer(at, base, v=.06):
    for i, m in enumerate((0, 4, 7, 12, 16)): add(fx, at + i * .065, v * tone(hz(base + m), 1.6, 2.6, (1, .25, .1)))
shimmer(B(33.5), 84, .07)
for at in (T(11.7), T(22.5)): add(fx, at, .075 * tone(hz(91), 1, 4.5, (1, 0, .4)))   # age signs
for n, (c0, c1, c2, c3) in enumerate(CLOSE):   # close-ups: a soft inhale as the camera pushes in, then a heartbeat
    x = np.arange(int((c1 - c0 + .25) * SR)) / SR; d = c1 - c0 + .25; add(fx, c0, .085 * smooth(rng.standard_normal(len(x)), 12) * 3.4 * np.sin(np.pi * x / d) ** 2)
    b = c1; step = (.95, .95, .95, 1.05)[n]
    while b < c2 - .15:
        for o, v in ((0, .3), (.2, .2)): add(fx, b + o, v * drop(82, 48, .25, 15))
        b += step
x = np.arange(int(1.1 * SR)) / SR; add(fx, 40.8, .11 * smooth(rng.standard_normal(len(x)), 10) * 3 * (x / 1.1) ** 2 * np.clip((1.1 - x) / .15, 0, 1)); add(fx, 41.85, .5 * drop(90, 36, 1.6, 2.8))
mus *= (1 - .6 * np.clip((t - T(29.8)) / .3, 0, 1) * np.clip((T(32.9) - t) / 1.2, 0, 1)) * np.clip(t / .2, 0, 1); 
o = (mus / np.max(np.abs(mus)) * .62 + fx) * np.clip((DUR - t) / 1.6, 0, 1); o = np.tanh(o * 1.1); o = o / np.max(np.abs(o)) * .9
with wave.open(sys.argv[1], 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((o * 32767).astype(np.int16).tobytes())
