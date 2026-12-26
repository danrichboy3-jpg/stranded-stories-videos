P='&H00B49BFF';B='&H00FF7BE0';G='&H0078FF82'
def C(n,parts,y=1520,size=108,col=None):
    o=L[n];end=min(o['t']+o['d']+.2,A[o['s']]-.03)
    for i,p in enumerate(parts):
        e=o['t']+parts[i+1][0] if i+1<len(parts) else end
        cap(round(o['t']+p[0],2),round(e,2),p[1],y,p[2] if len(p)>2 else size,col or W)
def HC(c,b):return lambda s:"{\\c%s}%s{\\c%s}"%(Y if b==P else G,s,b)
HP=HC(Y,P);HB=HC(G,B)
def big(t0,t1,s,y,z,c):ev.append(f"Dialogue: 2,{ts(t0)},{ts(t1)},T,,0,0,0,,{{\\pos(540,{y})\\fs{z}\\c{c}\\fscx60\\fscy60\\t(0,90,\\fscx112\\fscy112)\\t(90,160,\\fscx100\\fscy100)}}{s}")
C('p0',[(0,HP("ONE HUNDRED")+"\\NMORE!",128)],1560,col=P)
C('d0',[(0,"THAT WAS MY"),(.7,H("FIRST ONE!"),160)],1600)
big(A[2]+.03,A[2]+1.17,"DAY 1",330,150,W);big(A[2]+1.23,A[3]-.03,"DAY 50",330,150,Y)
C('p1',[(0,"USE YOUR"),(.62,HP("HEART,"),150),(1.15,"D-RICH!",140)],1600,col=P)
C('d1',[(0,H("HAAAAAAAH!!"),165)],1640)
C('d2',[(0,"YO...",140),(.95,"I'M "+H("GLOWING?!"),140)],1600)
C('p2',[(0,HP("HOLY LIGHT!"),135),(1.4,"IT "+HP("PURGES")),(2.25,"THE BRAINROT!",118)],1640,col=P)
big(A[6]+2.42,A[7]-.03,"PURGED",330,170,Y)
C('d3',[(0,"HOLD ON, CHRIS."),(1.35,H("I'M COMING."),140)],1620)
big(A[8]+.05,A[8]+1.7,"MEANWHILE...",300,130,W)
C('r0',[(0,"YOUR "+HB("BRAINROT POWER"),96),(1.95,"IS "+HB("COMPLETE."),140)],1600,col=B)
C('r1',[(0,"NOW...",150),(1.1,HB("ONE HUNDRED")+"\\NMORE.",135)],1600,col=B)
big(A[9]+3.15,A[10]-.02,"LIKE + SUB\\NFOR PART 5",420,130,Y)
