import soundfile as sf,numpy as np
for k in 'dcm':
    y,sr=sf.read(k+'.wav');r=np.array([np.sqrt((y[j:j+1200]**2).mean()) for j in range(0,len(y),1200)]);m=r>.01
    s=None
    for i,b in enumerate(list(m)+[False]):
        if b and s is None:s=i
        if not b and s is not None:print(k,round(s*.05,2),round(i*.05,2),round(r[s:i].max(),3));s=None
