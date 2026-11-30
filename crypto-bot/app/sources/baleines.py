"""
« Baleines » : positions des meilleurs traders d'Hyperliquid.

1. On télécharge le leaderboard public (classement des comptes par gains).
2. On garde les N meilleurs sur la fenêtre choisie (mois par défaut).
3. Pour chacun, on lit ses positions ouvertes via l'API publique « info ».
4. Pour BTC, ETH et SOL : nombre de positions à la hausse (long) / à la
   baisse (short), et % du volume (valeur notionnelle en $) à la hausse.

Aucune authentification n'est nécessaire : ces données sont publiques.
"""
import time
from concurrent.futures import ThreadPoolExecutor

import httpx

from ..config import BALEINES_FENETRE, CRYPTOS, NB_BALEINES, USER_AGENT

URL_LEADERBOARD = "https://stats-data.hyperliquid.xyz/Mainnet/leaderboard"
URL_INFO = "https://api.hyperliquid.xyz/info"

# Le leaderboard est un gros fichier : on le met en cache 6 h.
_cache = {"ts": 0.0, "adresses": []}
DUREE_CACHE_S = 6 * 3600


def meilleures_adresses(n: int = NB_BALEINES, fenetre: str = BALEINES_FENETRE) -> list[str]:
    if _cache["adresses"] and time.time() - _cache["ts"] < DUREE_CACHE_S:
        return _cache["adresses"][:n]
    with httpx.Client(timeout=60, headers={"User-Agent": USER_AGENT}) as c:
        r = c.get(URL_LEADERBOARD)
        r.raise_for_status()
        lignes = r.json().get("leaderboardRows", [])

    def pnl(ligne: dict) -> float:
        for nom, perf in ligne.get("windowPerformances", []):
            if nom == fenetre:
                return float(perf.get("pnl", 0) or 0)
        return 0.0

    lignes.sort(key=pnl, reverse=True)
    _cache["adresses"] = [l["ethAddress"] for l in lignes[:max(n, 50)]]
    _cache["ts"] = time.time()
    return _cache["adresses"][:n]


def positions_de(adresse: str, client: httpx.Client) -> list[dict]:
    r = client.post(URL_INFO, json={"type": "clearinghouseState", "user": adresse})
    r.raise_for_status()
    return [p["position"] for p in r.json().get("assetPositions", [])]


def agreger(liste_positions: list[list[dict]]) -> dict:
    """
    Agrège les positions de toutes les baleines.
    Entrée : une liste (par trader) de positions Hyperliquid
             {"coin": "BTC", "szi": "0.5", "positionValue": "45000", ...}
    szi > 0 = position à la hausse (long), szi < 0 = à la baisse (short).
    """
    stats = {c: {"nb_hausse": 0, "nb_baisse": 0, "vol_hausse": 0.0, "vol_baisse": 0.0}
             for c in CRYPTOS}
    for positions in liste_positions:
        for p in positions:
            coin = p.get("coin")
            if coin not in stats:
                continue
            taille = float(p.get("szi", 0) or 0)
            valeur = abs(float(p.get("positionValue", 0) or 0))
            if taille > 0:
                stats[coin]["nb_hausse"] += 1
                stats[coin]["vol_hausse"] += valeur
            elif taille < 0:
                stats[coin]["nb_baisse"] += 1
                stats[coin]["vol_baisse"] += valeur
    for s in stats.values():
        total = s["vol_hausse"] + s["vol_baisse"]
        s["pct_hausse"] = round(100 * s["vol_hausse"] / total, 1) if total else None
    return stats


def releve() -> dict:
    """Relevé complet : {"BTC": {...}, "ETH": {...}, "SOL": {...}}."""
    adresses = meilleures_adresses()
    with httpx.Client(timeout=20, headers={"User-Agent": USER_AGENT}) as c:
        def sur(adresse):
            try:
                return positions_de(adresse, c)
            except Exception as exc:  # noqa: BLE001
                print(f"[baleines] {adresse[:10]}… indisponible : {exc}")
                return []
        with ThreadPoolExecutor(max_workers=5) as pool:
            toutes = list(pool.map(sur, adresses))
    return agreger(toutes)
