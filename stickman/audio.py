"""Cinematic, emotional background score + SFX for SABAR vs MARAH (37 s)."""
import numpy as np, wave, sys
SR = 44100; DUR = 42.5; N = int(SR * DUR)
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

NOTE = lambda name: 440 * 2 ** ((name - 69) / 12)  # midi -> Hz
BPM = 76; BEAT = 60 / BPM; BAR = 4 * BEAT
# chords (midi): root, triad tones
CH = {'Am': (45, [57, 60, 64]), 'F': (41, [57, 60, 65]), 'C': (48, [55, 60, 64]), 'G': (43, [55, 59, 62]), 'Em': (40, [55, 59, 64]), 'Dm': (38, [57, 62, 65])}
SEQ = ['Am', 'F', 'C', 'G', 'Am', 'F', 'C', 'Em', 'F', 'G', 'Am', 'F', 'Dm', 'G', 'C']  # 15 bars ~ 47 s, cut at 37
START = 0.4

def intensity(x):  # 0 calm .. 1 full
    return np.interp(x, [0, 8, 14, 20, 26.5, 27.2, 36.9, 38.5, 42.5], [.35, .55, .7, .85, 1.0, .35, .4, .8, .5])

for bi, ch in enumerate(SEQ):
    b0 = START + bi * BAR
    if b0 > DUR: break
    root, tri = CH[ch]; I = float(intensity(b0))
    # piano arpeggio (8ths): pattern over triad + octave
    pat = [tri[0], tri[1], tri[2], tri[1] + 12, tri[2], tri[1], tri[0] + 12, tri[2]]
    for k, m in enumerate(pat):
        at = b0 + k * BEAT / 2
        if at < DUR: note(music, at, NOTE(m + 12), 1.6, .055 * (.8 + .4 * (k == 0)), decay=2.2)
    # left hand
    note(music, b0, NOTE(root + 12), BAR, .09, decay=.9, partials=(1, .5, .25))
    # melody (top line) from bar 4 on, gentle
    if bi >= 3:
        mel = [tri[2] + 12, tri[1] + 12, tri[2] + 12 + (2 if ch in ('C', 'G') else 0)]
        for k, m in enumerate(mel):
            at = b0 + [0, 1.5, 3][k] * BEAT
            if at < DUR: note(music, at, NOTE(m), 1.8, .05 * I + .02, decay=1.6, partials=(1, .3, .1))
    # strings: sustained chord with slow attack + vibrato
    i0 = int(b0 * SR); n = min(int((BAR + .6) * SR), N - i0)
    if n > 0:
        tt = np.arange(n) / SR; s = np.zeros(n)
        for m in [root + 12] + [x for x in tri] + [tri[0] + 12]:
            f = NOTE(m)
            for d in (-.25, .25):
                ph = 2 * np.pi * (f + d) * tt + .004 * f * np.sin(2 * np.pi * 5.2 * tt)
                s += np.sin(ph) + .35 * np.sin(2 * ph) + .15 * np.sin(3 * ph)
        s = smooth(s, 9) / 14 * np.clip(tt / 1.1, 0, 1) * np.clip((BAR + .6 - tt) / .8, 0, 1)
        music[i0:i0 + n] += s * (.05 + .09 * I)
    # sub bass
    note(music, b0, NOTE(root), BAR, .16 * I, decay=.6, partials=(1, .15))
    # percussion builds from 8.2 s, drops for bedtime 27-31.4
    if 8.0 <= b0 < 27.0 or b0 >= 36.9:
        for k in range(4):
            at = b0 + k * BEAT
            if at >= DUR: break
            if k in (0, 2): note(music, at, 58, .35, .35 * I, decay=10, partials=(1,))          # kick
            if b0 >= 14.0:  # hats on 8ths
                for h in (0, .5):
                    j0 = int((at + h * BEAT) * SR); hn = int(.06 * SR)
                    if j0 + hn < N: music[j0:j0 + hn] += (rng.standard_normal(hn) - smooth(rng.standard_normal(hn), 4)) * np.exp(-np.arange(hn) / SR * 70) * .03 * I
            if b0 >= 20.0 and k == 1 or b0 >= 20.0 and k == 3:  # soft snare/clap
                j0 = int(at * SR); hn = int(.2 * SR)
                if j0 + hn < N: music[j0:j0 + hn] += smooth(rng.standard_normal(hn), 3) * np.exp(-np.arange(hn) / SR * 18) * .06 * I
# riser into the finale
ri = win(35.1, 37.1, 1.9, .05); music += smooth(rng.standard_normal(N), 5) * ri * .05
# final swell chord (C add9)
for m in [36, 48, 55, 60, 62, 64, 67, 72]: note(music, 37.1, NOTE(m), 5.4, .05, decay=.35, partials=(1, .4, .2))

# ---------------- SFX (kept under the music) ----------------
def tone(at, f, dur, vol, decay=4, f_end=None):
    i0 = int(at * SR); n = min(int(dur * SR), N - i0); tt = np.arange(n) / SR
    fr = np.full(n, f) if f_end is None else np.linspace(f, f_end, n)
    sfx[i0:i0 + n] += np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-tt * decay) * vol * np.clip(tt / .005, 0, 1)
def noise(at, dur, vol, k=1, decay=8):
    i0 = int(at * SR); n = min(int(dur * SR), N - i0); nz = rng.standard_normal(n)
    if k > 1: nz = smooth(nz, k) * np.sqrt(k)
    sfx[i0:i0 + n] += nz * np.exp(-np.arange(n) / SR * decay) * vol
def zap(a, b, vol=.04):
    i0, i1 = int(a * SR), int(b * SR); tt = t[i0:i1]
    sfx[i0:i1] += np.sin(2 * np.pi * (300 + 80 * np.sin(2 * np.pi * 13 * tt)) * tt) * vol * np.clip((tt - a) / .1, 0, 1) * np.clip((b - tt) / .1, 0, 1)
def boom(at, vol=.45): noise(at, .6, vol * .6, k=4, decay=7); tone(at, 80, .7, vol, decay=5, f_end=35); noise(at, .1, vol * .4, decay=25)
def chime(at):
    for i, f in enumerate([1046.5, 1318.5, 1568]): tone(at + i * .09, f, 1.0, .045, decay=3)
for x in np.arange(1.9, 5.5, .5): tone(x, 1760, .12, .04, decay=20)
zap(3.4, 4.7); boom(4.7); chime(7.5)
noise(9.2, .3, .1, k=20); zap(9.8, 11.0, .03); boom(11.4, .5); chime(13.4)
zap(15.4, 15.9); boom(17.7, .4); chime(19.0); chime(19.5)
zap(21.6, 22.8, .03); boom(23.1, .45); chime(24.8); chime(25.3)
zap(28.0, 29.0, .02); boom(29.4, .3); chime(29.8)
for c in [8.2, 14.4, 20.6, 27.0]:
    n = int(.4 * SR); i0 = int((c - .2) * SR); sfx[i0:i0 + n] += smooth(rng.standard_normal(n), 4) * np.sin(np.linspace(0, np.pi, n)) * .1
rain = smooth(rng.standard_normal(N), 6) * .025

# ---------------- mix ----------------
music *= np.clip(t / 1.0, 0, 1) * np.clip((DUR - t) / 2.5, 0, 1)
music = music / np.max(np.abs(music)) * .8
out = music + sfx * .9 + rain
out *= np.clip((DUR - t) / 1.2, 0, 1)
out = out / np.max(np.abs(out)) * .9
with wave.open(sys.argv[1], 'wb') as wf:
    wf.setnchannels(1); wf.setsampwidth(2); wf.setframerate(SR); wf.writeframes((out * 32767).astype(np.int16).tobytes())
print('ok', DUR)
