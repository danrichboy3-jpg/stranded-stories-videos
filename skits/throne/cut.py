import soundfile as sf,numpy as np,json,subprocess
sr=24000;A={k:sf.read(k+'.wav',dtype='float32')[0] for k in'brh'}
W=dict(b0=('b',1.12,4.2),b1=('b',5.1,8.15),b2=('b',8.85,9.78),b3=('b',10.04,11.25),r0=('r',.1,1.28),r1=('r',5.3,9.28),h1=('h',2.72,6.2))
D={}
for n,(f,s,e) in W.items():
    x=A[f][int(s*sr):int(e*sr)].copy();x[:200]*=np.linspace(0,1,200);x[-600:]*=np.linspace(1,0,600);sf.write('t.wav',x,sr)
    subprocess.run(['ffmpeg','-v','error','-y','-i','t.wav','-af','highpass=f=70,acompressor=threshold=-22dB:ratio=3:attack=5:release=90:makeup=1.3','-ar','24000',f'v/{n}.wav'],check=True);D[n]=len(x)/sr
P=[2.2,1.4,1.2,[('b0',.35)],[('b1',.3)],[('b2',.25),('b3',1.4)],1.6,[('r0',.3)],[('r1',.12)]]
T=[0,0,0,.3,.25,.5,0,.25,.65]
LEN=[];ST={};lua=[]
for i,(q,t) in enumerate(zip(P,T),1):
    if isinstance(q,float):LEN.append(q);continue
    env=[]
    for n,o in q:
        y,_=sf.read(f'v/{n}.wav');ST[n]=(i,o);r=np.array([np.sqrt((y[j:j+1200]**2).mean()) for j in range(0,len(y),1200)]);r=np.clip(r/np.percentile(r,90),0,1)**.8;r[r<.13]=0
        k=round((o-q[0][1])/.05);env+= [0]*(k-len(env))+list(r)
    LEN.append(round(q[-1][1]+D[q[-1][0]]+t,2))
    lua.append(f"[{i}]={{{q[0][1]},{{{','.join(f'{v:.1f}'.rstrip('0').rstrip('.') or '0' for v in env)}}}}}")
y,_=sf.read('v/h1.wav');HO=.75;r=np.array([np.sqrt((y[j:j+1200]**2).mean()) for j in range(0,len(y),1200)]);r=np.clip(r/np.percentile(r,90),0,1)**.8;r[r<.13]=0;ST['h1']=(9,HO)
print('local LC={%s,{%s}}'%(HO,','.join(f'{v:.1f}' for v in r)))
acc=np.concatenate([[0],np.cumsum(LEN)])
json.dump(dict(acc=acc.round(2).tolist(),L={n:dict(t=round(float(acc[i-1]+o),3),d=round(D[n],2),s=i) for n,(i,o) in ST.items()},LEN=LEN),open('tl.json','w'))
print('local LEN={'+','.join(map(str,LEN))+'}\nlocal LN={'+','.join(lua)+'}\nlocal END=%.2f'%acc[-1]);print(acc.round(2).tolist())
