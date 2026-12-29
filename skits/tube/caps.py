P='&H00B49BFF';B='&H00FFC864';G='&H0078FF82'
def C(n,parts,y=1660,size=112,col=None):
    o=L[n];end=min(o['t']+o['d']+.15,A[o['s']]-.03)
    for i,p in enumerate(parts):
        e=o['t']+parts[i+1][0] if i+1<len(parts) else end
        cap(round(o['t']+p[0],2),round(e,2),p[1],p[3] if len(p)>3 else y,p[2] if len(p)>2 else size,col or W)
HB=lambda s:"{\\c%s}%s{\\c%s}"%(Y,s,B)
HG=lambda s:"{\\c%s}%s{\\c%s}"%(W,s,G)
def big(t0,t1,s,y,z,c):ev.append(f"Dialogue: 2,{ts(t0)},{ts(t1)},T,,0,0,0,,{{\\pos(540,{y})\\fs{z}\\c{c}\\fscx60\\fscy60\\t(0,90,\\fscx112\\fscy112)\\t(90,160,\\fscx100\\fscy100)}}{s}")
C('r0',[(0,HG("EMPTY!"),180),(.64,"HIS HEAD",140),(1.04,"IS "+HG("EMPTY!"),165)],1690,col=G)
C('d0',[(0,H("BRO!"),180),(.55,"I'M THE",135),(1.05,H("SMART")+" FRIEND.",130)],1690)
C('r1',[(0,"THEN WHAT IS",120),(.5,HG("TWO PLUS TWO?"),125)],1720,col=G)
C('d1',[(0,"WHICH",150),(.46,H("TWO?"),180)],1690)
C('r2',[(0,"MORE "+HG("BRAINROT!"),125),(1.08,HG("MORE!"),190)],1700,col=G)
C('d2',[(.1,"OHH,",150),(1.12,"I "+H("FEEL IT..."),135),(2.4,"I FEEL...",140),(2.92,H("KINDA HUNGRY."),130)],1700)
C('c0',[(0,"I TRIED TO",120),(.65,HB("TELL YOU."),145),(1.24,HB("TEN YEARS"),150),(2.24,"I'VE DEALT",120),(2.6,"WITH THIS.",125)],1700,col=B)
C('r3',[(0,"THIS MACHINE",120),(.8,HG("NEVER"),180),(1.2,"FAILS!",165)],1700,col=G)
C('d3',[(0,"DID YOU TURN",120),(.45,"IT "+H("OFF"),160),(.78,"AND BACK "+H("ON?"),130)],1700)
C('r4',[(0,"...NO.",150)],1700,col=G)
C('d4',[(0,H("SMART FRIEND."),130)],1500)
C('r5',[(0,"WAIT.",150),(.4,"THE "+HG("TUBE!"),165)],1700,col=G)
C('r6',[(0,"IT'S...",170)],300,col=G)
big(A[11]+1.75,A[11]+3.17,"LIKE + SUB\\NFOR PART 7",300,125,Y)
