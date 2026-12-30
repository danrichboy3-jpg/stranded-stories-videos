# bash enc.sh out.mp4 : trims the 12 takes, joins, burns titles, adds sound
python3 - > fc.txt <<'P'
import json
B=[0,25.87,47.83,73.83,95.86,118.38,142.73,168.03,192.78,218.77,244.61,269.15,279.47];S=json.load(open('starts.json'));F=[round(b*30) for b in B];o=''
for i,s in enumerate(S):
    n=F[i+1]-F[i];o+=f"[{i}:v]trim=start={s}:end={s+n/30-.075:.3f},setpts=PTS-STARTPTS,fps=30:start_time=0,trim=end_frame={n},tpad=stop_mode=clone:stop_duration=0.5,trim=end_frame={n},setpts=PTS-STARTPTS,scale=1920:1080:flags=lanczos,setsar=1[a{i}];"
o+=''.join(f'[a{i}]' for i in range(12))+"concat=n=12:v=1,eq=gamma=1.03,unsharp=5:5:0.3,ass=subs.ass:fontsdir=fonts,format=yuv420p[v];[12:a]loudnorm=I=-14:TP=-1.5:LRA=14,alimiter=limit=0.75:level=false,aresample=48000[o]";print(o)
P
I="";for i in 0 1 2 3 4 5 6 7 8 9 10 11;do I="$I -i raw/$i.mp4";done
ffmpeg -v error -y $I -i mix.wav -filter_complex_script fc.txt -map "[v]" -map "[o]" -t 279.47 -c:v libx264 -preset medium -crf 20 -c:a aac -b:a 256k -movflags +faststart "$1"
