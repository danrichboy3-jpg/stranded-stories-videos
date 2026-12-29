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
C('c0',[(0,HB("BRO!"),180),(.47,"GET "+HB("OFF"),165),(1.12,"THE CEILING!",140)],1690,col=B)
C('d0',[(0,"I'M "+H("NOT"),165),(.42,H("SCARED!"),175),(1.12,"I'M STRETCHING.",120)],1560)
C('c1',[(0,"THE GAME'S",130),(.68,"STILL "+HB("LOADING!"),130)],1700,col=B)
C('d1',[(.08,"THE LOADING BAR",120),(.9,H("LOOKED")+" AT ME.",130)],1600)
C('c2',[(0,"THEN WHY AM I",120),(1.0,HB("HOLDING")+" YOU?",130)],1720,col=B)
C('d2',[(0,"'CAUSE "+H("YOU"),150),(.86,"LOOK "+H("SCARED."),140)],1720)
C('d3',[(.04,H("AAAH!"),210),(.72,"IT'S "+H("HIDEOUS!"),145)],1470)
C('c3',[(0,"THAT'S YOUR",130),(.88,HB("REFLECTION!"),155)],1700,col=B)
C('d4',[(0,"OH.",160),(.68,"HE'S KINDA",130),(1.3,H("HANDSOME."),155)],1470)
C('c4',[(0,"WAIT.",150),(.4,"THEN WHO'S",130),(1.36,HB("THAT?!"),180)],1470,col=B)
C('m0',[(0,"IT IS "+HP("TWO"),160),(1.14,"IN THE "+HP("MORNING!"),130)],1700,col=P)
C('d5',[(0,"WE'RE "+H("STRETCHING!"),120)],850)
C('m1',[(0,"GET "+HP("OFF"),170),(.76,"MY "+HP("CEILING!"),150)],1720,col=P)
big(A[11]+1.35,A[11]+2.7,"LIKE + SUB",850,150,Y)
