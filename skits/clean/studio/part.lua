------------------------------------------------ SKIT 20: I cleaned my room (set)
local X=6600 local EX=X+70 local DX,WZ=X+.7,3 local G={}
local function ell(sx,sy,sz,c,m) local p=part(sx,sy,sz,c,m) mk("SpecialMesh",p,{MeshType=Enum.MeshType.Sphere}) return p end
local WL={244,214,160}
local function room(x) for ix=-8,7 do box(x+ix*1.3+.65,-.25,-3,1.26,.5,24,(ix%2==0) and {206,150,98} or {194,138,88},M.Wood).Reflectance=.12 end end room(X) room(EX)
box(DX-2.15-5,7.5,WZ+.2,10,15,.4,WL) box(DX+2.15+5,7.5,WZ+.2,10,15,.4,WL) box(DX,11.85,WZ+.2,4.3,6.3,.4,WL) box(EX,7.5,5.2,24,15,.4,WL)
for _,s in {-1,1} do box(DX+s*2.3,4.35,WZ-.08,.35,8.7,.35,{255,252,244}) box(DX+s*7.3,.4,WZ-.05,9.7,.8,.2,{255,252,244}) end box(DX,8.85,WZ-.08,4.95,.4,.35,{255,252,244})
box(DX,4.3,WZ+5,4.6,9,.3,{36,26,34}) for _,s in {-1,1} do box(DX+s*2.3,4.3,WZ+2.7,.3,9,4.8,{52,38,46}) end
do local p=box(DX,10.0,WZ-.1,3.3,1.25,.15,{255,255,255}) txt(gui(p,"Front",60,.4),"CLOSET",.06,.1,.88,.8,{60,60,80}) end
-- a certificate and a neat bed for the wide floor shot
do local p=box(X-3.1,6.6,WZ-.06,2.2,2.8,.12,{150,100,60},M.Wood) local g=gui(p,"Front",70,.6) mk("Frame",g,{Position=UDim2.fromScale(.07,.06),Size=UDim2.fromScale(.86,.88),BackgroundColor3=rgb(255,250,230),BorderSizePixel=0}) txt(g,"CLEANEST\nROOM EVER",.12,.14,.76,.42,{220,60,60}) txt(g,"awarded by: me",.14,.66,.72,.16,{70,70,90},Enum.Font.PatrickHand) end
-- the door: a sheet of planks that can swell
local NX,NY=6,12 local DW,DH=4.2,8.6 G.dr={} for i=1,NX do for j=1,NY do local k=(i%2==0) and 0 or 1 local p=part(1,1,.2,rgb(36+k*12,150+k*12,170+k*12)) p:SetAttribute("i",i) table.insert(G.dr,{p,(i-.5)/NX*2-1,(j-.5)/NY*2-1}) end end
G.kn=ball(.42,{255,214,80},M.Metal)
local function bz(u,v,b,t) local e=cos(1.571*u)*cos(1.571*v) return b*(e^.75)+b*.13*e*sin(u*3.1+t*5)*cos(v*4.2-t*4) end
local function door(ang,b,t) local h=CF(DX+DW/2,DH/2,WZ-.05)*A(0,-rad(ang),0)*CF(-DW/2,0,0) for _,q in G.dr do local u,v=q[2],q[3] local w,e=bz(u,v,b,t),.04 local fx=b>0 and (bz(u+e,v,b,t)-bz(u-e,v,b,t))/(2*e)/(DW/2) or 0 local fy=b>0 and (bz(u,v+e,b,t)-bz(u,v-e,b,t))/(2*e)/(DH/2) or 0 if fx~=fx then fx=0 end if fy~=fy then fy=0 end if w~=w then w=0 end fx=min(2,max(-2,fx)) fy=min(2,max(-2,fy)) local tx,ty=V3(1,0,-fx),V3(0,1,-fy) local z=tx:Cross(ty).Unit local x=tx.Unit q[1].Size=V3(DW/NX*tx.Magnitude*1.05,DH/NY*ty.Magnitude*1.07,.2) q[1].CFrame=h*CFrame.fromMatrix(V3(u*DW/2,v*DH/2,-w),x,z:Cross(x),z) end
 local kb=b>0 and bz(-.82,-.05,b,t) or 0 G.kn.CFrame=h*CF(-.82*DW/2,-.2,-kb-.3) end
-- junk
local JC={{235,70,70},{255,190,50},{70,150,240},{120,205,100},{200,110,230},{255,140,190},{250,246,236},{255,130,50}}
local function junk(r) local c=JC[r:NextInteger(1,#JC)] local col=rgb(c[1],c[2],c[3]) local k=r:NextInteger(1,9) if k<=3 then return ell(r:NextNumber(1.1,1.8),r:NextNumber(.6,.95),r:NextNumber(.9,1.4),col,M.Fabric) elseif k==4 then return ell(.42,1.25,.42,rgb(250,248,240),M.Fabric) elseif k==5 then return part(1.7,.24,1.7,rgb(226,180,120),M.Cardboard) elseif k==6 then return part(.85,.5,.5,col,M.Metal,PT.Cylinder) elseif k==7 then return ball(r:NextNumber(.45,.95),{252,250,244}) elseif k==8 then return part(r:NextNumber(.9,1.5),r:NextNumber(.7,1.1),r:NextNumber(.7,1.2),rgb(204,156,104),M.Cardboard) else return part(.62,.4,1.35,col) end end
local function tilt(r,a) return A(r:NextNumber(-a,a),r:NextNumber(-3,3),r:NextNumber(-a,a)) end
do local r=Random.new(21) for i=0,8 do for j=0,3 do local q=junk(r) q.Parent=set q.CFrame=CF(DX+(j-1.5)*1.05+r:NextNumber(-.2,.2),.5+i*.95+r:NextNumber(-.15,.15),WZ+1.0+r:NextNumber(-.1,.35))*tilt(r,.7) end end for i=0,8 do for j=0,2 do local q=ell(1.7,1.2,1,rgb(80+i*8,60,90+j*20),M.Fabric) q.Parent=set q.CFrame=CF(DX+(j-1)*1.4,.5+i*.95,WZ+1.9) end end end
G.pk={} do local r=Random.new(8) for i=1,14 do local s=i%2==0 and 1 or -1 G.pk[i]={junk(r),s*(2.0+r:NextNumber(0,.12)),i<=10 and (-3.6+i*.72) or nil,r:NextNumber(-1.6,1.6),tilt(r,.6)} end end
local function poke(on,t,b) for i,q in G.pk do if not on then q[1].CFrame=FAR else local w=sin(t*9+i*2)*.06*(1+b) q[1].CFrame=(q[3] and CF(DX+q[2]+w,DH/2+q[3],WZ-.3) or CF(DX+q[4]+w,(i%2==0) and 8.55 or .25,WZ-.35))*q[5]*A(0,0,sin(t*7+i)*.12) end end end
G.av={} do local r=Random.new(33) for i=1,150 do G.av[i]={junk(r),r:NextNumber(-1.9,1.9),r:NextNumber(.4,8),r:NextNumber(5,12),r:NextNumber(-2.6,2.6),r:NextNumber(0,3.5),r:NextNumber(0,.55),r:NextNumber(-7,7),r:NextNumber(.2,2.4)} end end
local function flood(u) for i,q in G.av do local k=u and u-q[7]*.8 or -1 if k<=0 then q[1].CFrame=FAR else local y=max(q[9],q[3]+q[6]*k-9*k*k) q[1].CFrame=CF(DX+q[2]+q[5]*k,y,WZ-.2-min(q[4]*k,11.4))*A(q[8]*k+i,i,q[8]*k*.7) end end end
do local r=Random.new(12) for i=1,230 do local x,z=r:NextNumber(-5.5,5.5),r:NextNumber(-3.6,4.4) local h=max(.3,3.5-abs(x)*.12+min(0,z)*.62+max(0,z)*.55) local q=junk(r) q.Parent=set q.CFrame=CF(EX+x,h*(i%3==0 and r:NextNumber(.3,.8) or r:NextNumber(.82,1)),z)*tilt(r,.6) end end
-- sparkles
G.sp={} for i=1,9 do G.sp[i]={part(.1,1,.1,rgb(255,255,240),M.Neon),part(1,.1,.1,rgb(255,255,240),M.Neon)} end
local function sparkle(on,t) for i,q in G.sp do local k=on and max(0,sin(t*5+i*2.3)) or 0 if k<.05 then q[1].CFrame=FAR q[2].CFrame=FAR else local r=Random.new(i*7) local c=CF(X+r:NextNumber(-2.4,2.6),r:NextNumber(.35,.9),r:NextNumber(-5.0,-.8)) q[1].Size=V3(.08,1.0*k,.08) q[2].Size=V3(.8*k,.08,.08) q[1].CFrame=c q[2].CFrame=c end end end
-- the blue hoodie
do local b,d=rgb(52,120,240),rgb(36,90,200) G.hd={{part(1.35,1.35,.42,b,M.Fabric),CF()},{ell(1.15,.75,.75,d,M.Fabric),CF(0,.78,.08)},{ell(.7,.42,.4,rgb(24,50,120),M.Fabric),CF(0,.74,-.22)},{part(.42,1.3,.42,b,M.Fabric),CF(-.82,-.02,0)*A(0,0,-.28)},{part(.42,1.3,.42,b,M.Fabric),CF(.82,-.02,0)*A(0,0,.28)},{part(.85,.42,.1,d,M.Fabric),CF(0,-.35,-.22)},{part(.06,.55,.06,rgb(255,255,255)),CF(-.18,.3,-.24)},{part(.06,.45,.06,rgb(255,255,255)),CF(.18,.34,-.24)}} end
local function hoodie(cf) for _,q in G.hd do q[1].CFrame=cf and cf*q[2] or FAR end end
-- the mystery arm
G.ar={part(.98,2.3,.98,D["Right Arm"].Color),part(1.02,.5,1.02,rgb(30,30,36),M.Fabric)} G.am={ell(.5,.3,.5,rgb(110,190,80),M.Grass),ell(.4,.3,.4,rgb(110,190,80),M.Grass)}
local function limb(a,b) if not a then for _,q in {G.ar[1],G.ar[2],G.am[1],G.am[2]} do q.CFrame=FAR end return end local c=CFrame.lookAt(a,b) local L_=(b-a).Magnitude G.ar[1].Size=V3(.9,L_,.9) G.ar[1].CFrame=c*CF(0,0,-L_/2)*XR(90) G.ar[2].Size=V3(1.02,L_*.55,1.02) G.ar[2].CFrame=c*CF(0,0,-L_*.27)*XR(90) G.am[1].CFrame=c*CF(.1,.46,-L_*.7) G.am[2].CFrame=c*CF(-.42,.2,-L_*.62) end
-- expert gear
G.hm={ell(1.75,1.35,1.8,rgb(255,206,40)),part(.14,2.1,2.1,rgb(255,190,30),nil,PT.Cylinder),part(.3,.5,.5,rgb(90,90,100),M.Metal,PT.Cylinder),ball(.42,{255,255,220},M.Neon)}
local function helmet(on) local o={CF(0,.62,.05),CF(0,.5,.02)*A(0,0,rad(90)),CF(0,.86,-.86)*A(0,rad(90),0),CF(0,.86,-1.0)} for i,q in G.hm do q.CFrame=on and D.Head.CFrame*o[i] or FAR end end
G.bo={part(3.3,5.6,.2,rgb(120,80,50),M.Wood),part(3.05,5.35,.06,rgb(255,255,255))} do local g=gui(G.bo[2],"Front",80,.25) for i,q in {{"SOCKS",{235,90,90},.0,.17},{"PIZZA",{255,190,60},.17,.2},{"YOUR HOODIE",{70,140,250},.37,.18},{"HOMEWORK",{120,190,110},.55,.17},{"DO NOT DIG",{54,34,60},.72,.28}} do mk("Frame",g,{Position=UDim2.fromScale(0,q[3]),Size=UDim2.fromScale(1,q[4]+.01),BackgroundColor3=rgb(q[2][1],q[2][2],q[2][3]),BorderSizePixel=0}) txt(g,q[1],.05,q[3]+.025,.9,(i==5 and .11 or q[4]-.05),i==5 and {255,80,80} or {255,255,255}) end for _,x in {85,160} do local w=round(g,x,378,44,34,rgb(255,240,120),6) round(w,22,17,12,26,INK,7) end end
G.pn=part(.12,2.6,.12,rgb(255,240,200),M.Wood) G.pt=ball(.26,{255,60,60})
local function board(cf) G.bo[1].CFrame=cf or FAR G.bo[2].CFrame=cf and cf*CF(0,0,-.12) or FAR end
local function stick(a,b) if not a then G.pn.CFrame=FAR G.pt.CFrame=FAR return end G.pn.Size=V3(.12,(b-a).Magnitude,.12) G.pn.CFrame=CFrame.lookAt((a+b)/2,b)*XR(90) G.pt.CFrame=CF(b) end
-- the messy one
local E=D:Clone() E.Name="Messy" E.Parent=workspace local fE=makeFace(E,Color3.fromRGB(22,14,10)) local EE={}
add(EE,"Head",CF(.1,.86,-.12)*A(0,0,rad(80)),.62,1.7,.66,rgb(250,248,240),M.Fabric) add(EE,"Head",CF(.82,.5,-.2)*A(rad(10),0,rad(12)),.6,1.0,.62,rgb(250,248,240),M.Fabric) add(EE,"Head",CF(.84,.02,-.2)*A(rad(10),0,rad(12)),.64,.28,.66,rgb(235,70,70),M.Fabric)
for i,q in {{1.25,1.12,-.1},{-1.35,1.12,.05}} do local e=ell(.95,.36,.95,rgb(110,180,76),M.Grass) table.insert(EE,{e,"Torso",CF(q[1],q[2],q[3])}) end
do local z={{part(1.0,.14,1.1,rgb(255,206,90)),CF(-1.3,1.36,-.2)},{part(1.1,.24,.26,rgb(206,136,66)),CF(-1.3,1.4,.36)}} for _,q in z do table.insert(EE,{q[1],"Torso",q[2]}) end for i=1,3 do table.insert(EE,{part(.08,.28,.28,rgb(205,50,40),nil,PT.Cylinder),"Torso",CF(-1.55+i*.24,1.45,-.4+(i%2)*.32)*A(0,0,rad(90))}) end end
for i=1,7 do table.insert(EE,{part(.09,.9+(i%3)*.4,.09,rgb(255,224,130)),"Torso",CF(-.75+i*.24,.55,-.56)*A(0,0,rad((i-4)*9))}) end table.insert(EE,{ball(.34,{140,70,40}),"Torso",CF(-.35,.8,-.6)}) table.insert(EE,{ball(.3,{140,70,40}),"Torso",CF(.45,.5,-.62)})
do local g=fE.plate:FindFirstChildOfClass("SurfaceGui") for _,x in {92,208} do round(g,x,158,56,16,rgb(70,36,40),1).BackgroundTransparency=.45 end end
G.fy={} for i=1,5 do G.fy[i]=ball(.13,{20,18,22}) end
local function messy(cf,p,fc,t) rig(E,fE,cf or FAR,p) dress(E,EE) if fc then face(fE,fc) end for i,q in G.fy do q.CFrame=cf and E.Head.CFrame*CF(cos(t*5+i*1.3)*(1.0+i*.08),.7+sin(t*7+i*2)*.4,sin(t*5+i*1.3)*.8-.3) or FAR end end
G.du={part(.14,1.5,.14,rgb(230,190,90),M.Wood)} for i=1,9 do G.du[i+1]=ell(.5,.7,.5,rgb(255,120,190),M.Fabric) end
local function duster(cf) for i,q in G.du do q.CFrame=cf and (i==1 and cf*CF(0,.3,0) or cf*CF(cos(i*2.1)*.22,1.15+(i%3)*.26,sin(i*2.1)*.22)*A(0,i,.3)) or FAR end end
G.sh={part(.7,.45,1.4,rgb(235,60,60)),part(.74,.16,1.46,rgb(255,255,255))} local function shoe(cf) G.sh[1].CFrame=cf or FAR G.sh[2].CFrame=cf and cf*CF(0,-.26,0) or FAR end
