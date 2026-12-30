import soundfile as sf,numpy as np,json,subprocess,os
sr=24000;FAKE=not os.path.exists('d.wav')
A={k:(np.random.default_rng(1).standard_normal(sr*22).astype('float32')*.1*np.repeat(np.random.default_rng(2).random(22*8),sr//8)[:sr*22] if FAKE else sf.read(k+'.wav',dtype='float32')[0]) for k in'dc'}
J=lambda f,*s:np.concatenate([A[f][int(a*sr):int(b*sr)] for a,b in s])
W=dict(c0=J('c',(.02,2.0)),d0=J('d',(0,1.05),(1.32,2.6)),c1=J('c',(2.92,4.8)),d1=J('d',(3.76,4.8),(4.95,5.84)),c2=J('c',(5.87,7.6)),d2=J('d',(7.1,7.84),(8.06,8.72)),e2=J('d',(8.92,10.3)),c3=J('c',(8.72,9.2)),e3=J('c',(9.72,10.84)),m0=J('d',(11.37,14.4)),c4=J('c',(11.93,13.3)),d3=J('d',(15.42,15.84),(16.07,17.1)),c5=J('c',(14.27,15.84)),d4=J('d',(18.07,20.14)))
D={}
for n,x in W.items():
    x=x.copy();x[:200]*=np.linspace(0,1,200);x[-600:]*=np.linspace(1,0,600);x*=min(5,.12/np.sqrt((x[abs(x)>.01]**2).mean()));sf.write('t.wav',x,sr)
    subprocess.run(['ffmpeg','-v','error','-y','-i','t.wav','-af','highpass=f=70,acompressor=threshold=-22dB:ratio=3:attack=5:release=90:makeup=1.3','-ar','24000',f'v/{n}.wav'],check=True);D[n]=len(x)/sr
P=[[('c0',.02)],[('d0',.05)],[('c1',.04)],[('d1',.1)],[('c2',.04)],[('d2',.08)],[('e2',.04)],[('c3',.12),('e3',.78)],[('m0',.14)],[('c4',.04)],[('d3',.1)],[('c5',.02)],[('d4',.1)],1.7]
T=[.03,.06,.05,.36,.06,.04,.12,.06,.1,.06,.16,.06,.1,0]
LEN=[];ST={};lua=[]
for i,(q,t) in enumerate(zip(P,T),1):
    if isinstance(q,float):LEN.append(q);continue
    env=[]
    for n,o in q:
        y,_=sf.read(f'v/{n}.wav');ST[n]=(i,o);r=np.array([np.sqrt((y[j:j+1200]**2).mean()) for j in range(0,len(y),1200)]);r=np.clip(r/np.percentile(r,90),0,1)**.8;r[r<.13]=0
        k=round((o-q[0][1])/.05);env+=[0]*(k-len(env))+list(r)
    LEN.append(round(q[-1][1]+D[q[-1][0]]+t,2));lua.append(f"[{i}]={{{q[0][1]},\"{''.join('%x'%round(min(1,v)*10) for v in env)}\"}}")
acc=np.concatenate([[0],np.cumsum(LEN)])
json.dump(dict(acc=acc.round(2).tolist(),L={n:dict(t=round(float(acc[i-1]+o),3),d=round(D[n],2),s=i) for n,(i,o) in ST.items()},LEN=LEN),open('tl.json','w'))
open('tl.lua','w').write('local LEN={'+','.join(map(str,LEN))+'}\nlocal LN={'+','.join(lua)+'}\nlocal END=%.2f\n'%acc[-1]);print('FAKE' if FAKE else '',open('tl.lua').read(),acc.round(2).tolist())
