import type {Product,Colour} from '@/lib/types';import {designSpec,outlinePath,slotDesign} from '@/lib/bottle/profile';
const S={fill:'#f1f6f3',stroke:'#7f988c',strokeWidth:1.6,strokeDasharray:'5 4',vectorEffect:'non-scaling-stroke' as const};
export function still(p:Product,c?:string){return p.cad?`/r/${p.id}-${c||p.colour||'clear'}.webp`:`/real/${p.id}.webp`;}
/** Outline drawing for listings that have no photo yet. */
export const real=(p:Product,n=1)=>`/real/${p.id}${n>1?`-${n}`:''}.webp`;
export function SlotArt({p,c}:{p:Product;c?:string}){
  if(p.art)return <img src={`/r/${p.art}${p.colour?`-${c||p.colour}`:''}.webp`} alt="" loading="lazy"/>;
  if(p.kind==='bottle'||p.kind==='jar'){const o=outlinePath(designSpec(slotDesign(p)));return <svg viewBox={`-2 -2 ${o.w+4} ${o.h+4}`} aria-hidden="true"><path d={o.d} {...S}/></svg>;}
  const d:Record<string,string>={cap:'M10 30h60v44H10zM18 30v44M26 30v44M34 30v44M42 30v44M50 30v44M58 30v44',crc:'M8 28h64v48H8zM16 44v32M26 44v32M36 44v32M46 44v32M56 44v32M8 40h64',fliptop:'M10 42h60v36H10zM12 24h56v16H12zM66 40v6',pump:'M22 60h36v24H22zM34 60V34h12v26M26 20h28v14H26zM26 24L4 30v5l22-3M40 84v30',preform:'M22 6h36v26H22zM18 32h44v5H18zM24 37h32v62a16 16 0 0 1-32 0zM22 12h36M22 19h36M22 26h36'};
  const v=p.kind==='preform'?'0 0 80 120':p.kind==='pump'?'0 14 80 104':'0 16 80 68';return <svg viewBox={v} aria-hidden="true"><path d={d[p.kind]??d.cap} {...S}/></svg>;}
export const colourOf=(p:Product,c:string)=>(p.cad&&c?c:p.colour??'clear') as Colour;
