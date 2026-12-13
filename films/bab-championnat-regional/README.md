# Boxe Académie Brive · Championnat régional, les résultats

Deux visuels fixes prêts à publier :

| Fichier | Format | Usage |
| --- | --- | --- |
| `out/resultats-championnat-regional-carre.jpg` | 1080×1080 | post Instagram / Facebook |
| `out/resultats-championnat-regional-story.jpg` | 1080×1920 | story (rien d'important au-dessus de 232 px ni sous 1700 px) |

Contenu : titre « Championnat régional — Les résultats », bilan 5 champions · 4 vice-champions · 3 médailles de bronze,
bandeau des 3 qualifiés pour les championnats de France (Julien, Diégo, Nathan), liste des champions et des
vice-champions, signature du club et boxe-academie.fr. Le texte est dans `src/data.ts`.

Rien n'a été inventé. Il n'y a pas de date ni de lieu, et les médaillés de bronze ne sont pas nommés : ces
informations n'ont pas été fournies. Pour les ajouter, il suffit de compléter `src/data.ts`.

## Photos

`assets/photos` reçoit les photos d'origine envoyées par le club (12 photos, un doublon retiré). Elles montrent des
mineurs : elles ne sont pas versionnées (`.gitignore`), pas plus que les retouches et les visuels rendus. Pour refaire les
images, remettre les photos dans `assets/photos` sous les noms utilisés dans `src/data.ts` et `scripts/enhance.py`.
`scripts/enhance.py` produit les versions retouchées dans `public/photos`, avec des opérations globales seulement :

- débruitage léger ;
- balance des blancs qui retire une teinte verte mais garde la chaleur de la salle ;
- tons moyens plus denses et noirs profonds ;
- blancs adoucis, pour éviter l'effet « image blanche » ;
- saturation franche, avec les peaux protégées ;
- étalonnage chaud orangé ;
- netteté légère.

Il n'y a aucune retouche locale ni génération : les visages, les corps et les tenues sont intacts.

## Concept : nuit de victoire

Le héros du visuel est le vrai moment de la victoire : l'arbitre officiel lève le bras du boxeur de la Boxe Académie.
Cette photo est détourée par `scripts/detourage.py`. Elle passe par BiRefNet (licence MIT), au format ONNX : c'est le
fichier `BiRefNet-general-epoch_244.onnx` des versions du projet rembg (970 Mo, non versionné). L'officiel visible à
l'arrière-plan entre les deux est retiré.

Autour de cette photo :

- un projecteur chaud éclaire la scène depuis le haut, avec une flaque de lumière au sol ;
- des confettis dorés, orange et blancs tombent, générés avec une graine fixe pour que chaque rendu soit identique ;
- le titre « LES RÉSULTATS » est en lettres dorées ;
- le bandeau orange des qualifiés porte un petit drapeau tricolore, pour les championnats de France ;
- le bilan est présenté sur de vraies médailles dessinées en SVG, avec un ruban orange et noir aux couleurs du club.

| Médaille | Chiffre | Sous la médaille |
| --- | --- | --- |
| Or, au centre | 5 | champions, avec leurs prénoms |
| Argent | 4 | vice-champions, avec leurs prénoms |
| Bronze | 3 | médailles de bronze |

La signature du club et le site sont en bas. Le script sait aussi détourer la photo d'équipe (`groupe`).

Couleurs : fond noir, orange `#FF5A1F`, blanc cassé `#F4F1EC`, et or pour la victoire. Les titres et chiffres sont en
Anton (SIL OFL, `@fontsource/anton`), les prénoms en Archivo, la police du site.

## Refaire les images

```
npm run photos     # retouche des photos (Python : opencv, numpy, pillow)
python3 scripts/detourage.py <modèle BiRefNet .onnx> victoire   # détourage de la photo de la victoire
npm run render     # rend les deux JPEG dans out/
npm run studio     # aperçu et réglages dans Remotion Studio
```

`node_modules` est un lien vers `../bab-voeux-2027/node_modules` (même version de Remotion, 4.0.529).
