import soundfile as sf,numpy as np,json,subprocess
sr=24000;A={k:sf.read(k+'.wav',dtype='float32')[0] for k in'dc'}
J=lambda f,*s:np.concatenate([A[f][int(a*sr):int(b*sr)] for a,b in s])
W=dict(c0=J('c',(.04,.44),(.68,2.84)),d0=J('d',(.08,.84),(1.02,2.72)),c1=J('c',(3.88,4.95)),d1=J('d',(4.08,4.95),(5.27,6.05)),c2=J('c',(6.02,7.0)),d2=J('d',(6.86,8.15)),c3=J('c',(8.07,9.92)),d3=J('d',(9.27,11.05)),c4=J('c',(10.92,12.6)),d4=J('d',(12.22,13.65)),d5=J('d',(14.77,15.12),(15.32,16.08)),c5=J('c',(13.62,14.9)),d6=J('d',(16.67,17.0)),d7=J('d',(17.72,20.05)))
LV=dict(d2=.1,d6=.11)
D={}
for n,x in W.items():
    x=x.copy();x[:200]*=np.linspace(0,1,200);x[-600:]*=np.linspace(1,0,600);x*=min(5,LV.get(n,.12)/np.sqrt((x[abs(x)>.01]**2).mean()));sf.write('t.wav',x,sr)
    subprocess.run(['ffmpeg','-v','error','-y','-i','t.wav','-af','highpass=f=70,acompressor=threshold=-22dB:ratio=3:attack=5:release=90:makeup=1.3','-ar','24000',f'v/{n}.wav'],check=True);D[n]=len(x)/sr
P=[[('c0',.03)],[('d0',.05)],[('c1',.03)],[('d1',.12)],[('c2',.05)],[('d2',.12)],[('c3',.05)],[('d3',.12)],[('c4',.03)],[('d4',.12)],[('d5',.85)],[('c5',.1),('d6',1.62)],[('d7',.62)]]
T=[.03,.1,.05,.1,.05,.08,.05,.12,.05,.2,.12,.75,1.45]
LEN=[];ST={};lua=[]
for i,(q,t) in enumerate(zip(P,T),1):
    if isinstance(q,float):LEN.append(q);continue
    env=[]
    for n,o in q:
        y,_=sf.read(f'v/{n}.wav');ST[n]=(i,o);r=np.array([np.sqrt((y[j:j+1200]**2).mean()) for j in range(0,len(y),1200)]);r=np.clip(r/np.percentile(r,90),0,1)**.8;r[r<.13]=0
        k=round((o-q[0][1])/.05);env+=[0]*(k-len(env))+list(r)
    LEN.append(round(q[-1][1]+D[q[-1][0]]+t,2));lua.append(f"[{i}]={{{q[0][1]},{{{','.join(f'{v:.1f}'.rstrip('0').rstrip('.') or '0' for v in env)}}}}}")
acc=np.concatenate([[0],np.cumsum(LEN)])
json.dump(dict(acc=acc.round(2).tolist(),L={n:dict(t=round(float(acc[i-1]+o),3),d=round(D[n],2),s=i) for n,(i,o) in ST.items()},LEN=LEN),open('tl.json','w'))
open('tl.lua','w').write('local LEN={'+','.join(map(str,LEN))+'}\nlocal LN={'+','.join(lua)+'}\nlocal END=%.2f\n'%acc[-1]);print(open('tl.lua').read(),acc.round(2).tolist())
