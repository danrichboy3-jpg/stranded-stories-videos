import json,subprocess,numpy as np,soundfile as sf
s=open('../town/mix.py').read();head=s[:s.index('S=lambda i,o=0')].replace('D=66.2','D=26.5').replace("for n,o in L.items():","for n,o in [q for q in L.items() if q[0][0]!='r']:").replace(".82 if n[0]=='n' else .87",".88")
exec(head);S=lambda i,o=0:a[i-1]+o
mus=s[s.index('# original music'):s.index('def cocky(')]+s[s.index('def tense('):s.index("sec(story,0,S(3)")]
def noise(d,lo,hi):return f(r.standard_normal(int(d*SR)),lo,hi)
def bell(p,d=3):t=T(d);return sum(np.sin(2*np.pi*p*q*t)*np.exp(-t*k)*w for q,k,w in((1,1.2,1),(2.0,1.8,.6),(2.4,2.2,.5),(3.0,3,.3)))
def choir(p,d):t=T(d);return sum(np.sin(2*np.pi*p*h*t+.25*np.sin(2*np.pi*5*t))*w for h,w in((1,1),(2,.5),(3,.35)))*np.minimum(1,t/.15)*np.minimum(1,(d-t)/.5)
def pad(ps,d):t=T(d);return sum(np.sin(2*np.pi*p*t+i)+.5*np.sin(2*np.pi*p*1.006*t) for i,p in enumerate(ps))*np.minimum(1,t/.4)*np.minimum(1,(d-t)/.4)/len(ps)
def hum(t0,d,g=.1,p=110):
    t=T(d);z=noise(d,1200,6000)[:len(t)];y=(np.sin(2*np.pi*p*t+3*np.sin(2*np.pi*31*t))+.6*np.sin(2*np.pi*p*2.02*t+2*np.sin(2*np.pi*23*t))+z*.6)*np.minimum(1,t*25)*np.minimum(1,(d-t)*14);put(x,t0,y,g)
def zap(d):t=T(d);return np.sign(np.sin(2*np.pi*97*t))*noise(d,900,8000)[:len(t)]*np.minimum(1,(d-t)*30)
def crackle(t0,t1,g=.2):
    for k in np.arange(t0,t1,.23):put(x,k+r.uniform(0,.09),zap(.09),g)
# fight 1-4
put(x,0,thud(1.0,44),1.2);put(x,0,nz(.5,200,6000,7),.4);hum(0,S(3)-.02,.10);crackle(.15,S(3),.16)
put(x,S(2)-.02,whoosh(.15),.3);put(x,S(3)-.02,whoosh(.15),.35);put(x,S(3),thud(.5,55),.7);hum(S(3),1.52,.10,98);crackle(S(3,.1),S(4),.15)
put(x,S(4)-.02,whoosh(.15),.3);hum(S(4),2.08,.10,124);put(x,S(4,.5),sweep(90,320,1.0)*np.minimum(1,T(1.0)*3),.14);put(x,S(4,1.5),thud(.7,50),.9);crackle(S(4,.1),S(5),.15)
# 5 receipt: silence gag, unroll, thump
put(x,S(5),sweep(400,90,.35)*np.exp(-T(.35)*4),.14);put(x,S(5,.15),nz(.1,1500,7000,30),.2)
for k in np.arange(.75,1.5,.045):put(x,S(5,k),nz(.05,1200,7000,60),.32*(1-.5*(k-.75)))
put(x,S(5,.75),sweep(700,220,.7)*np.sin(np.pi*T(.7)/.7),.07);put(x,S(5,1.52),ding(1319),.18);put(x,S(5,1.52),thud(.25,90),.5)
# 6 panic, cash
hum(S(6),1.4,.08,98);crackle(S(6,.05),S(6,1.35),.13);put(x,S(6,1.42),whoosh(.18),.45);put(x,S(6,1.6),nz(.12,2000,9000,25),.4);put(x,S(6,1.62),ding(2093),.22);put(x,S(6,1.70),ding(2637),.2)
# 7-8 lovely day, birds
for i,p in enumerate((523,659,784,1047,1319)):put(x,S(7)+i*.055,tone(p,.9,4),.13)
def bird(t0):
    for k in range(3):put(x,t0+k*.11,sweep(2600+k*150,3500,.07)*np.sin(np.pi*T(.07)/.07),.07)
for k in(.55,1.25):bird(S(7,k))
for k in(.35,1.35):bird(S(8,k))
put(x,S(8,.7),pop(900),.1)
# 9 turn
Z=S(9,.74);put(x,Z,thud(1.5,38),1.4);put(x,Z,nz(.8,100,5000,5),.5);put(x,Z,bell(82.4,1.2),.22);put(x,Z-.05,sweep(900,120,.3)*np.exp(-T(.3)*3),.15);crackle(Z+.1,S(10),.14)
# 10 blast, splat on the lens
put(x,S(10),thud(1.0,36),1.4);hum(S(10),.6,.24,82);put(x,S(10),nz(.8,100,6000,4),.5);put(x,S(10,.1),sweep(250,1100,.45)*(T(.45)/.45),.13)
put(x,S(10,.55),thud(.4,75),1.3);put(x,S(10,.55),nz(.12,300,3500,24),.8);put(x,S(10,.72),sweep(1500,700,.35)*np.sin(np.pi*T(.35)/.35),.05)
# 11-12 lab
put(x,S(11),thud(1.4,36),1.0);put(x,S(11),bell(82.4,3),.2);put(x,S(11),pad((55,82.4,116.5),6.7),.15)
R=S(11,2.05);put(x,R,thud(.9,42),1.2);put(x,R,ding(1046),.2);put(x,R,nz(.4,300,6000,8),.4);crackle(R+.03,R+.35,.2)
for k in np.arange(.3,6.3,.37):put(x,S(11,k+r.uniform(0,.2)),sweep(280+r.uniform(0,200),620,.06)*np.sin(np.pi*T(.06)/.06),.05)
U=S(12,2.1);put(x,U,sweep(110,440,1.0)*(T(1.0))**1.5,.10);put(x,U+1.0,thud(1.0,38),1.2)
for p in(110,130.8,164.8,220):put(x,U,choir(p,D-U),.04)
exec(mus)
sec(tense,0,S(3),1.1);sec(tense,S(3),S(4,2.05),1.15);sec(tense,S(6),S(6,1.4),1.0);sec(story,S(7,.25),S(9,.7),1.25)
e=np.convolve(abs(v),np.ones(4800)/4800,'same');M*=1-.55*np.minimum(1,e*9);x*=1-.5*np.minimum(1,e*9)
b=np.zeros(N)
def rd(p):y,sr=sf.read(p);return resample_poly(y/abs(y).max(),SR//1000,sr//1000)
put(b,L['r0']['t'],np.tanh(rd('v/r0.wav')*1.5),.95);w=b.copy()
for dl,g in((.11,.2),(.23,.13),(.37,.09)):n=int(dl*SR);w[n:]+=b[:-n]*g
o=np.tanh((v*1.2+w*1.15+x*.64+M*.7)*1.1);o[-2400:]*=np.linspace(1,0,2400);sf.write('mix.wav',np.stack([o,o],1)*.9,SR)
for n,q in L.items():
    i,j=int(q['t']*SR),int((q['t']+q['d'])*SR);V=(v+w)[i:j];F=(x*.64+M*.7)[i:j];print(n,round(20*np.log10(np.sqrt((V**2).mean())*1.2/np.sqrt((F**2).mean())),1),end=' ')
