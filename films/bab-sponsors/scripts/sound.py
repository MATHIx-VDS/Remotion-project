"""Bande-son du Reel « Partenaire officiel », entièrement synthétisée ici : aucun échantillon, aucun droit à payer.

Allumage des projecteurs (claquements de disjoncteur, bourdonnement), deux souffles sur le titre, montée,
impact sur l'arrivée du logo, puis beat phonk à 120 BPM (808, clap, charleston, cowbell) et cloche de ring.
La même bande sert à tous les partenaires (le montage est identique, seul le logo change).

    python3 scripts/sound.py    -> public/audio/partenaire.wav (48 kHz, stéréo, 16 bits)
"""
import json
from pathlib import Path

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, fftconvolve, sosfilt

ROOT = Path(__file__).resolve().parent.parent
TL = json.loads((ROOT / "data/timeline.json").read_text())
OUT = ROOT / "public/audio/partenaire.wav"
SR = 48000
FPS = TL["fps"]
DUR = TL["total"] / FPS
N = int(round(DUR * SR))
BEAT = 60 / TL["bpm"]
STEP = BEAT / 4  # double-croche
rng = np.random.default_rng(2027)
cue = {k: (v / FPS if isinstance(v, (int, float)) else [x / FPS for x in v]) for k, v in TL["cues"].items()}

dry = np.zeros((2, N))
verb = np.zeros((2, N))  # envoi vers la réverbération


# ---------------------------------------------------------------- outils
def t_axis(d):
    return np.arange(int(d * SR)) / SR


def noise(d):
    return rng.standard_normal(int(d * SR))


def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], btype="band", fs=SR, output="sos"), x)


def lp(x, f, order=2):
    return sosfilt(butter(order, f, btype="low", fs=SR, output="sos"), x)


def hp(x, f, order=2):
    return sosfilt(butter(order, f, btype="high", fs=SR, output="sos"), x)


def place(sig, at, gain=1.0, pan=0.0, send=0.0):
    """Pose un son mono à l'instant `at` (s), panoramique à puissance constante, envoi réverb."""
    i = int(round(at * SR))
    if i >= N:
        return
    sig = sig[: N - i] * gain
    nf = min(len(sig), int(0.008 * SR))  # fin en fondu de 8 ms : pas de clic quand une queue de son est coupée
    sig[len(sig) - nf :] *= np.linspace(1, 0, nf)
    a = (pan + 1) * np.pi / 4
    for ch, g in ((0, np.cos(a)), (1, np.sin(a))):
        dry[ch, i : i + len(sig)] += sig * g * np.sqrt(2) * (1 - 0.3 * send)
        verb[ch, i : i + len(sig)] += sig * g * np.sqrt(2) * send


def sweep_filter(x, f0, f1, kind="low"):
    """Filtre passe-bas (ou passe-haut) à une pôle dont la coupure glisse de f0 à f1 (exponentiel)."""
    n = len(x)
    f = f0 * (f1 / f0) ** (np.arange(n) / max(1, n - 1))
    a = np.exp(-2 * np.pi * f / SR)
    y = np.empty(n)
    s = 0.0
    for k in range(n):
        s = (1 - a[k]) * x[k] + a[k] * s
        y[k] = s
    return y if kind == "low" else x - y


# ---------------------------------------------------------------- instruments
def bell(f0=930.0, d=2.6, strike=1.0):
    """Cloche de ring : partiels inharmoniques légèrement désaccordés (battements) + attaque métallique."""
    t = t_axis(d)
    out = np.zeros_like(t)
    for ratio, amp, dec in [(1, 1, 2.0), (2.0, 0.32, 1.1), (2.76, 0.5, 1.3), (3.0, 0.18, 0.8),
                            (4.07, 0.24, 0.6), (5.4, 0.14, 0.45), (6.9, 0.08, 0.3)]:
        for det in (0.9985, 1.0015):
            out += amp * np.sin(2 * np.pi * f0 * ratio * det * t + rng.uniform(0, 6.28)) * np.exp(-t / dec)
    hit = bp(noise(0.012), 2500, 9000) * np.exp(-t_axis(0.012) / 0.003)
    out[: len(hit)] += hit * 3 * strike
    return out / np.max(np.abs(out))


def k808(f=73.4, d=0.9, drive=2.2):
    """808 : sinus à chute de hauteur rapide, longue queue saturée (audible sur téléphone grâce aux harmoniques)."""
    t = t_axis(d)
    freq = f + 3 * f * np.exp(-t / 0.028)
    ph = 2 * np.pi * np.cumsum(freq) / SR
    x = np.sin(ph) * np.exp(-t / (d * 0.45))
    x[: int(0.004 * SR)] *= np.linspace(0, 1, int(0.004 * SR))
    return np.tanh(drive * x) / np.tanh(drive)


def kick(d=0.25):
    t = t_axis(d)
    freq = 52 + 160 * np.exp(-t / 0.018)
    x = np.sin(2 * np.pi * np.cumsum(freq) / SR) * np.exp(-t / 0.09)
    click = hp(noise(d), 3000) * np.exp(-t / 0.002) * 0.4
    return np.tanh(2.5 * (x + click))


def clap(d=0.35):
    t = t_axis(d)
    env = np.zeros_like(t)
    for o in (0.0, 0.011, 0.023):
        env += np.where(t >= o, np.exp(-(t - o) / 0.006), 0)
    env += np.where(t >= 0.03, np.exp(-(t - 0.03) / 0.11), 0) * 0.7
    x = bp(noise(d), 900, 3600) * env
    body = np.sin(2 * np.pi * 190 * t) * np.exp(-t / 0.05) * 0.5
    return (x + body) / 2.2


def hat(open_=False, vel=1.0):
    d = 0.3 if open_ else 0.06
    t = t_axis(d)
    x = hp(noise(d), 7500, order=4) * np.exp(-t / (0.11 if open_ else 0.022))
    return x * vel * 0.5


def cowbell(f, d=0.45):
    """Cowbell « phonk » façon 808 : deux carrés (rapport 1,48) filtrés, attaque sèche."""
    t = t_axis(d)
    x = np.sign(np.sin(2 * np.pi * f * t)) + 0.8 * np.sign(np.sin(2 * np.pi * f * 1.48 * t))
    x = bp(x, 600, 3200)
    env = np.exp(-t / 0.05) * 0.6 + np.exp(-t / 0.22) * 0.4
    return x * env * 0.5


def impact(size=1.0):
    """Impact sourd sous chaque mot : chute de sub, bourre grave, craquement court."""
    d = 1.6 * size
    t = t_axis(d)
    sub = np.sin(2 * np.pi * np.cumsum(36 + 90 * np.exp(-t / 0.06)) / SR) * np.exp(-t / (0.55 * size))
    thump = lp(noise(d), 160, order=4) * np.exp(-t / 0.1) * 3
    crack = bp(noise(d), 1500, 6500) * np.exp(-t / 0.018) * 0.7
    return np.tanh(1.8 * (sub + thump + crack)) * 0.95


def punch():
    d = 0.6
    t = t_axis(d)
    thump = np.sin(2 * np.pi * np.cumsum(50 + 70 * np.exp(-t / 0.02)) / SR) * np.exp(-t / 0.11)
    slap = lp(noise(d), 2600) * np.exp(-t / 0.035) * 1.4
    poof = lp(noise(d), 900) * np.exp(-t / 0.3) * 0.35  # poussière de craie
    return np.tanh(2 * (thump + slap + poof))


def pad_hit():
    d = 0.25
    t = t_axis(d)
    slap = bp(noise(d), 700, 4500) * np.exp(-t / 0.03) * 1.6
    body = np.sin(2 * np.pi * 125 * t) * np.exp(-t / 0.05)
    return np.tanh(1.5 * (slap + body))


def whoosh(d=0.4, up=True):
    x = noise(d)
    x = sweep_filter(x, 250, 5000) if up else sweep_filter(x, 5000, 250)
    t = t_axis(d)
    env = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 2
    return x * env * 1.6


def riser(d=0.5):
    t = t_axis(d)
    x = sweep_filter(noise(d), 400, 9000, kind="high") * 0.9
    tone = np.sin(2 * np.pi * np.cumsum(220 * (6 ** (t / d))) / SR) * 0.25
    return (x + tone) * (t / d) ** 2


def boom():
    d = 3.0
    t = t_axis(d)
    sub = np.sin(2 * np.pi * np.cumsum(28 + 40 * np.exp(-t / 0.08)) / SR) * np.exp(-t / 0.9)
    rumble = lp(noise(d), 110, order=4) * np.exp(-t / 0.7) * 3
    crack = hp(noise(d), 3000) * np.exp(-t / 0.03) * 0.6
    return np.tanh(1.6 * (sub + rumble + crack))


def drone(d):
    t = t_axis(d)
    saw = lambda f: 2 * ((f * t) % 1) - 1
    x = lp(saw(36.7) + saw(36.95) + 0.5 * saw(55.1), 260, order=4)
    x *= 0.6 + 0.4 * np.sin(2 * np.pi * 0.35 * t)
    fade = np.minimum(1, np.minimum(t / 0.4, (d - t) / 0.5))
    return x * np.clip(fade, 0, 1) * 0.5


def footstep():
    """Pas lourd dans le couloir : sourd + frottement de semelle."""
    d = 0.35
    t = t_axis(d)
    thump = np.sin(2 * np.pi * np.cumsum(55 + 40 * np.exp(-t / 0.02)) / SR) * np.exp(-t / 0.07)
    scuff = bp(noise(d), 300, 2400) * np.exp(-t / 0.045) * 0.6
    return np.tanh(1.4 * (thump + scuff))


def splash(size=1.0):
    """Gerbe d'eau : claque sur la flaque, pluie de gouttes."""
    d = 1.0
    t = t_axis(d)
    slap = lp(noise(d), 1800) * np.exp(-t / 0.07) * 1.3
    spray = bp(noise(d), 1800, 9000) * np.minimum(1, t / 0.006) * np.exp(-t / 0.22) * 0.55
    drops = np.zeros_like(t)
    for _ in range(int(34 * size)):
        at = int(rng.uniform(0.02, 0.75) * SR)
        tt = t_axis(0.05)
        f0 = rng.uniform(1300, 3800)
        blip = np.sin(2 * np.pi * np.cumsum(f0 * (1 - 0.5 * tt / 0.05)) / SR) * np.exp(-tt / 0.012)
        drops[at : at + len(tt)] += blip[: len(drops) - at] * rng.uniform(0.1, 0.35)
    return np.tanh(1.5 * (slap + spray + drops)) * size


def sweat_spray():
    d = 0.5
    t = t_axis(d)
    return bp(noise(d), 3000, 11000) * np.minimum(1, t / 0.004) * np.exp(-t / 0.11) * 0.7


def swell(d=1.6):
    """Ralenti : souffle qui monte en s'ouvrant (façon cymbale à l'envers)."""
    t = t_axis(d)
    x = sweep_filter(noise(d), 300, 4000) * (t / d) ** 2.5
    return x * 1.4


def shimmer(d=1.4):
    """Confettis : petites étincelles aiguës."""
    out = np.zeros(int(d * SR))
    for _ in range(26):
        f = rng.uniform(3200, 7500)
        at = int(rng.uniform(0, d - 0.2) * SR)
        tt = t_axis(0.18)
        out[at : at + len(tt)] += np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.04) * rng.uniform(0.2, 0.6)
    return out


def clunk():
    """Disjoncteur de projecteur de salle : choc grave + claquement métallique résonant."""
    d = 0.9
    t = t_axis(d)
    thud = np.sin(2 * np.pi * np.cumsum(48 + 60 * np.exp(-t / 0.015)) / SR) * np.exp(-t / 0.12)
    clank = np.zeros_like(t)
    for f0, a, dec in ((1220, 0.5, 0.09), (1870, 0.35, 0.06), (2950, 0.25, 0.04), (640, 0.4, 0.14)):
        clank += a * np.sin(2 * np.pi * f0 * t + rng.uniform(0, 6.28)) * np.exp(-t / dec)
    snap = bp(noise(d), 2000, 8000) * np.exp(-t / 0.006)
    return np.tanh(1.6 * (thud + 0.5 * clank + snap)) * 0.9


def hum(d):
    """Bourdonnement électrique des lampes (50 Hz et harmoniques), qui s'installe puis s'efface sous le beat."""
    t = t_axis(d)
    x = sum(a * np.sin(2 * np.pi * 50 * k * t) for k, a in ((1, 0.5), (2, 0.35), (3, 0.25), (5, 0.12), (7, 0.08)))
    x = x + 0.15 * bp(noise(d), 90, 400)
    env = np.minimum(1, t / 0.08) * np.exp(-t / (d * 0.5))
    return x * env


D5, E5, F5, G5, A5, C6 = 587.3, 659.3, 698.5, 784.0, 880.0, 1046.5
BELL_A = [(0, D5), (3, D5), (6, F5), (8, A5), (10, G5), (12, F5), (14, E5)]
BELL_B = [(0, D5), (3, D5), (6, F5), (8, A5), (10, C6), (11, A5), (14, G5)]
BASS = [(0, 73.4, 0.9), (7, 73.4, 0.45), (10, 87.3, 0.7)]
BASS_END = [(0, 73.4, 0.9), (7, 65.4, 0.45), (10, 58.3, 0.7)]


def bar(t0, cow=True, variant=0, stop=16):
    """Une mesure de beat (16 doubles-croches) à partir de t0 ; `stop` coupe tout à partir de ce pas."""
    for step, f, d in (BASS_END if variant == 1 else BASS):
        if step < stop:
            place(k808(f, d), t0 + step * STEP, gain=0.62)
    for step in (0, 10):
        if step < stop:
            place(kick(), t0 + step * STEP, gain=0.5)
    for step in (4, 12):
        if step < stop:
            place(clap(), t0 + step * STEP, gain=0.5, send=0.3)
    for step in range(0, min(stop, 14), 2):
        place(hat(vel=1.0 if step % 4 == 0 else 0.7), t0 + step * STEP, gain=0.55, pan=0.25)
    if stop > 6:
        place(hat(open_=True, vel=0.6), t0 + 6 * STEP, gain=0.5, pan=0.25)
    if stop == 16:  # roulement de charleston en fin de mesure
        for k in range(6):
            place(hat(vel=0.5 + 0.08 * k), t0 + 14 * STEP + k * (2 * STEP / 6), gain=0.5, pan=0.25)
    if cow:
        for step, f in (BELL_B if variant == 1 else BELL_A):
            if step < stop:
                place(cowbell(f), t0 + step * STEP, gain=0.32, pan=-0.2, send=0.2)


# ---------------------------------------------------------------- arrangement
place(lp(noise(DUR), 420) * 0.05, 0)  # souffle de salle

# allumage : trois claquements de disjoncteur, le bourdonnement s'installe
for k, at in enumerate(cue["lights"]):
    place(clunk(), at, gain=0.55 + 0.12 * k, pan=(-0.35, 0.35, 0.0)[k], send=0.55)
place(hum(1.6), cue["lights"][2], gain=0.1)
place(drone(1.5), 0, gain=0.45)

# titre : un souffle par ligne, petit impact sourd
place(whoosh(0.3), cue["title1"] - 0.22, gain=0.32, pan=-0.25)
place(impact(0.6), cue["title1"], gain=0.42, send=0.2)
place(whoosh(0.3), cue["title2"] - 0.22, gain=0.32, pan=0.25)
place(impact(0.6), cue["title2"], gain=0.45, send=0.2)

# logo : montée, impact plein, le beat démarre
place(riser(0.5), cue["logo"] - 0.5, gain=0.42, send=0.2)
place(impact(1.3), cue["logo"], gain=0.95, send=0.35)
place(boom(), cue["logo"], gain=0.5, send=0.3)
place(shimmer(1.0), cue["logo"] + 0.05, gain=0.1, pan=0.2, send=0.5)
b = cue["beats"]
bar(b[0], cow=False)
bar(b[1], cow=True)
bar(b[2], cow=True, variant=1)
bar(b[3], cow=True, stop=12)  # dernière mesure : le beat s'arrête sous la cloche

# nom du partenaire, signature du club, reflets sur la plaque
place(whoosh(0.25), cue["name"] - 0.15, gain=0.2, pan=-0.2)
place(pad_hit(), cue["signature"], gain=0.22, send=0.3)
for at in cue["shine"]:
    place(shimmer(0.6), at, gain=0.06, pan=0.3, send=0.5)

# cloche de ring en fin de boucle
for k, at in enumerate((0.0, 0.3, 0.6)):
    place(bell(930, strike=1 - 0.15 * k), cue["bell"] + at, gain=0.38 - 0.07 * k, pan=0.15, send=0.5)
place(impact(1.0), cue["bell"], gain=0.5, send=0.3)

# ---------------------------------------------------------------- réverbération, master
ir_t = t_axis(1.8)
ir = np.stack([lp(noise(1.8), 5000) * np.exp(-ir_t / 0.42) for _ in range(2)])
ir /= np.sqrt(np.sum(ir ** 2, axis=1, keepdims=True))
wet = np.stack([fftconvolve(verb[c], ir[c])[:N] for c in range(2)])
mix = dry + 0.55 * wet

mix = hp(mix, 25)
mix /= np.max(np.abs(mix))
mix = np.tanh(1.6 * mix) / np.tanh(1.6)  # limiteur doux
fade = np.ones(N)
nf = int(0.3 * SR)
fade[-nf:] = np.linspace(1, 0, nf) ** 2
mix *= fade * 0.89  # crête à -1 dBFS
OUT.parent.mkdir(parents=True, exist_ok=True)
wavfile.write(OUT, SR, (mix.T * 32767).astype(np.int16))
print(OUT, f"{DUR:.2f} s")
