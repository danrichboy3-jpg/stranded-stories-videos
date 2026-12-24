P='&H00FF7BE0'
HB=lambda s:"{\\c&H0078FF82&}%s{\\c%s&}"%(s,P)
def C(n,parts,y=1520,size=108):
    o=L[n];end=min(o['t']+o['d']+.2,A[o['s']]-.03)
    for i,p in enumerate(parts):
        e=o['t']+parts[i+1][0] if i+1<len(parts) else end
        cap(round(o['t']+p[0],2),round(e,2),p[1],y,p[2] if len(p)>2 else size,P)
C('b0',[(0,"SO..."),(.55,"YOU FINALLY\\NCAME TO ME,"),(1.98,HB("MY SERVANT."),125)])
C('b1',[(0,"NOW..."),(1.2,"IT'S ALMOST TIME\\N"+HB("TO BEGIN..."),104)])
C('b2',[(0,"PROJECT...",130)],1560);C('b3',[(0,HB("BRAINROT."),170)],1600)
ev.append(f"Dialogue: 2,{ts(A[6]+.38)},{ts(A[7]-.02)},T,,0,0,0,,{{\\pos(540,1480)\\fs190\\c&H0060FFBA&\\bord14\\fscx260\\fscy260\\t(0,110,\\fscx94\\fscy94)\\t(110,180,\\fscx100\\fscy100)}}THE\\NROT FATHER")
C('r1',[(0,HB("MWAH HA HA HA!"),130),(2.05,HB("HA HA HA HA!!"),140)],1640)
