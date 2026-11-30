"""
Planificateur de la simulation EN DIRECT (APScheduler).

  - toutes les minutes   : prix Kraken (+ vérification du stop-loss)
  - toutes les 5 minutes : flux RSS -> analyse IA -> pauses éventuelles
  - toutes les 10 minutes: positions des baleines Hyperliquid
  - toutes les 15 minutes: décision de l'IA
  - toutes les heures    : Peur & Avidité + prix de référence 24 h
"""
from datetime import datetime, timedelta

from apscheduler.schedulers.background import BackgroundScheduler

from . import config
from .moteur import Moteur
from .sources import actus, baleines, peur_avidite, prix


def _protege(nom, fonction):
    """Une source en panne ne doit jamais faire planter le bot."""
    def tache():
        try:
            fonction()
        except Exception as exc:  # noqa: BLE001
            print(f"[{nom}] erreur : {exc}")
    tache.__name__ = nom
    return tache


def demarrer(moteur: Moteur) -> BackgroundScheduler:
    sched = BackgroundScheduler(timezone="UTC", job_defaults={"max_instances": 1, "coalesce": True})
    maintenant = datetime.now().astimezone()

    def t_prix():
        moteur.enregistrer_prix(prix.prix_actuels())

    def t_actus():
        n = moteur.traiter_actus(actus.lire_tous_les_flux())
        print(f"[actus] {n} nouvelle(s) actu(s)")

    def t_baleines():
        moteur.enregistrer_baleines(baleines.releve())

    def t_horaire():
        moteur.enregistrer_peur_avidite(peur_avidite.actuel())
        moteur.enregistrer_reference_24h(prix.prix_il_y_a_24h())

    taches = [
        ("prix", t_prix, config.INTERVALLE_PRIX_MIN, 0),
        ("horaire", t_horaire, config.INTERVALLE_PEUR_AVIDITE_MIN, 0),
        ("actus", t_actus, config.INTERVALLE_ACTUS_MIN, 5),
        ("baleines", t_baleines, config.INTERVALLE_BALEINES_MIN, 10),
        # La première décision attend 2 min que les données soient arrivées.
        ("decision", moteur.cycle_decision, config.INTERVALLE_DECISION_MIN, 120),
    ]
    for nom, f, minutes, decalage_s in taches:
        sched.add_job(_protege(nom, f), "interval", minutes=minutes, id=nom,
                      next_run_time=maintenant + timedelta(seconds=decalage_s))
    sched.start()
    print("[bot] simulation en direct démarrée (argent fictif).")
    return sched
