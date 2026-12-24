import soundfile as sf,numpy as np,json,subprocess
sr=24000;A={k:sf.read(k+'.wav',dtype='float32')[0] for k in'dp'}
W=dict(d0=('d',.1,2.12),d1=('d',2.16,3.62),p0=('p',.08,2.42),d2=('d',4.22,5.5),d3=('d',6.5,9.98),p1=('p',3.92,6.3),d4=('d',10.74,13.35),p2=('p',7.3,9.35),p3=('p',10.38,13.2),p4=('p',13.22,15.12),d5=('d',14.1,17.78),p5=('p',16.36,19.0),d6=('d',18.84,20.42))
D={}
for n,(f,s,e) in W.items():
    x=A[f][int(s*sr):int(e*sr)].copy();x[:200]*=np.linspace(0,1,200);x[-600:]*=np.linspace(1,0,600);sf.write('t.wav',x,sr)
    subprocess.run(['ffmpeg','-v','error','-y','-i','t.wav','-af','highpass=f=70,acompressor=threshold=-22dB:ratio=3:attack=5:release=90:makeup=1.3','-ar','24000',f'v/{n}.wav'],check=True);D[n]=len(x)/sr
P=[[('d0',.12)],[('d1',.02)],[('p0',.08)],[('d2',.08)],1.6,1.2,[('d3',.0)],[('p1',.1)],[('d4',.1)],[('p2',.12)],[('p3',.1)],[('p4',.05)],[('d5',.05)],[('p5',.05)],[('d6',.35)]]
T=[.02,.06,.1,.2,0,0,.45,.15,.1,.1,.02,.2,.2,.1,1.35]
LEN=[];ST={};lua=[]
for i,(q,t) in enumerate(zip(P,T),1):
    if isinstance(q,float):LEN.append(q);continue
    n,o=q[0];y,_=sf.read(f'v/{n}.wav');ST[n]=(i,o);r=np.array([np.sqrt((y[j:j+1200]**2).mean()) for j in range(0,len(y),1200)]);r=np.clip(r/np.percentile(r,90),0,1)**.8;r[r<.13]=0
    LEN.append(round(o+D[n]+t,2));lua.append(f"[{i}]={{{o},{{{','.join(f'{v:.1f}'.rstrip('0').rstrip('.') or '0' for v in r)}}}}}")
acc=np.concatenate([[0],np.cumsum(LEN)])
json.dump(dict(acc=acc.round(2).tolist(),L={n:dict(t=round(float(acc[i-1]+o),3),d=round(D[n],2),s=i) for n,(i,o) in ST.items()},LEN=LEN),open('tl.json','w'))
open('tl.lua','w').write('local LEN={'+','.join(map(str,LEN))+'}\nlocal LN={'+','.join(lua)+'}\nlocal END=%.2f\n'%acc[-1]);print(open('tl.lua').read(),acc.round(2).tolist())
