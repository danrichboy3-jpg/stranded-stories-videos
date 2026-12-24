import re
s=open('../town/mix.py').read()
head=s[:s.index('S=lambda i,o=0')].replace('D=66.2','D=34.95').replace(".82 if n[0]=='n' else .87",".84")
mus=s[s.index('# original music'):s.index('def cocky(')]+s[s.index('def tense('):s.index("sec(story,0,S(3)")]
fin=s[s.index("e=np.convolve(abs(v)"):]
exec(head);S=lambda i,o=0:a[i-1]+o
def snore(d=.9):t=T(d);return f(r.standard_normal(len(t)),90,900)*(.55+.45*np.sign(np.sin(2*np.pi*27*t)))*np.sin(np.pi*t/d)**1.5
def buzz(d):t=T(d);return np.tanh(3*np.sin(2*np.pi*155*t))*(np.sin(2*np.pi*22*t)>-.2)
for k in(0,.55,1.1):put(x,S(1,.02+k),buzz(.32),.10)
put(x,S(1,.9),snore(.8),.16)
put(x,S(3)-.02,whoosh(.16),.3);put(x,S(4),whoosh(.2),.3);put(x,S(4,.02),nz(.18,500,5000,18),.3)
for k in(0,.18,.62,.80):
    t=T(.13);put(x,S(4,1.52+k),sum(np.sign(np.sin(2*np.pi*p*t)) for p in(415,523))*np.minimum(1,t*60)*np.minimum(1,(.13-t)*60),.035)
put(x,S(5,.02),sweep(420,300,.22),.12)
for k in(0,.2):put(x,S(6,.02+k*0),nz(.03,1500,5000,90),.05)
put(x,S(7,.0),thud(.7,48),.55)
put(x,S(8,.02),sweep(700,1500,.18),.12);put(x,S(8,.05),thud(.5,60),.6)
for k in range(5):put(x,S(8,.55+k*.18),whoosh(.2),.6);put(x,S(8,.58+k*.18),nz(.1,200,2500,30),.4)
for i in range(9):put(x,S(8,.6+i*.1),pop(500+i*90),.13)
put(x,S(8,1.62),whoosh(.2),.5);put(x,S(8,1.73),thud(.7,50),1.0);put(x,S(8,1.73),nz(.3,300,3500,14),.6)
# fan + pretend engine
n=T(LEN9:=TL['LEN'][8]);fanS=f(r.standard_normal(len(n)),200,1800)*(1+.5*np.sin(2*np.pi*14*n));put(x,S(9),fanS*np.minimum(1,n*20),.09)
put(x,S(9),np.sign(np.sin(2*np.pi*np.cumsum(62+10*np.sin(2*np.pi*.9*n))/SR))*.5,.05)
put(x,S(10,.0),whoosh(.16),.25)
put(x,S(11,.12),pop(700),.3);put(x,S(11,.2),ding(1568),.13)
put(x,S(11,1.42),sweep(900,300,.4)*np.exp(-T(.4)*1.5),.1);put(x,S(11,1.8),thud(.9,44),1.0);put(x,S(11,1.8),nz(.5,150,3500,9),.6)
put(x,S(12,.72),whoosh(.45),.7);put(x,S(12,.98),thud(1.1,42),.75)
t=T(.95);horn=sum(np.sin(2*np.pi*np.cumsum(330*h*(1-.28*np.clip((t-.35)/.6,0,1)))/SR)/h for h in range(1,9))*np.minimum(1,t*25)*np.minimum(1,(.95-t)*8);put(x,S(12,2.66),horn,.10)
for k,g in((3.05,.5),(3.25,.3),(3.38,.18)):put(x,S(12,k),pop(300),g);put(x,S(12,k),nz(.05,900,4000,70),g)
for k in range(2):
    for j in range(4):t=T(.05);put(x,S(13,.05+k*.36+j*.07),np.sin(2*np.pi*4300*t)*np.sin(np.pi*t/.05),.05)
put(x,S(13,.62),nz(.12,900,6000,28),.35);put(x,S(13,.64),ding(2100),.08)
put(x,S(14)-.12,whoosh(.25),.35);put(x,S(14,.02),nz(.3,150,1500,12),.4)
put(x,S(14,2.12),snore(.9),.2);put(x,S(15,1.1),snore(.9),.2)
q,_=sf.read('../pop/pop.wav');q=q if q.ndim==1 else q.mean(1);put(x,S(15,.1),q,.7)
exec(mus)
sec(sneaky,S(1),S(4),1);sec(tense,S(4),S(4,1.5),1);sec(sneaky,S(5),S(6),1);sec(sneaky,S(7),S(8),.8)
sec(tense,S(8,.55),S(8,1.73),1.25);sec(story,S(9),S(11,1.42),1.1);sec(tense,S(12,.0),S(12,.7),.7);sec(story,S(12,.98),S(12,2.62),.8);sec(story,S(14,.1),D,1)
exec(fin)
