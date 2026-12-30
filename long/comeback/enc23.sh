# bash enc23.sh <2|3> : trims the takes, joins, burns titles, adds sound -> partN/Comeback_Part_N.mp4
cd part$1; python3 - > fc.txt <<'P'
import json,os
X="eq=gamma=.74:contrast=1.05:enable='between(t,192.45,199.26)'," if os.getcwd().endswith('3') else ''
B=json.load(open('takes.json'));S=json.load(open('starts.json'));Z=json.load(open('lens.json'));F=[round(b*30) for b in B];o='';K=len(S)
for i,s in enumerate(S):
    n=F[i+1]-F[i];o+=f"[{i}:v]trim=start={s}:end={s+min(n/30,Z[i])-.085:.3f},setpts=PTS-STARTPTS,fps=30:start_time=0,trim=end_frame={n},tpad=stop_mode=clone:stop_duration=0.5,trim=end_frame={n},setpts=PTS-STARTPTS,scale=1920:1080:flags=lanczos,setsar=1[a{i}];"
o+=''.join(f'[a{i}]' for i in range(K))+f"concat=n={K}:v=1,eq=gamma=1.03,{X}unsharp=5:5:0.3,ass=subs.ass:fontsdir=fonts,format=yuv420p[v];[{K}:a]loudnorm=I=-14:TP=-1.5:LRA=14,alimiter=limit=0.75:level=false,aresample=48000[o]";print(o)
P
I="";for i in $(python3 -c "import json;print(*range(len(json.load(open('starts.json')))))");do I="$I -i raw/$i.mp4";done
D=$(python3 -c "import json;print(json.load(open('takes.json'))[-1])")
ffmpeg -v error -y $I -i mix.wav -filter_complex_script fc.txt -map "[v]" -map "[o]" -t $D -c:v libx264 -preset medium -crf 20 -c:a aac -b:a 256k -movflags +faststart Comeback_Part_$1.mp4
