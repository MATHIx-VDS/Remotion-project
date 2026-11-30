"""
Le moteur : orchestre données, IA, pauses et portefeuille.

Il ne télécharge rien lui-même : on lui « donne » les données (prix, actus,
baleines…). Ainsi le même moteur sert :
  - en direct  : le planificateur (planificateur.py) lui passe les données fraîches ;
  - en replay  : replay.py lui passe des données historiques avec une horloge simulée.

L'horloge est une fonction qui renvoie « maintenant » (epoch UTC). En replay
c'est l'heure simulée : les pauses de 2 h, le « Jour X », etc. suivent alors
le temps simulé.
"""
import threading
import time
from datetime import datetime
from zoneinfo import ZoneInfo

from . import config, ia
from .db import Base
from .portefeuille import Portefeuille

TZ = ZoneInfo(config.FUSEAU)


class Moteur:
    def __init__(self, db: Base, horloge=time.time, ia_demo: bool | None = None, nom: str = "direct"):
        self.db = db
        self.horloge = horloge
        self.ia_demo = config.MODE_DEMO if ia_demo is None else ia_demo
        self.nom = nom
        self.pf = Portefeuille(db)
        # Verrou « trading » : stop-loss et décisions ne s'exécutent jamais en même temps.
        self.verrou = threading.RLock()
        # Extraits des actus (gardés en mémoire seulement, pour l'analyse IA)
        self._extraits: dict[str, str] = {}
        self.pf.initialiser(self.horloge())

    # ==================================================================
    # Ingestion des données
    # ==================================================================
    def prix_eur(self) -> dict:
        prix = self.db.lire("prix_actuels") or {}
        return {c: v["eur"] for c, v in prix.items()}

    def enregistrer_prix(self, prix: dict, valoriser: bool = True, ts: float | None = None) -> list[dict]:
        """
        prix = {"BTC": {"usd", "eur"}, ...}. Stocke, vérifie le stop-loss et
        enregistre la valeur du portefeuille. Renvoie les ventes stop-loss éventuelles.
        valoriser=False : on stocke juste l'historique (préchargement du replay).
        """
        ts = self.horloge() if ts is None else ts
        prix = {c: v for c, v in prix.items() if c in config.CRYPTOS}
        for c, v in prix.items():
            self.db.executer("INSERT OR REPLACE INTO prix(ts, crypto, prix_usd, prix_eur) VALUES(?,?,?,?)",
                             (ts, c, v["usd"], v["eur"]))
        if not valoriser:
            return []
        self.db.ecrire("prix_actuels", prix)
        self.db.ecrire("maj_prix", ts)
        with self.verrou:
            ventes = self.pf.verifier_stop_loss(self.prix_eur(), ts)
            self._noter_valeur()
        # Ménage : on ne garde que 3 jours d'historique de prix.
        self.db.executer("DELETE FROM prix WHERE ts < ?", (ts - 3 * 86400,))
        return ventes

    def _noter_valeur(self) -> None:
        prix = self.prix_eur()
        if prix:
            self.db.executer("INSERT OR REPLACE INTO historique_valeur(ts, valeur) VALUES(?,?)",
                             (self.horloge(), round(self.pf.valeur_totale(prix), 4)))

    def enregistrer_reference_24h(self, ref_usd: dict) -> None:
        """Prix d'il y a 24 h (USD) fourni par Kraken, en attendant notre propre historique."""
        self.db.ecrire("ref_24h_usd", ref_usd)

    def enregistrer_peur_avidite(self, fng: dict) -> None:
        self.db.ecrire("peur_avidite", fng)

    def enregistrer_baleines(self, stats: dict) -> None:
        ts = self.horloge()
        for c, s in stats.items():
            self.db.executer(
                "INSERT OR REPLACE INTO baleines(crypto, ts, nb_hausse, nb_baisse, vol_hausse, vol_baisse, "
                "pct_hausse) VALUES(?,?,?,?,?,?,?)",
                (c, ts, s["nb_hausse"], s["nb_baisse"], s["vol_hausse"], s["vol_baisse"], s["pct_hausse"]))

    # ==================================================================
    # Actualités et pauses
    # ==================================================================
    def traiter_actus(self, actus: list[dict]) -> int:
        """
        Enregistre les nouvelles actus (dédoublonnées), puis fait analyser par
        l'IA celles qui sont récentes. Une MAUVAISE news crée une pause d'achat.
        Une news ne déclenche JAMAIS d'achat : ce code ne touche pas au portefeuille.
        Renvoie le nombre d'actus nouvelles.
        """
        maintenant = self.horloge()
        nouvelles = 0
        for a in actus:
            deja = self.db.ligne("SELECT id FROM actus WHERE empreinte=? OR (lien != '' AND lien=?)",
                                 (a["empreinte"], a.get("lien", "")))
            if deja:
                continue
            self.db.executer(
                "INSERT INTO actus(empreinte, ts_pub, ts_lu, source, titre, lien) VALUES(?,?,?,?,?,?)",
                (a["empreinte"], a["ts_pub"], maintenant, a.get("source"), a["titre"], a.get("lien", "")))
            self._extraits[a["empreinte"]] = a.get("extrait", "")
            nouvelles += 1

        # Analyse des actus récentes pas encore analysées (y compris celles dont
        # l'analyse a échoué au cycle précédent).
        a_analyser = self.db.lignes(
            "SELECT * FROM actus WHERE crypto IS NULL AND ts_pub >= ? ORDER BY ts_pub DESC LIMIT ?",
            (maintenant - config.ACTU_AGE_MAX_H * 3600, config.ACTUS_MAX_PAR_CYCLE))
        for actu in reversed(a_analyser):
            extrait = self._extraits.get(actu["empreinte"], "")
            try:
                r = ia.analyser_actu(actu["titre"], extrait, actu["source"] or "", demo=self.ia_demo)
            except Exception as exc:  # noqa: BLE001 - on réessaiera au prochain cycle
                print(f"[actus] analyse impossible ({exc}) : {actu['titre'][:60]}")
                continue
            crypto, sentiment = r["crypto"], r["sentiment"]
            alerte = int(crypto in (*config.CRYPTOS, "MARCHE") and sentiment != "NEUTRE")
            self.db.executer("UPDATE actus SET crypto=?, sentiment=?, resume_fr=?, alerte=? WHERE id=?",
                             (crypto, sentiment, r["resume_fr"], alerte, actu["id"]))
            if sentiment == "MAUVAISE" and crypto in (*config.CRYPTOS, "MARCHE"):
                debut = self.horloge()
                self.db.executer(
                    "INSERT INTO pauses(cible, debut, fin, raison, actu_id) VALUES(?,?,?,?,?)",
                    (crypto, debut, debut + config.DUREE_PAUSE_H * 3600, r["resume_fr"], actu["id"]))
                print(f"[pause] achats {crypto} en pause {config.DUREE_PAUSE_H} h : {r['resume_fr']}")
        return nouvelles

    def pauses_actives(self) -> dict:
        """{cible: {"fin": ts, "raison": str}} — on garde la pause qui finit le plus tard."""
        actives = {}
        for p in self.db.lignes("SELECT * FROM pauses WHERE fin > ? ORDER BY fin", (self.horloge(),)):
            actives[p["cible"]] = {"fin": p["fin"], "raison": p["raison"]}
        return actives

    # ==================================================================
    # Décision de l'IA (toutes les 15 min)
    # ==================================================================
    def variation_24h(self, crypto: str) -> float | None:
        actuel = (self.db.lire("prix_actuels") or {}).get(crypto)
        if not actuel:
            return None
        cible = self.horloge() - 86400
        r = self.db.ligne("SELECT prix_usd, ts FROM prix WHERE crypto=? AND ts <= ? ORDER BY ts DESC LIMIT 1",
                          (crypto, cible + 600))
        ref = r["prix_usd"] if r and r["ts"] >= cible - 3600 else (self.db.lire("ref_24h_usd") or {}).get(crypto)
        if not ref:
            return None
        return round(100 * (actuel["usd"] / ref - 1), 2)

    def resume_pour_ia(self) -> dict:
        """Ce que Claude reçoit toutes les 15 min (aucune actu brute : uniquement les pauses)."""
        prix = self.db.lire("prix_actuels") or {}
        maintenant = self.horloge()
        baleines = {
            b["crypto"]: {"positions_hausse": b["nb_hausse"], "positions_baisse": b["nb_baisse"],
                          "pct_hausse_volume": b["pct_hausse"]}
            for b in self.db.lignes("SELECT * FROM baleines")
        }
        pauses = {
            c: {"fin_dans_minutes": round((p["fin"] - maintenant) / 60), "raison": p["raison"]}
            for c, p in self.pauses_actives().items()
        }
        derniers = self.db.lignes("SELECT ts, action, crypto, montant_eur, origine FROM trades "
                                  "ORDER BY ts DESC LIMIT 5")
        for t in derniers:
            t["il_y_a_minutes"] = round((maintenant - t.pop("ts")) / 60)
        return {
            "heure": datetime.fromtimestamp(maintenant, TZ).strftime("%Y-%m-%d %H:%M (%Z)"),
            "marche": {
                "cryptos": {
                    c: {"prix_eur": round(v["eur"], 4), "prix_usd": round(v["usd"], 4),
                        "variation_24h_pct": self.variation_24h(c)}
                    for c, v in prix.items()
                },
                "peur_avidite": self.db.lire("peur_avidite"),
            },
            "baleines": baleines,
            "pauses_actives": pauses,
            "portefeuille": self.pf.detail(self.prix_eur()),
            "derniers_trades": derniers,
        }

    def cycle_decision(self) -> dict | None:
        if not self.prix_eur():
            print("[decision] pas encore de prix, on attend.")
            return None
        resume = self.resume_pour_ia()
        ts = self.horloge()
        try:
            decision = ia.decider(resume, demo=self.ia_demo)
        except Exception as exc:  # noqa: BLE001
            decision = {"action": "RIEN", "crypto": "AUCUNE", "montant_eur": 0,
                        "raison_fr": "IA indisponible, aucune action."}
            resultat = {"statut": "RIEN", "detail": f"IA indisponible : {exc}"[:300], "trade": None}
        else:
            with self.verrou:
                resultat = self.pf.appliquer_decision(decision, self.prix_eur(), set(self.pauses_actives()), ts)
                self._noter_valeur()
        self.db.executer(
            "INSERT INTO decisions(ts, action, crypto, montant_eur, raison, statut, detail) VALUES(?,?,?,?,?,?,?)",
            (ts, decision.get("action"), decision.get("crypto"), decision.get("montant_eur"),
             decision.get("raison_fr"), resultat["statut"], resultat["detail"]))
        print(f"[decision] {decision.get('action')} {decision.get('crypto')} "
              f"{decision.get('montant_eur')} € -> {resultat['statut']} {resultat['detail']}")
        return {"decision": decision, **resultat}

    # ==================================================================
    # Données pour le tableau de bord
    # ==================================================================
    def numero_jour(self) -> int:
        debut = self.db.lire("debut", self.horloge())
        j0 = datetime.fromtimestamp(debut, TZ).date()
        j = datetime.fromtimestamp(self.horloge(), TZ).date()
        return (j - j0).days + 1

    def etat_tableau_de_bord(self) -> dict:
        prix = self.db.lire("prix_actuels") or {}
        pf = self.pf.detail(self.prix_eur()) if prix else {
            "valeur_totale_eur": round(self.pf.liquidites, 2), "liquidites_eur": round(self.pf.liquidites, 2),
            "performance_depuis_depart_pct": round(100 * (self.pf.liquidites / config.CAPITAL_DEPART_EUR - 1), 2),
            "positions": {}}
        pauses = self.pauses_actives()

        # Historique de valeur, sous-échantillonné à ~400 points pour le graphique
        hist = self.db.lignes("SELECT ts, valeur FROM historique_valeur ORDER BY ts")
        pas = max(1, len(hist) // 400)
        points = hist[::pas]
        if hist and points[-1] is not hist[-1]:
            points.append(hist[-1])

        return {
            "source": self.nom,
            "maintenant": self.horloge(),
            "mode_ia": "demo" if self.ia_demo else config.CLAUDE_MODELE,
            "capital_depart": config.CAPITAL_DEPART_EUR,
            "jour": self.numero_jour(),
            "portefeuille": pf,
            "achats_en_pause": bool(pauses),
            "pauses": [{"cible": c, **p} for c, p in pauses.items()],
            "historique": [[p["ts"], p["valeur"]] for p in points],
            "marche": {
                "prix": {c: {**v, "variation_24h_pct": self.variation_24h(c)} for c, v in prix.items()},
                "maj_prix": self.db.lire("maj_prix"),
                "peur_avidite": self.db.lire("peur_avidite"),
                "actus_lues": self.db.ligne("SELECT COUNT(*) n FROM actus")["n"],
                "alertes": self.db.ligne("SELECT COUNT(*) n FROM actus WHERE alerte=1")["n"],
                "trades": self.db.ligne("SELECT COUNT(*) n FROM trades")["n"],
            },
            "baleines": self.db.lignes("SELECT * FROM baleines ORDER BY crypto"),
            "actus": self.db.lignes("SELECT id, ts_pub, source, titre, lien, crypto, sentiment, resume_fr, alerte "
                                    "FROM actus ORDER BY ts_pub DESC LIMIT 80"),
            "trades": self.db.lignes("SELECT * FROM trades ORDER BY ts DESC LIMIT 50"),
            "decisions": self.db.lignes("SELECT * FROM decisions ORDER BY ts DESC LIMIT 30"),
            "replay": self.db.lire("replay"),
        }
