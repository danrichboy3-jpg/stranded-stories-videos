import json,numpy as np,soundfile as sf
s=open('../town/mix.py').read();head=s[:s.index('S=lambda i,o=0')].replace('D=66.2','D=27.05').replace(".82 if n[0]=='n' else .87",".88")
exec(head);S=lambda i,o=0:a[i-1]+o
mus=s[s.index('# original music'):s.index('def cocky(')]+s[s.index('def tense('):s.index("sec(story,0,S(3)")]
def noise(d,lo,hi):return f(r.standard_normal(int(d*SR)),lo,hi)
def crunch(t,g=1,n=5):
    for k in range(n):put(x,t+k*.035+r.uniform(0,.012),nz(.07,700,5500,42),.5*g*(1-k*.12))
    put(x,t,thud(.35,70),.8*g)
def munch(t0,t1,g=.22):
    for k in np.arange(t0,t1,.39):put(x,k,nz(.09,500,3200,30),g);put(x,k,thud(.08,120),g*.8)
def chomp(t,g=1):put(x,t-.16,whoosh(.17),.4*g);put(x,t,thud(.8,46),1.1*g);put(x,t,nz(.06,1500,8000,60),.7*g);crunch(t+.03,g)
def burp(d):t=T(d);return np.tanh(2.2*np.sin(2*np.pi*np.cumsum(82-18*t/d+6*np.sin(2*np.pi*23*t))/SR))*(.7+.3*np.sin(2*np.pi*31*t))*np.sin(np.pi*np.minimum(1,t/d*1.02))**.4
# 1-3
put(x,0,thud(.5,60),.6);put(x,0,ding(2093),.12);put(x,S(2)-.02,whoosh(.16),.3)
for k in(.1,.45,.8,1.15):put(x,S(2,k),nz(.06,300,2200,35),.2)
put(x,S(3)-.02,whoosh(.16),.35);put(x,S(3,.02),thud(.4,60),.4)
# 4 gulp the box, chew
put(x,S(4,.05),whoosh(.3),.4);chomp(S(4,.4),.8);put(x,S(4,.5),sweep(420,130,.16)*np.sin(np.pi*T(.16)/.16),.2);munch(S(4,.8),S(4,1.9));put(x,S(4,2.0),ding(1568),.10)
# 5 table
d=.5;t=T(d);put(x,S(5,.02),sweep(70,240,d)*(t/d),.3);put(x,S(5,.02),noise(d,200,2500)[:len(t)]*(t/d),.18);chomp(S(5,.66),1.25);munch(S(5,.95),S(5,1.2),.2)
# 6 sad leg, 7 sauce, 8 wall
for k in(.05,.35,.6):put(x,S(6,k),thud(.09,260),.22)
put(x,S(7)-.02,whoosh(.16),.3);put(x,S(7,1.42),nz(.16,300,1800,14),.25)
chomp(S(8,.36),1.2);put(x,S(8,.36),nz(.7,120,2500,6),.6)
for k in range(5):put(x,S(8,.6+k*.13),thud(.12,150+k*20),.2)
# 9 burp, collapse
put(x,S(9,.0),burp(.42),.30);put(x,S(9),noise(.45,60,400)*np.linspace(.2,1,int(.45*SR)),.5)
put(x,S(9,.42),thud(1.2,38),1.4);put(x,S(9,.42),nz(1.1,80,3500,3),.8)
for k in range(9):put(x,S(9,.5+k*.075),thud(.2,80+17*(k%4)),.4)
put(x,S(9,1.12),tone(1320,.3,9),.12);put(x,S(9,1.3),tone(990,.3,9),.1)
# 10 belly pats, birds, 11
for k in(1.55,2.05):put(x,S(10,.1+k*.0+k),thud(.16,95),.35)
put(x,S(10,2.45),ding(1175),.12)
for k in(0,.12,.24):put(x,S(11,.0+k),tone(2600+300*(k>0),.09,22),.05)
for i,p in enumerate((659,587,523)):put(x,S(11,.9+i*.16),tone(p,.5,5),.07)
# 12 slide in, maw
put(x,S(12,.1),sweep(180,420,.45)*np.sin(np.pi*T(.45)/.45),.10)
R=S(12,2.64);put(x,R,whoosh(.25),.5);put(x,R+.02,thud(1.6,36),1.4)
for p in(98,103.8,146.8):put(x,R,saw(p,1.1)*np.exp(-T(1.1)*2),.10) if 'saw' in globals() else None
for k in np.arange(.5,2.4,.13):put(x,R+k,thud(.05,300),.10)
q,_=sf.read('../pop/pop.wav');q=q if q.ndim==1 else q.mean(1);put(x,24.45,q,.7)
exec(mus)
sec(sneaky,0,S(4,.38),1);sec(sneaky,S(4,.75),S(5),1);sec(tense,S(5),S(5,.62),1);sec(sneaky,S(6,.9),S(8),.9);sec(tense,S(8,.4),S(9,.4),1.05)
sec(story,S(10),S(12),1.1);sec(sneaky,S(12,.3),S(12,2.6),1.1);sec(story,R+.7,D,1)
e=np.convolve(abs(v),np.ones(4800)/4800,'same');M*=1-.6*np.minimum(1,e*9);x*=1-.45*np.minimum(1,e*9)
o=np.tanh((v*1.2+x*.7+M*.7)*1.1);o[-3600:]*=np.linspace(1,0,3600);sf.write('mix.wav',np.stack([o,o],1)*.9,SR)
