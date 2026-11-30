"""
Serveur web (FastAPI) : tableau de bord + API JSON + démarrage du bot.

Lancement local :  uvicorn app.main:app --port 8000
IMPORTANT : un seul « worker » (le bot tourne dans le processus du serveur).
"""
import os
import time
from contextlib import asynccontextmanager
from datetime import datetime, timedelta

from fastapi import FastAPI, HTTPException, Query
from fastapi.responses import FileResponse
from pydantic import BaseModel

from . import config
from .db import Base
from .moteur import TZ, Moteur
from .planificateur import demarrer
from .replay import Replay

DOSSIER_STATIC = config.RACINE / "static"
BOT_ACTIF = os.getenv("BOT_ACTIF", "1") == "1"
CODE_ADMIN = os.getenv("CODE_ADMIN", "").strip()

etat = {}


@asynccontextmanager
async def cycle_de_vie(app: FastAPI):
    db_live = Base(config.DB_LIVE)
    etat["moteur"] = Moteur(db_live, nom="direct")
    etat["replay"] = Replay()
    # Moteur « lecture seule » sur la base du replay ; son horloge suit l'heure simulée.
    db_replay = Base(config.DB_REPLAY)
    etat["moteur_replay"] = Moteur(
        db_replay, nom="replay", ia_demo=True,
        horloge=lambda: (db_replay.lire("replay") or {}).get("heure_simulee") or time.time())
    sched = demarrer(etat["moteur"]) if BOT_ACTIF else None
    if config.MODE_DEMO:
        print("[bot] Pas de ANTHROPIC_API_KEY : IA de démonstration (règles simples).")
    yield
    if sched:
        sched.shutdown(wait=False)
    etat["replay"].stopper()


app = FastAPI(title="Bot crypto — SIMULATION (argent fictif)", lifespan=cycle_de_vie)


@app.get("/")
def accueil():
    return FileResponse(DOSSIER_STATIC / "index.html")


@app.get("/api/etat")
def api_etat(source: str = Query("direct", pattern="^(direct|replay)$")):
    moteur = etat["moteur_replay"] if source == "replay" else etat["moteur"]
    donnees = moteur.etat_tableau_de_bord()
    donnees["mode_ia"] = ("demo" if config.MODE_DEMO else config.CLAUDE_MODELE) if source == "direct" \
        else (donnees.get("replay") or {}).get("ia", "demo")
    donnees["replay_en_cours"] = etat["replay"].en_cours
    donnees["code_admin_requis"] = bool(CODE_ADMIN)
    return donnees


class DemandeReplay(BaseModel):
    date: str | None = None
    delai: float = 0.3
    sans_ia: bool = False
    code: str = ""


@app.post("/api/replay")
def api_replay(d: DemandeReplay):
    if CODE_ADMIN and d.code != CODE_ADMIN:
        raise HTTPException(403, "Code administrateur incorrect.")
    date = d.date or (datetime.now(TZ) - timedelta(days=1)).strftime("%Y-%m-%d")
    try:
        datetime.strptime(date, "%Y-%m-%d")
    except ValueError as exc:
        raise HTTPException(400, "Date attendue au format AAAA-MM-JJ.") from exc
    try:
        etat["replay"].lancer(date, max(0.0, min(d.delai, 5.0)), d.sans_ia or config.MODE_DEMO)
    except RuntimeError as exc:
        raise HTTPException(409, str(exc)) from exc
    return {"ok": True, "date": date}


@app.post("/api/replay/stop")
def api_replay_stop(d: DemandeReplay):
    if CODE_ADMIN and d.code != CODE_ADMIN:
        raise HTTPException(403, "Code administrateur incorrect.")
    etat["replay"].stopper()
    return {"ok": True}


@app.get("/api/sante")
def sante():
    return {"ok": True, "simulation": True, "bot_actif": BOT_ACTIF}
