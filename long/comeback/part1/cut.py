# Part 1 timeline: S = shots (scene, name, [(line, lead)], tail) ; a shot without lines is just a length
import soundfile as sf,numpy as np,json,subprocess
sr=24000;SRC=dict(d='drich1',e='drich2',n='narr',s='sterling',c='chris',i='nia',a='ann',b='bully');A={k:sf.read(v+'.wav',dtype='float32')[0] for k,v in SRC.items()}
W=dict(n0=[(.25,3.9)],n1a=[(5.5,6.76)],n1b=[(6.76,8.6)],d0=[(.05,1.92)],n2a=[(9.62,12.66)],n2b=[(13.07,15.42)],n2c=[(15.62,17.86)],c0=[(.26,2.16)],d1=[(3.22,4.8)],c1=[(3.3,4.66)],
n3a=[(19.13,22.7)],n3b=[(23.04,24.3)],d2=[(5.94,8.18),(8.34,11.42)],i0=[(.1,1.98)],d3=[(12.26,16.94)],a0=[(.1,2.26)],a1=[(3.68,6.54)],c2=[(5.7,7.9)],a2=[(7.78,10.34)],s0=[(.1,4.82)],a3=[(11.62,12.4)],a4=[(13.78,15.9)],b1=[(3.36,6.72)],
d4=[(17.8,18.92)],c3=[(8.9,10.38)],d5=[(19.7,25.44)],s1=[(6.02,7.64)],d6=[(26.34,28.8)],s6=[(25.44,27.4)],s2=[(9.22,12.66)],b0=[(.1,1.74)],d7=[(30.1,31.46)],d8=[(32.24,33.88)],d9=[(35.38,36.8)],b2=[(7.62,9.6)],c4=[(11.46,14.26)],d10=[(37.78,39.3)],c5=[(15.38,17.12)],
e0=[(.18,2.76)],i1=[(3.45,3.9),(4.1,5.74)],e1=[(3.86,6.78)],i2=[(6.74,9.66)],e2=[(7.86,9.3)],i3=[(10.66,15.54)],i4=[(15.55,17.44)],s3=[(13.84,16.84)],e3=[(10.26,10.98)],s4=[(17.86,19.02)],e4=[(12.2,16.5)],c6=[(17.86,20.44)],s5=[(20.48,22.14)],n4=[(25.62,28.26)],c7=[(21.14,23.02)],c8=[(23.84,25.22)],e5=[(17.6,19.72)])
S=[(1,'knights',[('n0',2.6)],1.2),(1,'fist',3.2),(1,'back',[('n1a',.5)],.15),(1,'fork',[('n1b',.15),('d0',3.1)],.6),(1,'title',3.6),
(2,'wide',[('n2a',.6)],.5),(2,'sky',[('n2b',.3)],.6),(2,'under',[('n2c',.2)],1.5),(2,'spoon',[('c0',.4)],.3),(2,'charity',[('d1',.3)],.4),(2,'soup',[('c1',.5)],.9),(2,'medal',[('n3a',.5)],.4),(2,'half',[('n3b',.4)],1.0),(2,'birthdays',[('d2',.3)],.7),(2,'nia',[('i0',1.6)],.6),(2,'under_us',[('d3',.4)],1.3),
(3,'plaza',[('a0',2.4)],.3),(3,'chris12',[('a1',1.3)],.2),(3,'huh',[('c2',.25)],.4),(3,'sterling',[('a2',2.4)],.6),(3,'please',[('s0',.4)],.5),(3,'walk',4.4),(3,'slap',3.6),(3,'zero',[('a3',.9),('a4',2.6)],.4),(3,'laugh',[('b1',.2)],.5),(3,'sideways',[('d4',.6)],.2),(3,'still',[('c3',.7)],.7),(3,'broken',[('d5',.2)],.5),(3,'whatdo',[('s1',.4)],.3),(3,'hitme',[('d6',.4)],1.7),(3,'laugh2',[('s6',.05)],.7),(3,'losing',[('s2',.3)],.9),
(4,'mud',[('b0',.5)],1.2),(4,'tickled',[('d7',.7)],.4),(4,'tomato',3.0),(4,'massage',[('d8',1.8)],.4),(4,'shop',2.8),(4,'fence',[('d9',3.4)],.5),(4,'whyup',[('b2',.3)],.5),(4,'night',[('c4',1.6)],.7),(4,'believe',[('d10',.4)],.8),(4,'getshit',[('c5',.3)],1.2),(4,'glow',3.6),
(5,'rain',4.6),(5,'expensive',[('e0',.4)],.5),(5,'cant',[('i1',.6)],1.0),(5,'umbrella',3.0),(5,'horse',[('e1',.2)],.4),(5,'house',[('i2',.2)],.4),(5,'bigbox',[('e2',.5)],1.0),(5,'waited',[('i3',.4)],.3),(5,'azero',[('i4',.3)],1.1),(5,'drop',4.6),(5,'rust',[('s3',.3)],1.3),
(6,'bridge',4.4),(6,'hitme2',[('e3',.6)],.6),(6,'excuse',[('s4',.2)],.4),(6,'best',[('e4',.4)],.6),(6,'dont',[('c6',.1)],.2),(6,'charge',4.4),(6,'plant',2.4),(6,'goodbye',[('s5',.3)],.3),(6,'blast',3.6),(6,'fall',5.0),(6,'nobody',[('n4',1.4)],1.4),
(7,'junk',[('c7',2.0)],.8),(7,'scanner',4.6),(7,'eyes',2.6),(7,'beam',4.6),(7,'teacup',2.8),(7,'what',[('c8',.4)],.5),(7,'again',[('e5',1.0)],1.3),(7,'end',4.0)]
D={}
for n,g in W.items():
    x=np.concatenate([A[n[0]][int(a*sr):int(b*sr)] for a,b in g]).copy();x[:200]*=np.linspace(0,1,200);x[-600:]*=np.linspace(1,0,600);x*=min(6,.12/np.sqrt((x[abs(x)>.01]**2).mean()));sf.write('t.wav',x,sr)
    subprocess.run(['ffmpeg','-v','error','-y','-i','t.wav','-af','highpass=f=70,acompressor=threshold=-22dB:ratio=3:attack=5:release=90:makeup=1.3','-ar','24000',f'v/{n}.wav'],check=True);D[n]=len(x)/sr
LEN=[];ST={};lua=[]
for k,q in enumerate(S,1):
    if len(q)==3:LEN.append(q[2]);continue
    env=[];o0=q[2][0][1]
    for n,o in q[2]:
        y,_=sf.read(f'v/{n}.wav');ST[n]=(k,o);r=np.array([np.sqrt((y[j:j+1200]**2).mean()) for j in range(0,len(y),1200)]);r=np.clip(r/np.percentile(r,90),0,1)**.8;r[r<.13]=0
        z=round((o-o0)/.05);env+=[0]*(z-len(env))+list(r)
    LEN.append(round(q[2][-1][1]+D[q[2][-1][0]]+q[3],2));lua.append(f"[{k}]={{{o0},\"{''.join('%x'%round(v*10) for v in env)}\"}}")
acc=np.concatenate([[0],np.cumsum(LEN)])
json.dump(dict(acc=acc.round(2).tolist(),names=[f"{q[0]}{q[1]}" for q in S],L={n:dict(t=round(float(acc[i-1]+o),3),d=round(D[n],2),s=i) for n,(i,o) in ST.items()},LEN=LEN),open('tl.json','w'))
names='{'+','.join(f'"{q[1]}"' for q in S)+'}'
open('tl.lua','w').write('local LEN={'+','.join(f'{v:g}' for v in LEN)+'}\nlocal NM='+names+'\nlocal LN={'+','.join(lua)+'}\nlocal END=%.2f\n'%acc[-1])
print(open('tl.lua').read())
c=0
for k in range(1,8):
    i=[j for j,q in enumerate(S) if q[0]==k];print('scene',k,round(acc[i[0]],2),'-',round(acc[i[-1]+1],2),'len',round(acc[i[-1]+1]-acc[i[0]],2),'shots',i[0]+1,i[-1]+1)
