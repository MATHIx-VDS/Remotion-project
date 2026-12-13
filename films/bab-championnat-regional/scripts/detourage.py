"""Détourage de la photo d'équipe (le fond de la salle est retiré, les personnes restent intactes).

    python3 scripts/detourage.py /chemin/vers/birefnet-general.onnx

Modèle : BiRefNet (licence MIT), export ONNX distribué par le projet rembg
(github.com/danielgatis/rembg, fichier BiRefNet-general-epoch_244.onnx). Il n'est pas versionné ici (970 Mo).
Entrée : public/photos/groupe.jpg (déjà retouchée). Sortie : public/photos/groupe-detoure.png (RGBA)
et public/photos/groupe-masque.png (le masque seul, pour contrôle).
"""
import sys
from pathlib import Path

import cv2
import numpy as np
import onnxruntime as ort
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
model = sys.argv[1]
src = Image.open(ROOT / "public/photos/groupe.jpg").convert("RGB")
W, H = src.size

x = np.asarray(src.resize((1024, 1024), Image.BICUBIC)).astype(np.float32) / 255
x = (x - np.array([0.485, 0.456, 0.406], np.float32)) / np.array([0.229, 0.224, 0.225], np.float32)
x = x.transpose(2, 0, 1)[None]

sess = ort.InferenceSession(model, providers=["CPUExecutionProvider"])
out = sess.run(None, {sess.get_inputs()[0].name: x})[0]
m = 1 / (1 + np.exp(-out[0, 0]))  # logits -> probabilité
m = cv2.resize(m, (W, H), interpolation=cv2.INTER_CUBIC)
m = np.clip((m - 0.08) / 0.84, 0, 1)  # bords plus nets sans les durcir
alpha = (m * 255 + 0.5).astype(np.uint8)

Image.fromarray(alpha).save(ROOT / "public/photos/groupe-masque.png")
rgba = np.dstack([np.asarray(src), alpha])
Image.fromarray(rgba, "RGBA").save(ROOT / "public/photos/groupe-detoure.png", optimize=True)
print("ok", W, H, "couverture", round(float(m.mean()), 3))
