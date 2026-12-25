import soundfile as sf,numpy as np,json,subprocess
sr=24000;A={k:sf.read(k+'.wav',dtype='float32')[0] for k in'dm'}
W=dict(d0=('d',.1,2.32),m0=('m',.1,2.42),d1=('d',3.84,5.86),m1=('m',3.5,4.62),d2=('d',7.12,9.28),d3=('d',10.26,11.96),d4=('d',13.52,15.86),d5=('d',16.66,17.62),m2=('m',7.0,8.72))
D={}
for n,(f,s,e) in W.items():
    x=A[f][int(s*sr):int(e*sr)].copy();x[:200]*=np.linspace(0,1,200);x[-600:]*=np.linspace(1,0,600);sf.write('t.wav',x,sr)
    subprocess.run(['ffmpeg','-v','error','-y','-i','t.wav','-af','highpass=f=70,acompressor=threshold=-22dB:ratio=3:attack=5:release=90:makeup=1.3','-ar','24000',f'v/{n}.wav'],check=True);D[n]=len(x)/sr
P=[[('d0',.05)],[('m0',.08)],[('d1',.1)],[('m1',.06)],[('d2',.12)],1.45,[('d3',.35)],[('d4',.2)],[('d5',.32)],[('m2',.55)]]
T=[.04,.08,.1,.1,.1,0,.2,.15,.15,2.75]
LEN=[];ST={};lua=[]
for i,(q,t) in enumerate(zip(P,T),1):
    if isinstance(q,float):LEN.append(q);continue
    n,o=q[0];y,_=sf.read(f'v/{n}.wav');ST[n]=(i,o);r=np.array([np.sqrt((y[j:j+1200]**2).mean()) for j in range(0,len(y),1200)]);r=np.clip(r/np.percentile(r,90),0,1)**.8;r[r<.13]=0
    LEN.append(round(o+D[n]+t,2));lua.append(f"[{i}]={{{o},{{{','.join(f'{v:.1f}'.rstrip('0').rstrip('.') or '0' for v in r)}}}}}")
acc=np.concatenate([[0],np.cumsum(LEN)])
json.dump(dict(acc=acc.round(2).tolist(),L={n:dict(t=round(float(acc[i-1]+o),3),d=round(D[n],2),s=i) for n,(i,o) in ST.items()},LEN=LEN),open('tl.json','w'))
open('tl.lua','w').write('local LEN={'+','.join(map(str,LEN))+'}\nlocal LN={'+','.join(lua)+'}\nlocal END=%.2f\n'%acc[-1]);print(open('tl.lua').read(),acc.round(2).tolist())
