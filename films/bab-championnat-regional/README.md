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
- balance des blancs mesurée sur les zones neutres ;
- exposition ;
- contraste ;
- vibrance avec les peaux protégées ;
- hautes lumières légèrement orangées ;
- netteté.

Il n'y a aucune retouche locale ni génération : les visages, les corps et les tenues sont intacts.

Le carré utilise la photo d'équipe. La story l'utilise aussi, avec trois photos d'action en dessous : la victoire, le coin avec les gants et le high-kick.

## Style

- Couleurs : fond `#0B0B0D`, orange `#FF5A1F`, blanc cassé `#F4F1EC`.
- Titres en Anton (SIL OFL, `@fontsource/anton`), texte en Archivo, la police du site.
- Effets : grain de pellicule (`public/fx/grain.png`), lignes diagonales et cadre de viseur caméra.

## Refaire les images

```
npm run photos     # retouche des photos (Python : opencv, numpy, pillow)
npm run render     # rend les deux JPEG dans out/
npm run studio     # aperçu et réglages dans Remotion Studio
```

`node_modules` est un lien vers `../bab-voeux-2027/node_modules` (même version de Remotion, 4.0.529).
