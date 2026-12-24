import json
src=open('../rbx/sub.py').read();exec(src.split("cap(.35,.8")[0]);TL=json.load(open('tl.json'));A=TL['acc'];L=TL['L']
def ts(t):return f"0:{int(t//60):02d}:{t%60:05.2f}"
def run(n,parts,y=1500,size=112):
    o=L[n];end=min(o['t']+o['d']+.25,A[o['s']]-.03);t=o['t']
    for i,p in enumerate(parts):
        e=t+parts[i+1][0]*o['d'] if i+1<len(parts) else end
        s=p[1];sz=p[2] if len(p)>2 else size
        if n[0]=='n':ev.append(f"Dialogue: 0,{ts(t+p[0]*o['d'])},{ts(e)},N,,0,0,0,,{{\\pos(540,{190 if n=='n4' else 300})\\fad(60,0)}}{s}")
        else:cap(round(t+p[0]*o['d'],2),round(e,2),s,y,sz)
exec(open('caps.py').read())
i=src.index("open('c.ass'");t=src[i:].replace("[Events]","Style: N,Luckiest Guy,76,&H00C8F0FF,{W},&H00301808,&H64000000,0,0,0,0,100,100,1,0,1,9,3,5,60,60,0,1\n[Events]");exec(t)
