import sys,subprocess,numpy as np
b=subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-vf','scale=16:28','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
a=np.frombuffer(b,np.uint8).reshape(-1,448,3).astype(float);m=a.mean(1)
print(len(a),'pink frames',np.where((m[:,0]>170)&(m[:,1]<90)&(m[:,2]>150))[0])
d=abs(np.diff(a,axis=0)).mean((1,2));print('cuts 2-4s',[(i+1,round((i+1)/30,2),round(d[i])) for i in range(60,120) if d[i]>25])
