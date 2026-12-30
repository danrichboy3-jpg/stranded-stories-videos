import json,subprocess,numpy as np,soundfile as sf
s=open('../town/mix.py').read();head=s[:s.index('S=lambda i,o=0')].replace('D=66.2','D=25.12').replace(".82 if n[0]=='n' else .87",".88")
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
# 1 asleep, bird, old Chris
boom(0,.7);put(x,0,pop(420),.35);chirp(.35);snore(.75,.12);chirp(1.45)
put(x,S(2)-.03,whoosh(.15),.35);put(x,S(2,.02),pop(520),.3);chirp(S(2,1.7),.05)
# 3 grandkids
put(x,S(3)-.03,whoosh(.15),.35);beepup((523,659,784),S(3,.02),.07)
for k in(.25,.6,.95,1.3):put(x,S(3,k),pop(560+k*140),.14)
put(x,S(4)-.03,whoosh(.15),.3);chirp(S(4,1.95),.05)
# 5-6 the future
put(x,S(5)-.03,whoosh(.18),.4);carby(S(5,.05),.7);carby(S(5,.6),.6,.06)
boom(S(6),.9);put(x,S(6,.02),tone(196,.6,5),.12);put(x,S(6,.04),tone(185,.6,5),.12);carby(S(6,.0),.9,.09);chirp(S(6,1.45),.06,2600)
# 7-8 tickets, popcorn
put(x,S(7)-.03,whoosh(.15),.35);put(x,S(7,.05),noise(.25,2200,9000)*np.exp(-T(.25)*9),.14)
put(x,S(8)-.03,whoosh(.15),.3)
for k in(.1,.24,.36):put(x,S(8,k),nz(.05,900,5000,60),.3)
put(x,S(8,2.0),tone(1568,.5,6),.06)
put(x,S(9)-.03,whoosh(.15),.35)
# 10 falls asleep
for i,p in enumerate((784,659,523,392)):put(x,S(10,2.45+i*.15),tone(p,.6,5),.06)
snore(S(10,2.75),.08,.5)
# 11 no
boom(S(11),1.2);put(x,S(11),sweep(300,70,1.2)*np.exp(-T(1.2)*2),.2)
# 12 five minutes later
put(x,S(12),bell(262,1.6),.10);chirp(S(12,.3));chirp(S(12,.75),.05,2400);snore(S(12,.5),.11);chirp(S(12,1.9),.05,3200);snore(S(12,1.75),.09)
q,_=sf.read('../pop/pop.wav');q=q if q.ndim==1 else q.mean(1);put(x,S(12,1.35),q,.5)
put(x,S(12,2.52),noise(.5,500,4000)*(T(.5)/.5)**2,.2)
exec(mus)
sec(sneaky,.05,S(3)-.03,1.15);sec(story,S(3),S(4)-.05,1.1);sec(sneaky,S(4),S(5)-.05,1.1);sec(tense,S(5),S(6,1.6),1.0);sec(sneaky,S(7),S(9)-.05,1.1)
sec(sneaky,S(9),S(10,2.4),1.0);sec(tense,S(11),S(12)-.05,1.2);sec(story,S(12,.05),D,1.1)
e=np.convolve(abs(v),np.ones(4800)/4800,'same');M*=1-.6*np.minimum(1,e*9);x*=1-.5*np.minimum(1,e*9)
o=np.tanh((v*1.2+x*.68+M*.7)*1.1);o[-480:]*=np.linspace(1,0,480);sf.write('mix.wav',np.stack([o,o],1)*.9,SR)
for n,q in L.items():
    i,j=int(q['t']*SR),int((q['t']+q['d'])*SR);V=v[i:j];F=(x*.68+M*.7)[i:j];print(n,round(20*np.log10(np.sqrt((V**2).mean())*1.2/np.sqrt((F**2).mean())),1),end=' ')
