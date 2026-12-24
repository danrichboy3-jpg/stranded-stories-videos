for i in $(seq 15); do ls /mnt/user-data/uploads/mcp/$1*/*.mp4 >/dev/null 2>&1 && break; sleep 1; done; sleep 1; cp /mnt/user-data/uploads/mcp/$1*/*.mp4 raw.mp4
python3 - > start.txt <<'P'
import subprocess,numpy as np,sys
p=subprocess.run('ffmpeg -v error -i raw.mp4 -vf scale=16:9 -vsync 0 -f rawvideo -pix_fmt rgb24 -'.split(),capture_output=True).stdout
a=np.frombuffer(p,np.uint8).reshape(-1,144,3).mean(1)
t=[float(x) for x in subprocess.run('ffprobe -v error -select_streams v -show_entries frame=pts_time -of csv=p=0'.split()+['raw.mp4'],capture_output=True,text=True).stdout.replace(',','').split()]
m=(a[:,0]>200)&(a[:,1]<60)&(a[:,2]>200);i=np.where(np.diff(m.astype(int)))[0]
print([(t[k+1],bool(m[k+1])) for k in i],np.diff(t).max(),file=sys.stderr);print(round(t[i[1]+1]+.014,3))
P
