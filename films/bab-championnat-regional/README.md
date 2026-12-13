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

## Concept : affiche de club

L'équipe est détourée par `scripts/detourage.py`, qui utilise BiRefNet (licence MIT) au format ONNX, fichier
`BiRefNet-general-epoch_244.onnx` des versions du projet rembg. Le modèle fait 970 Mo et n'est pas versionné.
Seul le fond de la salle est retiré : les personnes ne sont pas modifiées.

Le visuel est construit en trois plans :

1. derrière, un très grand « LES RÉSULTATS » orange, que les têtes de l'équipe recouvrent en partie ;
2. au milieu, l'équipe ;
3. devant les jambes, le bandeau blanc cassé des 3 qualifiés pour les championnats de France.

Dessous, le bilan est présenté en tableau, une ligne par médaille avec les prénoms. La signature du club et le site
ferment le visuel. Le fond est noir, avec un halo orangé derrière l'équipe, de fines diagonales et un grain léger.

Couleurs : fond `#0B0B0D`, orange `#FF5A1F`, blanc cassé `#F4F1EC`, plus de petits filets or, argent et bronze. Les
titres et chiffres sont en Anton (SIL OFL, `@fontsource/anton`), les prénoms en Archivo, la police du site.

## Refaire les images

```
npm run photos     # retouche des photos (Python : opencv, numpy, pillow)
python3 scripts/detourage.py <chemin du modèle BiRefNet .onnx>   # détourage de la photo d'équipe
npm run render     # rend les deux JPEG dans out/
npm run studio     # aperçu et réglages dans Remotion Studio
```

`node_modules` est un lien vers `../bab-voeux-2027/node_modules` (même version de Remotion, 4.0.529).
