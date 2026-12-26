# CC0 / public-domain photos from Wikimedia Commons categories. One request at a time, stops if told to slow down.
import json,sys,time,io,urllib.request,urllib.parse,urllib.error
from PIL import Image,ImageDraw
S=sys.argv[1];Q=json.loads(sys.argv[2]);UA={'User-Agent':'photo-search/1.0'};T=time.time()
def get(u,t=12):return urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=t).read()
A=json.load(open(f'{S}/all.json'));rows=[]
try:
    for k,cs in Q.items():
        o=[]
        for c in cs:
            time.sleep(1.5)
            r=json.loads(get('https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode({'action':'query','format':'json','maxlag':5,'generator':'categorymembers','gcmtitle':'Category:'+c,'gcmtype':'file','gcmlimit':50,'prop':'imageinfo','iiprop':'url|size|extmetadata','iiextmetadatafilter':'LicenseShortName|Artist','iiurlwidth':330})))
            if 'error' in r:print(c,r['error']['code']);continue
            for p in r.get('query',{}).get('pages',{}).values():
                i=p.get('imageinfo',[{}])[0];m=i.get('extmetadata',{});l=m.get('LicenseShortName',{}).get('value','')
                if i.get('width',0)>1600 and 1.25<i['width']/i['height']<2.8 and('CC0' in l or 'ublic' in l):o.append({'title':p['title'],'url':i['url'],'thumbnail':i['thumburl'],'license':l,'creator':m.get('Artist',{}).get('value','')[:200],'foreign_landing_url':i['descriptionurl'],'source':'wikimedia','width':i['width'],'height':i['height']})
        A[k]=o;t=[]
        for x in o[:8]:
            if time.time()-T>75:break
            time.sleep(.4)
            try:t.append(Image.open(io.BytesIO(get(x['thumbnail'],9))).convert('RGB'))
            except urllib.error.HTTPError as e:
                if e.code==429:raise
                t.append(None)
        rows.append((k,t));print(k,len(o))
except urllib.error.HTTPError as e:print('stopped',e.code,'retry-after',e.headers.get('retry-after'),e.read()[:300])
json.dump(A,open(f'{S}/all.json','w'))
if rows:
    W,H=250,165;s=Image.new('RGB',(W*8,(H+16)*len(rows)),'white');d=ImageDraw.Draw(s)
    for y,(k,t) in enumerate(rows):
        d.text((4,y*(H+16)+2),k,fill='black')
        for x,m in enumerate(t):
            if m:m.thumbnail((W-4,H));s.paste(m,(x*W,y*(H+16)+16));d.text((x*W+4,y*(H+16)+18),str(x),fill='red')
    s.save(f'{S}/sheet2.png')
