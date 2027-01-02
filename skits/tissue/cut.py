# python3 cut.py [skits] -> <n>/v, <n>/tl.json, <n>/time.lua
import soundfile as sf,numpy as np,json,subprocess,os,sys
from lines import F,L,S
sr=24000;A={k:sf.read(v+'.wav',dtype='float32')[0] for k,v in F.items()}
for n in (map(int,sys.argv[1:]) if len(sys.argv)>1 else S):
    P,T=S[n];os.makedirs(f'{n}/v',exist_ok=True);D={}
    for i in {l for q in P for l,_ in q}:
        x=np.concatenate([np.r_[A[i[0]][int(a*sr):int(b*sr)],np.zeros(int(.05*sr) if k<len(L[i][0])-1 else 0,'float32')] for k,(a,b) in enumerate(L[i][0])]).copy()
        x[:200]*=np.linspace(0,1,200);x[-600:]*=np.linspace(1,0,600);x*=min(6,.12/np.sqrt((x[abs(x)>.01]**2).mean()));sf.write('/tmp/t.wav',x,sr)
        subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/t.wav','-af','highpass=f=70,acompressor=threshold=-22dB:ratio=3:attack=5:release=90:makeup=1.3','-ar','24000',f'{n}/v/{i}.wav'],check=True);D[i]=len(x)/sr
    LEN=[];ST={};lua=[]
    for k,(q,t) in enumerate(zip(P,T),1):
        env=[]
        for i,o in q:
            y,_=sf.read(f'{n}/v/{i}.wav');ST[i]=(k,o);r=np.array([np.sqrt((y[j:j+1200]**2).mean()) for j in range(0,len(y),1200)]);r=np.clip(r/np.percentile(r,90),0,1)**.8;r[r<.13]=0
            z=round((o-q[0][1])/.05);env+=[0]*(z-len(env))+list(r)
        LEN.append(round(q[-1][1]+D[q[-1][0]]+t,2));lua.append(f"[{k}]={{{q[0][1]},\"{''.join('%x'%round(min(1,v)*10) for v in env)}\"}}")
    acc=np.concatenate([[0],np.cumsum(LEN)])
    json.dump(dict(acc=acc.round(2).tolist(),L={i:dict(t=round(float(acc[k-1]+o),3),d=round(D[i],2),s=k) for i,(k,o) in ST.items()},LEN=LEN),open(f'{n}/tl.json','w'))
    open(f'{n}/time.lua','w').write('local LEN={'+','.join(map(str,LEN))+'}\nlocal LN={'+','.join(lua)+'}\nlocal END=%.2f\n'%acc[-1]);print(n,round(acc[-1],2),LEN);
    for i,(k,o) in ST.items():
        nx=[oo for j,(kk,oo) in ST.items() if kk==k and oo>o]
        if nx and o+D[i]>min(nx)+.05:print('  overlap',i,round(o+D[i],2),min(nx))
