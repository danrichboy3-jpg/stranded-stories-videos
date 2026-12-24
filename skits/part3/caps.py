P='&H00B49BFF'
def C(n,parts,y=1520,size=108,col=None):
    o=L[n];end=min(o['t']+o['d']+.15,A[o['s']]-.03)
    for i,p in enumerate(parts):
        e=o['t']+parts[i+1][0] if i+1<len(parts) else end
        cap(round(o['t']+p[0],2),round(e,2),p[1],y,p[2] if len(p)>2 else size,col or W)
HP=lambda s:"{\\c%s}%s{\\c%s}"%(Y,s,P)
ev.append(f"Dialogue: 2,{ts(0)},{ts(2.1)},T,,0,0,0,,{{\\pos(540,300)\\fs118\\c{Y}\\t(0,90,\\fscx112\\fscy112)\\t(90,160,\\fscx100\\fscy100)}}B: GO WITH HIM")
C('d0',[(0,H("FINE!"),150),(.86,"I'LL GO WITH YOU.")])
C('d1',[(0,"BUT THE "+H("BREAD")),(.62,"COMES TOO!",125)])
C('p0',[(0,HP("GOOD."),125),(.78,"NOW CLIMB\\N"+HP("ON MY BACK."))],col=P)
C('d2',[(0,"ON YOUR"),(.72,H("WHAT?!"),180)])
C('d3',[(0,H("AAAAAAAH!!"),150),(.92,"I CHANGED MY MIND!",100),(1.86,H("I PICK A!"),140),(2.6,H("I PICK A!!"),160)],1560)
C('p1',[(0,"WELCOME TO MY"),(1.02,HP("SECRET\\NHEADQUARTERS!"),118)],1600,col=P)
C('d4',[(0,"BRO...",125),(1.08,"THIS IS A\\N"+H("BIRDHOUSE."),120)])
C('p2',[(0,"IT'S A"),(.45,HP("TACTICAL"),150),(1.08,"BIRDHOUSE.",120)],col=P)
C('p3',[(0,"LISTEN.",120),(.72,"CHRIS IS ONLY\\N"+HP("A SERVANT."))],1600,col=P)
C('p4',[(0,"SOMEONE "+HP("BIGGER")),(.92,"IS BEHIND THIS.")],1600,col=P)
C('d5',[(0,"OKAY, OKAY..."),(1.62,"WHAT IF WE JUST..."),(2.82,H("UNPLUG IT?"),145)])
C('p5',[(0,"YOU CAN'T"),(.5,HP("UNPLUG BRAINROT,"),112),(1.76,"D-RICH!",140)],col=P)
C('d6',[(0,"CAN I EAT\\N"+H("THE BREAD")+" NOW?")],1620)
t9=A[15]
ev.append(f"Dialogue: 2,{ts(t9+.25)},{ts(t9+1.95)},T,,0,0,0,,{{\\pos(540,960)\\fs150\\c{W}\\fad(350,300)}}MEANWHILE...")
