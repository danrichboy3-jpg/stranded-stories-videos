import json,subprocess,numpy as np,soundfile as sf
s=open('../town/mix.py').read();head=s[:s.index('S=lambda i,o=0')].replace('D=66.2','D=27.05').replace(".82 if n[0]=='n' else .87",".88")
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
# 1-3 bush, duck, order
put(x,0,thud(.4,60),.6);rustle(.0,.35,.2);rustle(1.6,.4,.18)
rustle(S(2),.3,.4);put(x,S(2,.0),sweep(300,620,.14)*np.sin(np.pi*T(.14)/.14),.14);duck(S(2)+1.27,.13)
put(x,S(3)-.03,whoosh(.17),.4);put(x,S(3,.03),thud(.5,55),.7)
# 4 push-ups and compliment dings
put(x,S(4,.02),thud(.3,75),.7);put(x,S(4,.05),nz(.2,200,1800,14),.3)
for k,p in((1.03,1047),(2.02,1319),(3.2,1568)):put(x,S(4,k),ding(p),.14)
# 5 tears
for i,p in enumerate((523,659,784)):put(x,S(5,.02+i*.09),tone(p,.9,3.5),.08)
for k in(.75,1.15):put(x,S(5,k),sweep(1500,900,.09)*np.sin(np.pi*T(.09)/.09),.07)
# 6-9 grenade
put(x,S(6,.02),whoosh(.2),.35);put(x,S(6,.22),ding(2093),.16);put(x,S(6,.24),nz(.1,2500,8000,30),.2)
for k in(1.95,):beep(S(6,k))
put(x,S(7)-.03,whoosh(.15),.4);put(x,S(7,.02),thud(.5,48),.8)
t=S(8,.05);g=.42
while t<S(10)-.05:beep(t,.10);t+=g;g=max(.07,g*.88)
put(x,S(9,1.2),whoosh(.2),.35)
# 10 boom, boots
B=S(10);put(x,B,thud(1.7,34),1.6);put(x,B,nz(1.2,60,4500,3.4),1.0);put(x,B,thud(.5,85),.9)
for k in range(8):put(x,B+.35+r.uniform(0,.6),nz(.05,800,4000,45),.12)
put(x,B+.8,steam(.9),.06)
for i,p in enumerate((523,523,523)):put(x,B+.55+i*.4,tone(p,.25,9),.17)
# 11 respawn
put(x,S(11)-.14,sweep(300,1500,.4)*np.sin(np.pi*T(.4)/.4),.13);put(x,S(11,.32),thud(.5,70),.9)
for i,p in enumerate((523,659,784,1047)):put(x,S(11,.05+i*.06),tone(p,.8,4.5),.12)
put(x,S(11,.6),ding(1568),.12)
# 12 wrong team
put(x,S(12)-.03,whoosh(.16),.35);put(x,S(12,.02),thud(.4,58),.5);put(x,S(12,1.25),sweep(700,240,.35)*np.sin(np.pi*T(.35)/.35),.08)
# 13 bush
rustle(S(13,.08),.4,.55);put(x,S(13,.16),pop(500),.35);duck(S(13,2.45),.15)
for k in range(2):
    for j in range(3):t=T(.05);put(x,S(13,2.75+k*.32+j*.07),np.sin(2*np.pi*4300*t)*np.sin(np.pi*t/.05),.04)
put(x,S(13,3.28),whoosh(.25),.5);put(x,S(13,3.55),thud(.4,60),.6)
q,_=sf.read('../pop/pop.wav');q=q if q.ndim==1 else q.mean(1);put(x,S(13,2.35),q,.6)
exec(mus)
march(0,S(4,.02),1);sec(story,S(4,.3),S(5,1.5),1.0);sec(story,S(6,.2),S(7),1.1);sec(tense,S(7),S(10)-.03,1.05)
put(M,S(5),pad((262,330,392),1.55),.10)
march(S(11,.6),S(12,1.2),.9);sec(sneaky,S(13,.3),S(13,3.25),1.1);march(S(13,3.4),D,1)
e=np.convolve(abs(v),np.ones(4800)/4800,'same');M*=1-.6*np.minimum(1,e*9);x*=1-.5*np.minimum(1,e*9)
o=np.tanh((v*1.2+x*.68+M*.7)*1.1);o[-1200:]*=np.linspace(1,0,1200);sf.write('mix.wav',np.stack([o,o],1)*.9,SR)
for n,q in L.items():
    i,j=int(q['t']*SR),int((q['t']+q['d'])*SR);V=v[i:j];F=(x*.68+M*.7)[i:j];print(n,round(20*np.log10(np.sqrt((V**2).mean())*1.2/np.sqrt((F**2).mean())),1),end=' ')
