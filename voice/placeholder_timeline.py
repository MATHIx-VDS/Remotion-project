# Builds an estimated timeline (no audio) so the video can be previewed before TTS.
import json,sys
SCRIPT=sys.argv[1] if len(sys.argv)>1 else 'voice/script.json'
OUT=sys.argv[2] if len(sys.argv)>2 else 'src/timeline.json'
chunks=json.load(open(SCRIPT));t=0.3;out=[];words=[]
for c in chunks:
    ws=c['text'].replace('...',' ').split()
    ws=[w for w in ws if w not in (':','?','!')]
    d=len(ws)/2.7; s=t
    for i,w in enumerate(ws):
        words.append({'text':w,'start':round(s+i*d/len(ws),3),'end':round(s+(i+1)*d/len(ws),3)})
    out.append({'id':c['id'],'text':c['text'],'start':round(s,3),'end':round(s+d,3)})
    t=s+d+c['pause']
json.dump({'duration':round(t,3),'chunks':out,'words':words,'hasAudio':False},open(OUT,'w'),ensure_ascii=False,indent=1)
print(t)
