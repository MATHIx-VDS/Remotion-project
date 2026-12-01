"""Pick the best take per sentence, trim it, stitch the voice-over and write src/timeline.json.
usage: python3 voice/assemble.py <takes_dir> [script.json] [out.wav] [timeline.json]"""
import json, re, sys, glob, os, unicodedata
import numpy as np, soundfile as sf, librosa
from faster_whisper import WhisperModel

TAKES = sys.argv[1]
SCRIPT = sys.argv[2] if len(sys.argv) > 2 else 'voice/script.json'
OUT_WAV = sys.argv[3] if len(sys.argv) > 3 else 'public/voix.wav'
OUT_TL = sys.argv[4] if len(sys.argv) > 4 else 'src/timeline.json'
SR = 24000
script = json.load(open(SCRIPT))
model = WhisperModel('small', compute_type='int8')

def norm(s):
    s = unicodedata.normalize('NFD', s.lower()); s = ''.join(c for c in s if unicodedata.category(c) != 'Mn')
    return re.sub(r"[^a-z0-9 ]", ' ', s.replace("'", ' ')).split()

def asr(y):
    y16 = librosa.resample(y, orig_sr=SR, target_sr=16000)
    segs, _ = model.transcribe(y16, language='fr', word_timestamps=True)
    return [dict(w=x.word.strip(), s=x.start, e=x.end) for s in segs for x in s.words]

def score(ref, hyp):
    r, h = norm(ref), norm(' '.join(w['w'] for w in hyp))
    # word-level edit distance
    d = np.arange(len(h) + 1)
    for i, rw in enumerate(r, 1):
        prev, d[0] = d[0], i
        for j, hw in enumerate(h, 1):
            cur = min(d[j] + 1, d[j - 1] + 1, prev + (rw != hw)); prev, d[j] = d[j], cur
    return d[len(h)] / max(1, len(r))

DISPLAY = {'dix-huit': '18'}
def tokens(text):
    out = []
    for tok in text.replace('...', ' ').split():
        clean = tok.strip(':?!.,;')
        if not clean: continue
        out.append(DISPLAY.get(clean.lower(), clean))
    return out

voice, chunks, words, report = [], [], [], []
t = 0.25; voice.append(np.zeros(int(SR * t)))
for c in script:
    best = None
    for p in sorted(glob.glob(f"{TAKES}/{c['id']}_*.wav")):
        y, _ = librosa.load(p, sr=SR)
        hyp = asr(y)
        if not hyp: continue
        sc = score(c['text'], hyp)
        if best is None or sc < best[0]: best = (sc, p, y, hyp)
    sc, p, y, hyp = best
    a = max(0, int((hyp[0]['s'] - 0.05) * SR)); b = min(len(y), int((hyp[-1]['e'] + 0.15) * SR))
    y = y[a:b]; off = a / SR
    fade = int(0.02 * SR); y[-fade:] *= np.linspace(1, 0, fade)
    dur = len(y) / SR
    toks = tokens(c['text'])
    if len(toks) == len(hyp):
        times = [(w['s'] - off, w['e'] - off) for w in hyp]
    else:
        s0, e0 = hyp[0]['s'] - off, hyp[-1]['e'] - off
        L = np.cumsum([0] + [len(x) + 2 for x in toks]); L = L / L[-1]
        times = [(s0 + L[i] * (e0 - s0), s0 + L[i + 1] * (e0 - s0)) for i in range(len(toks))]
    for tok, (ws, we) in zip(toks, times):
        words.append({'text': tok, 'start': round(t + max(0, ws), 3), 'end': round(t + we, 3)})
    chunks.append({'id': c['id'], 'text': c['text'], 'start': round(t, 3), 'end': round(t + dur, 3)})
    report.append(f"{c['id']} err={sc:.2f} {os.path.basename(p)} '{' '.join(w['w'] for w in hyp)}'")
    voice.append(y); voice.append(np.zeros(int(SR * c['pause'])))
    t += dur + c['pause']
out = np.concatenate(voice)
out = out / (np.abs(out).max() + 1e-9) * 0.95
sf.write(OUT_WAV, out.astype(np.float32), SR)
json.dump({'duration': round(t + 0.2, 3), 'chunks': chunks, 'words': words, 'hasAudio': True}, open(OUT_TL, 'w'), ensure_ascii=False, indent=1)
print('\n'.join(report)); print('total', round(t, 2))
