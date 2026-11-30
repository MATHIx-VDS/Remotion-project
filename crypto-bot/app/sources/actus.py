"""
Lecture des flux RSS d'actualités crypto, avec dédoublonnage.

Le dédoublonnage repose sur une « empreinte » = hash du titre normalisé
(minuscules, sans accents ni ponctuation). Une même actu relue au cycle
suivant, ou republiée à l'identique, n'est donc traitée qu'une fois.
"""
import calendar
import hashlib
import html
import re
import unicodedata

import feedparser
import httpx

from ..config import FLUX_RSS, USER_AGENT


def normaliser_titre(titre: str) -> str:
    t = unicodedata.normalize("NFKD", titre.lower())
    t = "".join(c for c in t if not unicodedata.combining(c))
    return re.sub(r"[^a-z0-9]+", " ", t).strip()


def empreinte(titre: str) -> str:
    return hashlib.sha1(normaliser_titre(titre).encode()).hexdigest()


def _nettoyer(texte: str, longueur: int = 500) -> str:
    """Retire les balises HTML d'un résumé RSS et le tronque."""
    texte = re.sub(r"<[^>]+>", " ", texte or "")
    texte = html.unescape(re.sub(r"\s+", " ", texte)).strip()
    return texte[:longueur]


def analyser_flux(contenu: bytes, source: str) -> list[dict]:
    """Transforme le contenu brut d'un flux RSS en liste d'actus."""
    flux = feedparser.parse(contenu)
    actus = []
    for e in flux.entries:
        titre = _nettoyer(e.get("title", ""), 300)
        if not titre:
            continue
        date = e.get("published_parsed") or e.get("updated_parsed")
        if not date:
            continue  # sans date on ne peut pas juger de la fraîcheur
        actus.append({
            "empreinte": empreinte(titre),
            "ts_pub": float(calendar.timegm(date)),
            "source": source,
            "titre": titre,
            "lien": e.get("link", ""),
            "extrait": _nettoyer(e.get("summary", "")),
        })
    return actus


def lire_tous_les_flux() -> list[dict]:
    """
    Lit tous les flux configurés. Un flux en panne n'empêche pas les autres.
    Renvoie les actus dédoublonnées entre elles, de la plus ancienne à la plus récente.
    """
    toutes: dict[str, dict] = {}
    with httpx.Client(timeout=20, headers={"User-Agent": USER_AGENT},
                      follow_redirects=True) as c:
        for nom, url in FLUX_RSS:
            try:
                r = c.get(url)
                r.raise_for_status()
                for a in analyser_flux(r.content, nom):
                    toutes.setdefault(a["empreinte"], a)
            except Exception as exc:  # noqa: BLE001 - on journalise et on continue
                print(f"[actus] flux {nom} indisponible : {exc}")
    return sorted(toutes.values(), key=lambda a: a["ts_pub"])
