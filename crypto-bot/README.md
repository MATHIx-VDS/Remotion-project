# 🤖 Bot crypto IA — SIMULATION (argent fictif)

Un bot de **paper trading** : il part de **100 € fictifs** et laisse Claude (l'IA d'Anthropic) gérer un portefeuille BTC / ETH / SOL. Un tableau de bord web pensé pour le mobile affiche tout en direct, pour le filmer.

> ⚠️ **Simulation uniquement.** Le code ne contient **aucune** connexion à un exchange, ne lit **aucune** clé d'exchange et ne passe **aucun** ordre réel. Les « trades » ne sont que des lignes dans une base SQLite. Ce n'est pas un conseil en investissement.

---

## Sommaire
1. [Ce que fait le bot](#ce-que-fait-le-bot)
2. [Lancer le bot depuis un iPad (sans rien installer)](#lancer-le-bot-depuis-un-ipad)
3. [Le mode replay](#le-mode-replay)
4. [Réglages](#réglages)
5. [Combien ça coûte ?](#combien-ça-coûte-)
6. [Comment c'est construit](#comment-cest-construit)

---

## Ce que fait le bot

| Fréquence | Action |
|---|---|
| chaque minute | Prix BTC, ETH, SOL (API publique **Kraken**), convertis en € + vérification du **stop-loss** |
| toutes les 5 min | Lecture des flux RSS (Cryptoast, Cointelegraph, CoinDesk, Journal du Coin), dédoublonnage, **analyse de chaque nouvelle actu par Claude** |
| toutes les 10 min | Positions des **30 meilleurs traders d'Hyperliquid** (« baleines ») |
| toutes les 15 min | **Décision de Claude** : ACHAT, VENTE ou RIEN |
| toutes les heures | Indice **Peur & Avidité** (alternative.me) |

### Règles de l'IA
- Chaque actu reçoit : `{crypto: BTC|ETH|SOL|MARCHE|AUCUNE, sentiment: BONNE|NEUTRE|MAUVAISE, resume_fr}`.
- **Mauvaise news sur une crypto** → achats de cette crypto en pause **2 h**.
- **Mauvaise news sur tout le marché** → **tous** les achats en pause 2 h.
- **Une news ne déclenche jamais d'achat** : le code qui traite les actus ne touche pas au portefeuille, et Claude ne reçoit pas les actus au moment de décider (seulement les pauses en cours).
- Toutes les 15 min, Claude reçoit : prix, variation 24 h, Peur & Avidité, baleines, pauses actives, portefeuille. Il répond `{action, crypto, montant_eur, raison_fr}`.

### Garde-fous codés en dur (`app/config.py` + `app/portefeuille.py`)
L'IA propose, **le code dispose**. Ces règles s'appliquent après la réponse de Claude, qui ne peut pas les contourner :

| Garde-fou | Effet |
|---|---|
| 30 % max par trade | un montant trop élevé est **réduit** à 30 % de la valeur du portefeuille |
| Stop-loss -8 % | la position est **vendue automatiquement**, sans demander à l'IA |
| Prise de profit dès +10 % | l'IA ne peut vendre une position **qu'à partir de +10 %** (sinon refus) |
| Frais 0,26 % | prélevés sur chaque achat et chaque vente |
| Pauses | tout achat sur une crypto en pause est **refusé** |

Toutes les décisions (même « RIEN » et les refus) sont visibles en bas du tableau de bord.

### Le tableau de bord
- En haut : valeur du portefeuille, performance depuis le départ, **« Jour X »**, gros badge rouge **« ACHATS EN PAUSE »** avec le compte à rebours.
- Graphique de la valeur dans le temps (touchez-le pour voir la valeur à une heure donnée).
- **État du marché** : prix + variation 24 h, jauge Peur & Avidité, compteurs (actus lues, alertes, trades).
- **Baleines** : une barre par crypto, vert = à la hausse, rouge = à la baisse.
- **Actus et baleines** : filtres *Toutes / Alertes / Cryptos du bot* ; alertes encadrées en vert (bonne) ou rouge (mauvaise).
- **Journal des trades** avec la raison donnée par l'IA.
- Bandeau jaune **« SIMULATION – ARGENT FICTIF »** toujours visible.

> 💡 Pour TikTok : sur l'iPad ou le téléphone, ouvrez l'URL du bot dans Safari, puis « Partager → Sur l'écran d'accueil » pour l'avoir en plein écran.

---

## Lancer le bot depuis un iPad

Tout se fait dans le navigateur. Il vous faut :
- un compte **GitHub** (le code est déjà dans ce dépôt) ;
- une **clé API Anthropic** : sur [console.anthropic.com](https://console.anthropic.com) → *API Keys* → *Create Key* (ajoutez quelques dollars de crédit). **Sans clé, le bot tourne quand même** avec une « IA de démonstration » à base de règles simples — pratique pour tester gratuitement.

### Option A — Railway (recommandé : tourne 24 h/24)

1. Allez sur [railway.com](https://railway.com) et connectez-vous avec GitHub.
2. **New Project → Deploy from GitHub repo** → choisissez ce dépôt.
3. Ouvrez le service créé → **Settings** :
   - **Root Directory** : `crypto-bot`
   - Railway détecte le `Dockerfile` tout seul.
4. Onglet **Variables** → ajoutez :
   - `ANTHROPIC_API_KEY` = votre clé
   - `CODE_ADMIN` = un mot de passe de votre choix (protège le bouton replay)
   - `DOSSIER_DATA` = `/data`
5. **Clic droit sur le service → Attach Volume** (ou *+ New → Volume*), point de montage : `/data`. Sans volume, l'historique repart de zéro à chaque redéploiement.
6. **Settings → Networking → Generate Domain**. Ouvrez l'URL obtenue : c'est votre tableau de bord. 🎉

Le « Jour 1 » commence au premier démarrage. Les premières données arrivent en ~1 minute, la première décision de l'IA après ~2 minutes.

### Option B — Render

1. Sur [render.com](https://render.com), connectez-vous avec GitHub.
2. **New → Blueprint** → choisissez ce dépôt : Render lit le fichier `render.yaml` (à la racine du dépôt) et crée le service avec un disque de 1 Go monté sur `/data`.
3. Renseignez `ANTHROPIC_API_KEY` et `CODE_ADMIN` quand Render les demande.
4. Ouvrez l'URL `https://….onrender.com`.

⚠️ Le plan **gratuit** de Render met le service en veille après 15 min sans visite et n'a pas de disque : le bot s'arrêterait et perdrait son historique. Le blueprint utilise donc le plan *Starter* (payant).

### Option C — Tester sans déployer : GitHub Codespaces

Pour essayer quelques minutes, directement dans Safari :
1. Sur la page GitHub du dépôt : **Code → Codespaces → Create codespace**.
2. Dans le terminal qui s'ouvre en bas :
   ```bash
   cd crypto-bot
   pip install -r requirements.txt
   cp .env.example .env      # puis ouvrez .env et collez votre clé (facultatif)
   uvicorn app.main:app --port 8000
   ```
3. Codespaces propose « Open in Browser » pour le port 8000 → le tableau de bord s'affiche.
4. Lancer les tests : `python -m pytest -q`

Un codespace s'arrête quand vous le fermez : bien pour tester, pas pour filmer plusieurs jours.

### Remettre le compteur à zéro
Supprimez le fichier `bot.db` du volume (`/data/bot.db`) puis redémarrez le service : le bot repart de 100 € au Jour 1.

---

## Le mode replay

Rejoue une **journée passée** (jusqu'à 7 jours en arrière) en accéléré, avec exactement le même moteur et les mêmes garde-fous, dans une base **séparée** (`replay.db`) : la simulation en direct n'est jamais touchée.

**Depuis le tableau de bord** : touchez **⏪ Replay** en haut, choisissez la journée et la vitesse, puis **▶ Lancer**. La page se met à jour toutes les 1,5 s pendant le replay — idéal pour une vidéo « une journée en 1 minute ».
- *Normale* (0,3 s par tranche de 15 min) : une journée défile en ~30 s, plus le temps de réponse de Claude (~96 décisions).
- Cochez **IA de démo** pour un replay gratuit, sans appeler Claude.
- L'heure, le « Jour X » et les pauses de 2 h suivent l'**heure simulée**.

**En ligne de commande** (Codespaces) :
```bash
python -m app.replay --date 2026-11-29 --delai 0 --sans-ia
```

Limites honnêtes du replay :
- prix au pas de **15 min** (bougies Kraken) : le stop-loss est vérifié à ce rythme ;
- les flux RSS ne contiennent que les articles récents : pour une journée ancienne, il peut y avoir peu d'actus ;
- Hyperliquid ne fournit pas l'historique des positions : les baleines utilisent le **relevé actuel**.

---

## Réglages

Toutes les variables sont listées dans [`.env.example`](.env.example). Les plus utiles :

| Variable | Défaut | Rôle |
|---|---|---|
| `ANTHROPIC_API_KEY` | *(vide)* | Clé Claude. Vide = IA de démonstration |
| `CLAUDE_MODELE` | `claude-opus-5-5` | Modèle utilisé (voir coûts ci-dessous) |
| `CODE_ADMIN` | *(vide)* | Mot de passe pour lancer/arrêter un replay depuis la page |
| `FLUX_RSS` | les 4 flux | Liste `Nom|url,Nom|url` — ajoutez/retirez des sources |
| `DOSSIER_DATA` | `./data` | Dossier des bases SQLite (`/data` en déploiement) |
| `ACTU_AGE_MAX_H` | `3` | Les actus plus vieilles ne sont pas analysées (évite une pause pour une vieille news au démarrage) |
| `ACTUS_MAX_PAR_CYCLE` | `10` | Nombre max d'actus analysées par cycle de 5 min |
| `NB_BALEINES` / `BALEINES_FENETRE` | `30` / `month` | Nombre de traders suivis et période du classement (`day`, `week`, `month`, `allTime`) |

Les **garde-fous** (30 %, -8 %, +10 %, 0,26 %, 2 h) sont volontairement des constantes dans `app/config.py`, pas des variables d'environnement.

---

## Combien ça coûte ?

Estimation pour la simulation en direct (≈ 96 décisions + 100 à 200 actus par jour) :

| Modèle | Ordre de grandeur |
|---|---|
| `claude-opus-5-5` (défaut, le plus fin) | ~2 à 5 $ / jour |
| `claude-sonnet-5-5` | ~1 à 2 $ / jour |
| `claude-haiku-5-5` | quelques centimes / jour |

Ce sont des estimations : surveillez votre consommation dans la console Anthropic. Hébergement : Railway ~5 $/mois, Render Starter ~7 $/mois + disque.

Si Claude refuse une requête (filtre de sécurité), l'API bascule automatiquement sur un modèle de repli (`CLAUDE_FALLBACK=1`, sauf Haiku). Si l'API est indisponible, la décision est « RIEN » et l'actu sera réanalysée au cycle suivant.

---

## Comment c'est construit

```
crypto-bot/
├── app/
│   ├── config.py          réglages + GARDE-FOUS en dur
│   ├── db.py              schéma SQLite
│   ├── sources/
│   │   ├── prix.py        Kraken (ticker + bougies historiques)
│   │   ├── peur_avidite.py alternative.me
│   │   ├── actus.py       flux RSS + dédoublonnage
│   │   └── baleines.py    leaderboard + positions Hyperliquid
│   ├── ia.py              appels à Claude (JSON structuré) + IA de démo
│   ├── portefeuille.py    portefeuille fictif + application des garde-fous
│   ├── moteur.py          orchestration (commun au direct et au replay)
│   ├── planificateur.py   tâches APScheduler (direct)
│   ├── replay.py          rejoue une journée passée
│   └── main.py            serveur FastAPI + API JSON
├── static/index.html      tableau de bord (Tailwind CDN + JS)
├── tests/test_bot.py      tests hors ligne (garde-fous, pauses, replay…)
├── Dockerfile, railway.json, requirements.txt, .env.example
```

- Les réponses de Claude sont contraintes par un **schéma JSON** (structured outputs) : pas de texte libre à interpréter.
- Les titres d'actus sont traités comme des **données** (Claude reçoit la consigne de ne jamais suivre d'instruction contenue dans un article) et sont **échappés** à l'affichage.
- API JSON : `GET /api/etat?source=direct|replay`, `POST /api/replay`, `POST /api/replay/stop`, `GET /api/sante`.
- Le serveur doit tourner avec **un seul worker** (le bot vit dans le processus web).
