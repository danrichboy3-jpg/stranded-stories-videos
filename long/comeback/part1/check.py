import subprocess,numpy as np
b=subprocess.run(['ffmpeg','-v','error','-i','Comeback_Part_1.mp4','-vf','scale=64:36','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
a=np.frombuffer(b,np.uint8).reshape(-1,36,64,3).astype(int);p=((a[...,0]>150)&(a[...,1]<100)&(a[...,2]>150)).mean((1,2));print('frames',len(a),'pink',np.where(p>.25)[0],'max',p.max())
