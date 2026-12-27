P='&H00B49BFF';B='&H00FFC864';G='&H0078FF82'
def C(n,parts,y=1660,size=112,col=None):
    o=L[n];end=min(o['t']+o['d']+.15,A[o['s']]-.03)
    for i,p in enumerate(parts):
        e=o['t']+parts[i+1][0] if i+1<len(parts) else end
        cap(round(o['t']+p[0],2),round(e,2),p[1],p[3] if len(p)>3 else y,p[2] if len(p)>2 else size,col or W)
HB=lambda s:"{\\c%s}%s{\\c%s}"%(Y,s,B)
HG=lambda s:"{\\c%s}%s{\\c%s}"%(W,s,G)
def big(t0,t1,s,y,z,c):ev.append(f"Dialogue: 2,{ts(t0)},{ts(t1)},T,,0,0,0,,{{\\pos(540,{y})\\fs{z}\\c{c}\\fscx60\\fscy60\\t(0,90,\\fscx112\\fscy112)\\t(90,160,\\fscx100\\fscy100)}}{s}")
C('c0',[(0,"YOU STILL OWE ME"),(1.12,HB("FOUR\\NDOLLARS!"),165,1640)],1690,col=B)
C('d0',[(0,"THAT WAS",130),(.56,H("THREE YEARS")+"\\NAGO!",140)])
C('c1',[(0,"YOU SAID",130),(.75,HB("FRIDAY!"),170)],1690,col=B)
C('d1',[(0,"I DIDN'T SAY",120),(.95,H("WHICH")+" FRIDAY!",125)],1700)
C('c2',[(0,"I KEPT THE",125),(.93,HB("RECEIPT!"),165,150)],1740,col=B)
C('d2',[(0,"OKAY!",150),(.75,H("OKAY!!"),180),(1.6,H("TAKE IT!"),165,330)],1690)
C('c3',[(0,"AWW.",150),(1.02,"THANKS, "+HB("BRO."),130)],250,col=B)
C('d3',[(0,"SO...",140),(1.05,H("WE GOOD?"),150)],330)
C('c4',[(0,"WITH",140),(.44,HB("INTEREST."),180)],1690,col=B)
C('r0',[(0,"ONE HUNDRED...",125,1650),(1.86,"AND "+HG("ONE."),165,330)],col=G)
C('d4',[(0,"CAN I GET MY",115),(.82,H("FOUR DOLLARS")+"\\NBACK?",130)],1600)
big(A[11]+2.25,A[12]-.02,"LIKE + SUB\\NFOR PART 6",300,125,Y)
