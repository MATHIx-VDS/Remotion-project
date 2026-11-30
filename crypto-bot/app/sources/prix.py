"""
Prix des cryptos via l'API PUBLIQUE de Kraken (aucun compte, aucune clé).

Les prix sont en USD chez Kraken ; on récupère aussi la paire EUR/USD pour
convertir en euros (le portefeuille est en €).

Documentation : https://docs.kraken.com/api/docs/rest-api/get-ticker-information
"""
import httpx

from ..config import USER_AGENT

URL_TICKER = "https://api.kraken.com/0/public/Ticker"
URL_OHLC = "https://api.kraken.com/0/public/OHLC"

# Paire demandée -> noms possibles de la clé dans la réponse de Kraken
PAIRES = {
    "BTC": ("XBTUSD", ("XXBTZUSD", "XBTUSD")),
    "ETH": ("ETHUSD", ("XETHZUSD", "ETHUSD")),
    "SOL": ("SOLUSD", ("SOLUSD",)),
    "EURUSD": ("EURUSD", ("ZEURZUSD", "EURUSD")),
}


def _client() -> httpx.Client:
    return httpx.Client(timeout=15, headers={"User-Agent": USER_AGENT})


def _extraire(resultat: dict, noms: tuple[str, ...]):
    for nom in noms:
        if nom in resultat:
            return resultat[nom]
    raise KeyError(f"Paire introuvable dans la réponse Kraken : {noms}")


def prix_actuels() -> dict:
    """
    Renvoie {"BTC": {"usd": .., "eur": ..}, "ETH": .., "SOL": .., "eurusd": ..}.
    Lève une exception si Kraken ne répond pas (le planificateur réessaiera).
    """
    paires = ",".join(p[0] for p in PAIRES.values())
    with _client() as c:
        r = c.get(URL_TICKER, params={"pair": paires})
        r.raise_for_status()
        data = r.json()
    if data.get("error"):
        raise RuntimeError(f"Erreur Kraken : {data['error']}")
    res = data["result"]
    eurusd = float(_extraire(res, PAIRES["EURUSD"][1])["c"][0])
    sortie = {"eurusd": eurusd}
    for crypto in ("BTC", "ETH", "SOL"):
        usd = float(_extraire(res, PAIRES[crypto][1])["c"][0])  # c = dernier prix
        sortie[crypto] = {"usd": usd, "eur": usd / eurusd}
    return sortie


def historique_ohlc(cle: str, intervalle_min: int = 15, depuis: float | None = None) -> list[dict]:
    """
    Bougies OHLC d'une paire (cle = BTC, ETH, SOL ou EURUSD).
    Kraken renvoie au maximum 720 bougies : avec 15 min, ~7,5 jours.
    Chaque bougie : {"ts": début (epoch), "ouverture", "haut", "bas", "cloture"}.
    """
    paire, noms = PAIRES[cle]
    params = {"pair": paire, "interval": intervalle_min}
    if depuis:
        params["since"] = int(depuis)
    with _client() as c:
        r = c.get(URL_OHLC, params=params)
        r.raise_for_status()
        data = r.json()
    if data.get("error"):
        raise RuntimeError(f"Erreur Kraken : {data['error']}")
    lignes = _extraire(data["result"], noms)
    return [
        {"ts": float(l[0]), "ouverture": float(l[1]), "haut": float(l[2]),
         "bas": float(l[3]), "cloture": float(l[4])}
        for l in lignes
    ]


def prix_il_y_a_24h() -> dict:
    """
    Prix en USD d'il y a 24 h pour chaque crypto (bougies d'1 h).
    Sert à calculer la variation 24 h tant que le bot n'a pas encore 24 h
    d'historique à lui.
    """
    sortie = {}
    for crypto in ("BTC", "ETH", "SOL"):
        bougies = historique_ohlc(crypto, intervalle_min=60)
        if len(bougies) >= 25:
            sortie[crypto] = bougies[-25]["cloture"]
    return sortie
