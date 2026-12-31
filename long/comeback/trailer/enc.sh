# cut.py > mix.py > enc.sh : trailer mp4
python3 cut.py >/dev/null && sed "s/^import sys,os;os.chdir.*$/import sys,os/" ../mix23.py > mix.py && python3 mix.py || exit 1
python3 - > fc.txt <<'Q'
import json
from edl import E
C=json.load(open('clips.json'));T=json.load(open('tl.json'))['acc'];F=[576,577,578,579,580,582,583];o=''
for i,(n,p,c,a,b) in enumerate(E):
    k=round((T[i+1]-T[i])*30)
    if not p:o+=f"color=black:s=1920x1080:r=30,trim=end_frame={k},setpts=PTS-STARTPTS,setsar=1,format=yuv420p[a{i}];";continue
    f,s,l=C[f'{p}:{c:g}'];s=s+a-c;e=min(s+k/30,C[f'{p}:{c:g}'][1]+l)-.05;x=''
    if n=='fall':x=f',fade=out:st={k/30-.5:.2f}:d=0.45'
    if n=='chant':x=',fade=in:st=0:d=0.12:color=white'
    if n=='blast':x=f',fade=out:st={k/30-.12:.2f}:d=0.1:color=white'
    if n=='button':x=f',fade=in:st=0:d=0.25'
    o+=f"[{F.index(f)}:v]trim=start={s:.3f}:end={e:.3f},setpts=PTS-STARTPTS,fps=30:start_time=0,tpad=stop_mode=clone:stop_duration=0.5,trim=end_frame={k},setpts=PTS-STARTPTS,scale=1920:1080:flags=lanczos,setsar=1,eq=gamma=1.03,unsharp=5:5:0.3,format=yuv420p{x}[a{i}];"
o+=''.join(f'[a{i}]' for i in range(len(E)))+f"concat=n={len(E)}:v=1,ass=subs.ass:fontsdir=fonts,format=yuv420p[v];[7:a]loudnorm=I=-14:TP=-1.5:LRA=14,alimiter=limit=0.75:level=false,aresample=48000[o]";print(o)
Q
I="";for i in 576 577 578 579 580 582 583;do I="$I -i raw/$i.mp4";done
ffmpeg -v error -y $I -i mix.wav -filter_complex_script fc.txt -map "[v]" -map "[o]" -t $(python3 -c "import json;print(json.load(open('tl.json'))['acc'][-1])") -c:v libx264 -preset medium -crf 19 -maxrate 6M -bufsize 12M -c:a aac -b:a 256k -movflags +faststart Comeback_Trailer.mp4
