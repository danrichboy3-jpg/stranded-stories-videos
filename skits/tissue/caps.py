# python3 caps.py <skit> : captions from lines.py -> <skit>/c.ass
import json,sys,re
from lines import F,L
n=sys.argv[1];TL=json.load(open(f'{n}/tl.json'));A=TL['acc'];WD=json.load(open('words.json'))
W='&H00FFFFFF';Y='&H0043D4FF';COL=dict(a=W,b=W,c='&H00FFC864',m='&H00D29BFF',t='&H00B4F0C8',p='&H00FFE1B4',r='&H0078FF82')
ts=lambda t:f"0:00:{t:05.2f}";ev=[]
def cap(a,b,s,y,z,c):ev.append(f"Dialogue: 1,{ts(a)},{ts(b)},C,,0,0,0,,{{\\pos(540,{y})\\fs{z}\\c{c}\\fscx70\\fscy70\\t(0,70,\\fscx112\\fscy112)\\t(70,130,\\fscx100\\fscy100)}}{s}")
for i,o in TL['L'].items():
    segs,tx=L[i];ws=tx.split();pl=[w.replace('*','') for w in ws];hot=[];h=False
    for w in ws:
        if w.startswith('*'):h=True
        hot.append(h)
        if w.rstrip('.,!?').endswith('*') or w.endswith('*'):h=False
    seg0=[];c=0
    for a,b in segs:seg0.append((a,b,c));c+=b-a+.05
    tt=None;src=WD.get(F[i[0]])
    if src:
        tt=[c0+max(0,s-a) for a,b,c0 in seg0 for w,s,e in src if a-.12<=(s+e)/2<=b+.12]
        if len(tt)!=len(ws):tt=None
    if not tt:   # no word times: sentences fill the segments, letters fill the time
        k=len(segs);gr=[[] for _ in segs];j=0
        for q,w in enumerate(pl):
            gr[j].append(q)
            if re.search(r'[.!?,]+$',w) and j<k-1:j+=1
        tt=[0]*len(ws)
        for (a,b,c0),g in zip(seg0,gr):
            tot=sum(len(pl[q])+1 for q in g) or 1;u=0
            for q in g:tt[q]=c0+.05+(b-a-.12)*u/tot;u+=len(pl[q])+1
    ch=[];cur=[]
    for q,w in enumerate(pl):
        s=' '.join(pl[z] for z in cur+[q])
        if cur and (len(s)>14 or re.search(r'[.!?]+$',pl[cur[-1]])):ch.append(cur);cur=[]
        cur.append(q)
    ch.append(cur);col=COL[i[0]];end=min(o['t']+o['d']+.18,A[o['s']]-.03)
    nx=[p['t'] for p in TL['L'].values() if p['s']==o['s'] and p['t']>o['t']]
    if nx:end=min(end,min(nx)-.02)
    for k,c in enumerate(ch):
        t0=o['t']+tt[c[0]]-.03;t1=o['t']+tt[ch[k+1][0]]-.03 if k+1<len(ch) else end;s=''
        for q in c:s+=('{\\c%s}%s{\\c%s} '%(Y,pl[q].upper(),col) if hot[q] else pl[q].upper()+' ')
        ln=len(' '.join(pl[q] for q in c));cap(max(o['t'],t0),t1,s.strip(),1670,min(185,int(1010/(ln*.56+.6))),col)
D=A[-1];ev.append(f"Dialogue: 2,{ts(D-1.25)},{ts(D)},C,,0,0,0,,{{\\pos(540,250)\\fs150\\c{Y}\\fscx60\\fscy60\\t(0,90,\\fscx112\\fscy112)\\t(90,160,\\fscx100\\fscy100)}}LIKE + SUB")
open(f'{n}/c.ass','w').write(f"""[Script Info]
PlayResX: 1080
PlayResY: 1920
[V4+ Styles]
Format: Name,Fontname,Fontsize,PrimaryColour,SecondaryColour,OutlineColour,BackColour,Bold,Italic,Underline,StrikeOut,ScaleX,ScaleY,Spacing,Angle,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Encoding
Style: C,Luckiest Guy,112,{W},{W},&H00101010,&H64000000,0,0,0,0,100,100,1,0,1,10,4,5,40,40,0,1
[Events]
Format: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text
"""+"\n".join(ev))
print(n,[re.sub(r'\{[^}]*\}','',e.split(',,')[-1]) for e in ev])
