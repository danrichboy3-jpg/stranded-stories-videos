import soundfile as sf,numpy as np,json,subprocess
sr=24000;A={k:sf.read(k+'.wav',dtype='float32')[0] for k in'dcr'}
J=lambda f,*s:np.concatenate([A[f][int(a*sr):int(b*sr)] for a,b in s])
W=dict(r0=J('r',(0,.62),(.92,2.2)),d0=J('d',(.03,.55),(.76,1.92)),r1=J('r',(3.47,4.82)),d1=J('d',(3.62,4.75)),r2=J('r',(5.97,7.66)),d2=J('d',(6.46,8.14),(8.14,8.9),(9.0,9.5),(9.86,10.82)),c0=J('c',(.03,1.26),(1.66,3.44)),r3=J('r',(8.69,10.5)),d3=J('d',(12.2,13.66)),r4=J('r',(11.65,12.34)),d4=J('d',(14.76,16.02)),r5=J('r',(13.46,13.86),(14.26,14.98)),r6=J('r',(15.27,15.76)))
LV={}
D={}
for n,x in W.items():
    x=x.copy();x[:200]*=np.linspace(0,1,200);x[-600:]*=np.linspace(1,0,600);x*=min(5,LV.get(n,.12)/np.sqrt((x[abs(x)>.01]**2).mean()));sf.write('t.wav',x,sr)
    subprocess.run(['ffmpeg','-v','error','-y','-i','t.wav','-af','highpass=f=70,acompressor=threshold=-22dB:ratio=3:attack=5:release=90:makeup=1.3','-ar','24000',f'v/{n}.wav'],check=True);D[n]=len(x)/sr
P=[[('r0',.02)],[('d0',.04)],[('r1',.05)],[('d1',.5)],[('r2',.05)],[('d2',.08)],[('c0',.12)],[('r3',.05)],[('d3',.1)],[('r4',.6)],[('d4',.8)],[('r5',.35),('r6',3.2)]]
T=[.05,.05,.12,.3,.1,.25,.12,.08,.1,.22,.15,.02]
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
