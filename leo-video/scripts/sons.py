"""
Bruitages et musique 100 % synthétisés (aucun fichier tiers, donc aucun souci de droits).

Lancement (depuis le dossier leo-video) :
    python scripts/sons.py
Sorties : public/sons/*.wav
"""
from pathlib import Path

import numpy as np
import soundfile as sf

SR = 48000
DOSSIER = Path(__file__).resolve().parent.parent / "public" / "sons"
rng = np.random.default_rng(42)


def t(duree):
    return np.arange(int(duree * SR)) / SR


def normaliser(x, crete=0.9):
    m = np.max(np.abs(x)) or 1
    return (x / m * crete).astype(np.float32)


def passe_bas(x, alpha):
    """Filtre passe-bas simple (1er ordre), alpha entre 0 et 1."""
    y = np.empty_like(x)
    acc = 0.0
    for i, v in enumerate(x):
        acc += alpha * (v - acc)
        y[i] = acc
    return y


def bruit(n):
    return rng.uniform(-1, 1, n)


def balayage(f0, f1, duree, forme="sin"):
    tt = t(duree)
    f = np.geomspace(f0, f1, len(tt))
    phase = 2 * np.pi * np.cumsum(f) / SR
    if forme == "carre":
        return np.tanh(3 * np.sin(phase))
    return np.sin(phase)


def ecrire(nom, x):
    DOSSIER.mkdir(parents=True, exist_ok=True)
    sf.write(DOSSIER / f"{nom}.wav", normaliser(x), SR)
    print(f"{nom}.wav  {len(x) / SR:.2f} s")


# --- POP : claquement de ballon + petit « boum » grave -----------------------
def pop():
    d = 0.35
    tt = t(d)
    claque = bruit(len(tt)) * np.exp(-tt / 0.018)
    claque = claque - passe_bas(claque, 0.08)  # on garde l'aigu
    boum = np.sin(2 * np.pi * 110 * tt * (1 - tt)) * np.exp(-tt / 0.07)
    tic = balayage(1800, 300, d) * np.exp(-tt / 0.03)
    return 1.0 * claque + 0.7 * boum + 0.35 * tic


# --- GONFLE : couinement caoutchouteux qui monte ------------------------------
def gonfle():
    d = 0.45
    tt = t(d)
    s = balayage(260, 900, d, "carre") * (0.6 + 0.4 * np.sin(2 * np.pi * 28 * tt))
    env = np.minimum(1, tt / 0.05) * np.exp(-np.maximum(0, tt - 0.3) / 0.05)
    return passe_bas(s * env, 0.35)


# --- BOING : ressort (tête qui oscille) ---------------------------------------
def boing():
    d = 0.7
    tt = t(d)
    f = 190 * (1 + 0.25 * np.sin(2 * np.pi * 9 * tt) * np.exp(-tt / 0.3))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.25)


# --- WHOOSH : décollage --------------------------------------------------------
def whoosh(d=1.6):
    tt = t(d)
    b = bruit(len(tt))
    env = np.sin(np.pi * tt / d) ** 2
    lent = passe_bas(b, 0.02)
    rapide = passe_bas(b, 0.12)
    m = np.clip(tt / d, 0, 1)
    return (lent * (1 - m) + rapide * m) * env * 3


# --- VENT : ambiance en altitude (boucle) -------------------------------------
def vent(d=8.0):
    tt = t(d)
    b = passe_bas(bruit(len(tt)), 0.015)
    mod = 0.6 + 0.4 * np.sin(2 * np.pi * 0.23 * tt) * np.sin(2 * np.pi * 0.11 * tt + 1)
    fondu = np.minimum(1, np.minimum(tt, d - tt) / 0.5)
    return b * mod * fondu


# --- OISEAUX : quelques gazouillis --------------------------------------------
def oiseaux(d=6.0):
    x = np.zeros(int(d * SR))
    for debut in [0.3, 0.55, 1.6, 1.8, 2.05, 3.4, 3.6, 4.9, 5.1]:
        dd = 0.09 + rng.random() * 0.06
        c = balayage(3200 + rng.random() * 900, 4800 + rng.random() * 800, dd) * np.sin(np.pi * t(dd) / dd)
        i = int(debut * SR)
        x[i:i + len(c)] += c
    return x


# --- DÉGONFLE : ballon qui se vide « pfrrrrt » --------------------------------
def degonfle(d=2.2):
    tt = t(d)
    flutter = 0.5 + 0.5 * np.sign(np.sin(2 * np.pi * np.linspace(38, 22, len(tt)) * tt))
    ton = balayage(700, 130, d, "carre") * 0.5
    souffle = passe_bas(bruit(len(tt)), 0.25)
    env = np.minimum(1, tt / 0.03) * np.minimum(1, (d - tt) / 0.25)
    return (ton + souffle * 0.8) * flutter * env


# --- CRASH : chute sur la route -----------------------------------------------
def crash():
    d = 0.9
    tt = t(d)
    boum = np.sin(2 * np.pi * 70 * tt * (1 - 0.5 * tt)) * np.exp(-tt / 0.15)
    choc = passe_bas(bruit(len(tt)), 0.3) * np.exp(-tt / 0.06)
    cliquetis = bruit(len(tt)) * np.exp(-((tt - 0.12) ** 2) / 0.002) * 0.3
    return 1.2 * boum + choc + cliquetis


# --- ÉTOILES : tintements (étourdi) -------------------------------------------
def etoiles(d=2.5):
    x = np.zeros(int(d * SR))
    notes = [1568, 2093, 2637, 2093, 1568, 2093, 2637, 3136]
    for k, f in enumerate(notes):
        dd = 0.5
        c = np.sin(2 * np.pi * f * t(dd)) * np.exp(-t(dd) / 0.12)
        c += 0.3 * np.sin(2 * np.pi * f * 2.01 * t(dd)) * np.exp(-t(dd) / 0.06)
        i = int(k * 0.27 * SR)
        x[i:i + len(c)] += c[: len(x) - i]
    return x


# --- MUSIQUE : petite boucle « espiègle » en pizzicato (Karplus-Strong) -------
_cache = {}


def pince(freq, duree=0.45, clair=0.5):
    cle = (round(freq, 2), duree, clair)
    if cle in _cache:
        return _cache[cle]
    n = int(duree * SR)
    p = int(SR / freq)
    tampon = rng.uniform(-1, 1, p)
    sortie = np.empty(n)
    for i in range(n):
        sortie[i] = tampon[i % p]
        tampon[i % p] = 0.5 * (tampon[i % p] + tampon[(i + 1) % p]) * (0.994 + 0.005 * clair)
    sortie *= np.exp(-np.arange(n) / SR / (duree * 0.5))
    _cache[cle] = sortie
    return sortie


def marimba(freq, duree=0.35):
    tt = t(duree)
    return (np.sin(2 * np.pi * freq * tt) + 0.25 * np.sin(2 * np.pi * freq * 4 * tt) * np.exp(-tt / 0.03)) * np.exp(-tt / 0.12)


def note(nom):
    noms = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}
    o = int(nom[-1])
    alt = 1 if "#" in nom else (-1 if "b" in nom[1:-1] else 0)
    m = 12 * (o + 1) + noms[nom[0]] + alt
    return 440 * 2 ** ((m - 69) / 12)


def musique(duree=50.0, bpm=118):
    x = np.zeros(int((duree + 1) * SR))
    croche = 60 / bpm / 2
    # basse « sur la pointe des pieds » (4 mesures, croches)
    basse = ["C2", None, "G2", None, "A2", None, "G2", "E2",
             "F2", None, "C3", None, "D2", None, "G2", "B1",
             "C2", None, "G2", None, "A2", None, "E2", "G2",
             "F2", None, "G2", None, "C2", None, None, "G1"]
    melodie = ["E4", "G4", None, "E4", "A4", None, "G4", None,
               "F4", "A4", None, "F4", "B4", None, "D5", None,
               "E5", None, "D5", "C5", "A4", None, "G4", None,
               "F4", "E4", "D4", None, "C4", None, None, None]
    i, pas = 0, 0
    while i < len(x) - SR:
        b = basse[pas % 32]
        if b:
            s = pince(note(b), 0.5, 0.2) * 0.9
            x[i:i + len(s)] += s[: len(x) - i]
        mo = melodie[pas % 32]
        if mo and (pas // 32) % 2 == 1:  # la mélodie entre au 2e tour
            s = marimba(note(mo)) * 0.45
            x[i:i + len(s)] += s[: len(x) - i]
        if pas % 2 == 1:  # petit « tic » de rythme
            c = bruit(int(0.03 * SR)) * np.exp(-t(0.03) / 0.006) * 0.08
            x[i:i + len(c)] += c
        i += int(croche * SR)
        pas += 1
    fondu = np.minimum(1, np.minimum(np.arange(len(x)) / SR / 0.5, (len(x) / SR - np.arange(len(x)) / SR) / 1.5))
    return x * fondu


# --- CHANGEMENT DE COULEUR : arpège magique qui monte ------------------------
def magie(d=0.9):
    x = np.zeros(int(d * SR))
    for k, f in enumerate([880, 1109, 1319, 1760, 2217, 2637]):
        dd = 0.45
        c = np.sin(2 * np.pi * f * t(dd)) * np.exp(-t(dd) / 0.1) + 0.3 * np.sin(2 * np.pi * f * 3 * t(dd)) * np.exp(-t(dd) / 0.04)
        i = int(k * 0.07 * SR)
        x[i:i + len(c)] += c[: len(x) - i]
    return x


# --- BOUM BOUM : cœur qui bat ---------------------------------------------------
def coeur(d=1.6):
    x = np.zeros(int(d * SR))
    for debut in [0.0, 0.22, 0.75, 0.97]:
        dd = 0.25
        c = np.sin(2 * np.pi * 62 * t(dd) * (1 - 0.6 * t(dd))) * np.exp(-t(dd) / 0.06)
        i = int(debut * SR)
        x[i:i + len(c)] += c
    return x


# --- VAPEUR : colère qui siffle -------------------------------------------------
def vapeur(d=1.4):
    tt = t(d)
    b = bruit(len(tt))
    b = b - passe_bas(b, 0.3)
    sifflet = np.sin(2 * np.pi * np.linspace(2200, 2600, len(tt)) * tt) * 0.25
    env = np.minimum(1, tt / 0.05) * np.minimum(1, (d - tt) / 0.4)
    return (b + sifflet) * env


# --- PANNE : coupure de courant (bourdonnement qui chute + clac) ----------------
def panne(d=1.2):
    tt = t(d)
    f = 120 * np.exp(-tt * 1.8)
    hum = np.tanh(2 * np.sin(2 * np.pi * np.cumsum(f) / SR)) * np.exp(-tt / 0.5) * 0.5
    clac = bruit(len(tt)) * np.exp(-tt / 0.012)
    return hum + clac


# --- FRISSON : petit tremblement de peur ---------------------------------------
def frisson(d=0.8):
    tt = t(d)
    s = np.sin(2 * np.pi * 420 * tt) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 18 * tt)))
    return passe_bas(s, 0.2) * np.exp(-tt / 0.35)


if __name__ == "__main__":
    # histoire de Léo
    ecrire("pop", pop())
    ecrire("gonfle", gonfle())
    ecrire("boing", boing())
    ecrire("whoosh", whoosh())
    ecrire("vent", vent())
    ecrire("oiseaux", oiseaux())
    ecrire("degonfle", degonfle())
    ecrire("crash", crash())
    ecrire("etoiles", etoiles())
    ecrire("musique", musique())
    # histoire de Nina
    ecrire("magie", magie())
    ecrire("coeur", coeur())
    ecrire("vapeur", vapeur())
    ecrire("panne", panne())
    ecrire("frisson", frisson())
