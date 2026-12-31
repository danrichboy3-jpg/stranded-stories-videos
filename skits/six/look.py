# python3 look.py <skit> <recording> : contact sheet of a freeze sweep (two stills per shot, 0.5 s each)
import subprocess,glob,sys,json,time
from PIL import Image,ImageDraw
n,k=sys.argv[1:3];A=json.load(open(f'{n}/tl.json'))['acc'];N=2*(len(A)-1)
for _ in range(20):
    g=glob.glob(f'/mnt/user-data/uploads/mcp/*/wob-61872000{k}.mp4')
    if g:break
    time.sleep(1)
f=g[0];D=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f],capture_output=True,text=True).stdout)
W,H=212,377;C=13;im=Image.new('RGB',(C*W,-(-N//C)*H))
for i in range(N):
    s=max(0,D-(N-1-i)*.514-.42);r=subprocess.run(['ffmpeg','-v','error','-ss',f'{s:.3f}','-i',f,'-frames:v','1','-vf',f'transpose=2,scale={W}:{H}','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
    q=Image.frombytes('RGB',(W,H),r);ImageDraw.Draw(q).text((3,1),f'{i//2+1}{"ab"[i%2]}',fill='yellow',stroke_width=2,stroke_fill='black',font_size=26);im.paste(q,(i%C*W,i//C*H))
im.save(f'{n}/look.jpg',quality=88);print(n,D,N*.5)
