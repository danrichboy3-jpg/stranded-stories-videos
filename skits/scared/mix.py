import json,subprocess,numpy as np,soundfile as sf
s=open('../town/mix.py').read();head=s[:s.index('S=lambda i,o=0')].replace('D=66.2','D=26.46').replace(".82 if n[0]=='n' else .87",".88")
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
# 1-2 ceiling
boom(0,1.0);put(x,0,nz(.12,900,5000,28),.4)
for k in(.12,.7,1.3):creak(k)
put(x,S(2)-.03,whoosh(.15),.35)
for k in(.1,.5,.9):creak(S(2,k),.05)
for k in(1.25,1.6,1.95):creak(S(2,k),.08)
# 3-4 the game
put(x,S(3)-.03,whoosh(.15),.35);beepup((392,494),S(3,.05),.08);put(x,S(4)-.02,whoosh(.12),.25)
beepup((523,415),S(4,.82),.12,.09)
for k in(1.14,1.32):put(x,S(4,k),pop(620),.3)
# 5-6 in his arms
put(x,S(5)-.02,whoosh(.2),.4);put(x,S(5,.03),thud(.35,70),.9)
for k in np.arange(.1,1.7,.13):put(x,S(5,k),nz(.02,2500,7000,120),.12)
put(x,S(6,1.55),tone(196,.5,6),.12);put(x,S(6,1.72),tone(185,.5,6),.12)
# 7 black screen, scream
put(x,S(7),thud(.5,52),1.1);put(x,S(7),sweep(1200,60,.25)*np.exp(-T(.25)*6),.25);put(x,S(7,.28),nz(.7,300,6000,4),.35);boom(S(7,.28),1.2)
for q in(233,247,349,370):put(x,S(7,.28),np.sign(np.sin(2*np.pi*q*T(.9)))*np.minimum(1,T(.9)*60)*np.exp(-T(.9)*3),.035)
put(x,S(8)-.03,whoosh(.15),.35)
# 9 he likes it
put(x,S(9),tone(1047,.6,5),.08)
for i,p in enumerate((1047,1319,1568,2093)):put(x,S(9,1.45+i*.06),tone(p,.8,4),.07)
put(x,S(9,.7),pad2((55,58.3),1.5),.16);put(x,S(10),pad2((55,58.3,82.4),2.1),.24)
for k in(.0,.5,1.0,1.42):put(x,S(10,k),thud(.22,58),.8);put(x,S(10,k+.16),thud(.18,50),.5)
put(x,S(10,.45),sweep(220,880,1.65)*(T(1.65)/1.65)**2,.07)
# 11 Mom
put(x,S(11),nz(.04,1500,7000,70),.8);boom(S(11,.02),1.2);put(x,S(11,.02),bell(98,1.4),.25)
for k in(.7,1.2):put(x,S(11,k),thud(.15,110),.4)
# 12 back up there
put(x,S(12)-.12,whoosh(.2),.55);boom(S(12,.02),1.0);put(x,S(12,.12),thud(.4,60),.9)
for k in(.2,.6,.95,1.6,2.2,3.2):creak(S(12,k),.06)
q,_=sf.read('../pop/pop.wav');q=q if q.ndim==1 else q.mean(1);put(x,S(12,1.35),q,.55)
put(x,S(12,2.7),whoosh(.2),.35)
exec(mus)
sec(sneaky,0,S(3)-.03,1.15);sec(sneaky,S(3),S(4,.8),1.1);sec(sneaky,S(5),S(6,1.5),1.1);sec(tense,S(7,.3),S(8,1.75),1.15)
sec(story,S(9),S(9,.7),.7);sec(tense,S(11,.05),S(12)-.05,1.1);sec(sneaky,S(12,.15),D,1.2)
e=np.convolve(abs(v),np.ones(4800)/4800,'same');M*=1-.6*np.minimum(1,e*9);x*=1-.5*np.minimum(1,e*9)
o=np.tanh((v*1.2+x*.68+M*.7)*1.1);o[-480:]*=np.linspace(1,0,480);sf.write('mix.wav',np.stack([o,o],1)*.9,SR)
for n,q in L.items():
    i,j=int(q['t']*SR),int((q['t']+q['d'])*SR);V=v[i:j];F=(x*.68+M*.7)[i:j];print(n,round(20*np.log10(np.sqrt((V**2).mean())*1.2/np.sqrt((F**2).mean())),1),end=' ')
