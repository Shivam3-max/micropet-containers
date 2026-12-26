import type {Product} from './types'; import {closureKinds} from './catalog'; import {CATS,USES,COLOURS,SHAPES,LOOKS} from './taxonomy';
export type Filters={q:string;cat:string[];use:string[];neck:string[];shape:string[];look:string[];material:string[];closure:string[];stock:string[];ml:[number,number]|null;h:[number,number]|null;w:[number,number]|null;sort:string;colour:string};
export const EMPTY:Filters={q:'',cat:[],use:[],neck:[],shape:[],look:[],material:[],closure:[],stock:[],ml:null,h:null,w:null,sort:'best',colour:''};
export type ListKey='cat'|'use'|'neck'|'shape'|'look'|'material'|'closure'|'stock';
export const LISTS:ListKey[]=['cat','use','neck','shape','look','material','closure','stock'];
export type RangeKey='ml'|'h'|'w';
const vals=(p:Product,k:ListKey):string[]=>k==='cat'?[p.cat]:k==='use'?p.use:k==='neck'?(p.neck?[String(p.neck)]:[]):k==='shape'?(p.shape?[p.shape]:[]):k==='look'?p.look:k==='material'?[p.material]:k==='closure'?closureKinds(p):[p.slot?'soon':'ready'];
export const num=(p:Product,k:RangeKey)=>k==='ml'?p.ml:k==='h'?p.height:p.weight;
const SYN:[RegExp,string][]=[[/\b(litre|liter|ltr|lt)s?\b/g,'l'],[/\bmedicine|cough|suspension\b/g,'syrup'],[/\b(pill|capsule|tab)s?\b/g,'tablet'],[/\b(vitamin|protein|supplement|nutraceutical)s?\b/g,'supplements'],[/\bshampoo|lotion|serum\b/g,'hair'],[/\blids?\b/g,'cap'],[/\bbrown\b/g,'amber'],[/\b(transparent|crystal)\b/g,'clear'],[/\bpesticides?\b/g,'crop'],[/\bcrc\b/g,'child-resistant']];
const MORE:Record<string,string>={'hair-skin':'shampoo conditioner lotion serum gel cream',syrup:'cough medicine suspension',supplements:'protein vitamin powder whey',handwash:'soap sanitiser sanitizer',household:'cleaner disinfectant phenyl',agrochemical:'pesticide fertiliser fertilizer',drinks:'juice water sharbat ors'};
const hay=new WeakMap<Product,string[]>();
const words=(p:Product)=>{let w=hay.get(p);if(!w){w=[p.kind==='crc'?'child resistant safety':p.kind==='fliptop'?'flip top':'',p.title,p.style,p.kind,p.material,p.cap??'',(p.cap??'').replace(' ',''),p.neck?`${p.neck}mm`:'',CATS.find(c=>c.id===p.cat)?.label??'',...p.use.map(u=>`${USES[u]} ${u} ${MORE[u]??''}`),p.colour?COLOURS[p.colour].label:'',p.shape?SHAPES[p.shape]:'',...p.look.map(l=>LOOKS[l]),`mp-${p.id}`].join(' ').toLowerCase().split(/[\s,()]+/).filter(Boolean);hay.set(p,w);}return w;};
const near=(a:string,b:string)=>{if(Math.abs(a.length-b.length)>1||a.length<4||/\d/.test(a))return false;let i=0,j=0,e=0;while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++;continue;}if(++e>1)return false;if(a.length>b.length)i++;else if(b.length>a.length)j++;else if(a[i]===b[j+1]&&a[i+1]===b[j]){i+=2;j+=2;}else{i++;j++;}}return e+(a.length-i)+(b.length-j)<=1;};
export function tokens(q:string){let s=q.toLowerCase().trim();for(const[r,t]of SYN)s=s.replace(r,t);s=s.replace(/(\d+(?:\.\d+)?)\s*(?:fl\.?\s*)?oz\b/g,'$1oz');s=s.replace(/(\d+(?:\.\d+)?)\s*(ml|mm|cc|kg|g|l)\b/g,(_,n,u)=>u==='l'&&+n<20?`${n}l`:`${n}${u}`);return s.split(/[\s,]+/).filter(t=>t&&!['for','a','an','the','with','and','bottle','bottles','pet','of','in','neck'].includes(t));}
export function textScore(p:Product,q:string){const ts=tokens(q);if(!ts.length)return 1;let s=0;const w=words(p);
  for(const t of ts){let b=0;const mm=t.match(/^(\d+(?:\.\d+)?)(ml|cc|l|g|kg)$/);if(mm){const v=+mm[1]*(mm[2]==='l'||mm[2]==='kg'?1000:1);if(p.ml===v)b=3;}
    else if(/^[\d.]+oz$/.test(t)){if(p.ml&&Math.abs(p.ml/(parseFloat(t)*29.5735)-1)<.06)b=3;}
    else if(/^\d+mm$/.test(t)){if(p.neck+'mm'===t)b=3;}
    else for(const x of w){if(x===t){b=3;break;}if(x.startsWith(t)&&t.length>1)b=Math.max(b,2);else if(near(t,x))b=Math.max(b,1);}
    if(!b)return 0;s+=b;}return s;}
export function match(p:Product,f:Filters,skip?:string){
  for(const k of LISTS)if(k!==skip&&f[k].length){const v=vals(p,k);if(!f[k].some(x=>v.includes(x)))return false;}
  for(const k of ['ml','h','w'] as RangeKey[])if(k!==skip&&f[k]){const n=num(p,k);if(n==null||n<f[k]![0]||n>f[k]![1])return false;}
  return !f.q||textScore(p,f.q)>0;}
export function run(all:Product[],f:Filters){
  const r=all.filter(p=>match(p,f));const s=(p:Product)=>f.q?-textScore(p,f.q):0;const big=1e9;
  const cmp:Record<string,(a:Product,b:Product)=>number>={best:(a,b)=>+a.slot-+b.slot||s(a)-s(b)||0,small:(a,b)=>(a.ml??big)-(b.ml??big),large:(a,b)=>(b.ml??-1)-(a.ml??-1),light:(a,b)=>(a.weight??big)-(b.weight??big),short:(a,b)=>(a.height??big)-(b.height??big)};
  return r.sort((a,b)=>(cmp[f.sort]??cmp.best)(a,b)||a.id-b.id);}
export function facets(all:Product[],f:Filters){const o={} as Record<ListKey,Record<string,number>>;for(const k of LISTS){const m:Record<string,number>={};for(const p of all)if(match(p,f,k))for(const v of vals(p,k))m[v]=(m[v]??0)+1;o[k]=m;}return o;}
export function toQuery(f:Filters){const u=new URLSearchParams();if(f.q)u.set('q',f.q);for(const k of LISTS)if(f[k].length)u.set(k,f[k].join('.'));for(const k of['ml','h','w'] as RangeKey[])if(f[k])u.set(k,f[k]!.join('-'));if(f.sort!=='best')u.set('sort',f.sort);if(f.colour)u.set('colour',f.colour);return u.toString();}
export function fromQuery(u:URLSearchParams):Filters{const f:Filters={...EMPTY,q:u.get('q')??'',sort:u.get('sort')??'best',colour:u.get('colour')??''};for(const k of LISTS){const v=u.get(k);f[k]=v?v.split('.').filter(Boolean):[];}for(const k of['ml','h','w'] as RangeKey[]){const v=u.get(k)?.split('-').map(Number);f[k]=v&&v.length===2&&v.every(n=>!isNaN(n))?[v[0],v[1]]:null;}return f;}
export const activeCount=(f:Filters)=>LISTS.reduce((n,k)=>n+f[k].length,0)+(f.ml?1:0)+(f.h?1:0)+(f.w?1:0);
