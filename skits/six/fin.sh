# bash fin.sh <skit> <recording> : find the sync, mix, captions, encode, checks, contact sheet <skit>/fin.jpg
n=$1; cd $n; mkdir -p u; for i in $(seq 20); do ls /mnt/user-data/uploads/mcp/*/wob-61872000$2.mp4 >/dev/null 2>&1 && break; sleep 1; done; cp /mnt/user-data/uploads/mcp/*/wob-61872000$2.mp4 raw.mp4
python3 - > start.txt <<'Q'
import subprocess,numpy as np,sys
p=subprocess.run('ffmpeg -v error -i raw.mp4 -vf scale=16:9 -vsync 0 -f rawvideo -pix_fmt rgb24 -'.split(),capture_output=True).stdout
a=np.frombuffer(p,np.uint8).reshape(-1,144,3).mean(1)
t=sorted(float(x) for x in subprocess.run('ffprobe -v error -select_streams v -show_entries packet=pts_time -of csv=p=0 raw.mp4'.split(),capture_output=True,text=True).stdout.replace(',','').split())
m=(a[:,0]>200)&(a[:,1]<60)&(a[:,2]>200);i=np.where(np.diff(m.astype(int)))[0];e=[(t[k+1],bool(m[k+1])) for k in i];s=[x for x,o in e if not o][0]
print('sync',e,'gap',round(np.diff(t).max(),3),file=sys.stderr);print(round(s+.014,3))
Q
cd ..; python3 mix.py $n && python3 caps.py $n || exit 1; cd $n
D=$(python3 -c "import json;print(json.load(open('tl.json'))['acc'][-1])"); K=$(python3 -c "print(int(($D)*30)-3)"); E=$(python3 -c "print(round(($K)/30,3))")
ffmpeg -v error -y -ss $(cat start.txt) -i raw.mp4 -i mix.wav -filter_complex "[0:v]transpose=2,fps=30,scale=1080:1920:flags=lanczos,eq=gamma=1.03,unsharp=5:5:0.3,trim=end_frame=$K,setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration=1[v0];[v0]ass=c.ass:fontsdir=../fonts,format=yuv420p[v];[1:a]loudnorm=I=-14:TP=-1.5:LRA=11,volume=0.3dB,alimiter=limit=0.7:level=false,aresample=48000[o]" -map "[v]" -map "[o]" -t $E -c:v libx264 -preset medium -crf 19 -maxrate 14M -bufsize 28M -c:a aac -b:a 256k -ar 48000 -movflags +faststart s$n.mp4 2>/dev/null
python3 ../../elixir/scan.py s$n.mp4; ffprobe -v error -show_entries format=duration,size -of csv=p=0 s$n.mp4; ffmpeg -hide_banner -i s$n.mp4 -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:" | tail -2
python3 - $n <<'Q'
import json,subprocess,sys
from PIL import Image,ImageDraw
n=sys.argv[1];A=json.load(open('tl.json'))['acc'];T=[0]+[A[i]+f*(A[i+1]-A[i]) for i in range(len(A)-1) for f in(.3,.85)];W,H=212,377;C=14;im=Image.new('RGB',(C*W,-(-len(T)//C)*H))
for i,t in enumerate(T):
    r=subprocess.run(['ffmpeg','-v','error','-ss',f'{min(t,A[-1]-.25):.2f}','-i',f's{n}.mp4','-frames:v','1','-vf',f'scale={W}:{H}','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
    q=Image.frombytes('RGB',(W,H),r);ImageDraw.Draw(q).text((3,1),f'{t:.1f}',fill='yellow',stroke_width=2,stroke_fill='black',font_size=22);im.paste(q,(i%C*W,i//C*H))
im.save('fin.jpg',quality=88)
Q
