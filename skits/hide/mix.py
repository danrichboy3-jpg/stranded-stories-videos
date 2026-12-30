import json,subprocess,numpy as np,soundfile as sf
s=open('../town/mix.py').read();head=s[:s.index('S=lambda i,o=0')].replace('D=66.2','D=27.30').replace(".82 if n[0]=='n' else .87",".88")
exec(head);S=lambda i,o=0:a[i-1]+o
mus=s[s.index('# original music'):s.index('def cocky(')]+s[s.index('def tense('):s.index("sec(story,0,S(3)")]
def noise(d,lo,hi):return f(r.standard_normal(int(d*SR)),lo,hi)
def pad(ps,d):t=T(d);return sum(np.sin(2*np.pi*p*t+i)+.5*np.sin(2*np.pi*p*1.006*t) for i,p in enumerate(ps))*np.minimum(1,t/.25)*np.minimum(1,(d-t)/.4)/len(ps)
def snare(g=1):return nz(.13,900,8000,32)*g+thud(.13,170)*.5*g
def march(t0,t1,g):  # original snare cadence
    st=60/116/4;k=0;t=t0;P=[1,0,.35,.35,.8,0,.35,0,1,0,.35,.35,.8,.35,.6,.35]
    while t<t1-.04:
        q=P[k%16]
        if q:put(M,t,snare(),.16*g*q)
        if k%8==0:put(M,t,thud(.25,62),.4*g)
        t+=st;k+=1
def duck(t0,g=.12):
    for i,k in enumerate((0,.15)):d=.1;t=T(d);y=np.sign(np.sin(2*np.pi*(430-50*i-600*t)*t))*np.sin(np.pi*t/d);put(x,t0+k,f(y,500,3500),g)
def rustle(t0,d,g=.25):put(x,t0,noise(d,2200,9000)*np.sin(np.pi*T(d)/d)[:int(d*SR)]*(.5+.5*np.sin(2*np.pi*17*T(d))),g)
def beep(t0,g=.1):put(x,t0,tone(1750,.07,14),g)
def crackle(t0,d,g):
    put(x,t0,noise(d,120,900)*np.minimum(1,T(d)*20)*np.minimum(1,(d-T(d))*20),g*.35)
    for k in range(int(d*16)):put(x,t0+r.uniform(0,d-.05),nz(.03,900,6000,90),g*r.uniform(.3,1))
def bell(p,d=3):t=T(d);return sum(np.sin(2*np.pi*p*q*t)*np.exp(-t*k)*w for q,k,w in((1,1.2,1),(2.0,1.8,.6),(2.4,2.2,.5),(3.0,3,.3)))
def choir(p,d):t=T(d);return sum(np.sin(2*np.pi*p*h*t+.25*np.sin(2*np.pi*5*t))*w for h,w in((1,1),(2,.5),(3,.35)))*np.minimum(1,t/.15)*np.minimum(1,(d-t)/.5)
def pad2(ps,d):t=T(d);return sum(np.sin(2*np.pi*p*t+i)+.5*np.sin(2*np.pi*p*1.006*t) for i,p in enumerate(ps))*np.minimum(1,t/.4)*np.minimum(1,(d-t)/.4)/len(ps)
def hum(t0,d,g=.1,p=110):
    t=T(d);z=noise(d,1200,6000)[:len(t)];y=(np.sin(2*np.pi*p*t+3*np.sin(2*np.pi*31*t))+.6*np.sin(2*np.pi*p*2.02*t+2*np.sin(2*np.pi*23*t))+z*.6)*np.minimum(1,t*25)*np.minimum(1,(d-t)*14);put(x,t0,y,g)
def zap(d):t=T(d);return np.sign(np.sin(2*np.pi*97*t))*noise(d,900,8000)[:len(t)]*np.minimum(1,(d-t)*30)
def crackle(t0,t1,g=.2):
    for k in np.arange(t0,t1,.23):put(x,k+r.uniform(0,.09),zap(.09),g)
def boom(t0,g=.8):put(x,t0,thud(.6,46),g)
def creak(t0,g=.06):put(x,t0,sweep(300,520,.22)*np.sin(np.pi*T(.22)/.22)*(1+.6*np.sign(np.sin(2*np.pi*38*T(.22)))),g)
def beepup(ps,t0,g=.1,st=.07):
    for i,p in enumerate(ps):put(x,t0+i*st,tone(p,.4,8),g)
def chirp(t0,g=.06,p=2900):
    for i,k in enumerate((0,.09,.2)):d=.07;put(x,t0+k,sweep(p+i*180,p*1.35+i*180,d)*np.sin(np.pi*T(d)/d),g)
def snore(t0,g=.1,d=.9):put(x,t0,noise(d,90,700)*(.55+.45*np.sin(2*np.pi*27*T(d)))*np.sin(np.pi*T(d)/d)**1.5,g)
def carby(t0,d=.8,g=.08):put(x,t0,(sweep(520,210,d)+noise(d,400,2500)*.5)*np.sin(np.pi*T(d)/d),g)
def buzz(t0,d,g=.03):t=T(d);put(x,t0,(np.sin(2*np.pi*120*t)+.5*np.sign(np.sin(2*np.pi*120*t)))*np.minimum(1,t*30)*np.minimum(1,(d-t)*30),g)
def click(t0,g=.4):put(x,t0,nz(.03,1800,7000,90),g);put(x,t0+.05,nz(.02,2500,8000,120),g*.6)
for i in(1,2,4,6):buzz(S(i),a[i]-a[i-1],.02)
# 1 screaming at a lamp
boom(0,.8);put(x,0,nz(.12,900,5000,28),.3);put(x,.0,sweep(120,60,.5)*np.exp(-T(.5)*4),.3)
put(x,S(2)-.03,whoosh(.15),.35);put(x,S(2,.03),ding(1568),.12);put(x,S(2,.5),pop(560),.2)
put(x,S(3)-.03,whoosh(.15),.35);boom(S(3,.05),.8);crackle(S(3),S(4),.10)
put(x,S(4)-.03,whoosh(.15),.3);put(x,S(4,1.05),pop(480),.2);put(x,S(4,1.75),pop(620),.18)
# 5 chain
put(x,S(5)-.03,whoosh(.15),.3);click(S(5,1.1),.6);put(x,S(5,1.12),sweep(500,180,.25)*np.exp(-T(.25)*6),.1)
put(x,S(6)-.03,whoosh(.15),.35);click(S(6,.02),.45);put(x,S(6,.05),ding(1175),.08)
for k in np.arange(.1,2.2,.37):put(x,S(6,k),whoosh(.09),.12)
# 7 the rules
put(x,S(7)-.03,whoosh(.15),.3);put(x,S(7,.05),thud(.2,110),.5);put(x,S(7,.05),nz(.15,1200,6000,25),.2)
# 8 counting, tiptoe
for i,k in enumerate(np.arange(.12,2.05,.2)):put(x,S(8,k),tone(392*(1.122 if i%2 else 1),.2,14),.15)
put(x,S(9)-.02,whoosh(.15),.4);creak(S(9,.0),.09);put(x,S(9,.03),thud(.25,90),.6)
put(x,S(10),pop(700),.3);beepup((659,784,988),S(10,.02),.07)
# 11 dark closet
put(x,S(11),thud(.4,58),1.0);put(x,S(11),nz(.06,600,5000,50),.5);put(x,S(11,.03),sweep(260,60,.5)*np.exp(-T(.5)*4),.12)
put(x,S(11,.76),pop(640),.24);put(x,S(11,1.17),pop(700),.2)
q,_=sf.read('../pop/pop.wav');q=q if q.ndim==1 else q.mean(1);put(x,S(11,.25),q,.4)
# 12 light on: pigeon
click(S(12,0),.5);boom(S(12,.02),.9);put(x,S(12,.02),tone(196,.5,7),.08);put(x,S(12,.04),tone(185,.5,7),.08)
put(x,S(13)-.03,whoosh(.15),.4)
put(x,S(14)-.02,whoosh(.15),.3);put(x,S(14,.02),noise(.3,500,5000)*np.exp(-T(.3)*9),.3)
for k in(1.55,1.72):put(x,S(14,k),thud(.16,85),.7)
exec(mus)
sec(tense,.03,S(2)-.03,1.05);sec(sneaky,S(2),S(3)-.03,1.15);sec(tense,S(3),S(4)-.05,1.1);sec(sneaky,S(4),S(7)-.05,1.1);sec(story,S(7),S(8)-.05,.9)
sec(sneaky,S(8),S(9)-.03,1.2);sec(story,S(10),S(11)-.05,1.1);sec(sneaky,S(11),S(12)-.04,1.15);sec(tense,S(12),D,.6)
e=np.convolve(abs(v),np.ones(4800)/4800,'same');M*=1-.6*np.minimum(1,e*9);x*=1-.5*np.minimum(1,e*9)
o=np.tanh((v*1.2+x*.68+M*.7)*1.1);o[-480:]*=np.linspace(1,0,480);sf.write('mix.wav',np.stack([o,o],1)*.9,SR)
for n,q in L.items():
    i,j=int(q['t']*SR),int((q['t']+q['d'])*SR);V=v[i:j];F=(x*.68+M*.7)[i:j];print(n,round(20*np.log10(np.sqrt((V**2).mean())*1.2/np.sqrt((F**2).mean())),1),end=' ')
