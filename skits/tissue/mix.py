# python3 mix.py <skit> : shared synth (../clean/mix.py) + sfx/<skit>.py -> <skit>/mix.wav
import sys,os,json;n=sys.argv[1];q=open('../clean/mix.py').read();code=open(f'sfx/{n}.py').read();os.chdir(n)
END=json.load(open('tl.json'))['acc'][-1];i=q.index('# 1 door swells');h=q[:i].replace('D=27.09',f'D={END}').replace('.88")','.88").replace("n[0]==\'n\'","False")')
exec(h);exec(code)
p_,_=sf.read('../pop/pop.wav');p_=p_ if p_.ndim==1 else p_.mean(1);put(x,D-1.25,p_,.5)
exec(mus);MUS()
e=np.convolve(abs(v),np.ones(4800)/4800,'same');M*=1-.6*np.minimum(1,e*9);x*=1-.5*np.minimum(1,e*9)
o=np.tanh((v*1.2+x*.68+M*.7)*1.1);o[-480:]*=np.linspace(1,0,480);sf.write('mix.wav',np.stack([o,o],1)*.9,SR);w=[]
for k,q in L.items():
    i,j=int(q['t']*SR),int((q['t']+q['d'])*SR);w.append((round(20*np.log10(np.sqrt((v[i:j]**2).mean())*1.2/np.sqrt(((x*.68+M*.7)[i:j]**2).mean())),1),k))
print(n,'voice over bed, lowest:',sorted(w)[:3])
