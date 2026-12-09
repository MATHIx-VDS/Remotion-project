"""Récupère le planning en ligne de boxe-academie.fr (données JSON #planning-data de la page d'accueil,
tenues à jour dans l'administration du site) et l'enregistre dans data/planning-site.json.

    python3 scripts/fetch-planning.py

L'affiche (src/Affiche.tsx) est générée depuis ce fichier : relancer ce script puis le rendu suffit
pour que l'image suive le planning du site. Si le site est injoignable, le fichier existant est conservé.
"""
import html
import json
import re
import sys
import urllib.request
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "data/planning-site.json"
URL = "https://www.boxe-academie.fr/"
CATS = {"anglaise", "body", "cross", "kick", "mma"}

try:
    page = urllib.request.urlopen(URL, timeout=30).read().decode("utf-8")
except Exception as e:  # réseau coupé : on garde la dernière version
    print(f"!! site injoignable ({e}) : {OUT.name} inchangé")
    sys.exit(0)

m = re.search(r'id="planning-data"[^>]*>(.*?)</script>', page, re.S)
if not m:
    sys.exit("!! bloc #planning-data introuvable sur la page : le site a changé de structure")
raw = re.sub(r"<!--.*?-->", "", m.group(1), flags=re.S)
data = json.loads(html.unescape(raw) if "&quot;" in raw else raw)
sessions = []
for s in data:
    if not (isinstance(s, dict) and s.get("cat") in CATS and isinstance(s.get("day"), int) and 0 <= s["day"] <= 6):
        continue
    sessions.append({k: s.get(k, "") for k in ("day", "start", "dur", "name", "note", "level", "cat")})
sessions.sort(key=lambda s: (s["day"], s["start"], s["start"] + s["dur"]))
OUT.write_text(json.dumps({"source": URL, "date": date.today().isoformat(), "sessions": sessions}, ensure_ascii=False, indent=1) + "\n")
print(f"{len(sessions)} cours -> {OUT}")
