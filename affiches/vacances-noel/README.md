# Affiche « Vacances de Noël »

HTML/CSS, export PNG avec Playwright. Charte du club : voir le `CLAUDE.md` à la racine.

- `affiche.html?v=a|b&f=post|story` : `a` = « Lumière dorée », `b` = « Fight card » ; `post` = 1080×1350, `story` = 1080×1920.
- `node affiches/vacances-noel/export.js apercu` : les 4 aperçus dans `export/apercu/`.
- `node affiches/vacances-noel/export.js final a` (ou `b`) : `export/post-vacances.png` et `export/story-vacances.png`.
- Le script signale tout texte ou logo à moins de 80 px d'un bord (250 px en haut et en bas pour la story).
- `legende.txt` : la légende et les hashtags.
