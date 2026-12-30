P='&H00B49BFF';B='&H00FFC864';G='&H0078FF82'
def C(n,parts,y=1660,size=112,col=None):
    o=L[n];end=min(o['t']+o['d']+.15,A[o['s']]-.03)
    for i,p in enumerate(parts):
        e=o['t']+parts[i+1][0] if i+1<len(parts) else end
        cap(round(o['t']+p[0],2),round(e,2),p[1],p[3] if len(p)>3 else y,p[2] if len(p)>2 else size,col or W)
HB=lambda s:"{\\c%s}%s{\\c%s}"%(Y,s,B)
HG=lambda s:"{\\c%s}%s{\\c%s}"%(W,s,G)
def big(t0,t1,s,y,z,c):ev.append(f"Dialogue: 2,{ts(t0)},{ts(t1)},T,,0,0,0,,{{\\pos(540,{y})\\fs{z}\\c{c}\\fscx60\\fscy60\\t(0,90,\\fscx112\\fscy112)\\t(90,160,\\fscx100\\fscy100)}}{s}")
HP=lambda s:"{\\c%s}%s{\\c%s}"%(W,s,P)
T_='&H00E6D278'
HT=lambda s:"{\\c%s}%s{\\c%s}"%(W,s,T_)
C('r0',[(0,"WHERE",170),(.58,HG("ARE YOU?!"),165)],1720,col=G)
C('d0',[(0,"I'M THE",150),(.5,H("LAMP!"),210)],1690)
C('r1',[(0,"I'M LOOKING",130),(.98,HG("RIGHT"),180),(1.38,HG("AT YOU!"),180)],1720,col=G)
C('d1',[(0,"NO YOU'RE "+H("NOT."),125),(1.08,"MY EYES ARE",125),(1.72,H("CLOSED."),180)],1690)
C('c0',[(0,"BOSS.",160),(.76,"JUST "+HB("GRAB HIM."),130)],1720,col=B)
C('d2',[(0,H("NUH-UH!"),180),(.92,"YOU GOTTA",130),(1.38,H("COUNT")+" FIRST!",130)],1700)
C('r2',[(0,"UGH.",170),(1.08,"HE'S RIGHT.",140),(1.8,"IT'S "+HG("THE RULES."),130)],200,col=G)
C('r3',[(0,"ONE...",170),(.7,"TWO...",170),(1.38,"UHHH...",170)],1760,col=G)
C('d3',[(0,H("THREE!"),210)],1690)
C('r4',[(0,HG("THANK YOU!"),165)],1720,col=G)
C('d4',[(.05,"HE'S "+H("NEVER"),140),(1.1,"GONNA FIND ME.",125)],1720)
C('p0',[(0,"THIS CLOSET",125),(1.1,"IS "+HT("TAKEN."),160)],1720,col=T_)
C('d5',[(0,"CAPTAIN",140),(.52,H("PIGEON?!"),180)],1700)
C('p1',[(0,HT("DO NOT"),170),(.86,"ANSWER HIM.",140)],1720,col=T_)
big(A[10]+.25,A[10]+2.5,"LIKE + SUB\\NFOR PART 8",240,120,Y)
