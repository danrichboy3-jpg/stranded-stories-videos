# finds the magenta sync frames in each take: writes raw/<n>.mp4 and starts.json
import subprocess,numpy as np,glob,json,shutil,os
P='23E3 309F EEEA 670A C980 5DB8 355E 3C1C A7CE 7E39 F768 7F82'.split();out=[]
for n,p in enumerate(P):
    f=glob.glob(f'/mnt/user-data/uploads/mcp/{p}*/*.mp4')[0];shutil.copy(f,f'raw/{n}.mp4')
    b=subprocess.run(['ffmpeg','-v','error','-i',f'raw/{n}.mp4','-vf','scale=16:9','-vsync','0','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
    a=np.frombuffer(b,np.uint8).reshape(-1,144,3).mean(1)
    t=[float(x) for x in subprocess.run(['ffprobe','-v','error','-select_streams','v','-show_entries','frame=pts_time','-of','csv=p=0',f'raw/{n}.mp4'],capture_output=True,text=True).stdout.replace(',','').split()]
    m=(a[:,0]>200)&(a[:,1]<60)&(a[:,2]>200);i=np.where(np.diff(m.astype(int)))[0]
    e=[(t[k+1],bool(m[k+1])) for k in i];s=[x for x,on in e if not on][0];z=[x for x,on in e if on and x>s];print(n,e,'gap',round(np.diff(t).max(),3),'len',round((z[0] if z else t[-1])-s,2));out.append(round(s+.014,3))
json.dump(out,open('starts.json','w'))
