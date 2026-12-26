# Collects CC0 / public-domain candidates from Openverse and draws one contact sheet per topic
import json,sys,urllib.request,urllib.parse,io,os,time
from concurrent.futures import ThreadPoolExecutor as TP
from PIL import Image,ImageDraw
S=sys.argv[1];os.makedirs(S,exist_ok=True);UA={'User-Agent':'photo-search/1.0'}
Q=json.loads(sys.argv[2])
def get(u,t=15):return urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=t).read()
def find(kv):
    k,q=kv;out=[]
    try:
        r=json.loads(get('https://api.openverse.org/v1/images/?'+urllib.parse.urlencode({'q':q,'license':'cc0,pdm','page_size':20,'aspect_ratio':'wide','extension':'jpg','size':'large'})))
        out=[{x:i.get(x) for x in('id','title','url','thumbnail','creator','license','license_version','source','foreign_landing_url','width','height')} for i in r['results']]
    except Exception as e:print(k,q,e)
    return k,out
def th(i):
    for u in(i['thumbnail'],i['url']):
        try:return Image.open(io.BytesIO(get(u,9))).convert('RGB')
        except Exception:pass
with TP(4) as p:R=dict(p.map(find,Q.items()))
allp=json.load(open(f'{S}/all.json')) if os.path.exists(f'{S}/all.json') else {}
allp.update(R);json.dump(allp,open(f'{S}/all.json','w'))
rows=[]
with TP(16) as p:
    for k,v in R.items():v=v[:10];rows.append((k,list(p.map(th,v))))
W=230;H=150;o=Image.new('RGB',(W*10,(H+18)*len(rows)),'white');d=ImageDraw.Draw(o)
for y,(k,t) in enumerate(rows):
    d.text((4,y*(H+18)+3),k,fill='black')
    for x,m in enumerate(t):
        if m:m.thumbnail((W-4,H));o.paste(m,(x*W,y*(H+18)+18));d.text((x*W+4,y*(H+18)+20),str(x),fill='red')
o.save(f'{S}/sheet.png');print({k:len(v) for k,v in R.items()})
