# python3 check23.py <2|3> : length, pink frames, frozen stretches, dark stretches, brightness jumps after cuts, loudness, a still per shot
import subprocess,numpy as np,json,sys,os
P=int(sys.argv[1]);os.chdir(f'part{P}');F=f'Comeback_Part_{P}.mp4';A=json.load(open('tl.json'));N=[n[1:] for n in A['names']];A=A['acc']
b=subprocess.run(['ffmpeg','-v','error','-i',F,'-vf','scale=64:36','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
a=np.frombuffer(b,np.uint8).reshape(-1,36,64,3).astype(int);p=((a[...,0]>150)&(a[...,1]<100)&(a[...,2]>150)).mean((1,2));q=np.where(p>.5)[0];print('frames',len(a),A[-1]*30,'pink',[(round(i/30,2)) for i in q][:20])
br=a.mean((1,2,3));d=abs(np.diff(a,axis=0)).mean((1,2,3));r=0
for i,s in enumerate(d<.02):
    if s:r+=1
    else:
        if r>12:print('still',round((i-r)/30,2),r)
        r=0
for i in range(len(N)-1):
    x=br[int(A[i]*30)+1:int(A[i+1]*30)-1]
    if x.mean()<14 or x.mean()>205:print('light',N[i],round(x.mean()))
    if len(x)>40 and abs(x[2:8].mean()-x[25:40].mean())>38:print('jump',N[i],round(x[2:8].mean()),round(x[25:40].mean()))
print([l.strip() for l in subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',F,'-vn','-af','ebur128=peak=true:framelog=quiet','-f','null','-'],capture_output=True,text=True).stderr.split('\n') if 'I:' in l or 'Peak:' in l])
os.system('rm -rf st;mkdir st')
for i in range(len(N)):subprocess.run(['ffmpeg','-v','error','-ss',str(round(A[i]+(A[i+1]-A[i])*.55,2)),'-i',F,'-frames:v','1','-vf','scale=640:-1',f'st/{i+1:02d}.jpg'])
for k in range(0,len(N),20):subprocess.run(['ffmpeg','-v','error','-y','-start_number',str(k+1),'-i','st/%02d.jpg','-frames:v','1','-vf','tile=4x5',f's{k//20}.jpg'])
