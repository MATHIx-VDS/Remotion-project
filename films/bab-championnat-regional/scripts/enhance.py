"""Retouche des photos du championnat (sans toucher aux visages, aux corps ni aux tenues).

    python3 scripts/enhance.py            toutes les photos de assets/photos -> public/photos
    python3 scripts/enhance.py groupe     une seule

Chaîne (opérations globales uniquement, aucune génération) :
 1. débruitage léger (non-local means, force faible pour garder la texture de la peau)
 2. balance des blancs : on neutralise la dominante mesurée sur les zones peu saturées (murs, tee-shirts,
    tatamis gris) ; le parquet jaune et les peaux, trop saturés, n'entrent pas dans la mesure
 3. exposition : étirement de la luminance entre les centiles 0,4 et 99,6, puis gamma pour recentrer les tons moyens
 4. contraste local doux (CLAHE à 35 %) et courbe en S : noirs profonds, hautes lumières préservées
 5. vibrance : les couleurs ternes gagnent plus que les couleurs déjà vives ; teintes de peau protégées
 6. étalonnage « sport » : hautes lumières légèrement chaudes (orange), ombres neutres à peine froides
 7. netteté : masque flou sur la luminance seulement (pas de halo coloré)
"""
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent


def smoothstep(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)


def enhance(rgb8: np.ndarray) -> np.ndarray:
    # 1. débruitage
    den = cv2.fastNlMeansDenoisingColored(rgb8, None, h=3, hColor=3, templateWindowSize=7, searchWindowSize=21)
    lab = cv2.cvtColor(den.astype(np.float32) / 255, cv2.COLOR_RGB2LAB)
    L, a, b = lab[..., 0], lab[..., 1], lab[..., 2]

    # 2. balance des blancs sur les pixels quasi neutres
    C = np.hypot(a, b)
    neutral = (C < 14) & (L > 25) & (L < 92)
    if neutral.sum() > 2000:
        da, db = float(np.median(a[neutral])), float(np.median(b[neutral]))
        # une dominante jaune/verte (néons, parquet) est corrigée franchement ; une mesure froide vient souvent
        # de la lumière du jour sur les murs blancs : on la corrige à peine pour ne pas jaunir la salle
        a -= (0.85 if da > 0 else 0.3) * da
        b -= (0.85 if db > 0 else 0.2) * db
    else:
        da = db = 0.0

    # 3. exposition
    lo, hi = np.percentile(L, [0.4, 99.6])
    Ln = np.clip((L - lo) / max(hi - lo, 1e-3), 0, 1)
    med = float(np.median(Ln))
    g = np.clip(np.log(0.46) / np.log(max(med, 1e-3)), 0.8, 1.1)
    Ln = Ln ** g

    # 4. contraste local doux + courbe en S (noirs profonds)
    cl = cv2.createCLAHE(clipLimit=1.6, tileGridSize=(8, 8)).apply((Ln * 255).astype(np.uint8)).astype(np.float32) / 255
    Ln = 0.65 * Ln + 0.35 * cl
    Ln = np.clip(0.5 + (Ln - 0.5) * 1.06, 0, 1)
    Ln = np.clip(np.where(Ln < 0.5, 0.5 * (2 * Ln) ** 1.18, 1 - 0.5 * (2 * (1 - Ln)) ** 1.12), 0, 1)
    Ln = np.clip((Ln - 0.015) / 0.985, 0, 1)  # noir un peu plus profond
    L = Ln * 100

    # 5. vibrance, peau protégée (teinte LCh ~ 20°–75°, chroma modérée)
    C = np.hypot(a, b)
    h = (np.degrees(np.arctan2(b, a)) + 360) % 360
    skin = smoothstep(10, 25, h) * (1 - smoothstep(70, 90, h)) * (1 - smoothstep(38, 55, C)) * smoothstep(20, 35, L)
    boost = 1 + 0.30 * (1 - np.clip(C / 60, 0, 1))
    boost = 1 + (boost - 1) * (1 - 0.8 * skin)
    a *= boost
    b *= boost

    # 6. étalonnage sport : hautes lumières chaudes, ombres légèrement froides
    hiw = smoothstep(55, 95, L)
    sh = 1 - smoothstep(10, 40, L)
    a += 1.6 * hiw - 0.4 * sh
    b += 2.6 * hiw - 1.2 * sh

    # 7. netteté sur la luminance
    blur = cv2.GaussianBlur(L, (0, 0), 1.3)
    detail = L - blur
    L = np.clip(L + 0.75 * detail * (np.abs(detail) > 0.6), 0, 100)

    out = cv2.cvtColor(np.dstack([L, a, b]).astype(np.float32), cv2.COLOR_LAB2RGB)
    return (np.clip(out, 0, 1) * 255 + 0.5).astype(np.uint8), (da, db, g)


if __name__ == "__main__":
    src = ROOT / "assets/photos"
    dst = ROOT / "public/photos"
    dst.mkdir(parents=True, exist_ok=True)
    want = set(sys.argv[1:])
    for f in sorted(src.glob("*.jpg")):
        if want and f.stem not in want:
            continue
        im = ImageOps.exif_transpose(Image.open(f)).convert("RGB")
        out, (da, db, g) = enhance(np.asarray(im))
        Image.fromarray(out).save(dst / f.name, quality=94, subsampling=0)
        print(f"{f.stem:20s} dominante a={da:+.1f} b={db:+.1f}  gamma={g:.2f}")
