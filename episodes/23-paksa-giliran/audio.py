"""Episode 23 (journey style): warm piano with a fairground music box, footsteps, bubble pops, a claw machine whose motor whirrs down and clanks shut lower and louder at every age, a chime for each toy handed over, and a rising bell run as the Ferris wheel lights up.
usage: python3 audio.py out.wav"""
import numpy as np, wave, sys, re, json, os
SR = 44100; DUR = 49.4; KEY = -2; N = int(SR * DUR); t = np.arange(N) / SR; rng = np.random.default_rng(23)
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
BAR = 3.2; CH = [(48, (60, 64, 67, 71)), (45, (57, 60, 64, 67)), (41, (57, 60, 65, 69)), (43, (55, 59, 62, 67))]
for b in range(int(DUR / BAR) + 1):
    r, ch = CH[b % 4]; at = b * BAR
    add(mus, at, .34 * tone(hz(r), 3.4, .9, (1, .5, .2))); add(mus, at, .2 * tone(hz(r - 12), 3.4, .7))
    for k, m in enumerate(ch): add(mus, at + .015 * k, .085 * tone(hz(m), 3.2, 1.2, (1, .4, .12)))
    for k, m in ((2, ch[1] + 12), (3, ch[3] + 0), (5, ch[2] + 12), (6, ch[0] + 12)):
        if b > 1: add(mus, at + k * BAR / 8, .05 * tone(hz(m), 2, 1.9, (1, .3, .08)))
    x = np.arange(int((BAR + .8) * SR)) / SR; env = np.clip(x / 1.1, 0, 1) * np.clip((BAR + .8 - x) / .9, 0, 1)
    add(mus, at, .021 * env * smooth(sum(np.sin(2 * np.pi * (hz(m) + d) * x) + .3 * np.sin(4 * np.pi * (hz(m) + d) * x) for m in ch for d in (-.4, .4)), 7))
# music box, rocking like a merry-go-round
for b in range(2, int(DUR / BAR)):
    ch = CH[b % 4][1]
    for k, i in ((0, 0), (1, 2), (2, 3), (3, 1), (4, 2), (5, 3), (6, 1), (7, 2)): add(mus, b * BAR + k * BAR / 8, .042 * tone(hz(ch[i] + 24), 1.1, 5, (1, 0, .3, 0, .12)))
# lead: one breathy voice sliding between notes
LEAD = []
for b, ms in enumerate([(76, None), (72, None), (72, 69), (71, 74), (79, 76), (76, 72), (77, 81), (74, None), (83, 79), (76, 81), (72, 77), (79, 74), (84, 83), (81, 79), (81, 77), (79, 76)]): LEAD += [(b * 3.2, ms[0] if b > 1 else None), (b * 3.2 + 1.9, ms[1] if b > 1 else None)]
f = np.zeros(N); a = np.zeros(N); cur = 79
for i, (s, m) in enumerate(LEAD):
    e = LEAD[i + 1][0] if i + 1 < len(LEAD) else DUR; q = (t >= s) & (t < e)
    cur = m or cur; f[q] = cur; a[q] = 1 if m else 0
f = smooth(np.where(f == 0, 76, f), int(.13 * SR)); a = smooth(a, int(.35 * SR)); ph = 2 * np.pi * np.cumsum(440 * 2 ** ((f + .18 * np.sin(2 * np.pi * 4.8 * t) - 69 + KEY) / 12)) / SR
mus += .05 * a * (np.sin(ph) + .22 * np.sin(2 * ph) + .06 * np.sin(3 * ph))
# ---- ambience
nz = rng.standard_normal(N); fx += .012 * smooth(nz, 60) * 4
def wet(M, a, b, v): return v * np.clip((t - M(a)) / .8, 0, 1) * np.clip((M(b) - t) / .8, 0, 1)
# ---- footsteps: (start, end, interval, volume)
for M, s, e, d, v in [(M, .05, 1.4, .22, .11) for M in (T, B)] + [(M, s + o, s + 2.8, d, v) for M in (T, B) for s in (9.9, 20.7) for o, d, v in ((0, .38, .12), (.1, .3, .07))]:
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
J = lambda n: json.loads(re.search(n + r' = (\[.*?\])', src).group(1))
STAMP, GIVE, BOW, SNAP = J('STAMP'), J('GIVE'), J('BOW'), J('SNAP')
def motor(a, b, f0, f1, v):   # buzzing winch
    n = int((b - a) * SR); x = np.arange(n) / SR; q = 2 * np.pi * np.cumsum(np.linspace(f0, f1, n)) / SR; e = np.clip(x / .06, 0, 1) * np.clip((x[-1] - x) / .06, 0, 1)
    add(fx, a, v * e * smooth(np.sign(np.sin(q)) * (.7 + .3 * np.sin(2 * np.pi * 19 * x)), 22))
# top: the claw winds down, clanks shut, carries the toy over, opens
for n, q in enumerate(STAMP):
    lo = 1 - .17 * n; v = .05 + .02 * n
    motor(T(q - .95), T(q), 190 * lo, 130 * lo, v); motor(T(q + .06), T(q + 1.05), 150 * lo, 205 * lo, v * .8)
    add(fx, T(q), (.32 + .1 * n) * drop(150 - 22 * n, 54 - 6 * n, .5, 9 - 1.5 * n)); knock(T(q), 57 - 3 * n, .2)
    for i, m in enumerate((86, 91, 98)): add(fx, T(q) + .012 * i, (.05 + .015 * n) * tone(hz(m - 4 * n), .5, 9, (1, .6, 0, .3)))
    knock(T(q + 1.12), 64 - 2 * n, .13); rustle(T(q + 1.14), .06)
    for m in (52, 55, 58): add(fx, T(q) + .3, .045 * tone(hz(m - 2 * n), 1.6, 2.5, (1, .4, .2)))
rustle(T(25.1), .12); rustle(T(25.25), .08)   # she hides the camera
# bottom: she hands it over, then the wheel lights up
for n, q in enumerate(GIVE):
    for i, m in enumerate((72, 76, 79)): ping(B(q + .1) + i * .13, m, .05)
    knock(B(q + .55), 72, .07)
for n, q in enumerate(BOW):
    for i, m in enumerate((67, 72, 74, 76, 79, 84, 86, 88, 91, 96)[:7 + n + (n == 2)]): ping(B(q) + i * .1, m, .038 + .006 * n)
    x = np.arange(int(1.6 * SR)) / SR; add(fx, B(q), .018 * smooth(rng.standard_normal(len(x)), 2) * np.sin(np.pi * x / 1.6) ** 2)
    for m in (76, 79, 84): add(fx, B(q) + 1.05, (.03 + .008 * n) * tone(hz(m), 2, 2, (1, 0, .25)))
for q in SNAP: knock(B(q), 84, .16); add(fx, B(q) + .05, .1 * noise(.09, 2, 45)); x = np.arange(int(.7 * SR)) / SR; add(fx, B(q) + .08, .022 * np.sin(2 * np.pi * np.cumsum(2200 + 2600 * x) / SR) * np.exp(-x * 4))
for at in (T(11.7), T(22.5)): add(fx, at, .075 * tone(hz(91), 1, 4.5, (1, 0, .4)))   # age signs
for n, (c0, c1, c2, c3) in enumerate(CLOSE):   # close-ups: a soft inhale as the camera pushes in, then a heartbeat
    x = np.arange(int((c1 - c0 + .25) * SR)) / SR; d = c1 - c0 + .25; add(fx, c0, .085 * smooth(rng.standard_normal(len(x)), 12) * 3.4 * np.sin(np.pi * x / d) ** 2)
    b = c1; step = (.95, .95, .95, 1.05)[n]
    while b < c2 - .15:
        for o, v in ((0, .3), (.2, .2)): add(fx, b + o, v * drop(82, 48, .25, 15))
        b += step
x = np.arange(int(1.1 * SR)) / SR; add(fx, 40.8, .11 * smooth(rng.standard_normal(len(x)), 10) * 3 * (x / 1.1) ** 2 * np.clip((1.1 - x) / .15, 0, 1)); add(fx, 41.85, .5 * drop(90, 36, 1.6, 2.8))
mus *= (1 - .6 * np.clip((t - T(28.2)) / .3, 0, 1) * np.clip((T(31.6) - t) / 1.2, 0, 1)) * np.clip(t / .2, 0, 1)
o = (mus / np.max(np.abs(mus)) * .62 + fx) * np.clip((DUR - t) / 1.6, 0, 1); o = np.tanh(o * 1.1); o = o / np.max(np.abs(o)) * .9
with wave.open(sys.argv[1], 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((o * 32767).astype(np.int16).tobytes())
