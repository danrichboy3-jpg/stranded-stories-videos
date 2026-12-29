import soundfile as sf,numpy as np,json,subprocess
sr=24000;A={k:sf.read(k+'.wav',dtype='float32')[0] for k in'dc'}
J=lambda f,*s:np.concatenate([A[f][int(a*sr):int(b*sr)] for a,b in s])
W=dict(c0=J('c',(.04,1.92)),d0=J('d',(.07,1.92)),c1=J('c',(3.17,4.62)),d1=J('d',(3.32,4.42),(4.7,5.68)),c2=J('c',(5.88,6.88)),d2=J('d',(6.78,8.28)),c3=J('c',(8.02,10.42)),d3=J('d',(9.22,9.74),(9.9,11.3)),c4=J('c',(11.42,12.9)),d4=J('d',(12.2,13.74),(13.9,15.44)),c5=J('c',(13.97,15.34)))
LV={}
D={}
for n,x in W.items():
    x=x.copy();x[:200]*=np.linspace(0,1,200);x[-600:]*=np.linspace(1,0,600);x*=min(5,LV.get(n,.12)/np.sqrt((x[abs(x)>.01]**2).mean()));sf.write('t.wav',x,sr)
    subprocess.run(['ffmpeg','-v','error','-y','-i','t.wav','-af','highpass=f=70,acompressor=threshold=-22dB:ratio=3:attack=5:release=90:makeup=1.3','-ar','24000',f'v/{n}.wav'],check=True);D[n]=len(x)/sr
P=[[('c0',.02)],[('d0',.08)],[('c1',.04)],[('d1',.15)],[('c2',.05)],[('d2',.12)],[('c3',.05)],[('d3',.2)],[('c4',.05)],[('d4',.05)],[('c5',.03)],3.1]
T=[.06,.1,.12,.12,.12,.12,.08,.15,.1,.12,.08,0]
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
