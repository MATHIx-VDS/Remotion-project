"""
Génère toutes les répliques (voix off + dialogues) avec Kokoro TTS (licence Apache 2.0,
usage commercial autorisé), puis calcule le minutage mot par mot des sous-titres.

Prérequis (Python 3.12) :
    pip install kokoro-onnx soundfile onnxruntime huggingface_hub faster-whisper
Le modèle et les voix sont téléchargés automatiquement depuis Hugging Face
(onnx-community/Kokoro-82M-v1.0-ONNX).

Lancement (depuis le dossier leo-video) :
    python scripts/voix.py

Sorties :
    public/voix/<id>.wav   une réplique par fichier
    src/voix.json          durée de chaque réplique + minutage des mots (sous-titres)

Voix : Kokoro n'a qu'une voix française (féminine). Pour les hommes on utilise une voix
masculine d'une autre langue qui lit les phonèmes français (bonne intelligibilité,
léger accent), et on mélange / décale la hauteur pour différencier les personnages.
"""
import json
import subprocess
import tempfile
from pathlib import Path

import numpy as np
import soundfile as sf
from huggingface_hub import hf_hub_download
from kokoro_onnx import Kokoro

RACINE = Path(__file__).resolve().parent.parent
DOSSIER_VOIX = RACINE / "public" / "voix"
SORTIE_JSON = RACINE / "src" / "voix.json"
DEPOT = "onnx-community/Kokoro-82M-v1.0-ONNX"

# ---------------------------------------------------------------------------
# Personnages : mélange de voix Kokoro + traitement audio (ffmpeg)
#   melange : {voix: poids}
#   hauteur : décalage en demi-tons
#   filtre  : filtre ffmpeg supplémentaire
# ---------------------------------------------------------------------------
PERSOS = {
    # Ado : voix masculine éclaircie par un peu de voix féminine, + 1,5 demi-ton
    "leo":   {"melange": {"em_alex": 0.72, "ff_siwis": 0.28}, "hauteur": 1.5, "vitesse": 1.08},
    "maman": {"melange": {"ff_siwis": 1.0}, "hauteur": -0.5, "vitesse": 1.0},
    "prof":  {"melange": {"pm_alex": 1.0}, "hauteur": -1.5, "vitesse": 0.92},
    "fille": {"melange": {"ff_siwis": 0.75, "if_sara": 0.25}, "hauteur": 2.5, "vitesse": 1.08},
}

# ---------------------------------------------------------------------------
# Répliques. « dit » = texte prononcé, « affiche » = sous-titre (si différent).
# effet "loin" : voix qui vient de 300 m plus bas (écho + filtre).
# ---------------------------------------------------------------------------
REPLIQUES = [
    ("s1a", "leo", "Moi, c'est Léo !", None, None),
    ("s1b", "leo", "Et j'ai un petit problème.", None, None),
    ("s2a", "maman", "T'as fait tes devoirs ?", None, None),
    ("s2b", "leo", "Euh… oui.", None, None),
    ("s2c", "leo", "Premier mensonge de la journée.", None, None),
    ("s3a", "prof", "Il est où… ton devoir ?", None, None),
    ("s3b", "leo", "Mon chien l'a mangé.", None, None),
    ("s3c", "leo", "J'ai même pas de chien.", None, None),
    ("s4a", "fille", "Tu fais du sport, toi ?", None, None),
    ("s4b", "leo", "Je soulève deux cents kilos !", "Je soulève 200 kg !", None),
    ("s4c", "leo", "Et là… j'ai décollé.", None, None),
    ("s5a", "maman", "Léo ! À table !", None, "loin"),
    ("s5b", "leo", "J'arrive dans deux minutes !", "J'arrive dans 2 minutes !", None),
    ("s5c", "leo", "Grosse erreur.", None, None),
    ("s6a", "leo", "D'accord, d'accord ! J'ai menti !", None, None),
    ("s6b", "leo", "Morale : dis toujours la vérité.", None, None),
    ("s6c", "leo", "Sinon… partie deux ?", "Sinon… partie 2 ?", None),
]


def charger_kokoro() -> Kokoro:
    modele = hf_hub_download(DEPOT, "onnx/model.onnx")
    noms = sorted({v for p in PERSOS.values() for v in p["melange"]})
    voix = {v: np.fromfile(hf_hub_download(DEPOT, f"voices/{v}.bin"), dtype=np.float32).reshape(-1, 1, 256)
            for v in noms}
    chemin = Path(tempfile.gettempdir()) / "voix_kokoro.npz"
    np.savez(chemin, **voix)
    return Kokoro(modele, str(chemin)), voix


def traiter(entree: Path, sortie: Path, perso: dict, effet: str | None) -> None:
    """Décalage de hauteur, nettoyage, normalisation du volume, 48 kHz mono."""
    filtres = []
    if perso["hauteur"]:
        filtres.append(f"rubberband=pitch={2 ** (perso['hauteur'] / 12):.4f}")
    filtres += ["highpass=f=90", "acompressor=threshold=-20dB:ratio=3:attack=5:release=80"]
    if effet == "loin":
        filtres += ["lowpass=f=2600", "aecho=0.8:0.6:120|260:0.35|0.2", "volume=0.6"]
    filtres += ["loudnorm=I=-16:TP=-1.5:LRA=7", "aresample=48000"]
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(entree), "-af", ",".join(filtres),
                    "-ac", "1", str(sortie)], check=True)


def minuter(whisper, chemin: Path, affiche: str) -> list[dict]:
    """Minutage des mots du sous-titre à partir des mots reconnus par Whisper."""
    with tempfile.NamedTemporaryFile(suffix=".wav") as t:
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(chemin), "-ar", "16000", "-ac", "1", t.name], check=True)
        audio, _ = sf.read(t.name, dtype="float32")
    segments, _ = whisper.transcribe(audio, language="fr", word_timestamps=True, beam_size=5)
    reconnus = [m for s in segments for m in (s.words or [])]
    mots = affiche.split()
    if not reconnus:
        duree = len(audio) / 16000
        reconnus_debut, reconnus_fin = 0.0, duree
    else:
        reconnus_debut, reconnus_fin = reconnus[0].start, reconnus[-1].end
    if len(reconnus) == len(mots):
        return [{"mot": m, "debut": round(r.start, 3), "fin": round(r.end, 3)} for m, r in zip(mots, reconnus)]
    # Nombre de mots différent (ex. « 200 kg ») : répartition proportionnelle à la longueur
    poids = [len(m) + 2 for m in mots]
    total, t, sortie = sum(poids), reconnus_debut, []
    for m, p in zip(mots, poids):
        d = (reconnus_fin - reconnus_debut) * p / total
        sortie.append({"mot": m, "debut": round(t, 3), "fin": round(t + d, 3)})
        t += d
    return sortie


def main() -> None:
    from faster_whisper import WhisperModel

    DOSSIER_VOIX.mkdir(parents=True, exist_ok=True)
    kokoro, voix = charger_kokoro()
    whisper = WhisperModel("small", device="cpu", compute_type="int8")
    resultat = {}
    for ident, nom, dit, affiche, effet in REPLIQUES:
        perso = PERSOS[nom]
        style = sum(voix[v] * p for v, p in perso["melange"].items())
        audio, sr = kokoro.create(dit, voice=style, speed=perso["vitesse"], lang="fr-fr")
        with tempfile.NamedTemporaryFile(suffix=".wav") as brut:
            sf.write(brut.name, audio, sr)
            sortie = DOSSIER_VOIX / f"{ident}.wav"
            traiter(Path(brut.name), sortie, perso, effet)
        duree = sf.info(sortie).duration
        mots = minuter(whisper, sortie, affiche or dit)
        resultat[ident] = {"perso": nom, "texte": affiche or dit, "duree": round(duree, 3), "mots": mots}
        print(f"{ident:4} {nom:6} {duree:5.2f} s  {' '.join(m['mot'] for m in mots)}")
    SORTIE_JSON.write_text(json.dumps(resultat, ensure_ascii=False, indent=1))
    print(f"-> {SORTIE_JSON}")


if __name__ == "__main__":
    main()
