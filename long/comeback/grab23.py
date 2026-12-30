# python3 grab23.py <part> : links takes wob-<first>.. to raw/<n>.mp4, finds the pink sync, writes starts.json (start, length)
import subprocess,numpy as np,glob,json,os,sys
from concurrent.futures import ThreadPoolExecutor
p=int(sys.argv[1]);F={2:61872000376,3:61872000389}[p];RT={2:{3:420,4:421,9:422},3:{3:425,5:426,9:415,14:427,15:428,18:418,19:430}}[p];B=json.load(open(f'part{p}/takes.json'));os.makedirs(f'part{p}/raw',exist_ok=True)
def one(n):
    f=glob.glob(f'/mnt/user-data/uploads/mcp/*/wob-{61872000000+RT[n] if n in RT else F+n}.mp4')[0];l=f'part{p}/raw/{n}.mp4'
    if os.path.lexists(l):os.remove(l)
    os.symlink(f,l)
    b=subprocess.run(['ffmpeg','-v','error','-i',f,'-vf','scale=16:9:flags=fast_bilinear','-vsync','0','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
    a=np.frombuffer(b,np.uint8).reshape(-1,144,3).mean(1)
    t=[float(x) for x in subprocess.run(['ffprobe','-v','error','-select_streams','v','-show_entries','packet=pts_time','-of','csv=p=0',f],capture_output=True,text=True).stdout.replace(',','').split()];t.sort()
    m=(a[:,0]>200)&(a[:,1]<60)&(a[:,2]>200);i=np.where(np.diff(m.astype(int)))[0];e=[(t[k+1],bool(m[k+1])) for k in i];s=[x for x,o in e if not o][0];z=[x for x,o in e if o and x>s]
    L=(z[0] if z else t[-1])-s;return n,s,L,B[n+1]-B[n],max(np.diff(t))
with ThreadPoolExecutor(2) as x:R=sorted(x.map(one,range(len(B)-1)))
for r in R:print(r[0],*[round(v,3) for v in r[1:]],'BAD' if abs(r[2]-r[3])>.09 else '')
json.dump([r[2] for r in R],open(f'part{p}/lens.json','w'))
json.dump([round(r[1]+.014,3) for r in R],open(f'part{p}/starts.json','w'))
