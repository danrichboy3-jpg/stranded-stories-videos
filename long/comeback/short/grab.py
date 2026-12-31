# finds each filmed piece between the magenta sync flashes -> clips.json : "part:from" -> [file, start, length]
import subprocess,numpy as np,glob,json,os,shutil,time
from concurrent.futures import ThreadPoolExecutor
R={621:(2,[(.2,4.12),(8.8,10.6),(44.7,47.7),(152,153.6)]),622:(1,[(96.5,102.6),(118.5,121.7),(125.5,129.4),(233.9,236.7)])}
def one(k):
    for _ in range(40):
        g=glob.glob(f'/mnt/user-data/uploads/mcp/*/wob-61872000{k}.mp4')
        if g:break
        time.sleep(1)
    f=f'raw/{k}.mp4';shutil.copy(g[0],f)
    b=subprocess.run(['ffmpeg','-v','error','-i',f,'-vf','scale=16:9:flags=fast_bilinear','-vsync','0','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
    a=np.frombuffer(b,np.uint8).reshape(-1,144,3).mean(1)
    t=sorted(float(x) for x in subprocess.run(['ffprobe','-v','error','-select_streams','v','-show_entries','packet=pts_time','-of','csv=p=0',f],capture_output=True,text=True).stdout.replace(',','').split())
    m=(a[:,0]>200)&(a[:,1]<60)&(a[:,2]>200);i=np.where(np.diff(m.astype(int)))[0]
    e=[(t[j+1],bool(m[j+1])) for j in i];off=[x for x,o in e if not o][::2];on=[x for x,o in e if o][1::2]
    return k,off,on,max(np.diff(t)),t[-1]
C={}
with ThreadPoolExecutor(3) as x:
    for k,off,on,g,z in x.map(one,R):
        p,q=R[k];print(k,'gap',round(g,3),len(off),len(on),len(q))
        for (a,b),s,e in zip(q,off,on+[z]*3):C[f'{p}:{a}']=[k,round(s+.014,3),round(e-s,3)];print('  ',a,b,round(e-s,2),'BAD' if abs(e-s-(b-a))>.12 else '')
json.dump(C,open('clips.json','w'))
