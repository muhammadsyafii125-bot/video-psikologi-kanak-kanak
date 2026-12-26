"""Episode 15 (journey style): felt piano and pad, music-box figure, footsteps, bubble pops, a phone that buzzes and pings louder each time, a football, and rising bells as stars join.
usage: python3 audio.py out.wav"""
import numpy as np, wave, sys, re, json, os
SR = 44100; DUR = 49.4; KEY = 2; N = int(SR * DUR); t = np.arange(N) / SR; rng = np.random.default_rng(15)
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
for M, s, e, d, v in [(T, .05, 1.85, .36, .2), (T, .15, 1.6, .22, .09), (T, 7, 10.1, .4, .19), (T, 7.2, 10.2, .25, .09), (B, 8.6, 10.6, .33, .16), (B, 8.5, 10.4, .24, .1), (T, 15.8, 19.1, .39, .19), (T, 15.7, 18.9, .37, .13), (B, 17.9, 20.7, .36, .15), (B, 17.9, 20.6, .34, .12)]:
    x = s; i = 0
    while x < e:
        add(fx, M(x), v * (drop(120, 62, .12, 38) + .35 * noise(.12, 9, 60)) * (1 if i % 2 else .8)); x += d; i += 1
# ---- moments
def pop(at): add(fx, at, .17 * tone(520, .09, 32) + .13 * tone(880, .09, 40)); add(fx, at + .035, .09 * tone(1240, .08, 50))
for at in [T(q) for q in (3.35, 4.75, 10.55, 11.65, 13.2, 13.9, 20.4, 22.7, 24.4, 27.1)] + [B(q) for q in (4.75, 5.95, 11.75, 13.85, 14.95, 21.3, 23.2, 25, 26.9, 31)]: pop(at)
def knock(at, m, v=.2):   # wooden block
    add(fx, at, v * (tone(hz(m), .14, 34, (1, 0, .5)) + .5 * drop(420, 210, .14, 40))); add(fx, at, v * .5 * noise(.03, 3, 130))
def ping(at, m, v): add(fx, at, v * tone(hz(m), 1.5, 3.2, (1, 0, .35, 0, .2)))
def rustle(at, v=.1): add(fx, at, v * noise(.24, 3, 15, .03))
def buzz(at, v, n=1):   # phone: two vibrations under a bright two-note ping
    for i in range(n + 1):
        x = np.arange(int(.2 * SR)) / SR; add(fx, at + i * .27, v * .9 * np.sign(np.sin(2 * np.pi * 150 * x)) * .3 * np.sin(np.pi * x / .2) ** .5 + v * .4 * np.sin(2 * np.pi * 75 * x) * np.sin(np.pi * x / .2))
    for i in range(n): ping(at + i * .3, 86, v * .8); ping(at + .1 + i * .3, 91, v * .8)
for i, (a, v) in enumerate(((4.5, .09), (11.5, .12), (22.5, .15))): buzz(T(a), v, i + 1); add(fx, T(a) + .1, 1.2 * v * drop(130, 50, .3, 13))   # each badge lands with a low thump
for a in (4.5, 11.5, 22.65): buzz(B(a), .05)
for M, k in ((T, 12.6), (B, 13.1)): add(fx, M(k), .42 * drop(190, 70, .16, 24) + .1 * noise(.16, 4, 40)); add(fx, M(k + .5), .15 * noise(.4, 5, 11, .01)); knock(M(k + .85), 48, .09)   # kick, net, bounce
for M, l in ((T, 13.7), (B, 14.4)): add(fx, M(l), .2 * drop(120, 62, .12, 38))   # landing after the jump
for i in range(5): rustle(B(13.75) + i * .13, .035)
for M, a in ((T, 19.4), (T, 19.8), (B, 20.9), (B, 21.1)): knock(M(a), 50, .1)   # sitting on the bench
x = np.arange(int(1.6 * SR)) / SR; add(fx, T(5.7), .03 * np.sin(2 * np.pi * np.cumsum(900 + 500 * x + 40 * np.sin(2 * np.pi * 9 * x)) / SR) * np.sin(np.pi * x / 1.6) ** 2)   # the firefly leaves
def shimmer(at, base, v=.06):
    for i, m in enumerate((0, 4, 7, 12, 16)): add(fx, at + i * .065, v * tone(hz(base + m), 1.6, 2.6, (1, .25, .1)))
for i, at in enumerate((6.8, 14.95, 28.4)): shimmer(B(at), 84, .055 + .008 * i); shimmer(B(at) + .4, 91, .03 + .008 * i)
for at in (12.95, 13.03, 23.23, 24.43): add(fx, at, .075 * tone(hz(91), 1, 4.5, (1, 0, .4)))   # age signs
for n, (c0, c1, c2, c3) in enumerate(CLOSE):   # close-ups: a soft inhale as the camera pushes in, then a heartbeat
    x = np.arange(int((c1 - c0 + .25) * SR)) / SR; d = c1 - c0 + .25; add(fx, c0, .085 * smooth(rng.standard_normal(len(x)), 12) * 3.4 * np.sin(np.pi * x / d) ** 2)
    b = c1; step = (9, .95, .95, 1.05)[n]
    while b < c2 - .15:
        for o, v in ((0, .3), (.2, .2)): add(fx, b + o, v * drop(82, 48, .25, 15))
        b += step
x = np.arange(int(1.1 * SR)) / SR; add(fx, 40.8, .11 * smooth(rng.standard_normal(len(x)), 10) * 3 * (x / 1.1) ** 2 * np.clip((1.1 - x) / .15, 0, 1)); add(fx, 41.85, .5 * drop(90, 36, 1.6, 2.8))
mus *= (1 - .6 * np.clip((t - T(27.1)) / .3, 0, 1) * np.clip((T(29.2) - t) / 1.2, 0, 1)) * np.clip(t / .2, 0, 1); 
o = (mus / np.max(np.abs(mus)) * .62 + fx) * np.clip((DUR - t) / 1.6, 0, 1); o = np.tanh(o * 1.1); o = o / np.max(np.abs(o)) * .9
with wave.open(sys.argv[1], 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((o * 32767).astype(np.int16).tobytes())
