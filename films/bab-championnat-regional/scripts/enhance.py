"""Retouche des photos du championnat (sans toucher aux visages, aux corps ni aux tenues).

    python3 scripts/enhance.py            toutes les photos de assets/photos -> public/photos
    python3 scripts/enhance.py groupe     une seule

Chaîne (opérations globales uniquement, aucune génération) :
 1. débruitage léger (non-local means, force faible pour garder la texture de la peau)
 2. balance des blancs : on retire une teinte verte ou magenta et une petite part de la dominante jaune,
    la chaleur de la salle est gardée (mesure sur les zones peu saturées : murs, tee-shirts, tatamis gris)
 3. exposition : étirement de la luminance, jamais d'éclaircissement ; tons moyens un peu plus denses
 4. contraste : courbe en S marquée, noirs profonds, blancs adoucis pour éviter l'effet « image blanche »
 5. couleur : saturation franche, plus forte sur les couleurs ternes ; teintes de peau protégées
 6. étalonnage « sport » chaud : hautes lumières et tons moyens orangés, noirs neutres
 7. netteté légère : masque flou sur la luminance seulement (pas de halo coloré)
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

    # 2. balance des blancs : on enlève seulement une teinte verte/magenta et une petite part de la dominante
    #    jaune ; la chaleur de la salle est gardée (une correction complète rend l'image blanche et froide)
    C = np.hypot(a, b)
    neutral = (C < 14) & (L > 25) & (L < 92)
    if neutral.sum() > 2000:
        da, db = float(np.median(a[neutral])), float(np.median(b[neutral]))
        a -= 0.6 * da if da < 0 else 0.0      # une teinte verte est retirée, une teinte chaude est gardée
        b -= 0.3 * (db - 6) if db > 6 else 0.0  # seul l'excès de jaune est retiré
    else:
        da = db = 0.0

    # 3. exposition : étirement des niveaux, jamais d'éclaircissement ; tons moyens un peu plus denses
    lo, hi = np.percentile(L, [0.5, 99.8])
    hi = max(hi, 96.0)  # on ne pousse pas les hautes lumières vers le blanc
    Ln = np.clip((L - lo) / max(hi - lo, 1e-3), 0, 1)
    med = float(np.median(Ln))
    g = float(np.clip(np.log(0.43) / np.log(max(med, 1e-3)), 1.0, 1.15))
    Ln = Ln ** g

    # 4. contraste : courbe en S marquée, noirs profonds, blancs adoucis (pas de blanc papier)
    Ln = np.clip(np.where(Ln < 0.5, 0.5 * (2 * Ln) ** 1.2, 1 - 0.5 * (2 * (1 - Ln)) ** 1.12), 0, 1)
    Ln = np.clip((Ln - 0.025) / 0.975, 0, 1)
    knee = 0.68
    Ln = np.where(Ln > knee, knee + (1 - knee) * np.tanh((Ln - knee) / (1 - knee) * 1.1) / np.tanh(1.1) * 0.78, Ln)
    L = Ln * 100

    # 5. couleur : saturation franche, plus forte sur les couleurs ternes, peaux protégées
    C = np.hypot(a, b)
    h = (np.degrees(np.arctan2(b, a)) + 360) % 360
    skin = smoothstep(10, 25, h) * (1 - smoothstep(70, 90, h)) * (1 - smoothstep(38, 55, C)) * smoothstep(20, 35, L)
    boost = 1.2 + 0.25 * (1 - np.clip(C / 50, 0, 1))
    boost = 1 + (boost - 1) * (1 - 0.6 * skin)
    a *= boost
    b *= boost

    # 6. étalonnage « sport » chaud : hautes lumières et tons moyens orangés, noirs neutres et profonds
    hiw = smoothstep(45, 95, L)
    mid = smoothstep(20, 50, L) * (1 - smoothstep(60, 90, L))
    a += 2.8 * hiw + 1.8 * mid
    b += 3.8 * hiw + 2.6 * mid

    # 7. netteté légère sur la luminance (les photos de téléphone sont déjà accentuées : on ne force pas)
    blur = cv2.GaussianBlur(L, (0, 0), 1.0)
    detail = L - blur
    L = np.clip(L + 0.35 * detail * (np.abs(detail) > 0.8), 0, 100)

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
