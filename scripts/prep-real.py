import json,os,sys
from concurrent.futures import ProcessPoolExecutor as TP
from PIL import Image,ImageDraw
S=sys.argv[1];M=json.load(open(S+'/photomap.json'));os.makedirs('public/real',exist_ok=True);G={'g-amber':'assets_img_product_new_10.png','g-pharma':'assets_img_product_new_12.png','g-tonic':'assets_img_product_new_13.png','g-care':'assets_img_product_new_9.png','g-colours':'assets_img_about_card-product.png','g-lotion':'assets_img_about_card-product2.png'}
def crop(m):
    bb=m.getchannel('A').point(lambda a:255 if a>12 else 0).getbbox();return m.crop(bb) if bb else m
def one(kv):
    k,v=kv;hs=[];n=0
    for f in v:
        m=crop(Image.open(f'{S}/orig/ProductImages_{f}').convert('RGBA'));px=list(m.convert('RGB').resize((12,12)).getdata())
        if any(sum(abs(a-b) for p,q in zip(px,o) for a,b in zip(p,q))/432<3 for o in hs):continue
        hs.append(px);n+=1;m.thumbnail((700,760));m.save(f'public/real/{k}{"" if n==1 else "-2"}.webp',quality=86)
    return k,n
if __name__=='__main__':
    with TP(5) as p:meta=dict(p.map(one,M.items()))
    json.dump(meta,open('data/photo-count.json','w'));print(sum(meta.values()),'photos',sum(v>1 for v in meta.values()),'with two views')
    for n,f in G.items():
        m=Image.open(f'{S}/orig/{f}').convert('RGBA');print(n,m.size,m.getextrema()[3]);crop(m).save(f'public/real/{n}.webp',quality=90)
    Image.open(S+'/orig/assets_img_about_poster3.png').convert('RGB').save('public/banners/range.webp',quality=88)
    h=Image.open(S+'/orig/assets_img_about_subsection-2.jpeg').convert('RGB');l=Image.open(S+'/orig/assets_img_about_subsection-1.jpeg').convert('RGB');k=Image.open(S+'/orig/assets_img_about_5.png').convert('RGB')
    os.makedirs('public/plant',exist_ok=True)
    for n,i,b in[('hall',h,None),('lab',l,None),('machine',k,None),('press',h,(0,130,640,640)),('aisle',h,(960,250,1480,860)),('panel',h,(560,480,1080,900)),('cabinet',l,(440,200,960,740)),('gauges',l,(860,60,1600,560)),('topload',l,(0,220,470,900)),('platform',h,(420,20,1080,520))]:
        (i.crop(b) if b else i).save(f'public/plant/{n}.webp',quality=86)
    P={p['id']:p for p in json.load(open('data/products.json'))};ids=sorted(map(int,M));W=100;H=150;c=22;o=Image.new('RGB',(W*c,H*((len(ids)+c-1)//c)+360),'#16302a');d=ImageDraw.Draw(o)
    for x,i in enumerate(ids):
        m=Image.open(f'public/real/{i}.webp').convert('RGBA');m.thumbnail((W-6,H-24));o.paste(m,(x%c*W,x//c*H+20),m);p=P[i];d.text((x%c*W,x//c*H),f"{i} {p['cat'][:4]}\n{p['title'][:16]}",fill='white')
    y=H*((len(ids)+c-1)//c)
    for x,n in enumerate(list(G)):
        m=Image.open(f'public/real/{n}.webp').convert('RGBA');m.thumbnail((210,170));o.paste(m,(x*215,y+10),m)
    for x,n in enumerate(['press','aisle','panel','cabinet','gauges','topload','platform']):
        m=Image.open(f'public/plant/{n}.webp');m.thumbnail((210,170));o.paste(m,(x*215,y+185))
    m=Image.open('public/banners/range.webp');m.thumbnail((700,340));o.paste(m,(1520,y+5));o.save(S+'/pick.png')
