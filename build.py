import json,re
d=json.load(open('src/strokes.json',encoding='utf-8'))
order=[l.split()[0] for l in open('list.txt') if l.strip()]
R={}
for line in open('src/readings.txt',encoding='utf-8'):
    if not line.strip():continue
    ch,rest=line.strip().split(' ',1)
    items=[]
    for s in rest.split(';'):
        m=re.match(r'\s*(.*?)\[(.*?)\](.*)',s.strip())
        items.append(dict(ch=ch,pre=m.group(1),ans=m.group(2).split('/'),post=m.group(3)))
    R[ch]=items
K=[]
for c in order:
    f=R[c][0]
    K.append(dict(ch=c,strokes=d[c]['strokes'],end=d[c]['end'],write=dict(pre=f['pre'],yomi=f['ans'][0],post=f['post']),read=R[c]))
html=open('src/app.html',encoding='utf-8').read()
html=html.replace('/*JUDGE*/',open('src/judge.js',encoding='utf-8').read()).replace('/*FORM*/',open('src/form.js',encoding='utf-8').read()).replace('/*DATA*/','const KANJI='+json.dumps(K,ensure_ascii=False)+';')
open('index.html','w',encoding='utf-8').write(html)
print(len(K),'kanji',sum(len(k['read']) for k in K),'reads',len(html),'bytes')
