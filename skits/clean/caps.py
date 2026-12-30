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
C('c0',[(0,"YOU SAID",140),(.8,HB("FIVE"),190),(1.42,HB("MINUTES!"),165)],1690,col=B)
C('d0',[(0,"IT'S "+H("BEEN"),150),(.62,"FIVE MINUTES.",125)],1690)
C('c1',[(0,"I HAVE",150),(.66,HB("GRANDKIDS!"),155)],1700,col=B)
C('d1',[(0,"YOU LOOK "+H("TIRED."),125),(1.12,"YOU SHOULD",120),(1.5,"TAKE A "+H("NAP."),140)],1700)
C('c2',[(0,"LOOK",150),(.36,HB("OUTSIDE!"),165)],1700,col=B)
C('d2',[(.1,"GAS IS",150),(.72,H("HOW MUCH?!"),165)],1700)
C('c3',[(0,"THE MOVIE",130),(.6,"STARTED",130),(1.08,HB("SIXTY YEARS"),145),(2.04,"AGO!",165)],1700,col=B)
C('d3',[(0,"GOOD.",150),(.6,"WE ONLY MISSED",112),(1.36,"THE "+H("TRAILERS."),130)],1730)
C('c4',[(0,"CAN WE",145),(.64,HB("GO NOW?!"),165)],1720,col=B)
C('d4',[(.88,"YEAH.",145),(1.66,"LEMME JUST",122),(2.16,H("REST MY EYES."),130)],1700)
C('c5',[(0,HB("NOOOOO!"),200)],1700,col=B)
big(A[11]+.05,A[11]+1.3,"5 MINUTES LATER...",250,108,W)
big(A[11]+1.35,A[11]+2.75,"LIKE + SUB",250,150,Y)
