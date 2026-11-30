"""
Tests hors ligne (aucun appel réseau, aucune clé API) : garde-fous, actus,
baleines, pauses et replay sur données synthétiques.
Lancer : python -m pytest -q
"""
import math
import time

import pytest

from app import config
from app.db import Base
from app.moteur import Moteur
from app.portefeuille import Portefeuille
from app.replay import PAS_S, bornes_journee, executer_replay
from app.sources import actus, baleines

PRIX = {"BTC": 80000.0, "ETH": 3000.0, "SOL": 150.0}


@pytest.fixture
def db(tmp_path):
    return Base(tmp_path / "test.db")


@pytest.fixture
def pf(db):
    p = Portefeuille(db)
    p.initialiser(time.time())
    return p


def achat(crypto, montant, raison="test"):
    return {"action": "ACHAT", "crypto": crypto, "montant_eur": montant, "raison_fr": raison}


# ----------------------------------------------------------------------
# Garde-fous
# ----------------------------------------------------------------------
def test_depart_100_euros(pf):
    assert pf.valeur_totale(PRIX) == 100


def test_plafond_30_pourcent(pf):
    r = pf.appliquer_decision(achat("BTC", 80), PRIX, set(), time.time())
    assert r["statut"] == "AJUSTE"
    assert r["trade"]["montant_eur"] == pytest.approx(30)
    assert pf.liquidites == pytest.approx(70)


def test_frais_026(pf):
    pf.appliquer_decision(achat("ETH", 20), PRIX, set(), time.time())
    pos = pf.positions()["ETH"]
    assert pos["quantite"] == pytest.approx(20 * (1 - 0.0026) / 3000)
    # La valeur juste après l'achat est donc inférieure de 0,26 % du montant
    assert pf.valeur_totale(PRIX) == pytest.approx(100 - 20 * 0.0026)


def test_pause_crypto_bloque_achat(pf):
    r = pf.appliquer_decision(achat("SOL", 10), PRIX, {"SOL"}, time.time())
    assert r["statut"] == "REFUSE"
    r = pf.appliquer_decision(achat("BTC", 10), PRIX, {"SOL"}, time.time())
    assert r["statut"] == "EXECUTE"


def test_pause_marche_bloque_tout(pf):
    for c in config.CRYPTOS:
        assert pf.appliquer_decision(achat(c, 10), PRIX, {"MARCHE"}, time.time())["statut"] == "REFUSE"


def test_vente_refusee_sous_10_pourcent(pf):
    pf.appliquer_decision(achat("BTC", 20), PRIX, set(), time.time())
    prix = {**PRIX, "BTC": PRIX["BTC"] * 1.05}
    r = pf.appliquer_decision({"action": "VENTE", "crypto": "BTC", "montant_eur": 100}, prix, set(), time.time())
    assert r["statut"] == "REFUSE"


def test_prise_de_profit_a_10_pourcent(pf):
    pf.appliquer_decision(achat("BTC", 20), PRIX, set(), time.time())
    prix = {**PRIX, "BTC": PRIX["BTC"] * 1.12}
    r = pf.appliquer_decision({"action": "VENTE", "crypto": "BTC", "montant_eur": 999}, prix, set(), time.time())
    assert r["statut"] in ("EXECUTE", "AJUSTE")
    assert "BTC" not in pf.positions()
    assert r["trade"]["pnl_eur"] > 0


def test_stop_loss_moins_8(pf):
    pf.appliquer_decision(achat("SOL", 30), PRIX, set(), time.time())
    assert pf.verifier_stop_loss({**PRIX, "SOL": 150 * 0.95}, time.time()) == []
    ventes = pf.verifier_stop_loss({**PRIX, "SOL": 150 * 0.91}, time.time())
    assert len(ventes) == 1 and ventes[0]["origine"] == "STOP_LOSS"
    assert pf.positions() == {}


def test_decisions_invalides(pf):
    t = time.time()
    assert pf.appliquer_decision({"action": "ACHAT", "crypto": "DOGE", "montant_eur": 10}, PRIX, set(), t)["statut"] == "REFUSE"
    assert pf.appliquer_decision(achat("BTC", -5), PRIX, set(), t)["statut"] == "REFUSE"
    assert pf.appliquer_decision(achat("BTC", math.nan), PRIX, set(), t)["statut"] == "REFUSE"
    assert pf.appliquer_decision(achat("BTC", 0.5), PRIX, set(), t)["statut"] == "REFUSE"
    assert pf.appliquer_decision({"action": "VENTE", "crypto": "ETH", "montant_eur": 5}, PRIX, set(), t)["statut"] == "REFUSE"
    assert pf.liquidites == 100


def test_jamais_plus_que_les_liquidites(pf):
    t = time.time()
    for _ in range(10):
        pf.appliquer_decision(achat("BTC", 30), PRIX, set(), t)
    assert pf.liquidites >= 0


# ----------------------------------------------------------------------
# Actus
# ----------------------------------------------------------------------
RSS = b"""<?xml version="1.0"?><rss version="2.0"><channel><title>T</title>
<item><title>Bitcoin : un exchange pirat\xc3\xa9, 200 M$ vol\xc3\xa9s</title><link>https://ex.com/a</link>
<pubDate>%s</pubDate><description>&lt;p&gt;Gros &lt;b&gt;hack&lt;/b&gt;&lt;/p&gt;</description></item>
<item><title>Solana atteint un nouveau record</title><link>https://ex.com/b</link><pubDate>%s</pubDate></item>
</channel></rss>"""


def _rss():
    from email.utils import formatdate
    d = formatdate(time.time() - 600).encode()
    return RSS % (d, d)


def test_analyse_flux_et_dedoublonnage(db):
    liste = actus.analyser_flux(_rss(), "Test")
    assert len(liste) == 2
    assert liste[0]["extrait"] == "Gros hack"
    m = Moteur(db, ia_demo=True)
    assert m.traiter_actus(liste) == 2
    assert m.traiter_actus(liste) == 0  # même actus : ignorées
    assert actus.empreinte("Solana atteint un NOUVEAU record !") == actus.empreinte("solana atteint un nouveau record")


def test_mauvaise_news_met_en_pause_sans_acheter(db):
    m = Moteur(db, ia_demo=True)
    m.traiter_actus(actus.analyser_flux(_rss(), "Test"))
    pauses = m.pauses_actives()
    assert "BTC" in pauses
    assert pauses["BTC"]["fin"] == pytest.approx(time.time() + 2 * 3600, abs=60)
    assert db.lignes("SELECT * FROM trades") == []  # une news ne déclenche jamais de trade
    assert db.ligne("SELECT COUNT(*) n FROM actus WHERE alerte=1")["n"] == 2


def test_pause_expire_apres_2h(db):
    horloge = {"t": time.time()}
    m = Moteur(db, horloge=lambda: horloge["t"], ia_demo=True)
    m.traiter_actus(actus.analyser_flux(_rss(), "Test"))
    assert m.pauses_actives()
    horloge["t"] += 2 * 3600 + 1
    assert m.pauses_actives() == {}


def test_vieille_actu_non_analysee(db):
    m = Moteur(db, ia_demo=True)
    a = actus.analyser_flux(_rss(), "Test")
    for x in a:
        x["ts_pub"] -= 10 * 3600
    m.traiter_actus(a)
    assert m.pauses_actives() == {}


# ----------------------------------------------------------------------
# Baleines
# ----------------------------------------------------------------------
def test_agregation_baleines():
    s = baleines.agreger([
        [{"coin": "BTC", "szi": "1", "positionValue": "90000"}, {"coin": "ETH", "szi": "-2", "positionValue": "6000"}],
        [{"coin": "BTC", "szi": "-0.5", "positionValue": "30000"}, {"coin": "HYPE", "szi": "5", "positionValue": "100"}],
    ])
    assert s["BTC"]["nb_hausse"] == 1 and s["BTC"]["nb_baisse"] == 1
    assert s["BTC"]["pct_hausse"] == 75.0
    assert s["ETH"]["pct_hausse"] == 0.0
    assert s["SOL"]["pct_hausse"] is None


# ----------------------------------------------------------------------
# Replay sur données synthétiques
# ----------------------------------------------------------------------
def donnees_synthetiques(date):
    debut, fin = bornes_journee(date)
    bougies = {c: {} for c in ("BTC", "ETH", "SOL", "EURUSD")}
    t = debut - 26 * 3600
    i = 0
    while t <= fin:
        onde = math.sin(i / 12)
        bougies["BTC"][t] = 90000 * (1 + 0.03 * onde + 0.0004 * i)
        bougies["ETH"][t] = 3200 * (1 + 0.05 * onde)
        bougies["SOL"][t] = 140 * (1 - 0.0012 * i)  # SOL baisse : stop-loss attendu si acheté
        bougies["EURUSD"][t] = 1.08
        t += PAS_S
        i += 1
    news = [{"empreinte": "x1", "ts_pub": debut + 5 * 3600, "source": "Test",
             "titre": "Ethereum : faille critique découverte", "lien": "", "extrait": ""}]
    whales = {"BTC": {"nb_hausse": 20, "nb_baisse": 4, "vol_hausse": 9e6, "vol_baisse": 1e6, "pct_hausse": 90.0},
              "ETH": {"nb_hausse": 10, "nb_baisse": 10, "vol_hausse": 5e6, "vol_baisse": 5e6, "pct_hausse": 50.0},
              "SOL": {"nb_hausse": 15, "nb_baisse": 3, "vol_hausse": 4e6, "vol_baisse": 1e6, "pct_hausse": 80.0}}
    return {"bougies": bougies, "fng": [{"valeur": 25, "libelle": "Peur", "ts": debut - 3600}],
            "actus": news, "baleines": whales}


def test_replay_journee(db):
    from datetime import datetime, timedelta
    from app.moteur import TZ
    date = (datetime.now(TZ) - timedelta(days=2)).strftime("%Y-%m-%d")
    m = executer_replay(db, date, 0, True, donnees=donnees_synthetiques(date))
    etat = m.etat_tableau_de_bord()
    assert etat["replay"]["statut"] == "termine"
    assert len(etat["historique"]) > 90
    assert etat["marche"]["actus_lues"] == 1
    assert db.ligne("SELECT COUNT(*) n FROM decisions")["n"] == 95
    assert db.ligne("SELECT COUNT(*) n FROM pauses WHERE cible='ETH'")["n"] == 1
    assert etat["marche"]["prix"]["BTC"]["variation_24h_pct"] is not None
    # Le garde-fou 30 % n'a jamais été dépassé
    for t in db.lignes("SELECT * FROM trades WHERE origine='IA'"):
        assert t["montant_eur"] <= 0.30 * 200
    assert etat["portefeuille"]["valeur_totale_eur"] > 0
