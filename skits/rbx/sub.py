W='&H00FFFFFF';Y='&H0043D4FF'
ev=[]
def ts(t):return f"0:00:{t:05.2f}"
def cap(a,b,s,y=1330,size=112,c=W,rot=0):
    ev.append(f"Dialogue: 1,{ts(a)},{ts(b)},C,,0,0,0,,{{\\pos(540,{y})\\fs{size}\\c{c}\\frz{rot}\\fscx70\\fscy70\\t(0,70,\\fscx112\\fscy112)\\t(70,130,\\fscx100\\fscy100)}}{s}")
H=lambda s:"{\\c%s}%s{\\c%s}"%(Y,s,W)
cap(.35,.8,"OOH.");cap(.8,1.2,"IT'S ONLY");cap(1.2,2.55,H("$10"),size=150)
cap(2.68,3.15,"IT'S ONLY");cap(3.15,3.88,H("$10!"),size=150)
cap(3.95,4.93,"ONLY "+H("$10!"),size=135)
cap(5.0,5.78,H("$10!"),size=170)
cap(6.05,6.5,"THAT'S");cap(6.5,7.08,"BASICALLY\\N"+H("FREE!"),size=125)
cap(7.3,7.95,"LET ME CHECK");cap(7.95,9.05,"MY ACCOUNT\\NREAL QUICK",size=105)
cap(14.1,14.85,"IT WAS ONLY",1400);cap(14.85,15.68,H("$10..."),1400,140)
cap(15.8,16.2,"SIR.",1400,130);cap(16.2,16.75,"THAT WAS",1400);cap(16.75,17.95,H("47 THINGS."),1400,135)
for a,b,n in((.5,2.6,10),(2.6,3.9,50),(3.9,4.95,160),(4.95,5.8,260),(6.0,7.1,470)):
    ev.append(f"Dialogue: 0,{ts(a)},{ts(b)},T,,0,0,0,,{{\\pos(540,250)\\fscx80\\fscy80\\t(0,80,\\fscx115\\fscy115)\\t(80,150,\\fscx100\\fscy100)}}TOTAL: ${n}")
open('c.ass','w').write(f"""[Script Info]
PlayResX: 1080
PlayResY: 1920
[V4+ Styles]
Format: Name,Fontname,Fontsize,PrimaryColour,SecondaryColour,OutlineColour,BackColour,Bold,Italic,Underline,StrikeOut,ScaleX,ScaleY,Spacing,Angle,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Encoding
Style: C,Luckiest Guy,112,{W},{W},&H00101010,&H64000000,0,0,0,0,100,100,1,0,1,10,4,5,40,40,0,1
Style: T,Luckiest Guy,92,&H00A0FF6A,{W},&H00101010,&H64000000,0,0,0,0,100,100,1,0,1,9,3,5,40,40,0,1
[Events]
Format: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text
"""+"\n".join(ev))
