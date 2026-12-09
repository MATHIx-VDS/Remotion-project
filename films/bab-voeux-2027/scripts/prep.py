"""Prépare les images du film à partir des plans bruts générés sur Canva (assets/canva/p*.jpg, 1620×2880).

1. Retouche : le plan 4 a une affiche « CHAMPIONSHIP 2025 » ; on efface « 2025 » (une date passée dans un film de vœux 2027).
2. Plateaux propres des plans 1 et 2 : le panneau « ROUND » est effacé (data/flip.json), pour pouvoir le faire pivoter.
3. Étalonnage commun : sombre et désaturé, seuls les oranges francs gardent leur couleur ; noirs denses, ombres un peu froides.

    python3 scripts/prep.py   -> public/img/p1..p9b.jpg, p1c.jpg, p2c.jpg, smoke.png
"""
import json
from pathlib import Path

import cv2
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "assets/canva"
OUT = ROOT / "public/img"
FLIP = json.loads((ROOT / "data/flip.json").read_text())
rng = np.random.default_rng(7)


def load(name):
    return cv2.cvtColor(cv2.imread(str(SRC / f"{name}.jpg")), cv2.COLOR_BGR2RGB).astype(np.float32) / 255


def save(img, name):
    bgr = cv2.cvtColor((np.clip(img, 0, 1) * 255 + 0.5).astype(np.uint8), cv2.COLOR_RGB2BGR)
    cv2.imwrite(str(OUT / name), bgr, [cv2.IMWRITE_JPEG_QUALITY, 93])
    print(OUT / name)


def smoothstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def grade(img):
    hsv = cv2.cvtColor(img, cv2.COLOR_RGB2HSV)  # H en degrés (0..360), S et V 0..1
    h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    # « orange franc » : teinte 12–42°, bien saturé, assez lumineux
    hue_w = smoothstep(4, 14, h) * (1 - smoothstep(38, 48, h))
    accent = hue_w * smoothstep(0.55, 0.85, s) * smoothstep(0.35, 0.7, v)
    hsv[..., 1] = s * (0.38 + 0.72 * accent)
    out = cv2.cvtColor(hsv, cv2.COLOR_HSV2RGB)
    # courbe : noirs denses, hautes lumières douces, l'ensemble un cran plus sombre
    out = np.clip(out, 0, 1)
    out = out ** 1.12
    out = out * out * (3 - 2 * out) * 0.55 + out * 0.45  # contraste en S
    y = (out @ np.array([0.2126, 0.7152, 0.0722], np.float32))[..., None]
    shadow = (1 - smoothstep(0.0, 0.35, y)) * 0.035
    out += shadow * np.array([-0.6, 0.1, 0.7], np.float32)  # ombres légèrement froides
    return np.clip(out * 0.95, 0, 1)


def erase_2025(img):
    """Efface « 2025 » sur l'affiche du plan 4 en y recopiant le papier voisin (à droite), bords fondus."""
    x0, y0, x1, y1 = 165, 562, 328, 648  # zone du texte
    dx = 150  # papier vierge pris 150 px plus à droite
    patch = img[y0:y1, x0 + dx : x1 + dx].copy()
    mask = np.zeros((y1 - y0, x1 - x0), np.float32)
    mask[8:-8, 8:-8] = 1
    mask = cv2.GaussianBlur(mask, (0, 0), 5)[..., None]
    img[y0:y1, x0:x1] = img[y0:y1, x0:x1] * (1 - mask) + patch * mask
    return img


def clean_plate(img, poly):
    """Bouche la zone du panneau par convolution normalisée (moyenne floue des pixels autour, à large rayon) :
    le fond derrière est de la fumée sombre, un remplissage doux sans motif est crédible pendant les quelques
    images où il se voit. Les bords du carton et les doigts sont exclus des sources (masque dilaté)."""
    H, W = img.shape[:2]
    mask = np.zeros((H, W), np.uint8)
    cv2.fillPoly(mask, [np.array(poly, np.int32)], 255)
    valid = (cv2.dilate(mask, np.ones((61, 61), np.uint8)) == 0).astype(np.float32)
    k = 4
    small = cv2.resize(img, (W // k, H // k), interpolation=cv2.INTER_AREA)
    vs = cv2.resize(valid, (W // k, H // k), interpolation=cv2.INTER_AREA)[..., None]
    fill = None
    for sigma in (60, 25, 10):  # du plus large au plus fin : le fin ne compte que là où il a assez de sources
        num = cv2.GaussianBlur(small * vs, (0, 0), sigma)
        den = cv2.GaussianBlur(vs, (0, 0), sigma)[..., None]
        est = num / np.maximum(den, 1e-8)
        w = 1.0 if fill is None else np.clip(den / 0.3, 0, 1)
        fill = est if fill is None else w * est + (1 - w) * fill
    big = cv2.resize(fill, (W, H), interpolation=cv2.INTER_CUBIC)
    # texture de fumée : bruit basse fréquence, plus un grain fin
    smoke = cv2.resize(rng.normal(0, 1, (H // 64, W // 64)).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC)
    smoke += 0.5 * cv2.resize(rng.normal(0, 1, (H // 24, W // 24)).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC)
    big *= 1 + 0.08 * smoke[..., None]
    big += rng.normal(0, 0.01, big.shape).astype(np.float32)
    m = (mask > 0)[..., None]  # bord net : au repos, le panneau découpé recouvre exactement cette zone
    return np.where(m, big, img).astype(np.float32)


OUT.mkdir(parents=True, exist_ok=True)
for src in sorted(SRC.glob("p*.jpg")):  # p1..p7 (version 15 s), p8, p9a, p9b (version 20 s)
    name = src.stem
    img = load(name)
    if name == "p4":
        img = erase_2025(img)
    save(grade(img), f"{name}.jpg")
    if name in ("p1", "p2"):
        save(grade(clean_plate(img, FLIP[name]["poly"])), f"{name}c.jpg")


def smoke_texture(w=540, h=960, seed=3):
    """Nappe de fumée (PNG avec transparence) : bruit fractal doux, affichée agrandie et animée dans le film."""
    r = np.random.default_rng(seed)
    acc = np.zeros((h, w), np.float32)
    for octave, amp in ((6, 1.0), (12, 0.5), (24, 0.25), (48, 0.12)):
        g = r.normal(0, 1, (octave * h // w + 2, octave + 2)).astype(np.float32)
        acc += amp * cv2.resize(g, (w, h), interpolation=cv2.INTER_CUBIC)
    acc = (acc - acc.min()) / (acc.max() - acc.min())
    alpha = smoothstep(0.45, 0.9, acc) * 0.85
    rgba = np.zeros((h, w, 4), np.uint8)
    rgba[..., :3] = (236, 228, 216)
    rgba[..., 3] = (alpha * 255).astype(np.uint8)
    cv2.imwrite(str(OUT / "smoke.png"), cv2.cvtColor(rgba, cv2.COLOR_RGBA2BGRA))
    print(OUT / "smoke.png")


smoke_texture()
