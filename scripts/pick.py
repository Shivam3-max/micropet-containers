import json,sys,urllib.request,io,os
from concurrent.futures import ThreadPoolExecutor as TP
from PIL import Image
S=sys.argv[1];A=json.load(open(f'{S}/all.json'));os.makedirs('public/banners',exist_ok=True);C='data/photo-credits.json';cr=json.load(open(C)) if os.path.exists(C) else {}
def go(a):
    n,k,i=a.split(':');x=A[k][int(i)]
    for u in(x['url'],x['thumbnail']):
        try:
            m=Image.open(io.BytesIO(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'photo-search/1.0'}),timeout=40).read())).convert('RGB');break
        except Exception as e:print(n,e);m=None
    if not m:return
    w0=m.width;m.thumbnail((2200,1500));m.save(f'public/banners/{n}.webp',quality=82);cr[n]={q:x.get(q) for q in('title','creator','license','source','foreign_landing_url')};return n,w0,os.path.getsize(f'public/banners/{n}.webp')//1024
with TP(5) as p:print([r for r in p.map(go,sys.argv[2:])])
json.dump(cr,open(C,'w'),indent=1)
