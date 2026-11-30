# -*- coding: utf-8 -*-
"""Hoert alle Ansagen des Simulationsmodus ab und vergleicht sie mit dem Text.

WOZU: scripts/ansagen-schneiden.py schneidet nach Laengen, nicht nach Woertern. Im
November 2026 waren so in Deutsch vier Ansagen um einen Satz verrutscht («Pause» sagte
«Die Pause ist vorbei», der Begruessung fehlte der erste Satz) - unbemerkt seit Oktober.
Dieses Skript schreibt jede Datei mit einer Spracherkennung ab (Whisper «small») und
vergleicht mit dem Wortlaut aus assets/audio/simulationsmodus/README.md
(konz-instruktion: i18n, pm_konz_instruktion_ansage).

AUFRUF (einmalig: pip install faster-whisper pyyaml; das Modell, rund 500 MB, laedt beim
ersten Lauf von huggingface.co):
    HF_HUB_DISABLE_XET=1 python3 scripts/ansagen-abhoeren.py ergebnis.json

Ausgabe je Datei: Aehnlichkeit 0-1 (Woerter). Unter etwa 0.95 anschauen - meist sind es
Hoerfehler der Erkennung bei gleich klingenden Woertern (FR «faits»/«fait», «pause»/
«pose»), ein verrutschter Schnitt zeigt sich als ganz anderer Satz.
"""
import os, re, json, sys, unicodedata, difflib, yaml
from faster_whisper import WhisperModel
W='/home/user/nc-wiki'; A=W+'/assets/audio/simulationsmodus'
readme=open(A+'/README.md',encoding='utf-8').read()
TEIL={'de':'## Deutsch','fr':'## Français','it':'## Italiano'}
ZAHL={'de':{'1':'eins','4':'vier','5':'fünf','6':'sechs','8':'acht','10':'zehn','16':'sechzehn','18':'achtzehn','45':'fünfundvierzig'},
      'fr':{'1':'un','4':'quatre','5':'cinq','6':'six','8':'huit','10':'dix','16':'seize','18':'dix-huit','45':'quarante-cinq'},
      'it':{'1':'uno','4':'quattro','5':'cinque','6':'sei','8':'otto','10':'dieci','16':'sedici','18':'diciotto','45':'quarantacinque'}}
def norm(t,l):
    t=t.lower().replace('’',"'")
    t=re.sub(r'\d+', lambda m: ZAHL[l].get(m.group(),m.group()), t)
    t=unicodedata.normalize('NFKD',t); t=''.join(c for c in t if not unicodedata.combining(c))
    return re.sub(r'[^a-z0-9 ]+',' ',t.replace("'",' ').replace('-',' ')).split()
m=WhisperModel('small',device='cpu',compute_type='int8')
erg=[]
for l in ['de','fr','it']:
    abschnitt=readme.split(TEIL[l])[1].split('\n## ')[0]
    zeilen=re.findall(r'^\| `([a-z-]+)\.mp3` \| (.+?) \|\s*$',abschnitt,re.M)
    i18n=yaml.safe_load(open(f'{W}/i18n/{l}.yaml',encoding='utf-8'))
    for name,text in zeilen:
        if name=='konz-instruktion': text=i18n['pm_konz_instruktion_ansage']
        segs,_=m.transcribe(f'{A}/{l}/{name}.mp3',language=l,beam_size=5)
        gehoert=' '.join(s.text.strip() for s in segs)
        a,b=norm(text,l),norm(gehoert,l)
        q=difflib.SequenceMatcher(None,a,b).ratio()
        erg.append(dict(sprache=l,datei=name,soll=text,gehoert=gehoert,aehnlich=round(q,3)))
        print(f'{l} {name:34s} {q:.2f}',flush=True)
json.dump(erg,open(sys.argv[1] if len(sys.argv) > 1 else 'ansagen-abhoeren.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
