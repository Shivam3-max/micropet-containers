import raw from '@/data/products.json'; import wm from '@/data/weight-model.json'; import type {Product} from './types';
export const PRODUCTS=raw as unknown as Product[];
export const REAL=PRODUCTS.filter(p=>!p.slot);
export const byId=new Map(PRODUCTS.map(p=>[p.id,p]));
export const bySlug=new Map(PRODUCTS.map(p=>[p.slug,p]));
const CLOSURE_KINDS=['cap','crc','fliptop','pump','cup'];
export const isClosure=(p:Product)=>CLOSURE_KINDS.includes(p.kind);
export const closuresFor=(neck:number|null)=>neck==null?[]:PRODUCTS.filter(p=>isClosure(p)&&p.neck===neck);
export const closureKinds=(p:Product)=>isClosure(p)?[p.kind as string]:(p.kind==='bottle'||p.kind==='jar')?[...new Set(closuresFor(p.neck).map(c=>c.kind as string))]:[];
export const estWeight=(ml:number,neck:number)=>Math.exp(wm.c[0]+wm.c[1]*Math.log(ml)+wm.c[2]*Math.log(neck));
export const fmtLen=(mm:number,imp:boolean)=>imp?`${(mm/25.4).toFixed(2)} in`:`${+mm.toFixed(1)} mm`;
const n1=(v:number)=>v<10?v.toFixed(1):v<100?String(+v.toFixed(1)):String(Math.round(v));
/** Neck finishes are named in mm all over the world, so inches are added beside the mm name. */
export const fmtNeck=(mm:number,imp:boolean)=>imp?`${mm} mm (${(mm/25.4).toFixed(2)} in)`:`${mm} mm`;
/** Turns the metric sizes inside a name or sentence into US units. */
export const uni=(t:string,imp:boolean)=>!imp?t:t
  .replace(/(\d+(?:\.\d+)?)( to )(\d+(?:\.\d+)?) ?ml\b/g,(_,a,m,b)=>`${n1(+a/29.5735)}${m}${n1(+b/29.5735)} fl oz`)
  .replace(/(\d+(?:\.\d+)?) ?(ml|cc|litres?|L)\b/g,(_,v,k)=>`${n1(+v*(k==='ml'||k==='cc'?1:1000)/29.5735)} fl oz`)
  .replace(/(\d+(?:\.\d+)?) ?kg\b/g,(_,v)=>`${n1(+v*2.20462)} lb`).replace(/(\d+(?:\.\d+)?) g\b/g,(_,v)=>`${n1(+v/28.3495)} oz`)
  .replace(/(\d+(?:\.\d+)?) mm(?= (?:height|width))/g,(_,v)=>`${(+v/25.4).toFixed(2)} in`)
  .replace(/\b(\d+) ?mm\b(?! \()/g,(_,v)=>fmtNeck(+v,true));
export const fmtWt=(g:number,imp:boolean)=>imp?`${(g/28.3495).toFixed(2)} oz`:`${+g.toFixed(1)} g`;
export const fmtCap=(p:Product,imp:boolean)=>!p.cap?'':imp&&p.ml&&/ml|L|cc/.test(p.cap)?`${n1(p.ml/29.5735)} fl oz`:uni(p.cap,imp);
/** closest existing bottles to a wanted size: normalised distance on neck, height, capacity, width */
export function nearest(q:{ml?:number|null;height?:number|null;neck?:number|null;width?:number|null;shape?:string|null},n=6){
  return REAL.filter(p=>p.cad&&p.id!==46).map(p=>{let d=0,k=0;const why:string[]=[];
    if(q.ml&&p.ml){const e=Math.abs(Math.log(p.ml/q.ml));d+=e*2.2;k+=2.2;}
    if(q.height&&p.height){const e=Math.abs(p.height-q.height)/q.height;d+=e*2;k+=2;why.push(`${p.height>=q.height?'+':'−'}${Math.abs(p.height-q.height).toFixed(1)} mm height`);}
    if(q.width&&p.width){d+=Math.abs(p.width-q.width)/q.width*1.2;k+=1.2;}
    if(q.neck&&p.neck){d+=p.neck===q.neck?0:.45+Math.abs(p.neck-q.neck)/q.neck;k+=1;why.unshift(p.neck===q.neck?'same neck':`${p.neck} mm neck`);}
    if(q.shape&&p.shape){d+=p.shape===q.shape?0:.35;k+=.5;}
    return{p,score:k?Math.max(0,Math.round(100*Math.exp(-2.4*d/k))):0,why};}).sort((a,b)=>b.score-a.score).slice(0,n);
}
/** pieces per container, simple upright packing at 85% of usable volume and a weight cap */
export function perContainer(p:{width:number;depth:number;height:number;weight:number},box:'20'|'40'){
  const m3=(box==='20'?28:67)*.85, kg=box==='20'?21000:26000; const piece=(p.width+1)*(p.depth+1)*(p.height+3)/1e9;
  const n=Math.min(m3/piece,kg*1000/(p.weight*1.12)); return Math.floor(n/100)*100;
}
