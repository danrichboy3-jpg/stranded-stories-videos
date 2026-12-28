import soundfile as sf,numpy as np,json,subprocess
sr=24000;A={k:sf.read(k+'.wav',dtype='float32')[0] for k in'dc'}
J=lambda f,*s:np.concatenate([A[f][int(a*sr):int(b*sr)] for a,b in s])
W=dict(c0=J('c',(.1,.8),(1.02,2.5)),d0=J('d',(.06,1.32)),c1=J('c',(4.02,5.58)),d1=J('d',(2.92,3.72),(3.95,4.98),(5.22,6.38)),c2=J('c',(6.9,7.65)),d2=J('d',(7.4,9.2)),c3=J('c',(9.12,10.18)),d3=J('d',(10.15,10.95),(10.95,12.18)),c4=J('c',(11.16,12.55)),d4=J('d',(13.1,13.85)),c5=J('c',(13.81,15.6)),d5=J('d',(14.86,16.78)))
LV=dict(c2=.09,d5=.1)
D={}
for n,x in W.items():
    x=x.copy();x[:200]*=np.linspace(0,1,200);x[-600:]*=np.linspace(1,0,600);x*=min(5,LV.get(n,.12)/np.sqrt((x[abs(x)>.01]**2).mean()));sf.write('t.wav',x,sr)
    subprocess.run(['ffmpeg','-v','error','-y','-i','t.wav','-af','highpass=f=70,acompressor=threshold=-22dB:ratio=3:attack=5:release=90:makeup=1.3','-ar','24000',f'v/{n}.wav'],check=True);D[n]=len(x)/sr
P=[[('c0',.02)],[('d0',.08)],[('c1',.05)],[('d1',.3)],[('c2',.45)],[('d2',.2)],[('c3',.08)],[('d3',.12)],[('c4',.05)],1.9,[('d4',.55)],[('c5',.1)],[('d5',.4)]]
T=[.05,.15,.08,.1,.35,.08,.05,.15,.05,0,.2,.08,1.95]
LEN=[];ST={};lua=[]
for i,(q,t) in enumerate(zip(P,T),1):
    if isinstance(q,float):LEN.append(q);continue
    n,o=q[0];y,_=sf.read(f'v/{n}.wav');ST[n]=(i,o);r=np.array([np.sqrt((y[j:j+1200]**2).mean()) for j in range(0,len(y),1200)]);r=np.clip(r/np.percentile(r,90),0,1)**.8;r[r<.13]=0
    LEN.append(round(o+D[n]+t,2));lua.append(f"[{i}]={{{o},{{{','.join(f'{v:.1f}'.rstrip('0').rstrip('.') or '0' for v in r)}}}}}")
acc=np.concatenate([[0],np.cumsum(LEN)])
json.dump(dict(acc=acc.round(2).tolist(),L={n:dict(t=round(float(acc[i-1]+o),3),d=round(D[n],2),s=i) for n,(i,o) in ST.items()},LEN=LEN),open('tl.json','w'))
open('tl.lua','w').write('local LEN={'+','.join(map(str,LEN))+'}\nlocal LN={'+','.join(lua)+'}\nlocal END=%.2f\n'%acc[-1]);print(open('tl.lua').read(),acc.round(2).tolist())
