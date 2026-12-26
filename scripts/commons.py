# CC0-only candidates from Wikimedia Commons
import json,sys,urllib.request,urllib.parse,io
from concurrent.futures import ThreadPoolExecutor as TP
from PIL import Image,ImageDraw
S=sys.argv[1];Q=json.loads(sys.argv[2]);UA={'User-Agent':'photo-search/1.0'}
def get(u,t=12):return urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=t).read()
def find(kv):
    k,q=kv
    try:
        r=json.loads(get('https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode({'action':'query','format':'json','generator':'search','gsrnamespace':6,'gsrlimit':24,'gsrsearch':q+' filetype:bitmap haswbstatement:P275=Q6938433 filew:>1900','prop':'imageinfo','iiprop':'url|size|extmetadata','iiurlwidth':330})))
        o=[]
        for p in sorted(r.get('query',{}).get('pages',{}).values(),key=lambda p:p['index']):
            i=p['imageinfo'][0];m=i['extmetadata'];lic=m.get('LicenseShortName',{}).get('value','')
            if i['width']/i['height']>1.2 and ('CC0' in lic or 'Public' in lic):o.append({'title':p['title'],'url':i['url'],'thumbnail':i['thumburl'],'license':lic,'creator':m.get('Artist',{}).get('value','')[:200],'foreign_landing_url':i['descriptionurl'],'source':'wikimedia','width':i['width'],'height':i['height']})
        return k,o
    except Exception as e:print(k,e);return k,[]
def th(i):
    try:return Image.open(io.BytesIO(get(i['thumbnail'],9))).convert('RGB')
    except Exception:return None
with TP(3) as p:R=dict(p.map(find,Q.items()))
a=json.load(open(f'{S}/all.json'));a.update(R);json.dump(a,open(f'{S}/all.json','w'))
W=230;H=150;rows=[]
with TP(6) as p:
    for k,v in R.items():rows.append((k,list(p.map(th,v[:10]))))
o=Image.new('RGB',(W*10,(H+18)*len(rows)),'white');d=ImageDraw.Draw(o)
for y,(k,t) in enumerate(rows):
    d.text((4,y*(H+18)+3),k,fill='black')
    for x,m in enumerate(t):
        if m:m.thumbnail((W-4,H));o.paste(m,(x*W,y*(H+18)+18));d.text((x*W+4,y*(H+18)+20),str(x),fill='red')
o.save(f'{S}/sheet.png');print({k:len(v) for k,v in R.items()})
