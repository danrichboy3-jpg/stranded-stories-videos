import subprocess,numpy as np,json
from PIL import Image,ImageDraw
F='Comeback_Trailer.mp4';A=json.load(open('tl.json'));N=[n[1:] for n in A['names']];A=A['acc']
b=subprocess.run(['ffmpeg','-v','error','-i',F,'-vf','scale=64:36','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
a=np.frombuffer(b,np.uint8).reshape(-1,36,64,3).astype(int);p=((a[...,0]>150)&(a[...,1]<100)&(a[...,2]>150)).mean((1,2));print(len(a),A[-1]*30,'pink',np.where(p>.4)[0])
print([l.strip() for l in subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',F,'-vn','-af','ebur128=peak=true:framelog=quiet','-f','null','-'],capture_output=True,text=True).stderr.split('\n') if 'I:' in l or 'Peak:' in l])
T=[(N[i],A[i]+f*(A[i+1]-A[i])) for i in range(len(N)) for f in (.25,.8)];W,H=384,216;im=Image.new('RGB',(7*W,8*H))
for i,(n,t) in enumerate(T):
    r=subprocess.run(['ffmpeg','-v','error','-ss',f'{t:.2f}','-i',F,'-frames:v','1','-vf',f'scale={W}:{H}','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
    q=Image.frombytes('RGB',(W,H),r);ImageDraw.Draw(q).text((3,1),f'{n} {t:.1f}',fill='yellow',stroke_width=2,stroke_fill='black',font_size=20);im.paste(q,(i%7*W,i//7*H))
im.crop((0,0,7*W,4*H)).save('s0.jpg');im.crop((0,4*H,7*W,8*H)).save('s1.jpg')
