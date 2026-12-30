# subtitles + title cards -> subs.ass (1920x1080)
import json,re
TL=json.load(open('tl.json'));A=TL['acc'];L=TL['L'];NM=[n[1:] for n in TL['names']];WD=json.load(open('words.json'))
src=open('cut.py').read();ns={};exec(re.search(r"SRC=(dict\([^)]*\))",src).group(0),ns);exec(re.search(r"^W=dict\(.*?\]\)$",src,re.S|re.M).group(0),ns);W=ns['W'];SRC=ns['SRC']
COL=dict(d='&H00FFFFFF',e='&H00FFFFFF',n='&H00E8E0D8',s='&H0046C8FF',c='&H00FFC864',i='&H00D29BFF',a='&H009BE6A0',b='&H00789BFF')
def ts(t):return f"{int(t//3600)}:{int(t%3600//60):02d}:{t%60:05.2f}"
ev=[];txt=[]
for n,q in L.items():
    ws=[];off=0
    for a,b in W[n]:
        for w,s,e in WD[SRC[n[0]]]['words']:
            m=(s+e)/2
            if a<=m<=b:ws.append((w,q['t']+off+s-a,q['t']+off+e-a))
        off+=b-a
    ch=[];cur=[]
    for k,w in enumerate(ws):
        cur.append(w);tx=' '.join(x[0] for x in cur);last=k==len(ws)-1
        if last or (re.search(r'[.?!]"?$',w[0]) and len(tx)>9) or (len(tx)>26 and re.search(r'[,:;]$|\.\.\.$',w[0])) or len(tx)>44 or ws[k+1][1]-w[2]>.55:ch.append(cur);cur=[]
    end=min(q['t']+q['d']+.25,A[q['s']]-.02)
    for k,c in enumerate(ch):
        t0=c[0][1]-.04;t1=ch[k+1][0][1]-.06 if k+1<len(ch) else end;t1=min(t1,c[-1][2]+.7) if k+1<len(ch) else t1
        s=re.sub(r'\[[^]]*\]\s*','',' '.join(x[0] for x in c));it='{\\i1}' if n[0]=='n' else ''
        ev.append(f"Dialogue: 1,{ts(t0)},{ts(t1)},S,,0,0,0,,{{\\c{COL[n[0]]}}}{it}{s}");txt.append(f'{n} {t0:.2f}-{t1:.2f} {s}')
def card(t0,t1,s,y,z,c='&H00FFFFFF',fx='',f=200):ev.append(f"Dialogue: 2,{ts(t0)},{ts(t1)},T,,0,0,0,,{{\\pos(960,{y})\\fs{z}\\c{c}\\fad({f},250){fx}}}{s}")
i=NM.index('title');t0,t1=A[i],A[i+1];POP="\\fscx135\\fscy135\\t(0,260,\\fscx100\\fscy100)"
card(t0+.02,t1-.02,'COMEBACK',500,250,'&H0046C8FF',POP,40);card(t0+.7,t1-.02,'PART 1: THE MAN WITH ZERO POWER',690,74)
i=NM.index('end');t0,t1=A[i],A[i+1]
card(t0+.05,t1-.05,'COMEBACK',480,220,'&H0046C8FF',POP,40);card(t0+.8,t1-.05,'PART 2 SOON',660,96)
open('subs.ass','w').write("""[Script Info]
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 1080
WrapStyle: 0
[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: S,FONT,58,&H00FFFFFF,&H00FFFFFF,&H00101010,&H80000000,0,0,0,0,100,100,1,0,1,5,2,2,200,200,56,1
Style: T,FONT,100,&H00FFFFFF,&H00FFFFFF,&H00101010,&H80000000,0,0,0,0,100,100,3,0,1,9,4,5,40,40,40,1
[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
""".replace('FONT',__import__('subprocess').run("fc-scan -f '%{family[0]}' fonts/lg.ttf",shell=True,capture_output=True,text=True).stdout)+'\n'.join(ev)+'\n')
print('\n'.join(txt))
