import json,subprocess,numpy as np,soundfile as sf
s=open('../town/mix.py').read();head=s[:s.index('S=lambda i,o=0')].replace('D=66.2','D=27.45').replace(".82 if n[0]=='n' else .87",".88")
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
# fire everywhere, loud when we see it
for i,g in((1,.3),(2,.1),(3,.1),(4,.08),(5,.1),(7,.45),(9,.1),(12,.1)):crackle(S(i),a[i]-a[i-1],g)
put(x,0,thud(.4,60),.6);put(x,0,nz(.5,200,2500,8),.25)
put(x,S(2)-.03,whoosh(.18),.35);put(x,S(2,.02),thud(.6,48),.7)
put(x,S(2,1.0),nz(.06,1500,5000,50),.25);put(x,S(2,1.2),nz(.06,1500,5000,50),.25)
put(x,S(3)-.02,whoosh(.15),.35)
for i,p in enumerate((523,659,784,1047)):put(x,S(4,.02+i*.07),tone(p,.9,3.5),.11)
put(x,S(4,1.0),ding(1568),.12)
put(x,S(5)-.03,whoosh(.15),.4);put(x,S(5,.02),thud(.4,55),.6)
for i,p in enumerate((392,330)):put(x,S(6,.02+i*.16),tone(p,.6,5),.10)
put(x,S(7)-.03,whoosh(.2),.45);put(x,S(7,.02),thud(.6,46),.8)
# winter wind
d=LEN8=a[8]-a[7];w=noise(d,350,1300)*(.6+.4*np.sin(2*np.pi*.7*T(d)))*np.minimum(1,T(d)*6)*np.minimum(1,(d-T(d))*8);put(x,S(8),w,.5)
for k in range(3):put(x,S(8,.1+k*.5),tone(2093+k*200,.7,6),.03)
put(x,S(9)-.03,whoosh(.15),.4);put(x,S(9,.02),thud(.4,58),.6)
# grave bell
for k in(.02,1.0):
    for p,g in((196,.16),(392,.09),(523,.05)):put(x,S(10,k),tone(p,1.4,2.4),g)
# the router lives
put(x,S(11,.02),nz(.3,120,1800,9),.6);put(x,S(11,.1),whoosh(.3),.45);put(x,S(11,.42),pop(560),.3)
for i,p in enumerate((784,988,1175,1568)):put(x,S(11,.38+i*.09),tone(p,.9,4),.15)
put(x,S(11,.6),sweep(900,300,.4)*np.sin(np.pi*T(.4)/.4),.09)
# Linda falls
put(x,S(12)-.03,whoosh(.15),.35);put(x,S(12,1.98),sweep(1100,380,.45)*np.sin(np.pi*T(.45)/.45),.09);put(x,S(12,2.44),thud(.35,95),.9);put(x,S(12,2.44),nz(.12,400,3500,28),.5)
# Wi-Fi dies, beard is back
for k in(.12,.3):put(x,S(13,k),np.sign(np.sin(2*np.pi*185*T(.15)))*np.minimum(1,(.15-T(.15))*60),.11)
put(x,S(13,.12),thud(.5,48),.7);put(x,S(13,.42),sweep(300,1300,.16)*np.sin(np.pi*T(.16)/.16),.14);put(x,S(13,.56),pop(480),.35)
for i,p in enumerate((523,659,784,1047,1319)):put(x,S(13,.62+i*.06),tone(p,1.3,2.6),.10)
put(x,S(13,3.02),whoosh(.25),.5);crackle(S(13,3.05),1.25,.3);put(x,S(13,3.05),thud(.4,60),.6)
q,_=sf.read('../pop/pop.wav');q=q if q.ndim==1 else q.mean(1);put(x,S(13,3.12),q,.6)
exec(mus)
sec(story,0,S(2)-.05,1.1);sec(sneaky,S(2),S(4)-.05,1.1);put(M,S(4),pad((262,330,392,494),1.85),.13)
sec(sneaky,S(5),S(6)-.03,1.0);put(M,S(6),pad((220,262,330),1.45),.10)
sec(tense,S(7),S(8)-.05,1.05);put(M,S(8),pad((165,196,247),2.0),.13);sec(tense,S(9),S(10)-.05,.95)
put(M,S(10),pad((147,175,220),2.0),.15);sec(story,S(11,.75),S(12)-.03,1.1);sec(sneaky,S(12),S(12,2.0),1.0)
put(M,S(13,.6),pad((262,330,392,523),2.5),.17);sec(story,S(13,3.05),D,1.1)
e=np.convolve(abs(v),np.ones(4800)/4800,'same');M*=1-.6*np.minimum(1,e*9);x*=1-.5*np.minimum(1,e*9)
o=np.tanh((v*1.2+x*.68+M*.7)*1.1);o[-1200:]*=np.linspace(1,0,1200);sf.write('mix.wav',np.stack([o,o],1)*.9,SR)
for n,q in L.items():
    i,j=int(q['t']*SR),int((q['t']+q['d'])*SR);V=v[i:j];F=(x*.68+M*.7)[i:j];print(n,round(20*np.log10(np.sqrt((V**2).mean())*1.2/np.sqrt((F**2).mean())),1),end=' ')
