import soundfile as sf,numpy as np,json,subprocess
sr=24000;A={k:sf.read(k+'.wav',dtype='float32')[0] for k in'dcm'}
J=lambda f,*s:np.concatenate([A[f][int(a*sr):int(b*sr)] for a,b in s])
W=dict(c0=J('c',(.02,1.9)),d0=J('d',(0,1.1),(1.22,2.1)),c1=J('c',(2.76,4.26)),d1=J('d',(3.8,5.46)),c2=J('c',(5.3,6.72)),d2=J('d',(6.66,8.26)),d3=J('d',(9.5,11.32)),c3=J('c',(7.66,9.38)),d4=J('d',(12.2,12.86),(13.24,14.46)),c4=J('c',(10.4,10.78),(11.24,12.58)),m0=J('m',(.02,2.12)),d5=J('d',(15.6,16.62)),m1=J('m',(3.6,5.34)))
LV={}
D={}
for n,x in W.items():
    x=x.copy();x[:200]*=np.linspace(0,1,200);x[-600:]*=np.linspace(1,0,600);x*=min(5,LV.get(n,.12)/np.sqrt((x[abs(x)>.01]**2).mean()));sf.write('t.wav',x,sr)
    subprocess.run(['ffmpeg','-v','error','-y','-i','t.wav','-af','highpass=f=70,acompressor=threshold=-22dB:ratio=3:attack=5:release=90:makeup=1.3','-ar','24000',f'v/{n}.wav'],check=True);D[n]=len(x)/sr
P=[[('c0',.02)],[('d0',.04)],[('c1',.04)],[('d1',.08)],[('c2',.12)],[('d2',.12)],[('d3',.3)],[('c3',.03)],[('d4',.25)],[('c4',.12)],[('m0',.1)],[('d5',.2),('m1',2.75)]]
T=[.05,.06,.08,.12,.2,.3,.05,.08,.1,.3,.1,.03]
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
