# voices and subtitles of the trailer, taken from the parts by time -> v/, tl.json, subs.ass
import json,re,os,soundfile as sf,subprocess
from edl import E
os.makedirs('v',exist_ok=True);TL={p:json.load(open(f'../part{p}/tl.json')) for p in(1,2,3)}
def sec(s):h,m,x=s.split(':');return int(h)*3600+int(m)*60+float(x)
EV={p:[l[10:].strip().split(',',9) for l in open(f'../part{p}/subs.ass') if l.startswith('Dialogue')] for p in(1,2,3)}
def ts(t):return f"{int(t//3600)}:{int(t%3600//60):02d}:{t%60:05.2f}"
A=[0];L={};ev=[]
for k,(n,p,c,a,b) in enumerate(E,1):
    t0=A[-1];A.append(round((t0*30+round((b-a)*30))/30,4));
    if not p:continue
    for ln,q in TL[p]['L'].items():
        s,e=max(q['t'],a),min(q['t']+q['d'],b)
        if e-s<.3:continue
        y,sr=sf.read(f'../part{p}/v/{ln}.wav');y=y[int((s-q['t'])*sr):int((e-q['t'])*sr)];f=int(.012*sr);import numpy as np;y=y.copy();y[:f]*=np.linspace(0,1,f);y[-f:]*=np.linspace(1,0,f)
        i=f'{ln}_{p}';sf.write(f'v/{i}.wav',y,sr);L[i]=dict(t=round(t0+s-a,3),d=round(e-s,3),s=k);print(n,i,L[i])
    for o in EV[p]:
        if o[3]!='S':continue
        s,e=max(sec(o[1]),a),min(sec(o[2]),b-.02)
        if e-s>.4:ev.append(f"Dialogue: 1,{ts(t0+s-a)},{ts(t0+e-a)},S,,0,0,0,,{o[9]}")
S=lambda n,o=0:A[[x[0] for x in E].index(n)]+o
Z=lambda n:A[[x[0] for x in E].index(n)+1]
y,sr=sf.read('../part3/v/e7.wav');sf.write('v/e7_3.wav',y,sr);L['e7_3']=dict(t=S('title',.35),d=round(len(y)/sr,3),s=[x[0] for x in E].index('title')+1)
G='&H0046C8FF';POP="\\fscx135\\fscy135\\t(0,260,\\fscx100\\fscy100)";HIT="\\fscx150\\fscy150\\t(0,120,\\fscx100\\fscy100)"
def card(t0,t1,s,y,z,c='&H00FFFFFF',fx='',f=200,g=250):ev.append(f"Dialogue: 2,{ts(t0)},{ts(t1)},T,,0,0,0,,{{\\pos(960,{y})\\fs{z}\\c{c}\\fad({f},{g}){fx}}}{s}")
card(S('dark',.15),S('dark',1.6),'THEY SAID HE WAS FINISHED.',540,96,f=120,g=0);card(S('dark',1.6),Z('dark')-.02,'HE WAS HIRING.',540,120,G,HIT,0,60)
for k,v in enumerate((1,14,130,641,999)):card(S('montage',.14+k*.92),min(S('montage',.14+(k+1)*.92),Z('montage')),f'{v} HIT{"S" if v>1 else ""} SAVED',170,110,G,HIT,0,0)
ev.append(f"Dialogue: 1,{ts(S('title',.31))},{ts(S('title',1.75))},S,,0,0,0,,{{\\an5\\pos(960,540)\\fs76}}I'm the comeback.")
card(S('title',1.8),Z('title')-.02,'COMEBACK',480,300,G,POP,20);card(S('title',2.5),Z('title')-.02,'EVERY HIT MAKES HIM STRONGER',710,84)
card(S('end',.05),Z('end')-.05,'COMEBACK',450,230,G,POP,40);card(S('end',.6),Z('end')-.05,'3 PARTS. COMING SOON.',650,100)
json.dump(dict(acc=A,names=['0'+x[0] for x in E],L=L),open('tl.json','w'))
h=open('../part2/subs.ass').read();h=h[:h.index('Dialogue')];open('subs.ass','w').write(h+'\n'.join(ev)+'\n');print(A[-1]);print('\n'.join(x[12:] for x in ev))
