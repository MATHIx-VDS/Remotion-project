"""Détourage des photos (le fond de la salle est retiré, les personnes restent intactes).

    python3 scripts/detourage.py /chemin/vers/birefnet-general.onnx groupe
    python3 scripts/detourage.py /chemin/vers/birefnet-general.onnx victoire

Une photo par appel (le modèle prend beaucoup de mémoire).
Modèle : BiRefNet (licence MIT), export ONNX distribué par le projet rembg
(github.com/danielgatis/rembg, fichier BiRefNet-general-epoch_244.onnx). Il n'est pas versionné ici (970 Mo).

- groupe   : public/photos/groupe.jpg (retouchée) -> public/photos/groupe-detoure.png
- victoire : le boxeur de la Boxe Académie et l'arbitre qui lui lève le bras, recadrés dans
             public/photos/victoire.jpg -> public/photos/victoire-detoure.png. L'officiel visible à
             l'arrière-plan entre eux est retiré (deux polygones relevés à la main, coordonnées du recadrage).
"""
import sys
from pathlib import Path

import cv2
import numpy as np
import onnxruntime as ort
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent


def masque(model: str, img: Image.Image) -> np.ndarray:
    W, H = img.size
    x = np.asarray(img.resize((1024, 1024), Image.BICUBIC)).astype(np.float32) / 255
    x = (x - np.array([0.485, 0.456, 0.406], np.float32)) / np.array([0.229, 0.224, 0.225], np.float32)
    sess = ort.InferenceSession(model, providers=["CPUExecutionProvider"])
    out = sess.run(None, {sess.get_inputs()[0].name: x.transpose(2, 0, 1)[None]})[0]
    m = 1 / (1 + np.exp(-out[0, 0]))  # logits -> probabilité
    m = cv2.resize(m, (W, H), interpolation=cv2.INTER_CUBIC)
    return np.clip((m - 0.08) / 0.84, 0, 1)  # bords plus nets sans les durcir


def enregistre(img: Image.Image, m: np.ndarray, nom: str) -> None:
    rgba = np.dstack([np.asarray(img), (m * 255 + 0.5).astype(np.uint8)])
    Image.fromarray(rgba, "RGBA").save(ROOT / "public/photos" / nom, optimize=True)
    print(nom, img.size, "couverture", round(float(m.mean()), 3))


if __name__ == "__main__":
    model, quoi = sys.argv[1], sys.argv[2]
    if quoi == "groupe":
        img = Image.open(ROOT / "public/photos/groupe.jpg").convert("RGB")
        enregistre(img, masque(model, img), "groupe-detoure.png")
    elif quoi == "victoire":
        img = Image.open(ROOT / "public/photos/victoire.jpg").convert("RGB").crop((560, 640, 1260, 1500))
        m = masque(model, img)
        fond = np.zeros(m.shape, np.uint8)
        for poly in (
            [(451.7, 118.3), (486.7, 118.3), (486.7, 190), (470, 190), (470, 195), (440, 195), (440, 180), (451.7, 170)],
            [(393.3, 234), (451, 234), (451, 310), (428.3, 310), (420, 323.3), (420, 361.7), (393.3, 361.7)],
        ):
            cv2.fillPoly(fond, [np.round(np.array(poly) * 4).astype(np.int32)], 255, lineType=cv2.LINE_AA, shift=2)
        fond = cv2.GaussianBlur(fond.astype(np.float32) / 255, (0, 0), 0.8)
        a = (m * (1 - fond)).astype(np.float32)
        # petites taches isolées retirées, puis bord resserré d'un pixel (franges roses du tapis)
        n, lab, stats, _ = cv2.connectedComponentsWithStats((a > 0.5).astype(np.uint8), connectivity=8)
        garde = np.isin(lab, [i for i in range(1, n) if stats[i, cv2.CC_STAT_AREA] >= 400]).astype(np.uint8)
        a *= cv2.dilate(garde, np.ones((5, 5), np.uint8)).astype(np.float32)
        a = cv2.GaussianBlur(cv2.erode(a, np.ones((3, 3), np.uint8)), (0, 0), 0.6)
        enregistre(img, a, "victoire-detoure.png")
    else:
        raise SystemExit("photo inconnue : groupe ou victoire")
