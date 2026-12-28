B='&H00FFC864'
def C(n,parts,y=1660,size=112,col=None):
    o=L[n];end=min(o['t']+o['d']+.15,A[o['s']]-.03)
    for i,p in enumerate(parts):
        e=o['t']+parts[i+1][0] if i+1<len(parts) else end
        cap(round(o['t']+p[0],2),round(e,2),p[1],p[3] if len(p)>3 else y,p[2] if len(p)>2 else size,col or W)
HB=lambda s:"{\\c%s}%s{\\c%s}"%(Y,s,B)
def big(t0,t1,s,y,z,c):ev.append(f"Dialogue: 2,{ts(t0)},{ts(t1)},T,,0,0,0,,{{\\pos(540,{y})\\fs{z}\\c{c}\\fscx60\\fscy60\\t(0,90,\\fscx112\\fscy112)\\t(90,160,\\fscx100\\fscy100)}}{s}")
C('c0',[(0,HB("BRO!"),170),(.44,"THE "+HB("WI-FI"),140),(1.0,"WENT OUT FOR",120),(1.55,HB("FIVE SECONDS!"),145)],1690,col=B)
C('d0',[(0,H("FIVE?"),170),(.82,"WE STOPPED",130),(1.45,"COUNTING",130),(1.86,"AT "+H("TWO."),160)],1690)
C('c1',[(0,"WHO IS "+HB("WE?!"),150)],1690,col=B)
C('d1',[(0,"MY WIFE.",145),(.87,H("LINDA."),175)],1700)
C('c2',[(0,"THAT'S A "+HB("MOP!"),145)],1690,col=B)
C('d2',[(0,"SHE CAN "+H("HEAR YOU!"),115)],1700)
C('c3',[(0,"WHY IS THE",125),(.6,HB("COUCH"),165),(1.0,"ON "+HB("FIRE?!"),165)],1700,col=B)
C('d3',[(0,"IT WAS A",130),(.52,H("LONG WINTER."),145)],1720)
C('c4',[(0,"JUST RESTART",125),(.95,"THE "+HB("ROUTER!"),150)],1700,col=B)
C('d4',[(0,"WE "+H("BURIED HIM"),125),(.8,"THIS MORNING.",120)],1790)
C('d5',[(0,H("OH!"),160),(.36,"IT'S "+H("BACK."),145)],1790)
C('c5',[(0,"WHAT ABOUT",125),(.6,HB("LINDA?!"),175)],1690,col=B)
C('d6',[(0,"WHO?",165)],1690)
C('d7',[(0,H("LINDA!"),190),(1.18,"I "+H("MISSED YOU!"),135)],1700)
big(A[12]+3.12,A[13],"LIKE + SUB\\NFOR LINDA",1690,125,Y)
