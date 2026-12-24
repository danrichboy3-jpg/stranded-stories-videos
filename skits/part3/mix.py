import json,numpy as np,soundfile as sf
s=open('../town/mix.py').read();head=s[:s.index('S=lambda i,o=0')].replace('D=66.2','D=39.0').replace(".82 if n[0]=='n' else .87",".88")
exec(head);S=lambda i,o=0:a[i-1]+o
mus=s[s.index('# original music'):s.index('def cocky(')]+s[s.index('def tense('):s.index("sec(story,0,S(3)")]
def rain(d,g):n=int(d*SR);return f(r.standard_normal(n),900,9000)*g*np.minimum(1,np.arange(n)/SR*8)*np.minimum(1,(n-np.arange(n))/SR*8)
put(x,0,rain(S(8)-0,1),.055)
for i,p in enumerate((784,1047)):put(x,.03+i*.07,tone(p,.5,6),.2)
put(x,.02,thud(.4,70),.5)
put(x,S(3)-.02,whoosh(.18),.3);put(x,S(4,.46),whoosh(.2),.4);put(x,S(4,.72),thud(.5,60),.6)
# climbing: rubbery squeaks, slaps, slip, feathers
for k in range(7):put(x,S(5,.08+k*.17),sweep(380+k*70,560+k*80,.09)*np.sin(np.pi*T(.09)/.09),.13);put(x,S(5,.1+k*.17),thud(.08,140),.3)
put(x,S(5,.72),sweep(900,300,.3)*np.exp(-T(.3)*3),.13);put(x,S(5,1.36),thud(.3,70),.7);put(x,S(5,1.36),nz(.3,500,5000,12),.3)
# take-off and wings
put(x,S(6,.05),sweep(160,90,.32),.18);put(x,S(6,.42),nz(.8,120,3500,5),.8);put(x,S(6,.42),thud(.9,44),1.1)
def flap(d=.11):t=T(d);return f(r.standard_normal(len(t)),200,2200)*np.sin(np.pi*t/d)**2
k=S(6,.45)
while k<S(7,3.3):
    q=(k-S(7,1.75));put(x,k,flap(),.75 if q<0 else .75*np.exp(-q*1.3));k+=.16 if k<S(7) else .3
put(x,S(7),f(r.standard_normal(int(1.75*SR)),200,1500),.10)
put(x,S(7,3.62),ding(2093),.13);put(x,S(7,3.62),ding(3136),.07)
# HQ outside: crickets, wings, crash
for k in np.arange(.05,2.5,.4):
    for j in range(4):t=T(.05);put(x,S(8,k+j*.07),np.sin(2*np.pi*4300*t)*np.sin(np.pi*t/.05),.03)
for k in range(6):put(x,S(8,.2+k*.27),flap(),.2+k*.08)
put(x,S(8,1.72),thud(.8,48),1.1);put(x,S(8,1.72),nz(.6,150,4000,8),.7)
for k,g in((2.05,.3),(2.2,.2)):put(x,S(8,k),nz(.06,900,4500,60),g)
put(x,S(10)-.02,whoosh(.16),.25);put(x,S(10,.55),thud(.6,55),.6)
put(x,S(11,.78),whoosh(.25),.4);put(x,S(11,1.02),nz(.05,900,5000,60),.5)
put(x,S(12),sweep(70,150,1.9)*np.minimum(1,T(1.9)),.12);put(x,S(12,1.35),thud(1,40),.9)
for k in range(5):put(x,S(13,.2+k*.42),thud(.06,300),.13)
put(x,S(13,2.56),ding(1568),.2);put(x,S(13,2.62),ding(2093),.16);put(x,S(13,2.56),pop(700),.3)
put(x,S(14,.02),thud(.4,60),.5);put(x,S(14,.45),nz(.4,600,5000,8),.2)
put(x,S(15,1.95),sweep(300,520,.3)*np.sin(np.pi*T(.3)/.3),.10)
# MEANWHILE sting
B=a[15]
def bell(p,d=2):t=T(d);return sum(np.sin(2*np.pi*p*q*t)*np.exp(-t*k)*w for q,k,w in((1,1.2,1),(2.0,1.8,.6),(2.4,2.2,.5),(3.0,3,.3)))
put(x,B+.25,thud(1.6,36),1.2);put(x,B+.25,bell(110,1.8),.3);put(x,B+.25,bell(130.8,1.8),.18)
exec(mus)
sec(sneaky,.3,S(4,.7),1);sec(tense,S(5),S(6,.4),1);sec(tense,S(6,.42),S(7,3.2),1.25)
sec(story,S(9,.9) ,S(11),.9);sec(sneaky,S(11),S(12,1.3),1);sec(sneaky,S(13),S(13,2.5),1);sec(tense,S(14),S(14,2.4),1);sec(story,S(15,.1),S(15,2.4),.8)
e=np.convolve(abs(v),np.ones(4800)/4800,'same');M*=1-.6*np.minimum(1,e*9);x*=1-.45*np.minimum(1,e*9)
o=np.tanh((v*1.2+x*.7+M*.7)*1.1);o[-4800:]*=np.linspace(1,0,4800);sf.write('mix.wav',np.stack([o,o],1)*.9,SR)
