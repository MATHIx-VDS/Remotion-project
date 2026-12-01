# Synthesises all sound effects + a light background loop (no external assets).
import numpy as np, soundfile as sf
SR = 44100; rng = np.random.default_rng(3)
def t(d): return np.arange(int(SR * d)) / SR
def env(n, a=0.005, r=0.1):
    e = np.ones(n); na = max(1, int(a * SR)); nr = max(1, int(r * SR))
    e[:na] = np.linspace(0, 1, na); e[-nr:] *= np.linspace(1, 0, nr); return e
def lp(x, k=0.2):
    y = np.zeros_like(x); acc = 0.0
    for i, v in enumerate(x): acc += k * (v - acc); y[i] = acc
    return y
def save(name, x, peak=0.9):
    x = x / (np.abs(x).max() + 1e-9) * peak; sf.write(f'public/sfx/{name}', x.astype(np.float32), SR)

# balloon inflate: rubbery rising squeak + air
d = t(0.55); f = 260 + 900 * (d / d[-1]) ** 1.6 + 25 * np.sin(2 * np.pi * 23 * d)
ph = 2 * np.pi * np.cumsum(f) / SR
squeak = (np.sign(np.sin(ph)) * 0.3 + np.sin(ph) + 0.4 * np.sin(2 * ph)) * (0.4 + 0.6 * d / d[-1])
air = lp(rng.standard_normal(len(d)), 0.35) * 0.5
save('inflate.wav', (squeak * 0.6 + air) * env(len(d), 0.02, 0.06))

# cartoon pop / boing
d = t(0.45); f = 180 * np.exp(-d * 4) + 70
boing = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-d * 7)
click = rng.standard_normal(len(d)) * np.exp(-d * 60)
save('pop.wav', boing + 0.6 * click)

# crash (roof)
d = t(1.3); noise = rng.standard_normal(len(d))
rumble = lp(noise, 0.02) * 6 * np.exp(-d * 2.5)
crack = noise * np.exp(-d * 9)
bits = np.zeros(len(d))
for k in range(18):
    s = int(rng.uniform(0.08, 1.0) * SR); n = int(0.03 * SR)
    if s + n < len(d): bits[s:s + n] += rng.standard_normal(n) * np.exp(-np.arange(n) / SR * 120) * rng.uniform(0.2, 0.6)
save('crash.wav', rumble + crack * 0.7 + bits)

# phone ring (2 bursts)
d = t(1.6); x = np.zeros(len(d))
for st in (0.0, 0.8):
    seg = (d >= st) & (d < st + 0.5)
    x[seg] = (np.sin(2 * np.pi * 1300 * d[seg]) + np.sin(2 * np.pi * 1650 * d[seg])) * (np.sin(2 * np.pi * 20 * d[seg]) > 0)
save('ring.wav', x * env(len(d), 0.005, 0.05), 0.5)

# whoosh
d = t(0.45); n = rng.standard_normal(len(d)); k = 0.02 + 0.5 * np.sin(np.pi * d / d[-1]) ** 2
y = np.zeros_like(n); acc = 0.0
for i, v in enumerate(n): acc += k[i] * (v - acc); y[i] = acc
save('whoosh.wav', y * np.sin(np.pi * d / d[-1]) ** 1.5, 0.6)

# light bouncy background loop (Karplus-Strong plucks), 100 bpm
def pluck(freq, dur=0.5):
    n = int(SR * dur); p = int(SR / freq); buf = rng.uniform(-1, 1, p); out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]; buf[i % p] = 0.5 * (buf[i % p] + buf[(i + 1) % p]) * 0.996
    return out
beat = 60 / 100 / 2  # eighth notes
chords = [[261.6, 329.6, 392.0], [196.0, 246.9, 293.7], [220.0, 261.6, 329.6], [174.6, 220.0, 261.6]]
bass = [130.8, 98.0, 110.0, 87.3]
bar = int(SR * beat * 8); loop = np.zeros(bar * 4 + SR)
pattern = [0, 2, 1, 2, 0, 2, 1, 2]
for c in range(4):
    for i, idx in enumerate(pattern):
        s = c * bar + int(i * beat * SR)
        note = pluck(chords[c][idx] * (2 if i in (3, 7) else 1), 0.45) * (0.5 if i % 2 else 0.7)
        loop[s:s + len(note)] += note
        if i in (0, 4):
            b = pluck(bass[c], 0.7) * 0.9; loop[s:s + len(b)] += b
    # soft kick on beats
    for i in (0, 2, 4, 6):
        s = c * bar + int(i * beat * SR); kd = t(0.15)
        k = np.sin(2 * np.pi * np.cumsum(120 * np.exp(-kd * 30) + 45) / SR) * np.exp(-kd * 25)
        loop[s:s + len(k)] += k * 0.6
loop = loop[:bar * 4]
full = np.tile(loop, 6)
save('music.wav', full, 0.8)
print('ok')
