"""
Portefeuille FICTIF et GARDE-FOUS.

C'est ici que la proposition de l'IA est confrontée aux règles codées en dur :
  - 30 % max de la valeur du portefeuille par trade (montant réduit si besoin)
  - aucun achat sur une crypto en pause, ni sur aucune si le marché est en pause
  - vente par l'IA autorisée seulement à partir de +10 % (prise de profit)
  - stop-loss automatique à -8 % (indépendant de l'IA)
  - 0,26 % de frais simulés sur chaque trade

Aucune de ces fonctions ne contacte un exchange : on ne fait que mettre à
jour des nombres dans SQLite.
"""
import math

from . import config
from .db import Base


class Portefeuille:
    def __init__(self, db: Base):
        self.db = db

    # ------------------------------------------------------------------
    # Lecture de l'état
    # ------------------------------------------------------------------
    def initialiser(self, ts: float) -> None:
        """Crée le portefeuille de départ (100 € en liquidités) s'il n'existe pas."""
        if self.db.lire("liquidites") is None:
            self.db.ecrire("liquidites", config.CAPITAL_DEPART_EUR)
            self.db.ecrire("debut", ts)

    @property
    def liquidites(self) -> float:
        return float(self.db.lire("liquidites", config.CAPITAL_DEPART_EUR))

    def _set_liquidites(self, v: float) -> None:
        self.db.ecrire("liquidites", round(v, 10))

    def positions(self) -> dict:
        return {r["crypto"]: r for r in self.db.lignes("SELECT * FROM positions WHERE quantite > 0")}

    def valeur_totale(self, prix_eur: dict) -> float:
        total = self.liquidites
        for c, p in self.positions().items():
            if c in prix_eur:
                total += p["quantite"] * prix_eur[c]
        return total

    def detail(self, prix_eur: dict) -> dict:
        """Vue complète du portefeuille (pour l'IA et le tableau de bord)."""
        positions = {}
        for c, p in self.positions().items():
            prix = prix_eur.get(c)
            if prix is None:
                continue
            valeur = p["quantite"] * prix
            positions[c] = {
                "quantite": p["quantite"],
                "prix_revient_eur": p["cout_eur"] / p["quantite"],
                "prix_actuel_eur": prix,
                "valeur_eur": round(valeur, 2),
                "performance_pct": round(100 * (valeur / p["cout_eur"] - 1), 2),
            }
        total = self.valeur_totale(prix_eur)
        return {
            "valeur_totale_eur": round(total, 2),
            "liquidites_eur": round(self.liquidites, 2),
            "performance_depuis_depart_pct": round(100 * (total / config.CAPITAL_DEPART_EUR - 1), 2),
            "positions": positions,
        }

    # ------------------------------------------------------------------
    # Exécution SIMULÉE des trades
    # ------------------------------------------------------------------
    def _acheter(self, crypto: str, montant: float, prix: float, ts: float,
                 raison: str, origine: str) -> dict:
        frais = montant * config.FRAIS
        quantite = (montant - frais) / prix
        pos = self.db.ligne("SELECT * FROM positions WHERE crypto=?", (crypto,))
        if pos:
            self.db.executer("UPDATE positions SET quantite=?, cout_eur=? WHERE crypto=?",
                             (pos["quantite"] + quantite, pos["cout_eur"] + montant, crypto))
        else:
            self.db.executer("INSERT INTO positions(crypto, quantite, cout_eur) VALUES(?,?,?)",
                             (crypto, quantite, montant))
        self._set_liquidites(self.liquidites - montant)
        return self._journaliser(ts, "ACHAT", crypto, quantite, prix, montant, frais, None, origine, raison)

    def _vendre(self, crypto: str, quantite: float, prix: float, ts: float,
                raison: str, origine: str) -> dict:
        pos = self.db.ligne("SELECT * FROM positions WHERE crypto=?", (crypto,))
        quantite = min(quantite, pos["quantite"])
        brut = quantite * prix
        frais = brut * config.FRAIS
        part_cout = pos["cout_eur"] * quantite / pos["quantite"]
        pnl = brut - frais - part_cout
        reste = pos["quantite"] - quantite
        if reste * prix < 0.01:  # poussière : on solde la position
            self.db.executer("DELETE FROM positions WHERE crypto=?", (crypto,))
        else:
            self.db.executer("UPDATE positions SET quantite=?, cout_eur=? WHERE crypto=?",
                             (reste, pos["cout_eur"] - part_cout, crypto))
        self._set_liquidites(self.liquidites + brut - frais)
        return self._journaliser(ts, "VENTE", crypto, quantite, prix, brut, frais, pnl, origine, raison)

    def _journaliser(self, ts, action, crypto, quantite, prix, montant, frais, pnl, origine, raison) -> dict:
        trade = dict(ts=ts, action=action, crypto=crypto, quantite=quantite, prix_eur=prix,
                     montant_eur=round(montant, 4), frais_eur=round(frais, 4),
                     pnl_eur=None if pnl is None else round(pnl, 4), origine=origine, raison=raison)
        self.db.executer(
            "INSERT INTO trades(ts, action, crypto, quantite, prix_eur, montant_eur, frais_eur, "
            "pnl_eur, origine, raison) VALUES(:ts,:action,:crypto,:quantite,:prix_eur,:montant_eur,"
            ":frais_eur,:pnl_eur,:origine,:raison)", trade)
        return trade

    # ------------------------------------------------------------------
    # GARDE-FOUS
    # ------------------------------------------------------------------
    def appliquer_decision(self, decision: dict, prix_eur: dict, pauses: set[str], ts: float) -> dict:
        """
        Confronte la décision de l'IA aux garde-fous puis l'exécute (en simulation).
        Renvoie {"statut": EXECUTE|AJUSTE|REFUSE|RIEN, "detail": str, "trade": dict|None}.
        """
        action = decision.get("action")
        crypto = decision.get("crypto")
        raison = decision.get("raison_fr", "")
        try:
            montant = float(decision.get("montant_eur") or 0)
        except (TypeError, ValueError):
            montant = 0.0

        if action == "RIEN":
            return {"statut": "RIEN", "detail": "", "trade": None}
        if action not in ("ACHAT", "VENTE") or crypto not in config.CRYPTOS:
            return {"statut": "REFUSE", "detail": "Décision invalide.", "trade": None}
        if crypto not in prix_eur:
            return {"statut": "REFUSE", "detail": "Prix indisponible.", "trade": None}
        if not math.isfinite(montant) or montant <= 0:
            return {"statut": "REFUSE", "detail": "Montant invalide.", "trade": None}

        prix = prix_eur[crypto]
        plafond = config.MAX_PART_PAR_TRADE * self.valeur_totale(prix_eur)
        notes = []

        if action == "ACHAT":
            # Garde-fou : pauses déclenchées par les mauvaises news
            if "MARCHE" in pauses:
                return {"statut": "REFUSE", "detail": "Achats en pause (mauvaise news marché).", "trade": None}
            if crypto in pauses:
                return {"statut": "REFUSE", "detail": f"Achats de {crypto} en pause (mauvaise news).", "trade": None}
            # Garde-fou : 30 % max du portefeuille
            if montant > plafond:
                montant = plafond
                notes.append(f"montant réduit à {plafond:.2f} € (30 % max)")
            if montant > self.liquidites:
                montant = self.liquidites
                notes.append(f"montant réduit aux liquidités ({montant:.2f} €)")
            if montant < config.MONTANT_MIN_EUR:
                return {"statut": "REFUSE", "detail": "Montant trop faible ou liquidités insuffisantes.", "trade": None}
            trade = self._acheter(crypto, montant, prix, ts, raison, "IA")

        else:  # VENTE
            pos = self.positions().get(crypto)
            if not pos:
                return {"statut": "REFUSE", "detail": f"Aucune position {crypto} à vendre.", "trade": None}
            valeur_pos = pos["quantite"] * prix
            perf = valeur_pos / pos["cout_eur"] - 1
            # Garde-fou : l'IA ne peut vendre qu'en prise de profit (>= +10 %)
            if perf < config.PRISE_PROFIT_MIN:
                return {"statut": "REFUSE",
                        "detail": f"Vente refusée : {crypto} à {perf * 100:+.1f} % "
                                  f"(prise de profit possible dès +{config.PRISE_PROFIT_MIN * 100:.0f} %).",
                        "trade": None}
            if montant > valeur_pos:
                montant = valeur_pos
            if montant > plafond:
                montant = plafond
                notes.append(f"vente réduite à {plafond:.2f} € (30 % max)")
            # S'il ne resterait qu'une miette, on vend tout.
            if valeur_pos - montant < config.MONTANT_MIN_EUR:
                montant = valeur_pos
            if montant < config.MONTANT_MIN_EUR and montant < valeur_pos:
                return {"statut": "REFUSE", "detail": "Montant trop faible.", "trade": None}
            trade = self._vendre(crypto, montant / prix, prix, ts, raison, "IA")

        return {"statut": "AJUSTE" if notes else "EXECUTE", "detail": " ; ".join(notes), "trade": trade}

    def verifier_stop_loss(self, prix_eur: dict, ts: float) -> list[dict]:
        """Vend automatiquement toute position tombée à -8 % ou moins. Indépendant de l'IA."""
        ventes = []
        for crypto, pos in self.positions().items():
            prix = prix_eur.get(crypto)
            if prix is None:
                continue
            perf = pos["quantite"] * prix / pos["cout_eur"] - 1
            if perf <= config.STOP_LOSS:
                ventes.append(self._vendre(
                    crypto, pos["quantite"], prix, ts,
                    f"Stop-loss automatique : {crypto} à {perf * 100:.1f} %.", "STOP_LOSS"))
        return ventes
