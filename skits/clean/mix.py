import json,subprocess,numpy as np,soundfile as sf
s=open('../town/mix.py').read();head=s[:s.index('S=lambda i,o=0')].replace('D=66.2','D=27.09').replace(".82 if n[0]=='n' else .87",".88")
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
def breathe(t0,d,g=.12):put(x,t0,noise(d,120,1100)*np.sin(np.pi*T(d)/d)**2,g)
def boing(t0,g=.1):d=.45;t=T(d);put(x,t0,np.sin(2*np.pi*(170*t+9*np.sin(2*np.pi*13*t)))*np.exp(-t*7),g)
def twinkle(t0,g=.05):
    for i,p in enumerate((1568,2093,2637,3136)):put(x,t0+i*.07,tone(p,.4,8),g)
def rumble(t0,d,g=.25):put(x,t0,noise(d,40,320)*np.minimum(1,T(d)*12)*np.minimum(1,(d-T(d))*6),g)
W_=lambda i,g=.32:put(x,S(i)-.03,whoosh(.15),g)
# 1 door swells
boom(0,.8);creak(.05,.09);breathe(.1,.9,.16);creak(.9,.07);breathe(1.1,.8,.13)
# 2 strain, shiny floor
W_(2);creak(S(2,.2));creak(S(2,.75));W_(2);put(x,S(2,1.05),whoosh(.15),.3);twinkle(S(2,1.2));twinkle(S(2,1.85),.04)
# 3 breathing
W_(3);breathe(S(3,.05),.8,.2);breathe(S(3,1.0),.85,.2);creak(S(3,.5),.08)
# 4 it burps out a shoe
W_(4)
for k in(.15,.5,.85):put(x,S(4,k),thud(.12,120),.18)
d=.5;t=T(d);put(x,S(4,1.98),np.sign(np.sin(2*np.pi*(78*t-22*t*t)))*(.6+.4*np.sin(2*np.pi*23*t))*np.sin(np.pi*t/d)**.5*.6,.16);put(x,S(4,2.0),whoosh(.25),.4);boing(S(4,2.02))
W_(5);creak(S(5,.6))
# 6-7 the expert
W_(6);put(x,S(6,.05),pop(600),.35);put(x,S(6,.1),tone(1200,.25,12),.05)
W_(7);put(x,S(7,.05),thud(.15,140),.4);put(x,S(7,.62),nz(.04,1200,6000,80),.35)
# 8 the hand
W_(8);creak(S(8,.02),.09);put(x,S(8,.12),pop(480),.3);boom(S(8,.76),1.1);put(x,S(8,.76),tone(196,.7,4),.12);put(x,S(8,.76),tone(185,.7,4),.12)
# 9 the messy one
W_(9);rustle(S(9,.0),.35,.3);boing(S(9,.08),.12);hum(S(9,.3),2.8,.012,150)
for k in(1.85,2.15,2.45,2.75):put(x,S(9,k),noise(.12,2500,9000)*np.sin(np.pi*T(.12)/.12),.1)
W_(10);boom(S(10),1.0)
W_(11);hum(S(11,.05),1.6,.01,150);put(x,S(11,.02),tone(784,.5,6),.05);put(x,S(11,.12),tone(988,.5,6),.05);rumble(S(11,1.2),.5,.2)
# 12 avalanche
boom(S(12),1.5);rumble(S(12),1.65,.5);rustle(S(12,.05),1.5,.3)
r2=np.random.default_rng(5)
for k in np.arange(.1,1.6,.075):put(x,S(12,k+r2.uniform(0,.05)),thud(.1,r2.uniform(110,240)),r2.uniform(.12,.35))
# 13 mom is coming
W_(13);put(x,S(13,.05),thud(.2,90),.5)
for k in(.55,1.05,1.55,2.0):put(x,S(13,k),thud(.16,70),.55)
# 14 door slams shut, loop
put(x,S(14)-.04,whoosh(.18),.45);boom(S(14),1.3);creak(S(14,.3),.09);breathe(S(14,.5),.8,.15);creak(S(14,1.15),.08)
q,_=sf.read('../pop/pop.wav');q=q if q.ndim==1 else q.mean(1);put(x,S(14,.25),q,.5);put(x,S(14,1.25),noise(.42,500,4000)*(T(.42)/.42)**2,.2)
exec(mus)
sec(sneaky,.05,S(3)-.05,1.15);sec(tense,S(3),S(4)-.05,.9);sec(sneaky,S(4),S(4,1.95),1.1);sec(story,S(5),S(6)-.03,1.1);sec(sneaky,S(6),S(8,.72),1.1);sec(tense,S(8,.76),S(9)-.05,1.1)
sec(sneaky,S(9),S(10)-.05,1.0);sec(tense,S(10),S(11)-.05,1.0);sec(story,S(11),S(12)-.05,1.1);sec(tense,S(12),S(14)-.05,1.2);sec(sneaky,S(14,.05),D,1.1)
e=np.convolve(abs(v),np.ones(4800)/4800,'same');M*=1-.6*np.minimum(1,e*9);x*=1-.5*np.minimum(1,e*9)
o=np.tanh((v*1.2+x*.68+M*.7)*1.1);o[-480:]*=np.linspace(1,0,480);sf.write('mix.wav',np.stack([o,o],1)*.9,SR)
for n,q in L.items():
    i,j=int(q['t']*SR),int((q['t']+q['d'])*SR);V=v[i:j];F=(x*.68+M*.7)[i:j];print(n,round(20*np.log10(np.sqrt((V**2).mean())*1.2/np.sqrt((F**2).mean())),1),end=' ')
