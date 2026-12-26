"""Traces each product photo's outline into a scaled profile (mm). Output: data/profiles.json"""
import csv,json,re,sys,os
import numpy as np
from PIL import Image
rows=list(csv.DictReader(open(sys.argv[1]))); P=sys.argv[2]; out={}
SKIPCAT={'Cups and Caps','PVC Rolls','LamiTubes'}
def vol(n):
    m=re.search(r'(\d+(?:\.\d+)?)\s*(ml|l|gm|kg|cc)\b',n,re.I)
    if not m: return None,None
    v=float(m.group(1)); u=m.group(2).lower()
    return (v*1000 if u in('l','kg') else v),u
N=240
for r in rows:
    if r['cat'] in SKIPCAT: continue
    i=r['id']; src='80' if i=='164' else i
    a=np.asarray(Image.open(f'{P}/{src}.png').convert('RGBA')).astype(float)
    m=a[...,3]>45
    if i=='63': m[:, int(m.shape[1]*.58):]=False
    ys=np.where(m.any(1))[0]
    # longest contiguous run of rows
    runs=np.split(ys,np.where(np.diff(ys)>2)[0]+1); ys=max(runs,key=len)
    L=np.array([np.where(m[y])[0].min() if m[y].any() else np.nan for y in ys]); R=np.array([np.where(m[y])[0].max() if m[y].any() else np.nan for y in ys])
    w=(R-L+1)/2; w=np.interp(np.arange(len(w)),np.where(~np.isnan(w))[0],w[~np.isnan(w)])
    k=max(3,len(w)//220|1); w=np.array([np.median(w[max(0,j-k//2):j+k//2+1]) for j in range(len(w))])
    H=float(r['height'] or 100); s=H/len(w)
    prof=np.interp(np.linspace(0,len(w)-1,N),np.arange(len(w)),w)[::-1]*s   # base -> mouth
    prof[0]=min(prof[0],prof[2]*.93)
    v,u=vol(r['name']); y=np.linspace(0,H,N); full=np.trapezoid(np.pi*np.clip(prof-.45,0,None)**2,y)/1000
    mid=a[int(ys[0]+len(ys)*.35):int(ys[0]+len(ys)*.9)]; mm=mid[...,3]>120; col=[int(c) for c in np.median(mid[mm][:,:3],0)] if mm.any() else [230,230,230]
    out[i]=dict(h=H,r=[round(float(x),2) for x in prof],full=round(float(full),1),col=col,alpha=round(float(mid[...,3][mid[...,3]>45].mean()/255),2) if (mid[...,3]>45).any() else 1)
    print(f"{i:>4} {r['name'][:38]:38} W={2*prof.max():5.1f} neckOD={2*np.median(prof[-12:]):5.1f}/{r['neck']:<5} V={full:7.1f} nom={v} ratio={(v or 0)/full:4.2f} col={col} a={out[i]['alpha']}")
json.dump(out,open(sys.argv[3],'w'),separators=(',',':'))
