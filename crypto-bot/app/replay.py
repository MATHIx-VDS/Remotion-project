"""
Mode REPLAY : rejoue une journée passée en accéléré.

Principe :
  - on télécharge les bougies Kraken de 15 min (jusqu'à ~7 jours en arrière) ;
  - une horloge simulée avance de 15 min en 15 min sur la journée choisie ;
  - à chaque pas : nouveau prix (+ stop-loss), actus « publiées » depuis le pas
    précédent, puis décision de l'IA — exactement le même moteur qu'en direct ;
  - le tout est écrit dans une base SÉPARÉE (data/replay.db).

Limites honnêtes :
  - les flux RSS ne contiennent que les articles récents : pour une journée
    ancienne il peut y avoir peu ou pas d'actus ;
  - Hyperliquid ne fournit pas l'historique des positions : on utilise le
    relevé actuel des baleines pour toute la journée ;
  - les prix sont au pas de 15 min (le stop-loss est vérifié à ce rythme).

Lancement : depuis le tableau de bord (bouton « Replay »), ou en ligne de commande :
    python -m app.replay --date 2026-11-29 --delai 0.2 [--sans-ia]
"""
import argparse
import threading
import time
from datetime import datetime, timedelta

from . import config
from .db import Base
from .moteur import TZ, Moteur
from .sources import actus, baleines, peur_avidite, prix

PAS_S = 15 * 60  # pas de simulation : 15 minutes


class Replay:
    """Un replay tourne dans un thread ; un seul à la fois."""

    def __init__(self):
        self.thread: threading.Thread | None = None
        self.arreter = threading.Event()

    @property
    def en_cours(self) -> bool:
        return bool(self.thread and self.thread.is_alive())

    def lancer(self, date: str, delai_s: float = 0.3, sans_ia: bool = False) -> None:
        if self.en_cours:
            raise RuntimeError("Un replay est déjà en cours.")
        self.arreter.clear()
        self.thread = threading.Thread(target=self._executer, args=(date, delai_s, sans_ia), daemon=True)
        self.thread.start()

    def stopper(self) -> None:
        self.arreter.set()

    # ------------------------------------------------------------------
    def _executer(self, date: str, delai_s: float, sans_ia: bool) -> None:
        db = Base(config.DB_REPLAY)
        try:
            executer_replay(db, date, delai_s, sans_ia, self.arreter)
        except Exception as exc:  # noqa: BLE001
            print(f"[replay] échec : {exc}")
            db.ecrire("replay", {"statut": "erreur", "date": date, "message": str(exc)[:300]})
        finally:
            db.fermer()


def bornes_journee(date: str) -> tuple[float, float]:
    """Début et fin (epoch) de la journée `date` (AAAA-MM-JJ) dans le fuseau configuré."""
    j = datetime.strptime(date, "%Y-%m-%d").replace(tzinfo=TZ)
    debut = j.timestamp()
    fin = min((j + timedelta(days=1)).timestamp() - PAS_S, time.time())  # dernier pas : 23 h 45
    return debut, fin


def charger_donnees(debut: float, fin: float) -> dict:
    """Télécharge toutes les données historiques nécessaires au replay."""
    depuis = debut - 25 * 3600  # 24 h avant pour la variation 24 h
    bougies = {c: {b["ts"]: b["cloture"] for b in prix.historique_ohlc(c, 15, depuis)}
               for c in ("BTC", "ETH", "SOL", "EURUSD")}
    if not bougies["BTC"] or min(bougies["BTC"]) > debut:
        raise RuntimeError("Kraken ne fournit pas assez d'historique pour cette date (7 jours max).")
    try:
        fng = peur_avidite.historique(14)
    except Exception as exc:  # noqa: BLE001
        print(f"[replay] Peur & Avidité indisponible : {exc}")
        fng = []
    try:
        liste_actus = [a for a in actus.lire_tous_les_flux() if debut <= a["ts_pub"] <= fin]
    except Exception as exc:  # noqa: BLE001
        print(f"[replay] actus indisponibles : {exc}")
        liste_actus = []
    try:
        stats_baleines = baleines.releve()
    except Exception as exc:  # noqa: BLE001
        print(f"[replay] baleines indisponibles : {exc}")
        stats_baleines = None
    return {"bougies": bougies, "fng": fng, "actus": liste_actus, "baleines": stats_baleines}


def prix_a(bougies: dict, t: float) -> dict | None:
    """
    Prix à l'instant t = clôture de la bougie qui se termine à t
    (Kraken horodate une bougie par son ouverture, d'où t - 15 min).
    """
    cle = t - PAS_S
    if any(cle not in bougies[c] for c in ("BTC", "ETH", "SOL")):
        return None
    eurusd = bougies["EURUSD"].get(cle) or (bougies["EURUSD"][max(k for k in bougies["EURUSD"] if k <= cle)]
                                            if any(k <= cle for k in bougies["EURUSD"]) else None)
    if not eurusd:
        return None
    return {c: {"usd": bougies[c][cle], "eur": bougies[c][cle] / eurusd} for c in ("BTC", "ETH", "SOL")}


def executer_replay(db: Base, date: str, delai_s: float, sans_ia: bool,
                    arreter: threading.Event | None = None, donnees: dict | None = None) -> Moteur:
    debut, fin = bornes_journee(date)
    if fin <= debut:
        raise RuntimeError("Cette date est dans le futur.")
    db.reinitialiser()
    db.ecrire("replay", {"statut": "chargement", "date": date, "progression": 0})
    donnees = donnees or charger_donnees(debut, fin)

    horloge = {"t": debut}
    moteur = Moteur(db, horloge=lambda: horloge["t"], ia_demo=True if sans_ia else None, nom="replay")

    # Préchargement des prix des 24 h précédentes (pour la variation 24 h)
    t = debut - 24 * 3600
    while t < debut:
        p = prix_a(donnees["bougies"], t)
        if p:
            moteur.enregistrer_prix(p, valoriser=False, ts=t)
        t += PAS_S

    if donnees["baleines"]:
        moteur.enregistrer_baleines(donnees["baleines"])
    actus_restantes = sorted(donnees["actus"], key=lambda a: a["ts_pub"])
    nb_pas = max(1, int((fin - debut) // PAS_S))

    t = debut
    for i in range(nb_pas + 1):
        if arreter and arreter.is_set():
            db.ecrire("replay", {"statut": "arrete", "date": date, "progression": round(100 * i / nb_pas)})
            return moteur
        horloge["t"] = t

        # Peur & Avidité : dernier relevé quotidien publié avant t
        fng = next((f for f in donnees["fng"] if f["ts"] <= t), None)
        if fng:
            moteur.enregistrer_peur_avidite(fng)

        p = prix_a(donnees["bougies"], t)
        if p:
            moteur.enregistrer_prix(p)

        # Actus publiées depuis le pas précédent
        a_publier = [a for a in actus_restantes if a["ts_pub"] <= t]
        actus_restantes = [a for a in actus_restantes if a["ts_pub"] > t]
        if a_publier:
            moteur.traiter_actus(a_publier)

        if p and i > 0:
            moteur.cycle_decision()

        db.ecrire("replay", {"statut": "en_cours", "date": date, "progression": round(100 * i / nb_pas),
                             "heure_simulee": t, "ia": "demo" if moteur.ia_demo else config.CLAUDE_MODELE})
        if delai_s:
            time.sleep(delai_s)
        t += PAS_S

    db.ecrire("replay", {"statut": "termine", "date": date, "progression": 100, "heure_simulee": horloge["t"],
                         "ia": "demo" if moteur.ia_demo else config.CLAUDE_MODELE})
    print(f"[replay] {date} terminé : {moteur.pf.detail(moteur.prix_eur())['valeur_totale_eur']} €")
    return moteur


def main():
    hier = (datetime.now(TZ) - timedelta(days=1)).strftime("%Y-%m-%d")
    ap = argparse.ArgumentParser(description="Rejoue une journée passée en accéléré (simulation).")
    ap.add_argument("--date", default=hier, help="AAAA-MM-JJ (défaut : hier)")
    ap.add_argument("--delai", type=float, default=0.0, help="pause en secondes entre deux pas de 15 min")
    ap.add_argument("--sans-ia", action="store_true", help="utiliser l'IA de démonstration (gratuit)")
    args = ap.parse_args()
    db = Base(config.DB_REPLAY)
    executer_replay(db, args.date, args.delai, args.sans_ia)


if __name__ == "__main__":
    main()
