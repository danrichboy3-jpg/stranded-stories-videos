local function frame(T)
 local s,acc=1,0 while s<#LEN and T>=acc+LEN[s] do acc+=LEN[s] s+=1 end local u=T-acc local t=T local tk=talkat(s,u)
 rig(C,fC,FAR) rig(D,fD,FAR) for _,l in {capeC,capeP,sweat,G.orb,G.au,G.gs,G.bb} do for _,q in l do q.CFrame=FAR end end G.pil.CFrame=FAR G.ring.CFrame=FAR pigeon(FAR,{},0) for _,q in capeP do q.CFrame=FAR end PMO.CFrame=FAR
 palms(0,0) sparks(nil,t,0,1) halo(true) moth() lever() disp() fog(V3(),t,0,1) G.fc.CFrame=FAR G.rl2.Brightness=0 dgreen(0) green(true) G.fg2.LightInfluence=.7 rules() peep() doors(0,0) lid(0,false) lamp(nil) sgn(nil)
 local dark=s>=11 if dark then if mood~="dark" then setmood("lab") mood="dark" L.Ambient=rgb(46,42,66) L.OutdoorAmbient=rgb(30,28,44) L.ExposureCompensation=.1 G.kl.Brightness=0 end else setmood("lab") L.ExposureCompensation=.12 end
 cc.Saturation=.14 cc.Brightness=0 cc.Contrast=.08 cc.TintColor=Color3.new(1,1,1) G.ql.Brightness=.4 tubes(1.3,t) for _,l in G.rl do l.Brightness*=.4 end
 if s==2 or s==4 or s==5 or s==6 or s==9 or s>=11 then BOSS(FAR,{},0,t,0) end
 local H0=V3(HX,0,0) local stiff={ra=arm(0,62),la=arm(0,-62)}
 local shut={eye="shut",by=2,bt=14}
 if s==1 then
  rig(D,fD,CF(HX-.25,3,-.6)*A(0,rad(-4),0),{head=A(0,0,rad(2)),ra=stiff.ra,la=stiff.la}) face(fD,{eye="shut",by=14,bt=-8,mouth="grin",talk=.12}) lamp(true,sin(t*13)*3)
  local cf=CF(HX+.55,5.75,3.6) BOSS(cf,{torso=XR(-14),head=A(rad(-4+tk*8),rad(5),rad(-10+sin(t*31)*tk*3)),ra=arm(118+tk*16,30),la=arm(118+tk*16,-30)},1,t,0) face(BFACE,{eye="wide",pup=9,lx=-.3,ly=1.0,by=-8,bt=30,mouth="open",talk=max(.35,tk),mw=92,mh=70})
  local a=shake(t,.035*tk) shot(V3(HX,6.0,-9.0+u*.35)+a,V3(HX+.1,6.45,0)+a,54,-2,12,.05)
 elseif s==2 then
  rig(D,fD,CF(HX,3,0)*A(0,rad(6),0),{head=A(rad(-3+tk*5),0,rad(-4+sin(t*16)*tk*4)),ra=stiff.ra,la=stiff.la}) face(fD,{eye="shut",by=16,bt=-10,mouth="open",talk=max(.12,tk),mw=74,mh=60}) lamp(true,sin(t*16)*6*tk) shot(V3(HX+.35,5.3,-6.0+u*.25),V3(HX,5.25,0),52,4,5,.2)
 elseif s==3 then
  local cf=CF(HX,5.6,3) local tor=XR(-10) local tr=cf*tor local hp=(tr*CF(0,3.4,-1.6)).Position BOSS(cf,{torso=tor,head=A(rad(3+tk*8),rad(sin(t*9)*4),rad(6+sin(t*33)*3)),ra=arm(72+tk*10,-14),la=aimb(tr,-1,hp+V3(-1.9,.2,-.6))},1,t,0) face(BFACE,{eye="wide",pup=7,by=-10,bt=32,mouth="open",talk=max(.3,tk),mw=96,mh=74}) local a=shake(t,.05) shot(V3(HX-.7,6.7,-6.3+u*.4)+a,V3(HX-.1,8.3,3)+a,54,-6,9,.1)
 elseif s==4 then
  local no=u<1.0 and sin(t*15)*13 or 0 rig(D,fD,CF(HX,3,0)*A(0,rad(-10),0),{head=A(rad(tk*4),rad(no),rad(6)),ra=u>1.05 and A(rad(148+sin(t*14)*4),0,rad(-26)) or stiff.ra,la=stiff.la}) face(fD,{eye="shut",by=u>1.05 and 20 or 8,bt=-6,mouth="open",talk=max(.08,tk),mw=60,mh=46}) lamp(true,no*.5) shot(V3(HX-.5,5.2,-6.1+u*.2),V3(HX,5.2,0),52,-4,5,.2)
 elseif s==5 then
  local pull=u>1.05 and u<1.35 local off=u>1.12 rig(D,fD,CF(HX-1.15,3,.1),{ra=arm(0,16),la=stiff.la}) face(fD,{eye="shut",by=10,bt=-6,mouth="flat"}) lamp(not off,pull and -5 or 0)
  local cf=CF(HX+1.35,3,-.1)*A(0,rad(8),0) local tr=cf*XR(2) chris(cf,{torso=XR(2),head=A(rad(tk*6),rad(5),rad(6)),ra=A(rad(20),0,rad(14)),la=aim(tr,-1,G.ch[2].Position+V3(.1,0,-.1)),rl=CF(),ll=CF()},{eye="half",lx=-.2,by=-4,b1=-8,bt=4,mouth="open",talk=max(.06,tk*.8),mw=50,mh=42},t,false)
  shot(V3(HX+.1,5.0,-8.6+u*.25),V3(HX+.05,5.0,0),52,2,8,.1)
 elseif s==6 then
  local w=sin(t*17)*14 rig(D,fD,CF(HX,3,0)*A(0,rad(8),0),{torso=XR(-5),head=A(rad(2+tk*7),0,rad(-7+sin(t*20)*3)),ra=A(rad(128),0,rad(-6+w)),la=A(rad(-14),0,rad(-46))}) face(fD,{eye="half",by=-6+tk*8,b1=-12,bt=20,mouth="open",talk=max(.1,tk),mw=76,mh=62}) lamp(true,sin(t*20)*4) shot(V3(HX+.5,5.1,-6.3+u*.3),V3(HX+.05,5.2,0),52,5,5,.2)
 elseif s==7 then
  local cf=CF(HX+.35,5.3,3) local tor=XR(-9) local tr=cf*tor local bk=(tr*CF(-.9,1.0,-2.7)) BOSS(cf,{torso=tor,head=A(rad(-7+tk*5),rad(4),rad(8)),ra=arm(18,8),la=aimb(tr,-1,bk.Position)},1,t,0) face(BFACE,{eye="half",ly=u>.7 and .4 or 0,lx=u>.7 and -.4 or 0,by=16,bt=-22,mouth="open",talk=max(.06,tk*.7),mw=56,mh=44}) rules(bk*CF(0,.1,-.5)*A(rad(10),rad(-6),rad(-6))) shot(V3(HX+.1,7.6,-6.0+u*.2),V3(HX+.1,7.9,3),55,3,9,.1)
 elseif s==8 then
  local cnt=u<2.35 local cf=CF(HX+.3,5.75,3.6) local tor=XR(-3) local tr=cf*tor local hd=tr*CF(0,3.5,-1.75) BOSS(cf,{torso=tor,head=A(rad(cnt and 0 or -5),rad(cnt and 0 or 8),rad(cnt and -3 or -9)),ra=cnt and aimb(tr,1,(hd*CF(.55,0,0)).Position) or aimb(tr,1,(tr*CF(1.4,2.0,-1.8)).Position),la=cnt and aimb(tr,-1,(hd*CF(-.9,-.1,0)).Position) or arm(20,-8)},1,t,0) face(BFACE,cnt and {eye="shut",mouth="open",talk=max(.06,tk),mw=60,mh=44} or {eye="wide",pup=16,lx=.7,ly=-1.0,by=20,bt=-16,mouth="open",talk=max(.12,tk*.5),mw=40,mh=34})
  local x=lerp(-3.4,3.8,pr(u,.05,2.2)) local w=sin(u*16) if u<2.25 then rig(D,fD,CF(HX+x,2.8+abs(w)*.2,-.6)*A(0,rad(-58),0),{torso=XR(-10),head=A(rad(4),rad(48),rad(4)),ra=arm(76+w*14,-8),la=arm(76-w*14,8),rl=arm(w*38,0),ll=arm(-w*38,0)}) face(fD,{eye="wide",pup=16,lx=.4,by=14,bt=-8,mouth="grin",talk=.2}) lamp(true,w*5) end shot(V3(HX,6.0,-9.0+u*.12),V3(HX+.1,6.45,0),54,0,13,.05)
 elseif s==9 then
  local o=back(pr(u,0,.16)) doors(4,112*o) rig(D,fD,CF(WX+.35,3.2,11.1-o*1.5),{torso=A(rad(-20),0,rad(-8)),head=A(rad(16+tk*6),0,rad(8)),ra=A(rad(155),0,rad(16)),la=A(rad(20),0,rad(-10))}) face(fD,{eye="wide",pup=16,by=18,bt=-8,mouth="open",talk=max(.3,tk),mw=94,mh=78}) lamp(true,(1-pr(u,0,.5))*14*sin(u*30)) local a=shake(t,.03*tk) shot(V3(WX-.1,5.4,1.2+u*.5)+a,V3(WX+.05,5.5,9.6)+a,54,-3,9,.1)
 elseif s==10 then
  local cf=CF(HX,5.6,3) local w=sin(t*16)*16 BOSS(cf,{torso=XR(-3),head=A(rad(tk*6),rad(-6),rad(10)),ra=arm(160,18+w),la=arm(20,-8)},1,t,0) face(BFACE,{eye="shut",by=20,bt=-12,mouth="grin",talk=.3+tk*.6}) shot(V3(HX+.4,8.2,-5.4+u*.3),V3(HX+.3,8.5,3),56,4,9,.1)
 else
  local DX2,FL=CI-.75,18 G.cl.Brightness=.75
  if s==11 then rig(D,fD,CF(DX2,FL,-.6),{head=A(rad(tk*5),rad(4),rad(-6+sin(t*24)*tk*3)),ra=A(rad(60),0,rad(-46)),la=A(rad(56),0,rad(46))}) face(fD,{eye="half",by=8,bt=16,mouth="grin",talk=.15+tk*.7}) lamp(false,0) local k=u>.75 and ((u>1.15 and u<1.25) and .1 or eo(pr(u,.75,.9))) or 0 peep(V3(CI+1.05,FL+3.3,.6),k,-.8) shot(V3(CI,19.9,-8.0+u*.35),V3(CI+.05,20.1,0),52,-3,8,.1)
  else
   local wing=s==14 and eo(pr(u,.0,.18)) or 0 local look=s==13 local gulp=s==14 and u>1.75
   pigeon(CF(CI+1.0,FL-1.0,1.3)*A(0,rad(14),0),{torso=XR(-4),head=A(rad(4+tk*(s==13 and 0 or 7)),rad(s==14 and u>1.0 and -20 or 14),0),talk=s==13 and 0 or tk,ra=A(rad(-12),0,rad(18)),la=A(rad(lerp(-10,70,wing)),0,rad(lerp(-22,20,wing))),lift=4},t)
   rig(D,fD,CF(DX2,FL,-.7)*A(0,rad(s==12 and -4 or -8),0),{torso=XR(s==13 and 4 or 0),head=A(rad(s==13 and 6+tk*5 or 0),rad(s==12 and (u<.5 and 0 or -26) or s==13 and -20 or 0),rad(s==14 and sin(t*30)*2 or -4)),ra=arm(10,4),la=arm(10,-6)}) face(fD,s==12 and {eye="wide",pup=u<.5 and 20 or 9,lx=.9,ly=-.3,by=18,bt=-12,mouth="flat"} or s==13 and {eye="wide",pup=8,lx=.8,ly=-.4,by=24,bt=-16,mouth="open",talk=max(.2,tk),mw=60,mh=56} or {eye="wide",pup=9,lx=sin(t*6)*.5,ly=.2,by=22,bt=-16,mouth=gulp and "open" or "flat",talk=.9,mw=90,mh=74}) lamp(true,s==13 and sin(t*40)*5 or 0)
   local a=shake(t,s==13 and .02 or 0) if s==12 then shot(V3(CI+.1,20.4,-8.4+u*.3)+a,V3(CI+.1,20.4,0)+a,54,2,8,.1) elseif s==13 then shot(V3(DX2-.6,19.9,-5.9+u*.3)+a,V3(DX2+.1,20.1,-.7)+a,52,-6,6,.1) else shot(V3(CI+.1,20.3,-8.6+u*.2),V3(CI+.1,20.5,0),54,-1,8,.1) end
  end
 end
 G.key.CFrame=CF((cam.CFrame*CF(0,0,1)).Position+V3(0,1.2,0))
end
