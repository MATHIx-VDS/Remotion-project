"""
Indice Peur & Avidité (Fear & Greed) d'alternative.me — gratuit, sans compte.
0 = peur extrême, 100 = avidité extrême. Mis à jour une fois par jour.
"""
import httpx

from ..config import USER_AGENT

URL = "https://api.alternative.me/fng/"

TRADUCTION = {
    "Extreme Fear": "Peur extrême",
    "Fear": "Peur",
    "Neutral": "Neutre",
    "Greed": "Avidité",
    "Extreme Greed": "Avidité extrême",
}


def _normaliser(item: dict) -> dict:
    return {
        "valeur": int(item["value"]),
        "libelle": TRADUCTION.get(item.get("value_classification", ""),
                                  item.get("value_classification", "")),
        "ts": float(item["timestamp"]),
    }


def historique(limite: int = 1) -> list[dict]:
    """Les `limite` derniers relevés quotidiens, du plus récent au plus ancien."""
    with httpx.Client(timeout=15, headers={"User-Agent": USER_AGENT}) as c:
        r = c.get(URL, params={"limit": limite})
        r.raise_for_status()
        return [_normaliser(i) for i in r.json()["data"]]


def actuel() -> dict:
    return historique(1)[0]
