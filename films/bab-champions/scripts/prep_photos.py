"""Prépare les photos du club pour Remotion : légère accentuation (photos compressées), noms clairs.
Aucun agrandissement ici : le cadrage et l'échelle (≤ 115 %) sont gérés dans src/theme.ts.

python3 scripts/prep_photos.py <dossier_uploads> <affiche-capture.png> public/photos
"""
import sys
from PIL import Image, ImageFilter

UP, AFFICHE, OUT = sys.argv[1:4]
PHOTOS = {
    'sparring.jpg': '00f7ba5c-image.jpg',    # IMG_4295 : sparring, casques rouges
    'briefing.jpg': '82d0fd2d-image.jpg',    # IMG_4294 : briefing autour du ring
    'combattant.jpg': '937e5aab-image.jpg',  # IMG_4293 : combattant concentré
    'chloe.jpg': '5a0e3748-image.jpg',       # IMG_4292 : Chloé Nandi (lunettes, bandeau) et un coach du club
    'groupe.jpg': '175ed2b1-image.jpg',      # IMG_4291 : photo de groupe avec les ceintures (Kevin à gauche, tee « tmb »)
}
for name, src in PHOTOS.items():
    im = Image.open(f'{UP}/{src}').convert('RGB')
    im = im.filter(ImageFilter.UnsharpMask(radius=1.4, percent=55, threshold=3))
    im.save(f'{OUT}/{name}', quality=94, subsampling=0)
    print(name, im.size)

# Kevin Albertus : portrait de l'affiche officielle, à sa résolution d'origine (jamais agrandi ici)
aff = Image.open(AFFICHE).convert('RGB')
W, H = aff.size
k = aff.crop((round(0.06 * W), 0, round(0.326 * W), round(0.283 * H)))
k = k.filter(ImageFilter.UnsharpMask(radius=1.2, percent=45, threshold=3))
k.save(f'{OUT}/kevin.jpg', quality=95, subsampling=0)
print('kevin.jpg', k.size)
