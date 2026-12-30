import json,sys
j=json.load(open(sys.argv[1]));N=['drich2','drich3','narr','sterling','chris','nia','ann','bully'];out={}
import re
for n,m in zip(N,j['media']):
    w=[[x['text'],x['start'],x['end']] for x in m.get('words',[]) if x.get('type','word')=='word']
    if not w:print(n,'NO WORDS');continue
    r=[];tag=False
    for t,a,b in w:
        if t.startswith('['):tag=True
        if tag:
            if ']' in t:
                tag=False;t=t.split(']',1)[1].strip()
                if not t:continue
            else:continue
        r.append([t,a,b])
    out[n]=dict(voice=dict(name=m['voice']['name']),words=r)
    print('\n##',n,m['duration_secs']);print(' '.join(f"{t}<{a:.2f}-{b:.2f}>" for t,a,b in r))
json.dump(out,open('/home/claude/mod/long/comeback/voices23/words.json','w'));json.dump({n:m['url'] for n,m in zip(N,j['media'])},open('/tmp/urls.json','w'))
