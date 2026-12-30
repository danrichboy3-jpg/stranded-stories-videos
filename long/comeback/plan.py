import json,sys
p=int(sys.argv[1]);t=json.load(open(f'part{p}/tl.json'));A=t['acc'];N=[n[1:] for n in t['names']];S=lambda n:A[N.index(n)]
H=[0,S('screen'),S('max'),S('hall'),S('final'),A[-1]] if p==2 else [0,S('old'),round(S('thrown')+4.15,2),S('notzero'),S('title'),S('crown'),S('lights'),S('mine'),S('sky'),S('eight'),S('knights'),S('homes'),S('almost'),S('throne'),A[-1]]
B=[H[0]]
for a,b in zip(H,H[1:]):
    while b-B[-1]>25.5:
        n=-(-(b-B[-1])//25.5);B.append(min((x for x in A if B[-1]+8<x<=B[-1]+25.5),key=lambda x:abs(x-(B[-1]+(b-B[-1])/n))))
    B.append(b)
print(len(B)-1,B);json.dump(B,open(f'part{p}/takes.json','w'))
