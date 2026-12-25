P='&H00B45AFF'
def C(n,parts,y=1520,size=110,col=None):
    o=L[n];end=min(o['t']+o['d']+.15,A[o['s']]-.03)
    for i,p in enumerate(parts):
        e=o['t']+parts[i+1][0] if i+1<len(parts) else end
        cap(round(o['t']+p[0],2),round(e,2),p[1],y,p[2] if len(p)>2 else size,col or W)
HP=lambda s:"{\\c%s}%s{\\c%s}"%(Y,s,P)
C('d0',[(0,"MOM!",150),(.82,"THIS IS AN\\N"+H("ICE CUBE!"),125)],1560)
C('m0',[(0,"AND?",140),(.92,"WE HAVE "+HP("FOOD")+"\\NAT HOME.")],col=P)
C('d1',[(0,"THE FRIDGE\\NONLY HAS"),(.95,"A "+H("LIGHT BULB!"),130)])
C('m1',[(0,"THEN "+HP("COOK")+" IT!",135)],col=P)
C('d2',[(0,"CHEF D-RICH."),(1.15,H("MEDIUM RARE."),130)],1640)
C('d3',[(0,"MY DINNER..."),(.72,H("EVAPORATED."),125)],1640)
C('d4',[(0,"HOLD UP.",130),(.9,"WHY DO I SMELL"),(1.6,H("FRIES?"),165)],1560)
C('d5',[(0,H("MOM?!"),200)],1600)
C('m2',[(0,"...WE HAVE "+HP("FOOD")+"\\NAT HOME.")],1040,col=P)
