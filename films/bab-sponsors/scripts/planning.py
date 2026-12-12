"""Planning de publication des visuels partenaires : un partenaire toutes les deux semaines, à tour de rôle.

Par défaut tous les 14 jours (« tousLesJours ») : la publication tombe toujours le même jour de la semaine,
ce qui crée un rendez-vous pour les abonnés. Mettre 15 pour un rythme strict de 15 jours.

    python3 scripts/planning.py

Lit data/sponsors.json (bloc « publication » : date de début, intervalle, heure, nombre de publications)
et écrit :
  out/planning-sponsors.csv   tableau (Excel, séparateur « ; ») : date, heure, partenaire, fichiers, légende
  out/planning-sponsors.ics   les mêmes dates en rendez-vous avec rappel, à importer dans un agenda (téléphone)
  out/<id>/legende.txt        la légende Instagram/Facebook de chaque partenaire, prête à coller
"""
import csv
import json
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
D = json.loads((ROOT / "data/sponsors.json").read_text())
PUB = D["publication"]
CLUB = D["club"]
OUT = ROOT / "out"

partners = [p for p in D["partenaires"] if not p["id"].startswith("_")]
real = [p for p in partners if p["id"] != "exemple"]
if real:
    partners = real
else:
    print("!! data/sponsors.json ne contient que l'exemple : planning de démonstration")


def caption(p):
    # nom incertain (afficherNom: false) : la légende reste générique, à compléter à la main
    sure = p.get("afficherNom", True)
    who = (p["nom"] if sure else "notre partenaire") + (f" ({p['instagram']})" if p.get("instagram") else "")
    lines = [
        f"PARTENAIRE OFFICIEL · {p['nom'].upper()}" if sure else "PARTENAIRE OFFICIEL",
        "",
        f"Merci à {who} de soutenir la {CLUB['nom']} ({CLUB['instagram']}) cette saison 🙏",
    ]
    if p.get("message"):
        lines.append(p["message"])
    if p.get("site"):
        lines.append(p["site"])
    lines += [
        "",
        "Nos partenaires font vivre le club : pensez à eux 🥊",
        "",
        "#BoxeAcademieBrive #Brive #Boxe #MMA #Partenaire",
    ]
    return "\n".join(lines)


def files(p):
    return {k: f"out/{p['id']}/partenaire-{p['id']}-{k}.{'mp4' if k == 'reel' else 'jpg'}" for k in ("reel", "story", "post")}


start = date.fromisoformat(PUB["debut"])
hh, mm = (int(x) for x in PUB["heure"].split(":"))
rows = []
for k in range(PUB.get("nombre", 24)):
    p = partners[k % len(partners)]
    d = start + timedelta(days=k * PUB["tousLesJours"])
    rows.append((d, p))

OUT.mkdir(exist_ok=True)
for p in partners:
    (OUT / p["id"]).mkdir(exist_ok=True)
    (OUT / p["id"] / "legende.txt").write_text(caption(p) + "\n")
# toutes les légendes dans un seul fichier, dans l'ordre des partenaires
(OUT / "legendes-partenaires.txt").write_text("\n\n".join(f"===== {p['nom'].upper()} =====\n{caption(p)}" for p in partners) + "\n")

with open(OUT / "planning-sponsors.csv", "w", newline="", encoding="utf-8-sig") as fh:
    w = csv.writer(fh, delimiter=";")
    w.writerow(["date", "heure", "partenaire", "reel (fil + story)", "story fixe", "post 4:5", "légende"])
    for d, p in rows:
        f = files(p)
        w.writerow([d.strftime("%d/%m/%Y"), PUB["heure"], p["nom"], f["reel"], f["story"], f["post"], caption(p)])


def ics_text(s):
    return s.replace("\\", "\\\\").replace(";", r"\;").replace(",", r"\,").replace("\n", r"\n")


stamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
ev = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Boxe Academie Brive//Partenaires//FR", "CALSCALE:GREGORIAN"]
for d, p in rows:
    t0 = datetime(d.year, d.month, d.day, hh, mm)
    f = files(p)
    ev += [
        "BEGIN:VEVENT",
        f"UID:partenaire-{p['id']}-{d.isoformat()}@boxe-academie.fr",
        f"DTSTAMP:{stamp}",
        f"DTSTART;TZID=Europe/Paris:{t0.strftime('%Y%m%dT%H%M%S')}",
        f"DTEND;TZID=Europe/Paris:{(t0 + timedelta(minutes=15)).strftime('%Y%m%dT%H%M%S')}",
        f"SUMMARY:{ics_text('Publier : partenaire officiel ' + p['nom'])}",
        f"DESCRIPTION:{ics_text('Reel : ' + f['reel'] + chr(10) + 'Story : ' + f['story'] + chr(10) + chr(10) + caption(p))}",
        "BEGIN:VALARM", "ACTION:DISPLAY", "TRIGGER:-PT30M", f"DESCRIPTION:{ics_text('Publication partenaire : ' + p['nom'])}", "END:VALARM",
        "END:VEVENT",
    ]
ev.append("END:VCALENDAR")
(OUT / "planning-sponsors.ics").write_text("\r\n".join(ev) + "\r\n")

for d, p in rows[: min(len(rows), 6)]:
    print(d.strftime("%a %d/%m/%Y"), PUB["heure"], "·", p["nom"])
print(f"… {len(rows)} publications -> out/planning-sponsors.csv, out/planning-sponsors.ics, out/<id>/legende.txt")
