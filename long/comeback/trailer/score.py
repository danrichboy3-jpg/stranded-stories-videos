# strongest man alive ... or soup
boom(.02,.9);choirpad(0,E('knights'),'Am',.07);put(M,0,strg(33,E('knights'),1,.2,300),.22);heart(.6,E('knights')-.2,.95,.5);swell(S('knights',3.2),1.0,.25)
put(X,S('fork',.02),sweep(700,250,.35)*env(.35,.02,.1),.07);put(X,S('fork',.05),ding(1300,.4,10),.07);sneaky(S('fork',.45),E('fork'),.75);put(X,S('fork',4.75),ding(1900,.3,12),.06)
tender(S('city'),S('city',2.6),.7);wind(S('city'),E('city'),.03);swell(S('city',1.9),1.4,.22)
boom(S('zero'),.6);put(X,S('zero',.1),sweep(400,70,.7)*np.exp(-T(.7)*3),.2);crowdlaugh(S('zero',3.1),.13,5);crowdlaugh(S('losing',2.6),.13,5)
boom(S('broken',.35),.5);spark(S('broken',.4),.07);sneaky(S('hitme'),E('losing')-.3,.75);spark(S('hitme',2.2),.06)
boom(S('dark',.05),.9);heart(S('dark',.4),E('dark'),.7,.55)
wind(S('punch'),E('punch'),.03);sneaky(S('punch'),E('punch'),.7);put(X,S('punch',2.45),ding(700,.3,10),.06)
punch(S('bam',.17),1.2)
for k in range(8):put(X,S('bam',.69+k*.05),hit(.15,300,4000,22),.45,rg.uniform(-.7,.7))
boom(S('bam',.69),.6)
# hits pile up, no explanation
epic(S('montage'),E('beams'),1.1);boom(S('montage'),.8)
for k in range(3):punch(S('montage',.14+k*.92),1);spark(S('montage',.24+k*.92),.03)
boom(S('chant'),.9);cheer(S('chant'),1.4,.13);chant(S('chant',.1),resample_poly(sf.read('../part2/v/b2.wav')[0],2,1)[:int(1.2*SR)]*3,.12)
boom(S('beams',.4),1);zap(S('beams',.4),.8,.45)
# goodbye... zero
tension(S('blast'),E('blast'),1.2,132);riser(S('blast'),2.4,.15,70,1300);swell(S('blast'),2.42,.55);boom(E('blast')-.08,1.2)
t=S('title',2.0);boom(t,1.8);spark(t+.05,.1);epic(t,E('title')-.1,1.15);boom(E('title')-.12,.6)
# button
rain(S('button'),E('button'),.03);sneaky(S('button',.1),S('button',4.9),.6);put(X,S('button',5.3),ding(1900,.4,9),.07)
boom(S('end'),1.2);epic(S('end'),E('end')-.05,.85)
