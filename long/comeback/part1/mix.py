# Part 1 sound: voices, original score, effects -> mix.wav (48 kHz stereo)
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
def crowdlaugh(t,g=.22,k=9,d=3.2):
    for i in range(k):
        y=VO[('b1','s6')[i%2]];y=y[:int(1.9*SR)] if i%2==0 else y;r=(80,88,95,104,112,120,92,108,76)[i%9];y=resample_poly(y,100,r);put(X,t+rg.uniform(0,.5)+(i//5)*.9,bp(y,200,5000)*np.minimum(1,np.arange(len(y))[::-1]/6000),g*rg.uniform(.6,1),rg.uniform(-.9,.9),.35)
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
# ================= scene by scene
wind(0,E('back'),.07);put(M,0,strg(33,11,1.5,1,260),.25);put(M,0,strg(40,11,2,1,400),.10)
for t,c in((.4,('Am',4.2)),(4.4,('F',3.2)),(7.45,('E',3.4))):
    pad(t,c[0],c[1],.09,1500)
    for i,m in enumerate(CH[c[0]]):put(M,t,choir(m+12,c[1]),.05,(-.6,0,.6)[i],.7)
for t in(.3,2.4,4.4,6.4,7.45,8.6,9.8,10.65):put(M,t,taiko(),.34,0,.4)
put(X,S('fist',.5),bp(nz(.7),100,2500)*(T(.7)/.7)**2,.3);boom(S('fist',1.15),.55);spark(S('fist',1.2),.07)
sneaky(S('fork',1.3),S('title'),1)
for k in(.35,1.2,2.1):put(X,S('fork',k+.6),hit(.12,300,2500,30),.12);put(X,S('fork',k+.9),thud(.08,300,40),.1)
boom(S('title'),1);epic(S('title'),S('wide',.3),.95)
tender(S('wide',.3),S('under',.1),1);put(X,S('sky',.1),ding(1568,1.5,3),.05,.3,.6);wind(S('sky'),E('sky'),.05)
for k in(1.3,1.65,2.0):put(X,S('under',k),hit(.25,200,3000,18),.45,(-.5,.4,.6)[int((k-1.3)/.35+.1)]);put(X,S('under',k),thud(.2,110,18),.4)
put(X,S('under',1.75),sweep(900,200,.7)*env(.7,.05,.05),.06);boom(S('under',2.45),.8);put(X,S('under',2.45),hit(.6,300,4000,8),.4)
put(X,S('under',3.0),ding(880,.4,12),.05)
sneaky(S('spoon'),S('medal')-.1,.85)
put(X,S('spoon',.1),ding(2400,.4,10),.05)
tender(S('medal',.1),S('nia',.2),1.05);spark(S('half',.1),.06)
steps(S('nia',.1),S('nia',.95),.16,.12);tender(S('nia',.3),S('under_us',1.7),1)
swell(S('under_us',1.3),.45,.3);put(X,S('under_us',1.75),thud(.3,80,12),.5);epic(S('under_us',1.75),E('under_us'),.6)
fanfare(S('plaza'),S('huh')-.05,.95);murmur(S('plaza'),S('walk'),.035);cheer(S('plaza',.1),2,.06)
for k in(.4,.65,.9):put(X,S('chris12',k),ding(990,.15,20),.06)
put(X,S('chris12',1.2),ding(523,.5,8),.12);sneaky(S('huh'),S('sterling')-.05,.8)
put(X,S('sterling',.1),bp(nz(2.3),300,6000)*(T(2.3)/2.3),.16,0,.4);riser(S('sterling'),2.3,.08,220,1320);boom(S('sterling',2.3),.8);spark(S('sterling',2.35),.1);cheer(S('sterling',2.6),3.2,.17)
fanfare(S('sterling',2.35),S('please')-.05,1);sneaky(S('please'),E('please'),.6);cheer(S('please',2.9),1.2,.05)
wind(S('walk'),E('walk'),.03);steps(S('walk',.1),E('walk'),.349,.28);tension(S('walk'),S('slap',.5),.7,72)
punch(S('slap',.55),.8);put(X,S('slap',.6),sum(np.sign(np.sin(2*np.pi*f*T(2.9))) for f in(55,82.5))*(T(2.9)/2.9),.05);riser(S('slap',.6),3.6,.1,110,1200);put(X,S('slap',.9),bp(nz(2.6),1500,9000)*(T(2.6)/2.6)**2,.09)
put(X,S('zero',.76),sweep(400,70,.7)*np.exp(-T(.7)*3),.22);put(X,S('zero',.78),thud(.5,60,8),.5)
for k in(1.75,2.0):
    for j in range(4):put(X,S('zero',k+j*.05),np.sin(2*np.pi*4300*T(.04))*np.sin(np.pi*T(.04)/.04),.05,.5)
crowdlaugh(S('laugh',.1),.2,10);bounce(S('laugh'),E('laugh'),.6)
sneaky(S('sideways'),S('still',.7),.8)
for j in range(5):put(X,S('still',2.3+j*.06) if False else S('still',.25+j*.05),np.sin(2*np.pi*4300*T(.04))*np.sin(np.pi*T(.04)/.04),.05,-.5)
tension(S('broken'),S('broken',4.3),.7,100);swell(S('broken',3.9),.45,.25);epic(S('broken',4.4),E('broken')-.05,.6);boom(S('broken',4.4),.4)
put(M,S('whatdo'),strg(33,A[NM.index('laugh2')]-S('whatdo'),.3,.1,260),.2)
crowdlaugh(S('laugh2',.0),.24,14);bounce(S('laugh2'),E('laugh2'),.6)
put(M,S('losing'),strg(33,E('losing')-S('losing'),.4,.5,260),.2);boom(S('losing',2.35),.45);crowdlaugh(S('losing',3.6),.1,6)
# 4
bounce(S('mud'),S('fence',.55),1.0);punch(S('mud',1.55));put(X,S('mud',2.12),hit(.5,100,1800,9),.7);put(X,S('mud',2.12),thud(.3,70,12),.6)
spark(S('tickled',1.8),.06)
put(X,S('tomato',.75),sweep(500,900,.6)*env(.6,.1,.1),.04);put(X,S('tomato',1.35),hit(.3,150,2500,16),.9);put(X,S('tomato',1.36),thud(.15,140,22),.5);crowdlaugh(S('tomato',1.5),.11,5);spark(S('tomato',1.8),.05)
punch(S('massage',.5),1.1);put(X,S('massage',.75),bp(nz(.8),200,2500)*env(.8,.05,.4),.3);put(X,S('massage',1.35),thud(.2,90,16),.5);spark(S('massage',1.5),.05)
put(X,S('shop',.45),hit(.2,200,2500,20),.5);put(X,S('shop',.6),whoosh(.9),.3);boom(S('shop',1.5),.55);put(X,S('shop',2.2),thud(.12,220,25),.4);spark(S('shop',2.3),.05)
put(X,S('fence',.1),sweep(1200,500,.5)*env(.5,.1,.05),.05);boom(S('fence',.6),.9)
for k in range(9):put(X,S('fence',.6+k*.05),hit(.12,500,5000,30),.5,rg.uniform(-.7,.7))
put(X,S('fence',2.4),pluck(84,.3),.2);sneaky(S('fence',2.4),S('night')-.1,.85)
wind(S('night'),E('glow'),.035);sad(S('night',.1),S('glow',1.4),.95)
for k in np.arange(S('night'),E('getshit'),1.37):
    for j in range(3):put(X,k+j*.06,np.sin(2*np.pi*4100*T(.04))*np.sin(np.pi*T(.04)/.04),.022,.7)
riser(S('glow',.9),1.3,.06,220,880);spark(S('glow',2.15),.10);put(X,S('glow',2.15),thud(1.2,55,3),.5);put(M,S('glow',2.1),choir(69,1.6),.09,0,.7);put(M,S('glow',2.1),choir(76,1.6),.06,0,.7)
# 5
rain(S('rain'),E('rust'),.045);put(X,S('rain',.2),bp(nz(2),40,200)*env(2,.4,1.4),.35,0,.4)
sad(S('rain',.2),S('azero'),1.05);put(X,S('rain',1.5),sweep(700,260,2.1)*env(2.1,.4,.2),.03);boom(S('rain',3.6),.4)
put(X,S('umbrella',1.2),hit(.25,300,3000,14),.4);steps(S('umbrella',.1),S('umbrella',1.0),.24,.25)
put(M,S('azero'),strg(33,E('drop')-S('azero'),.2,1,240),.22);put(M,S('azero',2.3),piano(57,4),.22,0,.5);put(M,S('drop',.2),piano(60,4),.16,0,.5);put(M,S('drop',1.5),piano(52,4),.18,0,.5)
put(X,S('drop',1.7),hit(.2,300,3000,20),.18)
for k in(2.3,3.1,3.9):put(X,S('drop',k),thud(.4,50,9),.6);put(X,S('drop',k+.2),thud(.3,46,11),.4)
spark(S('drop',3.4),.08);sneaky(S('rust'),E('rust'),.6);put(X,E('rust')-1.0,bp(nz(1.6),40,160)*env(1.6,.1,1.3),.5,0,.4)
# 6
wind(S('bridge'),E('nobody'),.055);tension(S('bridge'),S('charge'),.9,64);steps(S('bridge',.1),S('bridge',3.8),.449,.2);murmur(S('bridge'),S('charge'),.02)
riser(S('charge',.3),E('plant')-S('charge',.3),.12,70,1100);swell(S('charge',.3),E('plant')-S('charge',.3),.45);tension(S('charge'),S('blast')-.05,1.3,132);put(X,S('charge',.4),sum(np.sin(2*np.pi*f*T(7.5)) for f in(110,165,220.7))*(T(7.5)/7.5),.05,0,.4)
put(X,S('blast',.35),bp(nz(2.2),80,3500)*env(2.2,.03,.6),.7,0,.3);put(X,S('blast',.35),np.sign(np.sin(2*np.pi*(90+8*np.sin(2*np.pi*31*T(2))) *T(2)))*env(2,.03,.5),.10);boom(S('blast',.35),.7);boom(S('blast',1.5),1.3);boom(S('blast',1.75),.7)
for k in range(12):put(X,S('blast',1.6+k*.13),hit(.5,80,1800,9),.4,rg.uniform(-.8,.8),.3)
d=E('fall')-S('fall');put(X,S('fall'),bp(nz(d),200,1400)*env(d,.4,.3)*(.6+.4*T(d)/d),.13)
for i,m in enumerate((57,64,69,72)):put(M,S('fall',.1+i*.25),choir(m,d-.4-i*.25),.085,(-.5,.5,-.2,.2)[i],.8)
for k,m in enumerate((76,74,72,71,69)):put(M,S('fall',.3+k*.85),piano(m,3),.2,0,.7)
boom(E('fall')-.05,.8)
steps(S('nobody',.2),E('nobody'),.42,.07);sad(S('nobody',.3),E('nobody'),.9)
# 7
rain(S('junk'),S('teacup'),.055);put(X,S('junk',.3),bp(nz(2.4),40,180)*env(2.4,.1,2),.5,0,.4);steps(S('junk',.1),S('junk',2.0),.285,.25);put(M,S('junk'),strg(33,S('beam',.9)-S('junk'),1,.1,240),.2);put(M,S('junk',.4),piano(57,4),.16,0,.5);put(M,S('junk',2.6),piano(53,4),.16,0,.5)
for k in(1.02,1.12,1.3):put(X,S('scanner',k),hit(.05,1500,8000,60),.2)
put(X,S('scanner',1.5),ding(440,.4,9),.10)
for k in(2.7,2.82,2.95):put(X,S('scanner',k),hit(.05,1500,8000,60),.2)
put(X,S('scanner',3.1),ding(440,.4,9),.12);put(X,S('scanner',3.28),ding(880,.9,5),.14,0,.5);riser(S('scanner',3.3),S('beam',.95)-S('scanner',3.3),.10,82,660)
for k in(.0,.75,1.5,2.2):put(X,S('eyes',k),thud(.5,48,7),.8)
spark(S('eyes',.75),.09);put(X,S('beam',.2),bp(nz(.75),100,5000)*(T(.75)/.75)**2,.5)
boom(S('beam',.95),1.5);boom(S('beam',1.25),.8);put(X,S('beam',.95),bp(nz(3.6),70,2600)*env(3.6,.02,1.4),.55,0,.4);epic(S('beam',.95),S('teacup')-.02,1.25)
put(X,S('teacup',1.1),ding(3100,.8,8),.18,0,.4);put(X,S('teacup',1.1),hit(.12,2500,9000,40),.3);put(M,S('teacup'),strg(76,1.1,.2,.05,2500),.03);put(X,S('teacup',1.6),ding(2600,.5,9),.08)
rain(S('what'),S('end',.3),.045);put(M,S('what'),strg(33,S('again',1.0)-S('what'),.2,.4,240),.22);put(X,S('again',.4),bp(nz(1.4),1500,8000)*np.exp(-T(1.4)*2),.08)
boom(S('again',2.95),1.0);epic(S('again',3.0),D-.25,1.15);boom(S('end'),1.2)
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
