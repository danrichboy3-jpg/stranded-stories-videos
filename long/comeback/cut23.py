# python3 cut23.py <2|3> : timelines of parts 2 and 3 (voices23/*.wav -> partN/v, tl.json, tl.lua)
import soundfile as sf,numpy as np,json,subprocess,sys,re
P=int(sys.argv[1]);sr=24000;V='voices23/';WD=json.load(open(V+'words.json'))
SRC=dict(d='drich2',e='drich3',n='narr',s='sterling',c='chris',i='nia',a='ann',b='bully',k='king');A={k:sf.read(V+v+'.wav',dtype='float32')[0] for k,v in SRC.items()}
exec(open('part%d/shots.py'%P).read())   # T = line -> first words , S = shots
W={};pos={}
for n,(tx) in T.items():   # find each line's words in order inside its speaker's clip
    tx,_,oc=tx.partition('#');w=WD[SRC[n[0]]]['words'];q=[re.sub(r"[^a-z']",'',x.lower()) for x in tx.split()];c=[re.sub(r"[^a-z']",'',x[0].lower()) for x in w]
    i=[i for i in range(len(c)) if c[i:i+len(q)]==q][int(oc or 1)-1];a=w[i][1];b=w[i+len(q)-1][2];p0=w[i-1][2] if i else 0;n1=w[i+len(q)][1] if i+len(q)<len(w) else len(A[n[0]])/sr
    W[n]=(max(p0+.01 if p0 else 0,a-.12),min(n1-.03,b+.22));pos[n]=[(x[0],max(0,x[1]-W[n][0]),x[2]-W[n][0]) for x in w[i:i+len(q)]]
D={}
for n,(a,b) in W.items():
    x=A[n[0]][int(a*sr):int(b*sr)].copy();x[:200]*=np.linspace(0,1,200);x[-600:]*=np.linspace(1,0,600);x*=min(6,.12/np.sqrt((x[abs(x)>.01]**2).mean()));sf.write('/tmp/t.wav',x,sr)
    subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/t.wav','-af','highpass=f=70,acompressor=threshold=-22dB:ratio=3:attack=5:release=90:makeup=1.3','-ar','24000',f'part{P}/v/{n}.wav'],check=True);D[n]=len(x)/sr
LEN=[];ST={};lua=[];ls=[]
for k,q in enumerate(S,1):
    if not isinstance(q[2],list):LEN.append(q[2]);continue
    env=[];o=0;o0=q[2][0][1];who=[]
    for n,g in q[2]:   # g = pause before the line
        o=round(o+g,3);y,_=sf.read(f'part{P}/v/{n}.wav');ST[n]=(k,o);who.append(f'{{{o},"{n[0]}"}}')
        r=np.array([np.sqrt((y[j:j+1200]**2).mean()) for j in range(0,len(y),1200)]);r=np.clip(r/np.percentile(r,90),0,1)**.8;r[r<.13]=0
        if n[0] in 'nk':r=r*0
        z=round((o-o0)/.05);env+=[0]*(z-len(env))+list(r);o+=D[n]
    LEN.append(round(o+q[3],2));lua.append(f"[{k}]={{{o0},\"{''.join('%x'%round(v*10) for v in env)}\"}}");ls.append(f"[{k}]={{{','.join(who)}}}")
acc=np.concatenate([[0],np.cumsum(LEN)])
json.dump(dict(acc=acc.round(2).tolist(),names=[f"{q[0]}{q[1]}" for q in S],L={n:dict(t=round(float(acc[i-1]+o),3),d=round(D[n],2),s=i,w=[(x,round(p,3),round(e,3)) for x,p,e in pos[n]]) for n,(i,o) in ST.items()},LEN=LEN),open(f'part{P}/tl.json','w'))
open(f'part{P}/tl.lua','w').write('local LEN={'+','.join(f'{v:g}' for v in LEN)+'}\nlocal NM={'+','.join(f'"{q[1]}"' for q in S)+'}\nlocal SCN={'+','.join(str(q[0]) for q in S)+'}\nlocal LN={'+','.join(lua)+'}\nlocal LS={'+','.join(ls)+'}\nlocal T0=0\nlocal END=%.2f\n'%acc[-1])
c=0
for k in range(1,1+max(q[0] for q in S)):
    i=[j for j,q in enumerate(S) if q[0]==k];print('scene',k,round(acc[i[0]],2),'-',round(acc[i[-1]+1],2),'shots',i[0]+1,i[-1]+1)
print(len(S),acc[-1],'missing',set(T)-set(ST))
