import soundfile as sf,numpy as np,json,subprocess
sr=24000;A={k:sf.read(k+'.wav',dtype='float32')[0] for k in'cd'}
W=dict(c0=('c',.02,1.8),d0=('d',.18,2.04),c1=('c',2.9,4.92),d1=('d',3.2,4.42),d2=('d',4.88,6.92),c2=('c',6.04,7.7),d4=('d',7.62,8.8),c3=('c',8.82,9.94),d5=('d',9.56,11.4),c4=('c',11.1,13.24),d6=('d',12.04,13.0),c5=('c',14.2,16.88),d7=('d',13.74,14.72),d8=('d',14.98,16.95))
D={}
for n,(f,s,e) in W.items():
    x=A[f][int(s*sr):int(e*sr)].copy();x[:200]*=np.linspace(0,1,200);x[-600:]*=np.linspace(1,0,600);sf.write('t.wav',x,sr)
    subprocess.run(['ffmpeg','-v','error','-y','-i','t.wav','-af','highpass=f=70,acompressor=threshold=-22dB:ratio=3:attack=5:release=90:makeup=1.3','-ar','24000',f'v/{n}.wav'],check=True);D[n]=len(x)/sr
P=[[('c0',.08)],[('d0',.05)],[('c1',.05)],[('d1',.08),('d2',1.5)],[('c2',.2)],[('d4',.45)],[('c3',.12)],1.9,[('d5',.25)],[('c4',.12)],[('d6',.3)],[('c5',.2)],[('d7',.85)],[('d8',.12)]]
T=[.05,.12,.05,.12,.15,.25,.15,0,.15,.15,.85,.9,.35,.55]
LEN=[];ST={};lua=[]
for i,(q,t) in enumerate(zip(P,T),1):
    if isinstance(q,float):LEN.append(q);continue
    env=[]
    for n,o in q:
        y,_=sf.read(f'v/{n}.wav');ST[n]=(i,o);r=np.array([np.sqrt((y[j:j+1200]**2).mean()) for j in range(0,len(y),1200)]);r=np.clip(r/np.percentile(r,90),0,1)**.8;r[r<.13]=0
        k=round((o-q[0][1])/.05);env+= [0]*(k-len(env))+list(r)
    LEN.append(round(q[-1][1]+D[q[-1][0]]+t,2))
    lua.append(f"[{i}]={{{q[0][1]},{{{','.join(f'{v:.1f}'.rstrip('0').rstrip('.') or '0' for v in env)}}}}}")
acc=np.concatenate([[0],np.cumsum(LEN)])
json.dump(dict(acc=acc.round(2).tolist(),L={n:dict(t=round(float(acc[i-1]+o),3),d=round(D[n],2),s=i) for n,(i,o) in ST.items()},LEN=LEN),open('tl.json','w'))
print('local LEN={'+','.join(map(str,LEN))+'}\nlocal LN={'+','.join(lua)+'}\nlocal END=%.2f'%acc[-1]);print(acc.round(2).tolist())
