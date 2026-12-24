P='&H00FFB45A'
HB=lambda s:"{\\c&H0043D4FF&}%s{\\c%s&}"%(s,P)
def C(n,parts,y=1500,size=112):
    o=L[n];end=min(o['t']+o['d']+.2,A[o['s']]-.03)
    for i,p in enumerate(parts):
        e=o['t']+parts[i+1][0]*o['d'] if i+1<len(parts) else end
        cap(round(o['t']+p[0]*o['d'],2),round(e,2),p[1],y,p[2] if len(p)>2 else size,P)
ev.append(f"Dialogue: 0,{ts(0)},{ts(A[2]-.03)},T,,0,0,0,,{{\\pos(540,250)\\fs104\\c{W}}}BRO SAID HE'S\\N{{\\c{Y}}}ON THE WAY 💀".replace(' 💀',''))
C('c0',[(0,"BRO, WHERE\\N"+HB("ARE YOU?!"),125)])
run('d0',[(0,"I'M "+H("5 MINUTES")+"\\NAWAY.",125)])
C('c1',[(0,"YOU SAID THAT"),(.42,HB("3 HOURS AGO!"),140)])
run('d1',[(0,"THERE'S "+H("TRAFFIC!"),125)])
run('d2',[(0,"BEEP BEEP.",125),(.52,H("BEEP BEEP!!"),150)])
C('c2',[(0,"DID YOU JUST "+HB("SAY"),110),(.55,"BEEP BEEP?",130)])
run('d4',[(0,"THAT WAS\\NTHE "+H("HORN."),125)])
C('c3',[(0,"TURN YOUR\\N"+HB("CAMERA ON."),125)],1690)
run('d5',[(0,"SEE?",150),(.38,"I'M "+H("DRIVING!"),135)],1600)
C('c4',[(0,"WHY IS YOUR CAR"),(.45,"A "+HB("LAUNDRY\\NBASKET?!"),130)],1700)
run('d6',[(0,"IT'S "+H("ELECTRIC."),130)],1640)
C('c5',[(0,"BRO...",130),(.29,"IT'S "+HB("YOUR"),130),(.55,HB("BIRTHDAY PARTY!"),118)],1680)
run('d7',[(0,"...OKAY.",130)],1620)
run('d8',[(0,H("NOW")+" I'M\\N"+H("5 MINUTES")+" AWAY.",118)],1560)
