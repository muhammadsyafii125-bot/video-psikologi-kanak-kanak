"""Episode 03 (balloon). args: out.wav [duration] [happy] [pop] [sad_start] [sad_end]
Based on: Short emotional loop for split-screen episodes. usage: python3 audio.py out.wav [duration] [hug_time] [swing_time] [fear_start] [fear_end]"""
import numpy as np, wave, sys
SR = 44100; DUR = float(sys.argv[2]) if len(sys.argv) > 2 else 10.0; N = int(SR * DUR)
t = np.arange(N) / SR
rng = np.random.default_rng(5)
music = np.zeros(N); sfx = np.zeros(N)

def smooth(x, k): return np.convolve(x, np.ones(k) / k, mode='same')
def win(a, b, fa=1.0, fb=1.0): return np.clip((t - a) / fa, 0, 1) * np.clip((b - t) / fb, 0, 1)
def note(buf, at, f, dur, vol, decay=2.5, partials=(1, .45, .2, .08), attack=.006):
    i0 = int(at * SR); n = min(int(dur * SR), N - i0)
    if n <= 0: return
    tt = np.arange(n) / SR; s = np.zeros(n)
    for k, a in enumerate(partials, 1): s += a * np.sin(2 * np.pi * f * k * tt * (1 + .0007 * k)) * np.exp(-tt * decay * (1 + .35 * (k - 1)))
    s *= np.clip(tt / attack, 0, 1) * np.clip((dur - tt) / .05, 0, 1)
    buf[i0:i0 + n] += s * vol

NOTE = lambda m: 440 * 2 ** ((m - 69) / 12)
HUG = float(sys.argv[3]) if len(sys.argv) > 3 else 3.6
BAR = 2.5; BEAT = BAR / 4
CH = [(45, [57, 60, 64]), (41, [57, 60, 65]), (48, [55, 60, 64]), (43, [55, 59, 62])]
for bi in range(int(np.ceil(DUR / BAR))):
    b0 = bi * BAR; root, tri = CH[bi % 4]
    pat = [tri[0], tri[1], tri[2], tri[1] + 12, tri[2], tri[1], tri[0] + 12, tri[2]]
    for k, m in enumerate(pat): note(music, b0 + k * BEAT / 2, NOTE(m + 12), 1.4, .06, decay=2.4)
    note(music, b0, NOTE(root + 12), BAR, .1, decay=.9, partials=(1, .5, .25))
    note(music, b0, NOTE(root), BAR, .12, decay=.6, partials=(1, .15))
    i0 = int(b0 * SR); n = min(int((BAR + .5) * SR), N - i0); tt = np.arange(n) / SR; st = np.zeros(n)
    for m in [root + 12] + tri:
        for d in (-.25, .25):
            ph = 2 * np.pi * (NOTE(m) + d) * tt + .004 * NOTE(m) * np.sin(2 * np.pi * 5 * tt); st += np.sin(ph) + .3 * np.sin(2 * ph)
    music[i0:i0 + n] += smooth(st, 9) / 10 * np.clip(tt / .8, 0, 1) * np.clip((BAR + .5 - tt) / .6, 0, 1) * (.06 if b0 < HUG else .1)
    mel = [tri[2] + 12, tri[1] + 12, tri[2] + 12]
    if b0 >= HUG - .5:
        for k, m in enumerate(mel): note(music, b0 + [0, 1.5, 3][k] * BEAT, NOTE(m), 1.6, .05, decay=1.6, partials=(1, .3, .1))
for i, f in enumerate([1046.5, 1318.5, 1568, 2093]): note(sfx, HUG + i * .08, f, 1.2, .035, decay=3, partials=(1,))
POP, F0, F1 = map(float, sys.argv[4:7]) if len(sys.argv) > 6 else (3.78, 4.7, 7.5)
noise = rng.standard_normal(N); hiss = smooth(noise - smooth(noise, 24), 5)
def pops(at, v):
    tt = np.clip(t - at, 0, None); on = t >= at
    return v * on * (np.exp(-tt * 45) * (noise - smooth(noise, 6)) * .5 + np.exp(-tt * 14) * np.sin(2 * np.pi * (70 * tt + 6 * (1 - np.exp(-tt * 30)))))
# pump puffs: 1.5 strokes per second, same phase as the drawing; louder in the close-up
for k in range(int(DUR * 1.5)):
    c = (k + 1) / 1.5 - .16
    if c < POP - .1 or 7.9 < c < 9.35: sfx += (.13 if 2.3 < c < POP else .045) * hiss * np.exp(-((t - c) / .07) ** 2)
# rubber tension: a tone gliding up as the balloon swells, then the pop and falling scraps
u = np.clip((t - 2.2) / (POP - 2.2), 0, 1); on = (t > 2.2) & (t < POP); fr = 130 + 210 * u ** 2
sfx += .11 * on * u ** 1.5 * (.75 + .25 * np.sin(2 * np.pi * (6 + 10 * u) * t)) * np.sin(2 * np.pi * np.cumsum(fr) / SR)
sfx += .13 * on * u ** 2 * np.sin(2 * np.pi * 55 * t)
sfx += pops(POP, .85) + pops(9.45, .16)
for i, m in enumerate([76, 72, 69, 64]): note(sfx, POP + .16 + i * .15, NOTE(m), .9, .06, decay=3.5, partials=(1, .2))
tt = np.clip(t - F0, 0, None); sfx += .28 * (t >= F0) * np.exp(-tt * 4) * np.sin(2 * np.pi * (42 * tt + 5 * (1 - np.exp(-tt * 9))))
for i, (b, m) in enumerate([(F0 + .5, 69), (F0 + 1.2, 67), (F0 + 1.9, 64)]): note(sfx, b, NOTE(m), 1.5, .07, decay=1.8, partials=(1, .35, .1))
# the three steps climb a scale; the last block in the close-up lands with a chime
for b, m in zip((8.42, 8.92, 9.42), (72, 76, 79)): note(sfx, b, NOTE(m), .9, .1, decay=4, partials=(1, .5, .25))
note(sfx, 11.78, 180, .15, .2, decay=25, partials=(1, .4))
for i, m in enumerate((76, 79, 84)): note(sfx, 11.86 + i * .07, NOTE(m), 1.3, .06, decay=3, partials=(1, .3))
music *= 1 - .6 * np.clip((t - 2.3) / .8, 0, 1) * np.clip((F1 + .5 - t) / .6, 0, 1)
music *= np.clip(t / .3, 0, 1) * np.clip((DUR - t) / .5, 0, 1)
music = music / np.max(np.abs(music)) * .85
out = music + sfx
out = out / np.max(np.abs(out)) * .9
with wave.open(sys.argv[1], 'wb') as wf:
    wf.setnchannels(1); wf.setsampwidth(2); wf.setframerate(SR); wf.writeframes((out * 32767).astype(np.int16).tobytes())
print('ok', DUR)
