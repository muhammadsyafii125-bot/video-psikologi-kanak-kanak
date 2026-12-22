"""Short emotional loop for split-screen episodes. usage: python3 audio.py out.wav [duration] [hug_time] [swing_time] [fear_start] [fear_end]"""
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
if len(sys.argv) > 6:
    SW, F0, F1 = map(float, sys.argv[4:7])
    # tension: low drone rising into the swing, rod whoosh, impactless boom on the cut, heartbeat over the scared face
    d0 = SW - 1.5; e = np.clip((t - d0) / 1.5, 0, 1) ** 2 * (t < SW + .1)
    sfx += .16 * e * (np.sin(2 * np.pi * 55 * t) + .6 * np.sin(2 * np.pi * 58.3 * t) + .35 * np.sin(2 * np.pi * 110 * t))
    noise = rng.standard_normal(N); hp = noise - smooth(noise, 24); wh = np.exp(-((t - (SW + .38)) / .1) ** 2)
    sfx += .3 * smooth(hp, 4) * wh
    tt = np.clip(t - F0, 0, None); sfx += .5 * (t >= F0) * np.exp(-tt * 5) * np.sin(2 * np.pi * (42 * tt + 5 * (1 - np.exp(-tt * 9))))
    b = F0 + .5
    while b < F1:
        for o, v in ((0, .5), (.2, .34)):
            tt = np.clip(t - b - o, 0, None); sfx += v * (t >= b + o) * np.exp(-tt * 16) * np.sin(2 * np.pi * (52 * tt + 2.2 * (1 - np.exp(-tt * 25))))
        b += .77
    music *= 1 - .6 * np.clip((t - d0) / .8, 0, 1) * np.clip((F1 + .5 - t) / .6, 0, 1)
music *= np.clip(t / .3, 0, 1) * np.clip((DUR - t) / .5, 0, 1)
music = music / np.max(np.abs(music)) * .85
out = music + sfx
out = out / np.max(np.abs(out)) * .9
with wave.open(sys.argv[1], 'wb') as wf:
    wf.setnchannels(1); wf.setsampwidth(2); wf.setframerate(SR); wf.writeframes((out * 32767).astype(np.int16).tobytes())
print('ok', DUR)
