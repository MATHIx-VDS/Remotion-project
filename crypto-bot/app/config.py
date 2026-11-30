"""
Configuration centrale du bot.

Tout ce qui est réglable passe par des variables d'environnement (fichier .env).
Les GARDE-FOUS sont des constantes Python : l'IA ne peut ni les lire comme
« modifiables » ni les changer. Ils sont appliqués par le code dans
portefeuille.py, après la décision de l'IA.

RAPPEL : ce bot est une SIMULATION. Il n'existe AUCUN code d'envoi d'ordre
vers un exchange, et aucune clé d'exchange n'est jamais lue.
"""
import os
from pathlib import Path

from dotenv import load_dotenv

# Charge le fichier .env s'il existe (en local). Sur Railway/Render, les
# variables sont définies dans l'interface du service.
load_dotenv()

# --------------------------------------------------------------------------
# Chemins
# --------------------------------------------------------------------------
RACINE = Path(__file__).resolve().parent.parent
DOSSIER_DATA = Path(os.getenv("DOSSIER_DATA", RACINE / "data"))
DOSSIER_DATA.mkdir(parents=True, exist_ok=True)
DB_LIVE = DOSSIER_DATA / "bot.db"        # base de la simulation en direct
DB_REPLAY = DOSSIER_DATA / "replay.db"   # base séparée pour le mode replay

# --------------------------------------------------------------------------
# IA (Claude via l'API Anthropic)
# --------------------------------------------------------------------------
ANTHROPIC_API_KEY = os.getenv("ANTHROPIC_API_KEY", "").strip()
# Modèle utilisé. Par défaut le plus récent de la gamme Opus.
# Pour réduire la facture : CLAUDE_MODELE=claude-haiku-5-5 (voir README).
CLAUDE_MODELE = os.getenv("CLAUDE_MODELE", "claude-opus-5-5")
# Si Claude refuse une requête (filtre de sécurité), l'API peut relancer la
# requête sur un autre modèle automatiquement. Activé par défaut.
CLAUDE_FALLBACK = os.getenv("CLAUDE_FALLBACK", "1") == "1"
# Sans clé API, le bot tourne avec une « IA de démonstration » à base de
# règles simples (utile pour tester gratuitement, et pour le replay).
MODE_DEMO = not ANTHROPIC_API_KEY

# --------------------------------------------------------------------------
# Portefeuille
# --------------------------------------------------------------------------
CAPITAL_DEPART_EUR = float(os.getenv("CAPITAL_DEPART_EUR", "100"))
CRYPTOS = ("BTC", "ETH", "SOL")

# --------------------------------------------------------------------------
# GARDE-FOUS (codés en dur, NON modifiables par l'IA ni par le .env)
# --------------------------------------------------------------------------
MAX_PART_PAR_TRADE = 0.30     # 30 % max de la valeur du portefeuille par trade
STOP_LOSS = -0.08             # vente automatique à -8 % sur une position
PRISE_PROFIT_MIN = 0.10       # l'IA ne peut vendre qu'à partir de +10 %
FRAIS = 0.0026                # 0,26 % de frais simulés par trade
MONTANT_MIN_EUR = 1.0         # pas de micro-trades en dessous de 1 €
DUREE_PAUSE_H = 2             # une mauvaise news bloque les achats 2 h

# --------------------------------------------------------------------------
# Cadences (en minutes)
# --------------------------------------------------------------------------
INTERVALLE_PRIX_MIN = 1
INTERVALLE_ACTUS_MIN = 5
INTERVALLE_DECISION_MIN = 15
INTERVALLE_BALEINES_MIN = 10
INTERVALLE_PEUR_AVIDITE_MIN = 60

# --------------------------------------------------------------------------
# Sources
# --------------------------------------------------------------------------
FLUX_RSS_DEFAUT = (
    "Cryptoast|https://cryptoast.fr/feed/,"
    "Cointelegraph|https://cointelegraph.com/rss,"
    "CoinDesk|https://www.coindesk.com/arc/outboundfeeds/rss/,"
    "Journal du Coin|https://journalducoin.com/feed/"
)


def _lire_flux() -> list[tuple[str, str]]:
    """Lit FLUX_RSS au format 'Nom|url,Nom2|url2'."""
    brut = os.getenv("FLUX_RSS", FLUX_RSS_DEFAUT)
    flux = []
    for morceau in brut.split(","):
        morceau = morceau.strip()
        if not morceau:
            continue
        if "|" in morceau:
            nom, url = morceau.split("|", 1)
        else:
            nom, url = morceau, morceau
        flux.append((nom.strip(), url.strip()))
    return flux


FLUX_RSS = _lire_flux()
# On n'analyse que les actus publiées depuis moins de X heures (évite qu'un
# vieil article découvert au démarrage ne déclenche une pause).
ACTU_AGE_MAX_H = float(os.getenv("ACTU_AGE_MAX_H", "3"))
# Nombre max d'actus envoyées à Claude par cycle de 5 min (maîtrise du coût).
ACTUS_MAX_PAR_CYCLE = int(os.getenv("ACTUS_MAX_PAR_CYCLE", "10"))

NB_BALEINES = int(os.getenv("NB_BALEINES", "30"))
# Fenêtre de classement du leaderboard Hyperliquid : day, week, month, allTime
BALEINES_FENETRE = os.getenv("BALEINES_FENETRE", "month")

# User-Agent générique (certains flux RSS refusent les clients sans UA).
USER_AGENT = "Mozilla/5.0 (compatible; paper-trading-bot/1.0)"

# Fuseau pour le « Jour X » et l'affichage.
FUSEAU = os.getenv("FUSEAU", "Europe/Paris")
