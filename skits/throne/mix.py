import json,numpy as np,soundfile as sf
s=open('../town/mix.py').read();head=s[:s.index('S=lambda i,o=0')].replace('D=66.2','D=23.32').replace("for n,o in L.items():","for n,o in [q for q in L.items() if q[0][0]=='b']:").replace(".82 if n[0]=='n' else .87","1.6")
exec(head);S=lambda i,o=0:a[i-1]+o
def pad(ps,d):t=T(d);return sum(np.sin(2*np.pi*p*t+i)+.5*np.sin(2*np.pi*p*1.006*t)+.25*np.sin(4*np.pi*p*t) for i,p in enumerate(ps))*np.minimum(1,t/1.2)*np.minimum(1,(d-t)/.6)/len(ps)
def choir(p,d):t=T(d);return sum(np.sin(2*np.pi*p*h*t+.25*np.sin(2*np.pi*5*t))*w for h,w in((1,1),(2,.5),(3,.35),(4,.12)))*np.minimum(1,t/.25)*np.minimum(1,(d-t)/.8)
def bell(p,d=3):t=T(d);return sum(np.sin(2*np.pi*p*q*t)*np.exp(-t*k)*w for q,k,w in((1,1.2,1),(2.0,1.8,.6),(2.4,2.2,.5),(3.0,3,.3),(4.5,5,.2)))
# drone + wind
put(x,0,pad((55,82.4,110),13.6),.20);put(x,0,f(r.standard_normal(int(17*SR)),150,700)*(1+.5*np.sin(2*np.pi*.23*T(17))),.05)
put(x,.02,thud(1.2,40),1.0);put(x,.05,bell(110),.22);put(x,S(3),bell(130.8),.12)
# footsteps (sin(8t): one step each half cycle)
k=np.pi/16
while k<S(3):put(x,k,thud(.16,82),.5);put(x,k,nz(.06,700,3500,55),.22);k+=np.pi/8
k=S(4)+.15
while k<S(4)+1.55:put(x,k,thud(.16,82),.18);k+=np.pi/8
put(x,S(4)+2.05,thud(.4,60),.45)
# finger taps
for c in range(2):
    for j in range(4):put(x,S(3,.12+c*.7+j*.083),nz(.04,1200,5000,90),.4);put(x,S(3,.12+c*.7+j*.083),thud(.06,190),.25)
# build and reveal
put(x,S(5),pad((58.3,87.3,116.5),3.6),.12)
d=1.35;t=T(d);put(x,S(6,.05),f(r.standard_normal(len(t)),400,7000)*(t/d)**3,.35);put(x,S(6,.05),sweep(70,240,d)*(t/d)**2,.16)
R=S(6,1.4)-.02;put(x,R,thud(1.6,36),1.3);put(x,R,nz(1.6,60,2500,3),.7);put(x,R,bell(82.4),.3)
for p in(110,130.8,164.8,220):put(M:=x,R,choir(p,2.2),.05)
for i in range(16):put(x,R+.3+i*.42,sweep(260+i%5*60,620+i%5*70,.09)*np.sin(np.pi*T(.09)/.09),.07)
# TV static burst, all the TVs click on, title slam
put(x,R,f(r.standard_normal(int(.3*SR)),1500,9000)*np.minimum(1,(.3-T(.3))*8),.5);put(x,R,np.sign(np.sin(2*np.pi*60*T(1.7)))*np.exp(-T(1.7)*1.2),.04)
for i in range(18):put(x,S(7,.02+i*.02),nz(.03,1800,7000,90),.3);put(x,S(7,.02+i*.02),thud(.05,240),.2)
put(x,S(7),f(r.standard_normal(int(.4*SR)),1200,8000)*np.exp(-T(.4)*7),.35);put(x,S(7,.38),thud(1.3,36),1.3);put(x,S(7,.38),nz(1,60,2500,4),.6);put(x,S(7,.38),bell(82.4),.25)
for p in(110,130.8,164.8,220):put(x,S(7,.38),choir(p,1.4),.05)
put(x,S(8),pad((61.7,92.5,123.5),1.73),.16);put(x,S(8,.5),bell(155.6,2),.14)
# finale: thunder and choir under the laughs
put(x,S(9),pad((55,82.4,110),4.7),.2)
for o,g in((.15,1),(1.75,.8),(2.0,.5),(3.3,.9)):put(x,S(9,o),nz(1.6,40,1400,2.2),.55*g);put(x,S(9,o),thud(1,38),.8*g)
for k in range(8):put(x,S(9,.15+k*.5),thud(.3,48),.55)
for p in(220,261.6,329.6,440):put(x,S(9,.1),choir(p,4.4),.05)
put(x,S(9,4.25),thud(.5,34),1.2)
e=np.convolve(abs(v),np.ones(4800)/4800,'same');x*=1-.6*np.minimum(1,e*9)
# laughs: the boss gets a deeper copy underneath and TV grit; Chris stays clean
la=np.zeros(N)
def rd(n):
    y,sr=sf.read(f'v/{n}.wav');return resample_poly(y/abs(y).max(),SR//1000,sr//1000)
import subprocess
for n,g in(('r0',.7),('r1',1.0)):
    y=rd(n);subprocess.run(['ffmpeg','-v','error','-y','-i',f'v/{n}.wav','-af','asetrate=24000*0.70,aresample=24000,atempo=1.42857','low.wav'],check=True);z,_=sf.read('low.wav');z=resample_poly(z/abs(z).max(),SR//1000,24)
    put(la,L[n]['t'],np.tanh(y*2.6)*.75,g*.75);put(la,L[n]['t'],np.tanh(z*2.2)*.8,g*.8)
put(la,L['h1']['t'],np.tanh(rd('h1')*1.5),.72)
v=v+la
# hall echo on the whisper
w=v.copy()
for dl,g in((.11,.22),(.23,.15),(.37,.10),(.55,.06)):n=int(dl*SR);w[n:]+=v[:-n]*g
o=np.tanh((w*1.25+x*.62)*1.1);o[-7200:]*=np.linspace(1,0,7200);sf.write('mix.wav',np.stack([o,o],1)*.9,SR)
