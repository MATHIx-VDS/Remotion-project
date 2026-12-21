# Gala « Le Choc des Gaillards III »

HTML/CSS 100 % graphique (projecteurs, fumée, cordes de ring, braises dessinés en SVG), export PNG avec Playwright.
Infos et charte : voir le `CLAUDE.md` à la racine (section Gala).

| Page | Contenu |
| --- | --- |
| `affiche.html` | l'affiche complète : titre, date, lieu, organisateur, logos |
| `save-the-date.html` | III + 27.03.2027 + logo du club |
| `compte-a-rebours.html?j=30` | modèle J-XX : seul le nombre change (`j=`) |

Paramètres communs : `v=a` (« Métal », emblème III chromé) ou `v=b` (« Néon », III en barres de lumière derrière les cordes),
`f=post` (1080×1350) ou `f=story` (1080×1920, 250 px libres en haut et en bas).

```
node affiches/gala/export.js apercu            # tous les aperçus dans export/apercu/
node affiches/gala/export.js final a           # export/gala-post.png, gala-story.png, gala-save-the-date-*.png
node affiches/gala/export.js compte a 30       # export/gala-j30-post.png et gala-j30-story.png
```

- Logos des fédérations : `assets/ffboxe.png`, `assets/ffsavate.png`, `assets/ffkmda.png`. Fichiers utilisés tels quels,
  jamais redessinés ni déformés ; ramenés à la même surface visible. Tant qu'un fichier manque, un emplacement réservé
  s'affiche et l'export le signale.
- Photo du club (facultative) : `assets/photo-gala.jpg`, passée en noir et blanc sous le décor si elle existe.
- `legende.txt` : légende Instagram et hashtags.
