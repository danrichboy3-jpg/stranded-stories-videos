import soundfile as sf,numpy as np,json,subprocess
sr=24000;A={k:sf.read(k+'.wav',dtype='float32')[0] for k in'dc'}
W=dict(c0=('c',0,1.6),d0=('d',.03,1.52),c1=('c',2.82,4.12),d1=('d',3.7,5.7),c2=('c',5.0,6.8),d2=('d',7.55,8.75),c3=('c',7.82,9.55),d3=('d',10.85,13.15),c4=('c',10.65,13.25),d4=('d',14.9,17.7))
# d4: shorten the pause after "get..."
A['d']=np.concatenate([A['d'][:int(16.1*sr)],A['d'][int(16.42*sr):]]);W['d4']=('d',14.9,17.38)
D={}
for n,(f,s,e) in W.items():
    x=A[f][int(s*sr):int(e*sr)].copy();x[:200]*=np.linspace(0,1,200);x[-600:]*=np.linspace(1,0,600);x*=min(4,.12/np.sqrt((x[abs(x)>.02]**2).mean()));sf.write('t.wav',x,sr)
    subprocess.run(['ffmpeg','-v','error','-y','-i','t.wav','-af','highpass=f=70,acompressor=threshold=-22dB:ratio=3:attack=5:release=90:makeup=1.3','-ar','24000',f'v/{n}.wav'],check=True);D[n]=len(x)/sr
P=[[('c0',.02)],[('d0',.05)],[('c1',.05)],[('d1',.6)],1.25,[('c2',.15)],[('d2',.2)],[('c3',.5)],1.5,[('d3',.2)],[('c4',.12)],[('d4',.25)]]
T=[.05,.15,.05,.2,0,.12,.22,.08,0,.2,.08,2.55]
LEN=[];ST={};lua=[]
for i,(q,t) in enumerate(zip(P,T),1):
    if isinstance(q,float):LEN.append(q);continue
    n,o=q[0];y,_=sf.read(f'v/{n}.wav');ST[n]=(i,o);r=np.array([np.sqrt((y[j:j+1200]**2).mean()) for j in range(0,len(y),1200)]);r=np.clip(r/np.percentile(r,90),0,1)**.8;r[r<.13]=0
    LEN.append(round(o+D[n]+t,2));lua.append(f"[{i}]={{{o},{{{','.join(f'{v:.1f}'.rstrip('0').rstrip('.') or '0' for v in r)}}}}}")
acc=np.concatenate([[0],np.cumsum(LEN)])
json.dump(dict(acc=acc.round(2).tolist(),L={n:dict(t=round(float(acc[i-1]+o),3),d=round(D[n],2),s=i) for n,(i,o) in ST.items()},LEN=LEN),open('tl.json','w'))
open('tl.lua','w').write('local LEN={'+','.join(map(str,LEN))+'}\nlocal LN={'+','.join(lua)+'}\nlocal END=%.2f\n'%acc[-1]);print(open('tl.lua').read(),acc.round(2).tolist())
