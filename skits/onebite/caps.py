B='&H00FFC864'
def C(n,parts,y=1520,size=110,col=None):
    o=L[n];end=min(o['t']+o['d']+.15,A[o['s']]-.03)
    for i,p in enumerate(parts):
        e=o['t']+parts[i+1][0] if i+1<len(parts) else end
        cap(round(o['t']+p[0],2),round(e,2),p[1],y,p[2] if len(p)>2 else size,col or W)
HB=lambda s:"{\\c%s}%s{\\c%s}"%(Y,s,B)
C('c0',[(0,"I SAID"),(.7,HB("ONE BITE!"),165)],1640,col=B)
C('d0',[(0,"THIS "+H("IS"),130),(.6,H("ONE BITE!"),150)],1650)
C('c1',[(0,"THAT'S THE\\NWHOLE "+HB("BOX!"),130)],1560,col=B)
C('d1',[(0,"MMM.",150),(1.24,H("CRUNCHY."),160)],1640)
C('c2',[(0,"BRO...",130),(.9,"MY "+HB("TABLE?!"),160)],1650,col=B)
C('d2',[(0,"NEEDED MORE"),(.62,H("SAUCE."),170)],1640)
C('c3',[(0,"THAT WALL IS"),(.88,HB("LOAD-BEARING!"),128)],1640,col=B)
C('d3',[(0,"OKAY.",130),(1.3,H("NOW")+" I'M FULL.",135)],1720)
C('c4',[(0,"AT LEAST...",115),(1.33,"I SAVED\\N"+HB("ONE SLICE."),130)],1680,col=B)
C('d4',[(0,"LEMME GET...",120),(1.4,H("ONE BITE."),160)],1700)
