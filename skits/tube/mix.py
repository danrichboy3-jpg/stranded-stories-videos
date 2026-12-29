import json,subprocess,numpy as np,soundfile as sf
s=open('../town/mix.py').read();head=s[:s.index('S=lambda i,o=0')].replace('D=66.2','D=27.54').replace(".82 if n[0]=='n' else .87",".88")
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
hum(0,S(3)-.02,.022,82);hum(S(4),a[4]-a[3],.02,82)
for k in np.arange(.2,27,.41):put(x,k+r.uniform(0,.2),sweep(280+r.uniform(0,200),620,.06)*np.sin(np.pi*T(.06)/.06),.035)
# 1 lid + moth
boom(0,.9);put(x,0,pop(420),.4);put(x,.02,nz(.12,900,5000,28),.3)
def moth(t0,d,g=.05):put(x,t0,f(r.standard_normal(int(d*SR)),500,3000)*(.5+.5*np.sin(2*np.pi*42*T(d)))*np.sin(np.pi*T(d)/d),g)
moth(.2,1.7,.1);put(x,S(2)-.03,whoosh(.15),.35)
for k in(.1,.7,1.15):put(x,S(2,k),pop(500+k*90),.13)
put(x,S(3)-.02,whoosh(.15),.35);put(x,S(3,.06),nz(.08,1800,7000,40),.4);put(x,S(3,.1),ding(1175),.13)
# 4 thinking: clock ticks, moth leaves
for k in(.02,.24):put(x,S(4,k),nz(.03,2500,7000,90),.35)
moth(S(4,.05),1.7,.12);put(x,S(4,1.62),tone(988,.3,12),.06)
# 5 lever
put(x,S(5)-.02,whoosh(.15),.35);put(x,S(5,.36),sweep(180,90,.25),.12);put(x,S(5,.6),thud(.6,48),1.1);put(x,S(5,.6),nz(.15,700,5000,22),.5);crackle(S(5,.62),S(6),.16)
# 6 fill up, then nothing
put(x,S(6),sweep(110,700,2.95)*np.minimum(1,T(2.95)*2),.10);hum(S(6),2.95,.10,98);crackle(S(6,.1),S(6,2.85),.12)
put(x,S(6,2.88),np.sign(np.sin(2*np.pi*170*T(.22)))*np.minimum(1,(.22-T(.22))*40),.12);put(x,S(6,3.0),pop(380),.6);put(x,S(6,3.02),sweep(900,250,.35)*np.exp(-T(.35)*5),.12);put(x,S(6,3.03),nz(.5,1500,8000,7),.2)
put(x,S(7)-.03,whoosh(.15),.3)
for k in np.arange(.15,3.1,.63):put(x,S(7,k),thud(.12,210),.22);put(x,S(7,k+.05),pop(460),.08)
# 8 machine dies
put(x,S(8)-.02,whoosh(.15),.4);boom(S(8,.02));crackle(S(8),S(9),.22);put(x,S(8,.05),nz(1.8,1800,8000,1.2),.16)
for k in(.1,.55,1.0,1.45):put(x,S(8,k),np.sign(np.sin(2*np.pi*620*T(.2))),.035)
put(x,S(9,.02),pop(540),.2);put(x,S(9,.05),ding(1568),.08)
# 10 awkward: crickets
for k in(.05,.36):
    for q in range(4):put(x,S(10,k+q*.065),np.sin(2*np.pi*4300*T(.05))*np.sin(np.pi*T(.05)/.05),.07)
# 11 clunk, dark, blinks
put(x,S(11),thud(.5,52),1.3);put(x,S(11),nz(.06,600,5000,50),.7);put(x,S(11,.03),sweep(260,40,.6)*np.exp(-T(.6)*3),.2)
put(x,S(11,.42),pop(620),.2);put(x,S(11,.74),pop(700),.18)
# 12 lights on, tiptoe
for k in(0,.12,.24,.36):put(x,S(12,k),thud(.25,70+k*60),.6);put(x,S(12,k),nz(.05,1500,6000,60),.3)
put(x,S(12,.5),sweep(700,240,.4)*np.exp(-T(.4)*3),.12)
for i,k in enumerate(np.arange(1.12,2.36,.21)):put(x,S(12,k),tone(392*(1.122 if i%2 else 1),.2,14),.16)
q,_=sf.read('../pop/pop.wav');q=q if q.ndim==1 else q.mean(1);put(x,S(12,1.75),q,.55);put(x,S(12,3.02),whoosh(.18),.3)
exec(mus)
sec(sneaky,0,S(3),1.15);sec(sneaky,S(3),S(4)-.05,1.1);sec(tense,S(5),S(6,2.85),1.15);sec(story,S(7),S(8)-.04,1.1);sec(tense,S(8),S(9)-.05,1.15);sec(sneaky,S(9),S(10)-.05,1.0)
sec(sneaky,S(12,1.0),D,1.2)
e=np.convolve(abs(v),np.ones(4800)/4800,'same');M*=1-.6*np.minimum(1,e*9);x*=1-.5*np.minimum(1,e*9)
o=np.tanh((v*1.2+x*.68+M*.7)*1.1);o[-480:]*=np.linspace(1,0,480);sf.write('mix.wav',np.stack([o,o],1)*.9,SR)
for n,q in L.items():
    i,j=int(q['t']*SR),int((q['t']+q['d'])*SR);V=v[i:j];F=(x*.68+M*.7)[i:j];print(n,round(20*np.log10(np.sqrt((V**2).mean())*1.2/np.sqrt((F**2).mean())),1),end=' ')
