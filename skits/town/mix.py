import json,numpy as np,soundfile as sf
from scipy.signal import resample_poly
src=open('../rbx/mix.py').read();TL=json.load(open('tl.json'));a=TL['acc'];L=TL['L'];D=66.2
exec(src.split("for n,t in dict(")[0].replace('D=18.0',f'D={D}'));exec(src[src.index("def pop("):src.index("put(x,.2,pop()")])
for n,o in L.items():
    y,sr=sf.read(f'v/{n}.wav');y=y if y.ndim==1 else y.mean(1);put(v,o['t'],resample_poly(y/abs(y).max(),SR//1000,sr//1000),.82 if n[0]=='n' else .87)
def tone(p,d,k=9):t=T(d);return np.sin(2*np.pi*p*t)*np.exp(-t*k)
def nz(d,lo,hi,k):n=int(d*SR);return f(r.standard_normal(n),lo,hi)*np.exp(-np.arange(n)/SR*k)
def sweep(p,q,d):t=T(d);return np.sin(2*np.pi*np.cumsum(p*(q/p)**(t/d))/SR)
def scratch():t=T(.38);return f(r.standard_normal(len(t)),700,4500)*abs(np.sin(2*np.pi*(9*t-8*t*t)))*np.exp(-t*3)
def steam(d):t=T(d);return (np.sin(2*np.pi*np.cumsum(1500+700*t/d)/SR)*.35+f(r.standard_normal(len(t)),2500,9000))*np.minimum(1,t*12)*np.minimum(1,(d-t)*10)
S=lambda i,o=0:a[i-1]+o
# door bumps
for k in range(4):put(x,S(2)+.25+k*.6,thud(.25,95),.4)
put(x,S(3)-.02,scratch(),.55)
for k in range(7):put(x,S(4)+.3+k*.6,thud(.25,95),.38)
s=T(.35);put(x,S(5)+1.7,np.sign(sweep(130,210,.35))*np.sin(np.pi*s/.35),.07)
put(x,S(5)+1.95,whoosh(.35),.4);put(x,S(5)+2.24,thud(.9,42),1.05);put(x,S(5)+2.24,nz(.6,150,3500,8),.7)
put(x,S(6)+.05,whoosh(.2),.25);put(x,S(7)+1.75,ding(1568),.14)
put(x,S(8)+.12,sweep(900,250,.4)*np.exp(-T(.4)*2),.12);put(x,S(8)+.5,thud(.8,46),1.0);put(x,S(8)+.5,nz(.4,150,2500,10),.5)
for k in range(5):put(x,S(9)+.5+k*.17,nz(.05,1800,6000,60),.16)
for k in range(8):put(x,S(9)+2.0+k*.25,nz(.03,1500,5000,90),.13)
for k in range(4):put(x,S(10)+.08+k*.27,thud(.16,58),.4)
# the long silence: crickets
for k in range(2):
    for j in range(4):t=T(.05);put(x,S(11)+.05+k*.36+j*.07,np.sin(2*np.pi*4300*t)*np.sin(np.pi*t/.05),.05)
# he got one right
for i,p in enumerate((523,659,784,1047)):put(x,S(12)-.12+i*.06,tone(p,.7,4),.12)
put(x,S(12)+.02,nz(.25,900,7000,16),.55)
put(x,S(12)+.1,f(r.standard_normal(int(2.2*SR)),700,4200)*(np.minimum(1,T(2.2)*5)*np.exp(-T(2.2)*1.0)),.13)
put(x,S(12)+1.35,whoosh(.35),.4);put(x,S(12)+1.68,thud(.9,42),.8);put(x,S(12)+2.0,ding(2093),.12)
put(x,S(13)-.02,scratch(),.4)
for k in range(5):put(x,S(13)+.2+k*.42,thud(.12,110),.22)
# one move
put(x,S(15)+.4,whoosh(.2),.35);put(x,S(15)+.62,thud(.5,85),.9);put(x,S(15)+.62,nz(.08,900,5000,45),.6);put(x,S(15)+.66,ding(784),.13)
put(x,S(16)+.05,sweep(420,90,1.0)*np.exp(-T(1.0)*1.2),.2)
put(x,S(17)+.02,thud(.4,70),.6)
for i in(0,.13):put(x,S(18)+.12+i,tone(1900,.08,25),.12)
put(x,S(19)+.05,thud(.5,55),.6);put(x,S(19)+.1,steam(2.3),.10)
put(x,S(20)+.75,whoosh(.2),.3);put(x,S(20)+.8,sweep(2300,2700,.35)*np.sin(np.pi*T(.35)/.35),.045)
put(x,S(21)-.02,thud(1.1,40),1.0);put(x,S(21),nz(.5,150,3000,9),.45)
for k in range(6):put(x,S(22)+.15+k*.32,thud(.16,72),.42)
put(x,S(22)+.1,steam(1.9),.06)
for k in range(3):put(x,S(23)+.12+k*.33,thud(.25,95),.45)
put(x,S(24)-.18,thud(.5,60),.7)
q,_=sf.read('../pop/pop.wav');q=q if q.ndim==1 else q.mean(1);put(x,S(24)+.35,q,.7)
# original music: storybook pizzicato / cocky brass / tense
M=np.zeros(N)
def pluck(p,d=.4,k=8):t=T(d);return(np.sin(2*np.pi*p*t)+.4*np.sin(4*np.pi*p*t)+.2*np.sin(6*np.pi*p*t))*np.exp(-t*k)
def saw(p,d):t=T(d);y=sum(np.sin(2*np.pi*p*h*t)/h for h in range(1,7));return y*np.minimum(1,t*30)*np.minimum(1,(d-t)*20)
def story(t0,t1,g):
    st=60/112/2;t=t0;k=0;B=[131,196,165,196,175,220,147,196];mel=[659,0,784,659,523,0,587,659,698,0,659,587,784,0,0,0,659,0,784,1047,880,0,784,659,587,659,698,587,523,0,0,0]
    while t<t1-.05:
        if k%2==0:put(M,t,pluck(B[(k//2)%8],.5,8),.2*g)
        else:put(M,t,pluck(392 if (k//8)%2==0 else 440,.2,18),.07*g)
        if mel[k%32]:put(M,t,pluck(mel[k%32],.5,9),.13*g)
        t+=st;k+=1
def sneaky(t0,t1,g):
    st=60/104/2;t=t0;k=0;B=[110,0,131,0,139,0,147,139]
    while t<t1-.05:
        if B[k%8]:put(M,t,pluck(B[k%8],.4,9),.24*g);put(M,t,pluck(B[k%8]*4,.2,16),.06*g)
        if k%4==2:put(M,t,nz(.05,3000,9000,50),.08*g)
        t+=st;k+=1
def cocky(t0,t1,g):
    st=60/100/4;t=t0;k=0;ch=[(196,247,294),(196,247,294),(175,220,262),(208,262,311)]
    while t<t1-.05:
        c=ch[(k//8)%4]
        if k%8 in(0,3,6):
            for p in c:put(M,t,saw(p,st*1.5),.05*g)
            put(M,t,saw(c[0]/2,st*1.8),.10*g)
        if k%8 in(0,5):put(M,t,thud(.3,52),.5*g)
        if k%8==4:put(M,t,nz(.16,900,7000,22),.3*g)
        if k%2==0:put(M,t,nz(.03,6000,14000,80),.12*g)
        t+=st;k+=1
def tense(t0,t1,g):
    st=60/150/2;t=t0;k=0
    while t<t1-.05:
        put(M,t,saw([110,110,117,110,123,110,117,110][k%8]*(1.06**(k//8)),st*.8),.09*g)
        if k%2==0:put(M,t,thud(.18,60),.3*g)
        t+=st;k+=1
def sec(fn,t0,t1,g):
    global M;K=M;M=np.zeros(N);fn(t0,t1,g);i,j=int(t1*SR),int((t1-.05)*SR);M[i:]=0;M[j:i]*=np.linspace(1,0,i-j);M=K+M
sec(story,0,S(3),1.1);sec(sneaky,S(4),S(5)+2.2,1);sec(sneaky,S(6)+.2,S(8)+.45,1);sec(sneaky,S(9),S(10)-.05,.9)
sec(cocky,S(12)+.15,S(13),1.15);sec(cocky,S(13)+.45,S(15)+.6,.95);sec(tense,S(17),S(18),1);sec(tense,S(19),S(20)-.02,1.1)
sec(tense,S(21)+.05,S(23),1);sec(story,S(24)+.1,D,1)
e=np.convolve(abs(v),np.ones(4800)/4800,'same');M*=1-.6*np.minimum(1,e*9);x*=1-.45*np.minimum(1,e*9)
o=v*1.12+x*.7+M*.7;o=np.tanh(o*1.1);o[-9600:]*=np.linspace(1,0,9600);sf.write('mix.wav',np.stack([o,o],1)*.9,SR)
