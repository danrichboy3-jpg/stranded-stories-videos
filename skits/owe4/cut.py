import soundfile as sf,numpy as np,json,subprocess
sr=24000;A={k:sf.read(k+'.wav',dtype='float32')[0] for k in'dcr'}
W=dict(c0=('c',.08,2.32),d0=('d',.04,2.1),c1=('c',3.47,4.92),d1=('d',3.27,5.28),c2=('c',5.97,7.6),d2=('d',6.27,8.55),c3=('c',8.57,10.42),d3=('d',9.57,11.12),c4=('c',11.47,12.75),r0=('r',.12,2.9),d4=('d',13.12,14.95))
LV=dict(c3=.1,c4=.1,d3=.1,d4=.1,r0=.1)
D={}
for n,(f,s,e) in W.items():
    x=A[f][int(s*sr):int(e*sr)].copy();x[:200]*=np.linspace(0,1,200);x[-600:]*=np.linspace(1,0,600);x*=min(5,LV.get(n,.12)/np.sqrt((x[abs(x)>.01]**2).mean()));sf.write('t.wav',x,sr)
    subprocess.run(['ffmpeg','-v','error','-y','-i','t.wav','-af','highpass=f=70,acompressor=threshold=-22dB:ratio=3:attack=5:release=90:makeup=1.3','-ar','24000',f'v/{n}.wav'],check=True);D[n]=len(x)/sr
P=[[('c0',.02)],[('d0',.04)],[('c1',.04)],[('d1',.05)],[('c2',.12)],[('d2',.05)],[('c3',.3)],[('d3',.1)],[('c4',.35)],1.15,[('r0',.2)],[('d4',.2)]]
T=[.03,.04,.05,.06,.3,.15,.12,.3,.12,0,.2,1.55]
LEN=[];ST={};lua=[]
for i,(q,t) in enumerate(zip(P,T),1):
    if isinstance(q,float):LEN.append(q);continue
    n,o=q[0];y,_=sf.read(f'v/{n}.wav');ST[n]=(i,o);r=np.array([np.sqrt((y[j:j+1200]**2).mean()) for j in range(0,len(y),1200)]);r=np.clip(r/np.percentile(r,90),0,1)**.8;r[r<.13]=0
    LEN.append(round(o+D[n]+t,2));lua.append(f"[{i}]={{{o},{{{','.join(f'{v:.1f}'.rstrip('0').rstrip('.') or '0' for v in r)}}}}}")
acc=np.concatenate([[0],np.cumsum(LEN)])
json.dump(dict(acc=acc.round(2).tolist(),L={n:dict(t=round(float(acc[i-1]+o),3),d=round(D[n],2),s=i) for n,(i,o) in ST.items()},LEN=LEN),open('tl.json','w'))
open('tl.lua','w').write('local LEN={'+','.join(map(str,LEN))+'}\nlocal LN={'+','.join(lua)+'}\nlocal END=%.2f\n'%acc[-1]);print(open('tl.lua').read(),acc.round(2).tolist())
