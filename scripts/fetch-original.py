# Collect every image the client's current site uses
import re,glob,os,io,sys,urllib.request,urllib.parse
from concurrent.futures import ThreadPoolExecutor as TP
from PIL import Image,ImageDraw
S=sys.argv[1];u=set()
for f in glob.glob(S+'/live/*.html')+[S+'/live_.html']:
    s=open(f,errors='ignore').read()
    for m in re.findall(r'''(?:src|data-src|href|srcset)=["']([^"']+\.(?:jpe?g|png|webp))|url\(["']?([^"')]+\.(?:jpe?g|png|webp))''',s,re.I):
        x=urllib.parse.urljoin('https://micropetcontainers.com/',(m[0] or m[1]).strip())
        if 'micropetcontainers.com' in x:u.add(x)
def go(x):
    n=re.sub(r'[^A-Za-z0-9._-]+','_',urllib.parse.unquote(x.split('.com/')[1]));p=f'{S}/orig/{n}'
    try:
        if not os.path.exists(p):
            b=urllib.request.urlopen(urllib.request.Request(urllib.parse.quote(x,safe=':/%'),headers={'User-Agent':'site-copy/1.0'}),timeout=15).read();open(p,'wb').write(b)
        m=Image.open(p);return n,m.size
    except Exception as e:return n,None
with TP(6) as p:R=sorted(p.map(go,sorted(u)))
ok=[r for r in R if r[1]];print(len(u),'found',len(ok),'ok')
big=[r for r in ok if r[1][0]>=250 and not re.search(r'ProductImages|app_',r[0])];import collections
print(collections.Counter('_'.join(r[0].split('_')[:4]) for r in ok).most_common(12));print([r for r in ok if re.search('product',r[0],re.I)][:4])
W=250;H=190;c=9;big=big[:63];o=Image.new('RGB',(W*c,H*((len(big)+c-1)//c)),'white');d=ImageDraw.Draw(o)
for i,(n,z) in enumerate(big):
    m=Image.open(f'{S}/orig/{n}').convert('RGBA');m.thumbnail((W-6,H-28));o.paste(m,(i%c*W,i//c*H+24),m);d.text((i%c*W,i//c*H),n[-38:],fill='black');d.text((i%c*W,i//c*H+11),f'{i} {z}',fill='red')
o.save(S+'/orig.png')
