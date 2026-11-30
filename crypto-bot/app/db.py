"""
Accès à la base SQLite.

Une instance `Base` = un fichier SQLite. La simulation en direct et le mode
replay utilisent chacun leur propre fichier, donc ne se mélangent jamais.
Toutes les dates sont stockées en secondes epoch UTC (float).
"""
import json
import sqlite3
import threading
from pathlib import Path

SCHEMA = """
CREATE TABLE IF NOT EXISTS etat (
    cle    TEXT PRIMARY KEY,
    valeur TEXT
);

-- Positions ouvertes (une ligne par crypto)
CREATE TABLE IF NOT EXISTS positions (
    crypto    TEXT PRIMARY KEY,
    quantite  REAL NOT NULL,
    cout_eur  REAL NOT NULL      -- total payé, frais inclus (prix de revient)
);

-- Journal des trades exécutés
CREATE TABLE IF NOT EXISTS trades (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    ts         REAL NOT NULL,
    action     TEXT NOT NULL,     -- ACHAT / VENTE
    crypto     TEXT NOT NULL,
    quantite   REAL NOT NULL,
    prix_eur   REAL NOT NULL,
    montant_eur REAL NOT NULL,    -- montant brut du trade
    frais_eur  REAL NOT NULL,
    pnl_eur    REAL,              -- gain/perte réalisé (ventes)
    origine    TEXT NOT NULL,     -- IA / STOP_LOSS
    raison     TEXT
);

-- Toutes les décisions de l'IA (même RIEN et même refusées par les garde-fous)
CREATE TABLE IF NOT EXISTS decisions (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    ts          REAL NOT NULL,
    action      TEXT NOT NULL,
    crypto      TEXT,
    montant_eur REAL,
    raison      TEXT,
    statut      TEXT NOT NULL,    -- EXECUTE / AJUSTE / REFUSE / RIEN
    detail      TEXT              -- explication du garde-fou le cas échéant
);

-- Valeur du portefeuille dans le temps (pour le graphique)
CREATE TABLE IF NOT EXISTS historique_valeur (
    ts     REAL PRIMARY KEY,
    valeur REAL NOT NULL
);

-- Historique des prix (sert au calcul de la variation 24 h)
CREATE TABLE IF NOT EXISTS prix (
    ts       REAL NOT NULL,
    crypto   TEXT NOT NULL,
    prix_usd REAL NOT NULL,
    prix_eur REAL NOT NULL,
    PRIMARY KEY (ts, crypto)
);

-- Actualités lues (dédoublonnées par empreinte)
CREATE TABLE IF NOT EXISTS actus (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    empreinte TEXT UNIQUE NOT NULL,
    ts_pub    REAL NOT NULL,
    ts_lu     REAL NOT NULL,
    source    TEXT,
    titre     TEXT NOT NULL,
    lien      TEXT,
    crypto    TEXT,               -- BTC/ETH/SOL/MARCHE/AUCUNE (NULL = non analysée)
    sentiment TEXT,               -- BONNE/NEUTRE/MAUVAISE
    resume_fr TEXT,
    alerte    INTEGER DEFAULT 0   -- 1 = bonne/mauvaise news sur une crypto du bot ou le marché
);

-- Pauses d'achat déclenchées par les mauvaises news
CREATE TABLE IF NOT EXISTS pauses (
    id      INTEGER PRIMARY KEY AUTOINCREMENT,
    cible   TEXT NOT NULL,        -- BTC/ETH/SOL/MARCHE
    debut   REAL NOT NULL,
    fin     REAL NOT NULL,
    raison  TEXT,
    actu_id INTEGER
);

-- Dernier relevé des baleines Hyperliquid
CREATE TABLE IF NOT EXISTS baleines (
    crypto    TEXT PRIMARY KEY,
    ts        REAL NOT NULL,
    nb_hausse INTEGER NOT NULL,
    nb_baisse INTEGER NOT NULL,
    vol_hausse REAL NOT NULL,
    vol_baisse REAL NOT NULL,
    pct_hausse REAL              -- % du volume à la hausse (NULL si aucune position)
);

CREATE INDEX IF NOT EXISTS idx_prix_crypto_ts ON prix(crypto, ts);
CREATE INDEX IF NOT EXISTS idx_actus_ts ON actus(ts_pub);
"""


class Base:
    """Petite surcouche thread-safe autour de sqlite3."""

    def __init__(self, chemin: Path | str):
        self.chemin = str(chemin)
        self._verrou = threading.RLock()
        self.cnx = sqlite3.connect(self.chemin, check_same_thread=False)
        self.cnx.row_factory = sqlite3.Row
        self.cnx.execute("PRAGMA journal_mode=WAL")
        self.cnx.executescript(SCHEMA)
        self.cnx.commit()

    # -- requêtes génériques ------------------------------------------------
    def executer(self, sql: str, params: tuple | dict = ()) -> sqlite3.Cursor:
        with self._verrou:
            cur = self.cnx.execute(sql, params)
            self.cnx.commit()
            return cur

    def lignes(self, sql: str, params: tuple | dict = ()) -> list[dict]:
        with self._verrou:
            return [dict(r) for r in self.cnx.execute(sql, params).fetchall()]

    def ligne(self, sql: str, params: tuple | dict = ()) -> dict | None:
        with self._verrou:
            r = self.cnx.execute(sql, params).fetchone()
            return dict(r) if r else None

    # -- table clé/valeur « etat » -----------------------------------------
    def lire(self, cle: str, defaut=None):
        r = self.ligne("SELECT valeur FROM etat WHERE cle=?", (cle,))
        return json.loads(r["valeur"]) if r else defaut

    def ecrire(self, cle: str, valeur) -> None:
        self.executer(
            "INSERT INTO etat(cle, valeur) VALUES(?, ?) "
            "ON CONFLICT(cle) DO UPDATE SET valeur=excluded.valeur",
            (cle, json.dumps(valeur)),
        )

    def reinitialiser(self) -> None:
        """Vide toutes les tables (utilisé par le replay)."""
        with self._verrou:
            for t in ("etat", "positions", "trades", "decisions", "historique_valeur",
                      "prix", "actus", "pauses", "baleines"):
                self.cnx.execute(f"DELETE FROM {t}")
            self.cnx.commit()

    def fermer(self) -> None:
        with self._verrou:
            self.cnx.close()
