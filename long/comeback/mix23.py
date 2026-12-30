# python3 mix23.py <2|3> : head (synth) + partN/score.py + tail (mix) -> partN/mix.wav
import sys,os;os.chdir('part'+sys.argv[1])
# shared synth for parts 2 and 3, sound: voices, original score, effects -> mix.wav (48 kHz stereo)
import numpy as np,soundfile as sf,json
from scipy.signal import resample_poly,butter,sosfilt,fftconvolve
SR=48000;TL=json.load(open('tl.json'));A=TL['acc'];L=TL['L'];NM=[n[1:] for n in TL['names']];D=A[-1];N=int(D*SR)+SR
rg=np.random.default_rng(3);V=np.zeros(N);X=np.zeros((N,2));M=np.zeros((N,2));R=np.zeros(N)
def T(d):return np.arange(int(d*SR))/SR
def S(n,o=0):return A[NM.index(n)]+o
def E(n):return A[NM.index(n)+1]
def bp(y,lo,hi,o=2):return sosfilt(butter(o,[lo/(SR/2),min(hi,SR*.49)/(SR/2)],'band',output='sos'),y)
def lp(y,f,o=2):return sosfilt(butter(o,f/(SR/2),output='sos'),y)
def put(B,t,y,g=1,pan=0,rv=0):
    i=int(t*SR);
    if i<0:y=y[-i:];i=0
    n=min(len(y),N-i)
    if n<=0:return
    if B.ndim==1:B[i:i+n]+=y[:n]*g
    else:B[i:i+n,0]+=y[:n]*g*np.sqrt((1-pan)/2)*1.414;B[i:i+n,1]+=y[:n]*g*np.sqrt((1+pan)/2)*1.414
    if rv:R[i:i+n]+=y[:n]*g*rv
nz=lambda d:rg.standard_normal(int(d*SR))
def env(d,a,r):t=T(d);return np.minimum(1,t/a)*np.minimum(1,(d-t)/r)
# ---- effects
def thud(d=.6,f=48,k=9):t=T(d);return np.sin(2*np.pi*np.cumsum(f*(1+2.2*np.exp(-t*28)))/SR)*np.exp(-t*k)
def hit(d,lo,hi,k):return bp(nz(d),lo,hi)*np.exp(-T(d)*k)
def whoosh(d=.3,lo=300,hi=3500):return bp(nz(d),lo,hi)*np.sin(np.pi*T(d)/d)**2
def ding(f,d=1,k=5):t=T(d);return (np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*f*2.76*t)*np.exp(-t*6))*np.exp(-t*k)
def sweep(a,b,d):t=T(d);return np.sin(2*np.pi*np.cumsum(a*(b/a)**(t/d))/SR)
def boom(t,g=1):put(X,t,thud(1.6,38,3.2),1.0*g,0,.3);put(X,t,hit(1.2,60,900,4),.5*g,0,.3);put(X,t,hit(.15,800,6000,30),.35*g)
def punch(t,g=1):put(X,t,thud(.3,75,14),1.0*g);put(X,t,hit(.1,500,5000,40),.6*g);put(X,t-.12,whoosh(.14),.4*g)
def spark(t,g=.1):
    for i,f in enumerate((1568,2093,2637,3136)):put(X,t+i*.05,ding(f,.7,7),g,(-.4,.3,-.1,.5)[i],.5)
def swell(t,d,g=.5):put(X,t,bp(nz(d),200,5000)*(T(d)/d)**3,g,0,.2)
def riser(t,d,g=.12,a=110,b=880):put(X,t,(sweep(a,b,d)+sweep(a*1.5,b*1.5,d)*.6)*(T(d)/d)**2,g,0,.4)
def rain(t0,t1,g=.05):
    d=t1-t0;e=env(d,.5,.5);put(X,t0,bp(nz(d),900,9000)*e,g,-.5);put(X,t0,bp(nz(d),900,9000)*e,g,.5);put(X,t0,bp(nz(d),150,500)*e,g*.8)
def wind(t0,t1,g=.06):d=t1-t0;put(X,t0,bp(nz(d),150,700)*(.6+.4*np.sin(2*np.pi*.23*T(d)))*env(d,.6,.6),g)
def steps(t0,t1,dt,g=.25):
    for i,t in enumerate(np.arange(t0,t1,dt)):put(X,t,hit(.08,120,1400,45),g,(-.2,.2)[i%2])
def murmur(t0,t1,g=.05):
    d=t1-t0
    for p,(lo,hi) in((-.6,(250,900)),(.6,(300,1100)),(0,(500,1800))):put(X,t0,bp(nz(d),lo,hi)*(.55+.45*np.convolve(rg.standard_normal(int(d*8)+2),[.3,.4,.3],'same').repeat(int(SR/8))[:int(d*SR)].clip(-1,1) if False else 1)*env(d,.3,.3)*(.7+.3*np.sin(2*np.pi*(3.1+p)*T(d))),g,p,.2)
def cheer(t,d,g=.12):
    for p in(-.7,0,.7):put(X,t,bp(nz(d),500+300*abs(p),3200)*env(d,.15,d*.6)*(.8+.2*np.sin(2*np.pi*(7+p)*T(d))),g,p,.3)
VO={n:resample_poly(sf.read(f'v/{n}.wav')[0],2,1) for n in L};VO={n:y/abs(y).max() for n,y in VO.items()}
LF=[resample_poly(sf.read(f'../part1/v/{n}.wav')[0],2,1) for n in('b1','s6')];LF=[y/abs(y).max() for y in LF]
def crowdlaugh(t,g=.22,k=9,d=3.2):
    for i in range(k):
        y=LF[i%2];y=y[:int(1.9*SR)] if i%2==0 else y;r=(80,88,95,104,112,120,92,108,76)[i%9];y=resample_poly(y,100,r);put(X,t+rg.uniform(0,.5)+(i//5)*.9,bp(y,200,5000)*np.minimum(1,np.arange(len(y))[::-1]/6000),g*rg.uniform(.6,1),rg.uniform(-.9,.9),.35)
# ---- instruments
mt=lambda m:440*2**((m-69)/12)
def strg(m,d,a=.25,r=.5,br=2200):
    t=T(d);f=mt(m);y=sum((((f*(1+c)*t+p)%1)*2-1) for c,p in((0,.1),(.004,.4),(-.004,.7)));return lp(y,br)*env(d,min(a,d/2),min(r,d/2))/3
def brass(m,d):t=T(d);f=mt(m);y=sum(((f*(1+c)*t)%1)*2-1 for c in(0,.003));e=env(d,.06,min(.25,d/2));return lp(y,900+0*f)*e/2+lp(y,2600)*e*np.exp(-t*3)/2
def choir(m,d):t=T(d);f=mt(m)*(1+.004*np.sin(2*np.pi*5.2*t));p=2*np.pi*np.cumsum(f)/SR;y=sum(np.sin(p*h)*w for h,w in((1,1),(2,.55),(3,.4),(4,.22),(5,.12)));return y*env(d,min(.4,d/2),min(.7,d/2))/2
def piano(m,d=2.2):t=T(d);f=mt(m);return sum(np.sin(2*np.pi*f*h*(1+.0004*h*h)*t)*np.exp(-t*(1.6+h*.9))*w for h,w in((1,1),(2,.45),(3,.25),(4,.12),(5,.06)))*np.minimum(1,t*200)
def pluck(m,d=.45):t=T(d);f=mt(m);return (np.sin(2*np.pi*f*t)+.4*np.sin(4*np.pi*f*t)+.2*np.sin(6*np.pi*f*t))*np.exp(-t*9)
def taiko(g=1):return thud(.9,62,6)*g+hit(.9,80,500,11)*.6*g
def snare():return hit(.18,1200,8000,24)+thud(.18,180,25)*.5
CH={'Am':(57,60,64),'F':(53,57,60),'C':(55,60,64),'G':(55,59,62),'Em':(52,55,59),'Dm':(50,57,62),'E':(52,56,59)}
BS={'Am':45,'F':41,'C':36,'G':43,'Em':40,'Dm':38,'E':40}
def pad(t,ch,d,g=.10,br=1800):
    for i,m in enumerate(CH[ch]):put(M,t,strg(m,d,.5,.8,br),g,(-.5,0,.5)[i],.5)
    put(M,t,strg(BS[ch],d,.3,.6,500),g*1.3)
def sad(t0,t1,g=1):  # piano + soft strings
    P=[('Am',(69,72,76,72)),('F',(69,72,77,72)),('C',(67,72,76,79)),('G',(67,71,74,71))];b=.72;t=t0;k=0
    while t<t1-.4:
        c,mel=P[k%4];d=min(4*b,t1-t);pad(t,c,d+.3,.05*g,1200);put(M,t,piano(BS[c]+12,3),.12*g,-.2,.4)
        for i,m in enumerate(mel):
            if t+i*b<t1-.3:put(M,t+i*b,piano(m),.15*g,.15,.5)
        t+=4*b;k+=1
def tender(t0,t1,g=1):
    P=[('C',(72,76,79,76)),('G',(71,74,79,74)),('Am',(72,76,81,76)),('F',(72,77,81,77))];b=.5;t=t0;k=0
    while t<t1-.3:
        c,mel=P[k%4];d=min(4*b,t1-t);pad(t,c,d+.3,.04*g,1400)
        for i,m in enumerate(mel):
            if t+i*b<t1-.2:put(M,t+i*b,pluck(m,.9),.11*g,(-.3,.3)[i%2],.5)
        t+=4*b;k+=1
def sneaky(t0,t1,g=1):
    b=60/104/2;B=[45,0,48,0,49,0,50,49];t=t0;k=0
    while t<t1-.05:
        if B[k%8]:put(M,t,pluck(B[k%8],.4),.3*g);put(M,t,pluck(B[k%8]+24,.2),.07*g,.3)
        if k%4==2:put(M,t,hit(.05,3000,9000,60),.06*g,-.3)
        t+=b;k+=1
def fanfare(t0,t1,g=1):
    b=60/112/2;mel=[72,0,72,72,76,0,79,0,77,0,76,74,72,0,0,0,74,0,74,74,77,0,81,0,79,0,77,76,74,0,0,0];t=t0;k=0
    while t<t1-.05:
        if mel[k%32]:
            for h in(0,-5):put(M,t,brass(mel[k%32]+h-12,b*1.7),.12*g,.2,.35)
        if k%2==0:put(M,t,brass((36,43)[(k//2)%2]+(0,2)[(k//16)%2],b*1.6),.13*g,-.2,.2)
        if k%4==0:put(M,t,taiko(),.22*g,0,.2)
        if k%8 in(4,6,7):put(M,t,snare(),.09*g,.1,.2)
        t+=b;k+=1
def bounce(t0,t1,g=1):
    b=60/132/2;B=[45,57,52,57,41,53,48,53,36,52,43,55,43,55,50,55];mel=[69,0,72,71,69,0,64,0,65,0,69,67,65,0,60,0,64,67,72,0,71,0,69,0,67,0,71,0,74,0,71,0];t=t0;k=0
    while t<t1-.05:
        put(M,t,pluck(B[k%16],.25),.17*g,-.1);
        if mel[k%32]:put(M,t,pluck(mel[k%32]+12,.3),.09*g,.3,.2)
        if k%4==2:put(M,t,snare(),.05*g)
        if k%4==0:put(M,t,thud(.2,65,16),.25*g)
        t+=b;k+=1
def tension(t0,t1,g=1,bpm=70,up=True):
    d=t1-t0;put(M,t0,strg(33,d,1,.4,300),.22*g);put(M,t0,strg(45,d,1.5,.4,420),.09*g);t=t0;k=0
    while t<t1-.1:
        q=(1+((t-t0)/d if up else 0));put(M,t,taiko(),.18*g*q,0,.3);put(M,t+.22,taiko(.6),.13*g*q,0,.3);t+=60/bpm;k+=1
def epic(t0,t1,g=1):  # the Comeback theme
    b=60/92;P=['Am','F','C','G'];MEL=[[(0,69,1.5),(1.5,72,.5),(2,76,2)],[(0,77,1.5),(1.5,76,.5),(2,72,2)],[(0,76,1),(1,79,1),(2,84,2)],[(0,83,1.5),(1.5,79,.5),(2,74,2)]];t=t0;k=0
    while t<t1-.05:
        c=P[k%4];d=min(4*b,t1-t);pad(t,c,d+.1,.11*g,2600)
        for i,m in enumerate(CH[c]):put(M,t,choir(m+12,d+.2),.05*g,(-.6,0,.6)[i],.6)
        put(M,t,brass(BS[c],d),.2*g,0,.2);put(M,t,brass(BS[c]+12,d),.12*g)
        for o,m,q in MEL[k%4]:
            if t+o*b<t1-.1:put(M,t+o*b,brass(m-12,min(q*b,t1-t-o*b)),.17*g,.1,.4);put(M,t+o*b,strg(m,min(q*b,t1-t-o*b),.08,.2,3500),.08*g,-.3,.5)
        for i in range(16):
            u=t+i*b/4
            if u<t1-.05:
                put(M,u,strg(CH[c][i%3],b/4,.01,.05,1800),.05*g,(-.4,.4)[i%2])
                if i in(0,3,6,8,11,14):put(M,u,taiko(),(.34 if i%8==0 else .2)*g,0,.25)
        t+=4*b;k+=1
def chant(t,y,g=.16,k=7):
    for i in range(k):z=resample_poly(y,100,(84,92,100,108,118,96,112)[i%7]);put(X,t+rg.uniform(0,.1),bp(z,180,5000),g*rg.uniform(.7,1),rg.uniform(-.9,.9),.4)
def heart(t0,t1,dt=.9,g=.6):
    for t in np.arange(t0,t1,dt):put(X,t,thud(.3,50,11),g);put(X,t+.22,thud(.25,46,13),g*.7)
def zap(t,d,g=.3):put(X,t,bp(nz(d),120,4500)*env(d,.02,d*.5),g,0,.25);put(X,t,np.sign(np.sin(2*np.pi*(120+20*np.sin(2*np.pi*27*T(d)))*T(d)))*env(d,.02,d*.5),g*.2)
def ice(t,g=.2):
    for i,f in enumerate((2637,3136,3951,4699)):put(X,t+i*.04,ding(f,.6,9),g*.5,(-.4,.4,-.2,.2)[i],.5)
    put(X,t,hit(.4,2500,11000,10),g)
def choirpad(t0,t1,ch,g=.05):
    for i,m in enumerate(CH[ch]):put(M,t0,choir(m+12,t1-t0),g,(-.6,0,.6)[i],.7)
exec(open('score.py').read())
for n,q in L.items():put(V,q['t'],VO[n],.86)
print('voices',len(L))
# reverb and balance
ir=nz(1.9)*np.exp(-T(1.9)*3.4);irs=[bp(ir,200,6000),bp(nz(1.9)*np.exp(-T(1.9)*3.4),200,6000)]
W=np.stack([fftconvolve(R,i)[:N] for i in irs],1);W/=np.sqrt((irs[0]**2).sum())
e=np.convolve(abs(V),np.ones(7200)/7200,'same');dm=1-.55*np.minimum(1,e*8);dx=1-.42*np.minimum(1,e*8)
v2=np.stack([V,V],1)
BG=(M*1.0+W*.75)*dm[:,None]+X*.72*dx[:,None]
q0=np.ones(N)  # any line under 11 dB clear gets the bed pulled down until it is
for n,q in L.items():
    i,j=int(q['t']*SR),int((q['t']+q['d'])*SR);r=20*np.log10(np.sqrt((V[i:j]**2).mean())*1.15/(np.sqrt((BG[i:j].mean(1)**2).mean())*.8+1e-6))
    if r<11:q0[max(0,i-4800):j+2400]=np.minimum(q0[max(0,i-4800):j+2400],10**((r-11)/20))
k=np.hanning(9600);BG*=np.convolve(q0,k/k.sum(),'same')[:,None];o=np.tanh((v2*1.15+BG*.8)*1.05);o=o[:int(D*SR)];o[-int(.4*SR):]*=np.linspace(1,0,int(.4*SR))[:,None]
sf.write('mix.wav',o*.92,SR)
bg=BG.mean(1)*.8
for n,q in L.items():
    i,j=int(q['t']*SR),int((q['t']+q['d'])*SR);print(n,round(20*np.log10(np.sqrt((V[i:j]**2).mean())*1.15/(np.sqrt((bg[i:j]**2).mean())+1e-6)),1),end=' ')
