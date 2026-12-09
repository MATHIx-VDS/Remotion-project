"""Préparation des images : arène étalonnée, logo du club en sticker détouré, logos des partenaires.

    python3 scripts/prep.py

1. assets/arena.jpg  -> public/img/arena.jpg
   Étalonnage naturel : ombres relevées (pas de noir bouché), ombres légèrement froides, lumière du projecteur
   chaude, saturation remise à un niveau réaliste.
2. assets/logo-bab.jpg -> public/brand/bab-sticker.png
   Le logo du club est dessiné sur fond blanc (contours et « BOXE » en noir) : sur un fond sombre, il est
   détouré en sticker, c'est-à-dire avec une marge blanche qui suit sa silhouette.
3. assets/logos/<fichier> (un par partenaire, voir data/sponsors.json) -> public/logos/<id>.png|svg
   Marges vides rognées. data/logos.json reçoit la taille du logo et la couleur du panneau qui lui va :
   blanc par défaut, la couleur de fond du logo s'il en a une (logo sur fond plein), sombre s'il est blanc.
"""
import json
import shutil
from pathlib import Path

import cv2
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = Path(__file__).resolve().parent.parent
PUB = ROOT / "public"


# ---------------------------------------------------------------- 1. arène
def grade_arena():
    im = np.asarray(Image.open(ROOT / "assets/arena.jpg").convert("RGB")).astype(np.float32) / 255
    lum = im @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)
    # relève les ombres sans délaver les hautes lumières (courbe douce, plancher à 2,5 %)
    lift = 0.025 + 0.975 * np.power(im, 0.78)
    # ombres un peu froides (bleu acier), lumières chaudes : séparation naturelle des plans
    sh = np.clip(1 - lum / 0.35, 0, 1)[..., None]
    hi = np.clip((lum - 0.45) / 0.4, 0, 1)[..., None]
    out = lift + sh * np.array([-0.006, 0.004, 0.022], dtype=np.float32) + hi * np.array([0.02, 0.008, -0.014], dtype=np.float32)
    # saturation : l'image d'origine est presque sépia ; on lui redonne un peu de couleur
    hsv = cv2.cvtColor(np.clip(out, 0, 1), cv2.COLOR_RGB2HSV)
    hsv[..., 1] = np.clip(hsv[..., 1] * 1.12, 0, 1)
    out = cv2.cvtColor(hsv, cv2.COLOR_HSV2RGB)
    Image.fromarray((np.clip(out, 0, 1) * 255 + 0.5).astype(np.uint8)).save(PUB / "img/arena.jpg", quality=95)
    print("arène  ", PUB / "img/arena.jpg")


# ---------------------------------------------------------------- 2. logo du club
def sticker(src: Path, dst: Path, margin=0.022, height=900):
    im = Image.open(src).convert("RGB")
    a = np.asarray(im).astype(np.int16)
    ink = (a.min(axis=2) < 232)  # tout ce qui n'est pas le blanc du fond
    ink = ndimage.binary_opening(ink, iterations=1)
    r = max(4, int(round(margin * im.width)))
    disk = np.hypot(*np.mgrid[-r:r + 1, -r:r + 1]) <= r
    shape = ndimage.binary_fill_holes(ndimage.binary_dilation(ink, structure=disk))
    shape = ndimage.binary_closing(shape, structure=disk)
    shape = ndimage.binary_fill_holes(shape)
    alpha = cv2.GaussianBlur(shape.astype(np.float32), (0, 0), 1.2)
    ys, xs = np.where(shape)
    pad = 8
    box = (max(0, xs.min() - pad), max(0, ys.min() - pad), min(im.width, xs.max() + pad), min(im.height, ys.max() + pad))
    rgba = np.dstack([np.asarray(im), (alpha * 255).astype(np.uint8)])
    out = Image.fromarray(rgba, "RGBA").crop(box)
    out = out.resize((round(out.width * height / out.height), height), Image.LANCZOS)
    out.save(dst)
    print("sticker", dst, out.size)


# ---------------------------------------------------------------- 3. logos des partenaires
def corners(a):
    k = max(2, min(a.shape[:2]) // 40)
    return np.concatenate([a[:k, :k].reshape(-1, a.shape[2]), a[:k, -k:].reshape(-1, a.shape[2]),
                           a[-k:, :k].reshape(-1, a.shape[2]), a[-k:, -k:].reshape(-1, a.shape[2])])


def logo(sp):
    src = ROOT / "assets/logos" / sp["logo"]
    if not src.exists():
        print(f"  !! {sp['id']} : fichier {src} introuvable (le visuel affichera un emplacement vide)")
        return None
    if src.suffix.lower() == ".svg":
        dst = PUB / f"logos/{sp['id']}.svg"
        shutil.copy(src, dst)
        return {"file": f"logos/{dst.name}", "ratio": None, "panel": "#FFFFFF"}
    im = Image.open(src)
    im = im.convert("RGBA")
    a = np.asarray(im).astype(np.float32) / 255
    transparent = (a[..., 3] < 0.98).mean() > 0.02
    if transparent:
        keep = a[..., 3] > 0.04
        opaque = a[a[..., 3] > 0.5][:, :3]
        lum = float((opaque @ np.array([0.2126, 0.7152, 0.0722])).mean()) if len(opaque) else 0
        panel = "#14141A" if lum > 0.78 else "#FFFFFF"  # logo blanc -> panneau sombre
    else:
        c = corners(a)[:, :3]
        bg = np.median(c, axis=0)
        uniform = np.abs(c - bg).max() < 0.06
        keep = np.abs(a[..., :3] - bg).max(axis=2) > 0.08 if uniform else np.ones(a.shape[:2], bool)
        panel = "#%02X%02X%02X" % tuple(int(round(v * 255)) for v in bg) if uniform else "#FFFFFF"
    ys, xs = np.where(keep)
    if len(xs):
        pad = int(0.02 * max(im.size))
        im = im.crop((max(0, xs.min() - pad), max(0, ys.min() - pad),
                      min(im.width, xs.max() + 1 + pad), min(im.height, ys.max() + 1 + pad)))
    if max(im.size) > 1400:
        s = 1400 / max(im.size)
        im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    dst = PUB / f"logos/{sp['id']}.png"
    im.save(dst)
    if max(im.size) < 500:
        print(f"  !! {sp['id']} : logo petit ({im.width}x{im.height}), il sera flou à l'écran ; demander une version HD ou SVG")
    return {"file": f"logos/{dst.name}", "ratio": round(im.width / im.height, 4), "panel": panel}


if __name__ == "__main__":
    grade_arena()
    sticker(ROOT / "assets/logo-bab.jpg", PUB / "brand/bab-sticker.png")
    data = json.loads((ROOT / "data/sponsors.json").read_text())
    info = {}
    for sp in data["partenaires"]:
        if sp.get("logo"):
            r = logo(sp)
            if r:
                info[sp["id"]] = r
                print("logo   ", sp["id"], r)
    (ROOT / "data/logos.json").write_text(json.dumps(info, indent=1, ensure_ascii=False) + "\n")
