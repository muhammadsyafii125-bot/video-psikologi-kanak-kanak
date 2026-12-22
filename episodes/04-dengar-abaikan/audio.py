"""Episode 04 (journey style): sparse felt piano + pad + gliding lead, crickets, footsteps, bubble pops, stones, chimes, rain.
usage: python3 audio.py out.wav"""
import numpy as np, wave, sys
SR = 44100; DUR = 43.0; N = int(SR * DUR); t = np.arange(N) / SR; rng = np.random.default_rng(4)
mus = np.zeros(N); fx = np.zeros(N)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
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
# ---- music: 3.2 s bars
BAR = 3.2; CH = [(45, (57, 60, 64, 71)), (41, (57, 60, 65, 67)), (48, (55, 60, 64, 71)), (43, (55, 59, 62, 69))]
for b in range(int(DUR / BAR) + 1):
    r, ch = CH[b % 4]; at = b * BAR
    add(mus, at, .34 * tone(hz(r), 3.4, .9, (1, .5, .2))); add(mus, at, .2 * tone(hz(r - 12), 3.4, .7))
    for k, m in enumerate(ch): add(mus, at + .015 * k, .085 * tone(hz(m), 3.2, 1.2, (1, .4, .12)))
    for k, m in ((2, ch[1] + 12), (3, ch[3] + 0), (5, ch[2] + 12), (6, ch[0] + 12)):
        if b > 1: add(mus, at + k * BAR / 8, .05 * tone(hz(m), 2, 1.9, (1, .3, .08)))
    x = np.arange(int((BAR + .8) * SR)) / SR; env = np.clip(x / 1.1, 0, 1) * np.clip((BAR + .8 - x) / .9, 0, 1)
    add(mus, at, .021 * env * smooth(sum(np.sin(2 * np.pi * (hz(m) + d) * x) + .3 * np.sin(4 * np.pi * (hz(m) + d) * x) for m in ch for d in (-.4, .4)), 7))
# lead: one breathy voice sliding between notes
LEAD = [(6.4, 76), (7.2, 79), (8.4, 77), (9.6, 72), (11.2, None), (12.8, 76), (14, 74), (15.2, 72), (16, 69), (17.6, None), (19.2, 72), (20, 76), (21.2, 81), (22.4, 79), (24, 76), (25.6, 74), (26.4, None), (27.2, 76), (28.8, 79), (30.4, 84), (32, 83), (33.2, 79), (35.2, 81), (36.8, 79), (38.4, 76), (40, 72), (41.8, None)]
f = np.zeros(N); a = np.zeros(N); cur = 76
for i, (s, m) in enumerate(LEAD):
    e = LEAD[i + 1][0] if i + 1 < len(LEAD) else DUR; q = (t >= s) & (t < e)
    cur = m or cur; f[q] = cur; a[q] = 1 if m else 0
f = smooth(np.where(f == 0, 76, f), int(.13 * SR)); a = smooth(a, int(.35 * SR)); ph = 2 * np.pi * np.cumsum(440 * 2 ** ((f + .18 * np.sin(2 * np.pi * 4.8 * t) - 69) / 12)) / SR
mus += .05 * a * (np.sin(ph) + .22 * np.sin(2 * ph) + .06 * np.sin(3 * ph))
# ---- ambience
rain = np.clip((t - 25) / 2.5, 0, 1) * np.clip((37 - t) / 2, .25, 1)
nz = rng.standard_normal(N); fx += .02 * rain * (nz - smooth(nz, 40)) + .012 * smooth(nz, 60) * 4
trill = (np.sin(2 * np.pi * 17 * t) > 0) * ((t % 1.3) < .55); fx += .006 * (1 - .8 * np.clip((t - 25) / 2, 0, 1)) * smooth(trill.astype(float), 300) * np.sin(2 * np.pi * 4850 * t)
# ---- footsteps: (start, end, interval, volume)
for s, e, d, v in [(.05, 1.95, .36, .2), (.15, 1.9, .22, .09), (7.1, 10, .36, .19), (7.6, 10.3, .23, .09), (8.7, 10.6, .36, .12), (15.8, 18.6, .36, .19), (16.2, 19.3, .34, .16), (18, 20.5, .36, .11), (26.7, 30, .42, .15)]:
    x = s; i = 0
    while x < e:
        fall = 1 - .8 * (x - s) / (e - s) if s == 26.7 else 1
        add(fx, x, v * fall * (drop(120, 62, .12, 38) + .35 * noise(.12, 9, 60)) * (1 if i % 2 else .8)); x += d; i += 1
# ---- moments
def pop(at): add(fx, at, .17 * tone(520, .09, 32) + .13 * tone(880, .09, 40)); add(fx, at + .035, .09 * tone(1240, .08, 50))
for at in (3.7, 5.5, 10.9, 12.5, 14.2, 19.8, 22, 23.5, 25.3, 28.4, 31): pop(at)
def splat(at): add(fx, at, .3 * noise(.16, 14, 26)); add(fx, at, .28 * drop(330, 90, .16, 24))
splat(2.36)
x = np.arange(int(.3 * SR)) / SR; add(fx, 2.05, .07 * np.sin(2 * np.pi * np.cumsum(900 - 1900 * x) / SR) * np.clip(x / .02, 0, 1) * np.clip((.3 - x) / .05, 0, 1))
def stone(form, thud, big):  # a drop turns to rock, then lands in the bag
    for k in range(7): add(fx, form + k * .045 + rng.random() * .02, (.1 + .03 * big) * noise(.06, 3, 75))
    x = np.arange(int(.45 * SR)) / SR; add(fx, thud - .42, .07 * smooth(rng.standard_normal(len(x)), 14) * 3.6 * np.sin(np.pi * x / .45) ** 2)
    add(fx, thud, (.5 + .16 * big) * drop(150, 46 - 3 * big, .7, 8 - big)); add(fx, thud, .3 * noise(.2, 22, 22)); add(fx, thud + .05, .12 * noise(.1, 4, 45))
stone(5.7, 6.45, 0); stone(13.8, 14.55, 1); stone(24.3, 25.1, 2)
add(fx, 25.75, .7 * drop(130, 38, 1, 5)); add(fx, 25.75, .3 * noise(.35, 30, 12))
def shimmer(at, base, v=.06):
    for i, m in enumerate((0, 4, 7, 12, 16)): add(fx, at + i * .065, v * tone(hz(base + m), 1.6, 2.6, (1, .25, .1)))
shimmer(7.95, 84); shimmer(16.2, 86 - 2); shimmer(28, 84, .07)
for i in range(3): add(fx, 31.6 + i * .35, .06 * tone(hz(88 + (0, 3, 7)[i]), 2, 2, (1, .3)))
for at in (9.62, 9.87, 18.37, 19.97): add(fx, at, .075 * tone(hz(91), 1, 4.5, (1, 0, .4)))   # age signs
for at in (7.1, 26.3): add(fx, at, .1 * noise(.35, 30, 9, .08))                               # hug / sitting down
b = 28.0                                                                                      # slow heartbeat while the teenager sits alone
while b < 34.6:
    for o, v in ((0, .26), (.24, .17)): add(fx, b + o, v * drop(80, 48, .25, 15))
    b += 1.2
x = np.arange(int(1.1 * SR)) / SR; add(fx, 34.5, .11 * smooth(rng.standard_normal(len(x)), 10) * 3 * (x / 1.1) ** 2 * np.clip((1.1 - x) / .15, 0, 1)); add(fx, 35.55, .5 * drop(90, 36, 1.6, 2.8))
mus *= (1 - .35 * np.clip((t - 25.2) / .6, 0, 1) * np.clip((28.5 - t) / 1.5, 0, 1)) * np.clip(t / .2, 0, 1); 
o = (mus / np.max(np.abs(mus)) * .62 + fx) * np.clip((DUR - t) / 1.6, 0, 1); o = np.tanh(o * 1.1); o = o / np.max(np.abs(o)) * .9
with wave.open(sys.argv[1], 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((o * 32767).astype(np.int16).tobytes())
