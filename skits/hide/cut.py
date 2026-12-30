import soundfile as sf,numpy as np,json,subprocess
sr=24000;A={k:sf.read(k+'.wav',dtype='float32')[0] for k in'dcrp'}
def J(k,*s):  # each piece levelled on its own: the Rot Father mumbles some of them
    o=[]
    for a,b in s:
        x=A[k][int(a*sr):int(b*sr)].copy();x*=min(7,.12/np.sqrt((x[abs(x)>.006]**2).mean()));x[:120]*=np.linspace(0,1,120);x[-240:]*=np.linspace(1,0,240);o.append(x)
    return np.concatenate(o)
W=dict(r0=J('r',(.09,1.56)),d0=J('d',(0,1.14)),r1=J('r',(3.0,5.28)),d1=J('d',(2.62,3.72),(3.92,5.26)),c0=J('c',(.14,.92),(1.12,2.36)),d2=J('d',(6.17,7.08),(7.22,8.64)),r2=J('r',(6.33,7.42),(8.0,8.7),(9.25,10.14)),r3=J('r',(11.38,12.06),(12.66,13.36),(14.04,14.9)),d3=J('d',(9.42,10.14)),r4=J('r',(15.88,16.4)),d4=J('d',(10.98,13.5)),p0=J('p',(.08,1.9)),d5=J('d',(14.38,15.6)),p1=J('p',(2.66,3.52),(3.68,4.44)))
LV={}
D={}
for n,x in W.items():
    x=x.copy();x[:200]*=np.linspace(0,1,200);x[-600:]*=np.linspace(1,0,600);x*=min(5,LV.get(n,.12)/np.sqrt((x[abs(x)>.01]**2).mean()));sf.write('t.wav',x,sr)
    subprocess.run(['ffmpeg','-v','error','-y','-i','t.wav','-af','highpass=f=70,acompressor=threshold=-22dB:ratio=3:attack=5:release=90:makeup=1.3','-ar','24000',f'v/{n}.wav'],check=True);D[n]=len(x)/sr
P=[[('r0',.02)],[('d0',.04)],[('r1',.04)],[('d1',.06)],[('c0',.08)],[('d2',.05)],[('r2',.05)],[('r3',.1)],[('d3',.1)],[('r4',.08)],[('d4',.12)],[('p0',.2)],[('d5',.05)],[('p1',.18)]]
T=[.03,.05,.06,.1,.1,.08,.08,.02,.1,.12,.12,.08,.05,.12]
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
