import numpy as np,soundfile as sf
from scipy.signal import resample_poly,butter,sosfilt
SR=48000;D=18.0;N=int(SR*D);v=np.zeros(N);m=np.zeros(N);x=np.zeros(N);r=np.random.default_rng(2)
T=lambda d:np.arange(int(d*SR))/SR
def put(b,t,s,g=1):
    i=int(t*SR);s=s[:max(0,N-i)];b[i:i+len(s)]+=s*g
def f(s,a,b,k='band'):return sosfilt(butter(2,[a,b] if k=='band' else a,k,fs=SR,output='sos'),s)
for n,t in dict(a1=.35,a2=2.68,a3=3.95,a4=5.0,a5=6.05,b1=7.3,c1=14.25,d1=15.8).items():
    a,sr=sf.read(f'../voice/{n}.wav');put(v,t,resample_poly(a/abs(a).max(),2,1),.8)
def pop(p=500):t=T(.14);return np.sin(2*np.pi*np.cumsum(p+1000*t/.14)/SR)*np.exp(-t*26)
def ding(p=1318):t=T(.9);return(np.sin(2*np.pi*p*t)+.5*np.sin(2*np.pi*p*1.5*t))*np.exp(-t*6)
def whoosh(d=.3):t=T(d);return f(r.standard_normal(len(t)),500,3500)*np.sin(np.pi*t/d)**2
def thud(d=.6,p=70):t=T(d);return np.sin(2*np.pi*np.cumsum(p*(1+1.5*np.exp(-t*30)))/SR)*np.exp(-t*9)+.5*f(r.standard_normal(len(t)),1200,0,'low')*np.exp(-t*28)
def rattle(n,d,g):
    for _ in range(n):put(x,g+r.random()**1.6*d,f(r.standard_normal(1800),900,5000)*np.exp(-np.arange(1800)/280),.3*r.random()+.05)
put(x,.2,pop(),.35);put(x,.5,ding(),.16)
for t0,k,p in((2.6,5,1318),(3.9,9,1480),(4.95,12,1661)):
    put(x,t0-.12,whoosh(.25),.3)
    for i in range(k):put(x,t0+.04+i*.024,pop(400+i*45),.14)
    put(x,t0+.2,ding(p),.15)
rattle(8,.7,5.1);put(x,5.75,whoosh(.28),.45);put(x,6.0,thud(),.85);rattle(26,.5,6.0);put(x,6.12,ding(1865),.2);put(x,6.2,ding(2489),.15)
put(x,7.15,whoosh(.25),.25);put(x,7.45,pop(700),.2)
for i in range(22):put(x,9.45+(i/22)**1.6*.78,pop(1100-i*28),.16)
t=T(.75);put(x,10.25,np.sign(np.sin(2*np.pi*(150-30*t)*t))*np.exp(-t*4)*.4+.8*thud(.75,55),.42)
t=T(2.05);put(x,10.9,(np.sin(2*np.pi*120*t)+.5*np.sin(2*np.pi*240*t)+.12*r.standard_normal(len(t)))*np.minimum(1,t*3),.028)
put(x,11.65,pop(1500),.12)
put(x,12.72,whoosh(.42),.4);put(x,13.14,thud(.8,52),1.0);rattle(22,.6,13.17)
t=T(1.6);put(x,15.5,0*t);put(x,15.68,whoosh(.2),.22)
# music: bouncy bass + pluck, 132 bpm, cut dead at the balance
b=60/132/2;t=0;k=0;bass=[131,0,131,165,0,165,196,0,175,0,175,220,0,220,196,165];mel=[784,0,659,0,784,880,0,784,698,0,880,0,1047,880,784,0]
while t<9.05:
    s=T(.2)
    if bass[k%16]:put(m,t,np.tanh(2*np.sin(2*np.pi*bass[k%16]*.5*s))*np.exp(-s*10),.3)
    if mel[k%16]:put(m,t,(np.sin(2*np.pi*mel[k%16]*s)+.3*np.sin(6*np.pi*mel[k%16]*s))*np.exp(-s*16),.13)
    put(m,t,f(r.standard_normal(1500),7000,0,'high')*np.exp(-np.arange(1500)/250),.05 if k%2 else .1)
    if k%4==0:put(m,t,thud(.2,60),.35)
    if k%4==2:put(m,t,f(r.standard_normal(4000),900,5000)*np.exp(-np.arange(4000)/800),.16)
    t+=b;k+=1
m[int(9.1*SR):]=0;m[int(9.05*SR):int(9.1*SR)]*=np.linspace(1,0,int(9.1*SR)-int(9.05*SR))
e=np.convolve(abs(v),np.ones(4800)/4800,'same');m*=1-.55*np.minimum(1,e*9)
o=v+x*.75+m*.5;o=np.tanh(o*1.1);o[-3000:]*=np.linspace(1,0,3000);sf.write('mix.wav',np.stack([o,o],1)*.9,SR)
