# python3 subs23.py <2|3> : subtitles and cards -> partN/subs.ass
import json,re,sys,os
P=int(sys.argv[1]);os.chdir(f'part{P}');TL=json.load(open('tl.json'));A=TL['acc'];L=TL['L'];NM=[n[1:] for n in TL['names']]
COL=dict(d='&H00FFFFFF',e='&H00FFFFFF',n='&H00E8E0D8',k='&H00E8E0D8',s='&H0046C8FF',c='&H00FFC864',i='&H00D29BFF',a='&H009BE6A0',b='&H00789BFF')
def ts(t):return f"{int(t//3600)}:{int(t%3600//60):02d}:{t%60:05.2f}"
ev=[];txt=[]
for n,q in L.items():
    ws=[(w,q['t']+a,q['t']+b) for w,a,b in q['w']];ch=[];cur=[]
    for k,w in enumerate(ws):
        cur.append(w);tx=' '.join(x[0] for x in cur);last=k==len(ws)-1
        if last or (re.search(r'[.?!]"?$',w[0]) and len(tx)>9 and not (k+2==len(ws) and len(ws[-1][0])<7)) or (len(tx)>15 and re.search(r'[,:;]$|\.\.\.$',w[0]) and not (k+2==len(ws) and len(ws[-1][0])<7)) or len(tx)>46 or ws[k+1][1]-w[2]>.62:ch.append(cur);cur=[]
    end=min(q['t']+q['d']+.25,A[q['s']]-.02)
    for k,c in enumerate(ch):
        t0=c[0][1]-.04;t1=min(ch[k+1][0][1]-.06,c[-1][2]+.8) if k+1<len(ch) else end
        s=' '.join(x[0] for x in c);it='{\\i1}' if n[0] in 'nk' else ''
        ev.append(f"Dialogue: 1,{ts(t0)},{ts(t1)},S,,0,0,0,,{{\\c{COL[n[0]]}}}{it}{s}");txt.append(f'{n} {t0:.2f}-{t1:.2f} {s}')
def card(t0,t1,s,y,z,c='&H00FFFFFF',fx='',f=200,g=250):ev.append(f"Dialogue: 2,{ts(t0)},{ts(t1)},T,,0,0,0,,{{\\pos(960,{y})\\fs{z}\\c{c}\\fad({f},{g}){fx}}}{s}")
S=lambda n,o=0:A[NM.index(n)]+o
G='&H0046C8FF';POP="\\fscx135\\fscy135\\t(0,260,\\fscx100\\fscy100)";HIT="\\fscx150\\fscy150\\t(0,120,\\fscx100\\fscy100)"
t0,t1=S('title'),A[NM.index('title')+1];card(t0+.02,t1-.02,'COMEBACK',400,250,G,POP,40);card(t0+.7,t1-.02,{2:'PART 2: EVERY HIT COUNTS',3:'PART 3: EVERYBODY WAS WRONG'}[P],590,80)
t0,t1=S('end'),A[NM.index('end')+1]
if P==2:
    card(t0+.05,t1-.05,'COMEBACK',480,220,G,POP,40);card(t0+.8,t1-.05,'PART 3 SOON',660,96)
    m=S('montage');N=(1,14,52,130,300,641,999)
    for k,v in enumerate(N):
        a=m+.37+k*.92;b=min(m+.37+(k+1)*.92,A[NM.index('montage')+1])
        if a<b:card(a,b,f'{v} HIT{"S" if v>1 else ""} SAVED',170,110,G,HIT,0,0)
else:
    card(t0+.05,t1-.05,'THE END',470,220,G,POP,40);card(t0+1.0,t1-.05,'LIKE + SUB IF YOU BELIEVED HIM',670,84)
    card(S('old',.1),S('old',2.6),'20 YEARS AGO',150,100,G)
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
