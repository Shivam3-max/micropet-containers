# one product per picture: crops single items out of photos that show several
import json,os
from collections import deque
from PIL import Image,ImageDraw,ImageFilter
import numpy as np
R='public/real/';src={f:Image.open(R+f).convert('RGBA').copy() for f in os.listdir(R)}
C={'143':('143',0,0,.45,1),'144':('144',.335,0,.64,.36),'145':('145',0,.695,1,1),'145-2':('145-2',0,.695,1,1),'151':('151',.165,0,.475,.57),'152':('152',.62,.262,.80,.392),'153':('153',.115,0,.405,.52),'154':('154',.41,.2,.69,.385),'155':('155',.28,0,.72,.53),'156':('156',0,0,.46,1),'160':('160-2',0,0,1,1),'161':('161',0,0,.42,1),'161-2':('161-2',0,0,.42,1),'162':('162',0,0,.47,1),'163':('163',.39,.27,1,.71),'163-2':('163-2',.39,.27,1,.71),'164':('164-2',.78,.26,.98,.85),'167':('167-2',.165,.01,.448,.905),'63':('63',0,0,.52,1)}
ARC={'144':.5,'151':.72,'152':.88,'153':.84,'154':.86,'155':.8}
for k,(s,a,b,c,d) in C.items():
    m=src[s+'.webp'];w,h=m.size;m=m.crop((int(a*w),int(b*h),int(c*w),int(d*h)))
    if m.getextrema()[3][0]>250: # studio background: clear it from the edges inwards
        g=m.convert('RGB');tol=26 if k!='167' else 70
        W,H=g.size;px=np.array(g).astype(int);bg=px[2,2] if k!='167' else px[H//2,2];near=(np.abs(px-bg).max(2)<tol);seen=np.zeros((H,W),bool);q=deque([(y,x) for y in range(H) for x in(0,W-1)]+[(y,x) for x in range(W) for y in(0,H-1)])
        while q:
            y,x=q.popleft()
            if 0<=y<H and 0<=x<W and not seen[y,x] and near[y,x]:seen[y,x]=True;q.extend(((y+1,x),(y-1,x),(y,x+1),(y,x-1)))
        al=Image.fromarray(np.where(seen,0,255).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.7));m.putalpha(al)
    # keep only the biggest piece
    A=np.array(m);al=A[...,3]>30;H,W=al.shape;lab=np.zeros((H,W),int);n=0;best=(0,0)
    for y0 in range(0,H,4):
        for x0 in range(0,W,4):
            if al[y0,x0] and not lab[y0,x0]:
                n+=1;q=deque([(y0,x0)]);lab[y0,x0]=n;c0=0
                while q:
                    y,x=q.popleft();c0+=1
                    for u,v in((y+1,x),(y-1,x),(y,x+1),(y,x-1)):
                        if 0<=u<H and 0<=v<W and al[u,v] and not lab[u,v]:lab[u,v]=n;q.append((u,v))
                best=max(best,(c0,n))
    A[...,3]=np.where(lab==best[1],A[...,3],0);m=Image.fromarray(A);m=m.crop(m.getchannel('A').getbbox())
    if k in ARC: # a cap standing on others: round off the bottom so nothing of its neighbours stays
        A=np.array(m);H,W=A.shape[:2];x=(np.arange(W)-W/2+.5)/(W/2);e=H*ARC[k]+(H-1-H*ARC[k])*np.sqrt(np.clip(1-x*x,0,1));A[...,3]=np.where(np.arange(H)[:,None]>e[None,:],0,A[...,3]);m=Image.fromarray(A);m=m.crop(m.getchannel('A').getbbox())
    m.save(R+k+'.webp',quality=90)
for k in('143-2','144-2','160-2','162-2','167-2','164-2'):
    if os.path.exists(R+k+'.webp'):os.remove(R+k+'.webp')
n={}
for f in os.listdir(R):
    i=f[:-5].split('-')[0];n[i]=n.get(i,0)+1
json.dump(n,open('data/photo-count.json','w'))
o=Image.new('RGB',(2000,520),'#9ab');d=ImageDraw.Draw(o)
for j,k in enumerate(C):
    m=Image.open(R+k+'.webp');t=f'{k} {m.size}';m.thumbnail((185,220));o.paste(m,(j%10*200,j//10*260+16),m);d.text((j%10*200,j//10*260),t,fill='black')
o.save('/private/tmp/claude-501/s/650438919916/scratchpad/a.png')
