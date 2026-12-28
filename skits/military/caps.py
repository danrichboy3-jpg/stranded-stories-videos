B='&H00FFC864'
def C(n,parts,y=1660,size=112,col=None):
    o=L[n];end=min(o['t']+o['d']+.15,A[o['s']]-.03)
    for i,p in enumerate(parts):
        e=o['t']+parts[i+1][0] if i+1<len(parts) else end
        cap(round(o['t']+p[0],2),round(e,2),p[1],p[3] if len(p)>3 else y,p[2] if len(p)>2 else size,col or W)
HB=lambda s:"{\\c%s}%s{\\c%s}"%(Y,s,B)
def big(t0,t1,s,y,z,c):ev.append(f"Dialogue: 2,{ts(t0)},{ts(t1)},T,,0,0,0,,{{\\pos(540,{y})\\fs{z}\\c{c}\\fscx60\\fscy60\\t(0,90,\\fscx112\\fscy112)\\t(90,160,\\fscx100\\fscy100)}}{s}")
C('c0',[(0,HB("SOLDIER!"),165),(.7,"WHY ARE YOU",125),(1.55,"A "+HB("BUSH?!"),180)],1600,col=B)
C('d0',[(0,"YOU CAN",130),(.5,H("SEE ME?!"),170)],1640)
C('c1',[(0,"DROP AND",130),(.48,"GIVE ME",130),(.94,HB("TWENTY!"),180)],1690,col=B)
C('d1',[(0,"NICE "+H("HAT."),145),(.8,"STRONG "+H("JAW."),135),(1.83,"YOU SMELL",125),(2.32,H("AMAZING."),160)],1740)
C('c2',[(0,"KEEP "+HB("GOING."),130)],1690,col=B)
C('d2',[(0,"OOH!",160),(.68,"FREE "+H("AVOCADO!"),135)],1700)
C('c3',[(0,"THAT'S A",125),(.36,HB("GRENADE!"),165)],1690,col=B)
C('d3',[(0,"RELAX.",140),(1.0,"I'LL "+H("RESPAWN."),140)],1700)
C('c4',[(0,"THIS IS",130),(.6,HB("REAL LIFE!"),155)],1690,col=B)
for i in range(3):big(A[9]+.55+i*.4,A[9]+.55+(i+1)*.4-.01 if i<2 else A[10]-.02,"RESPAWNING\\N{\\fs230}%d"%(3-i),640,125,W)
C('d4',[(0,H("TOLD YOU."),160)],1700)
C('c5',[(0,"WHY ARE YOU",120),(.74,"ON "+HB("THEIR"),150),(1.3,HB("TEAM?!"),170)],1690,col=B)
C('d5',[(0,"I'M...",140),(1.0,"A "+H("BUSH."),165)],1690)
big(A[12]+2.38,A[13],"LIKE + SUB\\NOR GIVE ME 20",1640,125,Y)
