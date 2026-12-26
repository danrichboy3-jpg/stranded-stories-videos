import json,subprocess,numpy as np,soundfile as sf
s=open('../town/mix.py').read();head=s[:s.index('S=lambda i,o=0')].replace('D=66.2','D=27.11').replace("for n,o in L.items():","for n,o in [q for q in L.items() if q[0][0]!='r']:").replace(".82 if n[0]=='n' else .87",".88")
exec(head);S=lambda i,o=0:a[i-1]+o
def pad(ps,d):t=T(d);return sum(np.sin(2*np.pi*p*t+i)+.5*np.sin(2*np.pi*p*1.006*t)+.25*np.sin(4*np.pi*p*t) for i,p in enumerate(ps))*np.minimum(1,t/.6)*np.minimum(1,(d-t)/.4)/len(ps)
def choir(p,d):t=T(d);return sum(np.sin(2*np.pi*p*h*t+.25*np.sin(2*np.pi*5*t))*w for h,w in((1,1),(2,.5),(3,.35),(4,.12)))*np.minimum(1,t/.15)*np.minimum(1,(d-t)/.5)
def bell(p,d=3):t=T(d);return sum(np.sin(2*np.pi*p*q*t)*np.exp(-t*k)*w for q,k,w in((1,1.2,1),(2.0,1.8,.6),(2.4,2.2,.5),(3.0,3,.3),(4.5,5,.2)))
def drum(t,g=1):put(x,t,thud(.3,62),.75*g);put(x,t,nz(.08,900,5000,45),.16*g)
def noise(d,lo,hi):return f(r.standard_normal(int(d*SR)),lo,hi)
# 1-2 push-up strain
put(x,.0,thud(.6,48),1.0);put(x,.35,sweep(140,90,.3),.12);put(x,.8,thud(.25,70),.5);put(x,S(2),whoosh(.16),.3);put(x,S(2,.62),pop(700),.3)
# 3 montage: drums, bonks, lifts
for k in range(9):drum(S(3,k*.267),1.1 if k%2==0 else .7)
for k in np.arange(.08,1.15,.21):put(x,S(3,k),thud(.07,330),.45);put(x,S(3,k),pop(420+500*k),.12)
put(x,S(3,1.2)-.05,whoosh(.18),.45)
for k in(1.3,1.98):put(x,S(3,k),sweep(170,340,.3)*np.sin(np.pi*T(.3)/.3),.12)
for i,p in enumerate((392,392,466,523,587,698,784)):put(x,S(3,i*.33),np.tanh(2*tone(p/2,.32,5)),.10)
put(x,S(4),whoosh(.18),.3);put(x,S(4,.62),bell(523,1.2),.10)
# 5 power up -> burst
d=1.6;t=T(d);put(x,S(5,.05),noise(d,200,5000)[:len(t)]*(t/d)**2,.5);put(x,S(5,.05),sweep(55,330,d)*(t/d)**1.4,.2);put(x,S(5,.05),np.sin(2*np.pi*38*t)*(t/d),.35)
for k in range(9):put(x,S(5,.35+k*.14),nz(.05,300,2500,60),.18+.02*k)
R=S(5,1.65)-.02;put(x,R,thud(1.8,38),1.5);put(x,R,nz(1.6,80,5000,3.2),.8);put(x,R,bell(196,2.4),.2);put(x,R,sweep(1800,300,.5)*np.exp(-T(.5)*5),.12)
for p in(261.6,329.6,392,523.2,659.3):put(x,R,choir(p,1.75),.055)
# 6 glow shimmer
for i in range(16):put(x,S(6,.05+i*.13),tone([1568,1976,2349,2637,3136][i%5],.5,7),.045)
put(x,S(6),pad((261.6,329.6,392),2.1),.07);put(x,S(6,.93),pop(800),.25)
# 7 beam, brainrot leaves, ta-da
put(x,S(7,.3),whoosh(.2),.4);b=2.02;t=T(b);put(x,S(7,.35),(np.sin(2*np.pi*220*t+3*np.sin(2*np.pi*31*t))+.6*np.sin(2*np.pi*440*t)+noise(b,1500,7000)[:len(t)]*.7)*np.minimum(1,t*20)*np.minimum(1,(b-t)*12),.13);put(x,S(7,.35),thud(.7,50),.9)
for i in range(9):put(x,S(7,1.4+i*.1),sweep(300+i*40,760+i*50,.08)*np.sin(np.pi*T(.08)/.08),.08)
put(x,S(7,2.35),ding(1568),.2);put(x,S(7,2.43),ding(2093),.2);put(x,S(7,2.51),ding(2637),.2);put(x,S(7,2.35),nz(.4,2000,9000,8),.25)
# 8 hero theme
put(x,S(8),thud(1.2,44),1.0)
for p in(146.8,220,293.7,370,440):put(x,S(8),choir(p,2.35),.045)
for k in(0,.6,1.2,1.5,1.8,2.1):drum(S(8,k),.9)
# 9 lab
put(x,S(9),thud(1.4,36),1.2);put(x,S(9),bell(82.4,3),.25);put(x,S(9),pad((55,82.4,116.5),8.1),.2)
def zap(d):t=T(d);return np.sign(np.sin(2*np.pi*97*t))*noise(d,900,8000)[:len(t)]*np.minimum(1,(d-t)*30)
for k in np.arange(.1,2.45,.27):put(x,S(9,k+r.uniform(-.06,.06)),zap(.13),.22)
for k in range(8):put(x,S(9,.4+k*.26),tone(700+k*70,.09,20),.10)
put(x,S(9,2.5),ding(1046),.2);put(x,S(9,2.5),thud(1,40),1.1);put(x,S(9,2.5),nz(.5,300,6000,7),.4)
# 10 one hundred lights
put(x,S(10),thud(.7,40),.7)
for k in range(10):o=1.2+k*.157;put(x,S(10,o),thud(.22,95+k*4),.75);put(x,S(10,o),nz(.07,1500,8000,40),.35);put(x,S(10,o),tone(180+k*22,.35,7),.12)
put(x,S(10,2.85),thud(1.6,32),1.5);put(x,S(10,2.85),nz(1.2,60,2500,3.5),.6)
for p in(110,130.8,164.8,220,311.1):put(x,S(10,1.25),choir(p,3.2),.05)
e=np.convolve(abs(v),np.ones(4800)/4800,'same');x*=1-.55*np.minimum(1,e*9)
# the boss: hall echo + a deeper laugh
b=np.zeros(N)
def rd(p):y,sr=sf.read(p);return resample_poly(y/abs(y).max(),SR//1000,sr//1000)
for n in('r0','r1'):put(b,L[n]['t'],np.tanh(rd(f'v/{n}.wav')*1.5),.95)
lf='../throne/v/r0.wav';y=rd(lf);subprocess.run(['ffmpeg','-v','error','-y','-i',lf,'-af','asetrate=24000*0.70,aresample=24000,atempo=1.42857','low.wav'],check=True);z=rd('low.wav')
lt=S(10,3.12);put(b,lt,np.tanh(y*2.6)*.75,.75);put(b,lt,np.tanh(z*2.2)*.8,.8)
w=b.copy()
for dl,g in((.11,.2),(.23,.13),(.37,.09),(.55,.05)):n=int(dl*SR);w[n:]+=b[:-n]*g
o=np.tanh((v*1.2+w*1.15+x*.62)*1.1);o[-4800:]*=np.linspace(1,0,4800);sf.write('mix.wav',np.stack([o,o],1)*.9,SR)
