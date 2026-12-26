import type {Design,Product} from '../types';
export type Spec={h:number;r:number[];depth:number;n:number;rn:number;neckH:number;thread:boolean;bead?:boolean};
const N=240; const clamp=(x:number,a=0,b=1)=>Math.min(b,Math.max(a,x)); const lerp=(a:number,b:number,t:number)=>a+(b-a)*t; const ss=(a:number,b:number,x:number)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
function gauss(r:number[],sig:(i:number)=>number){return r.map((_,i)=>{const s=sig(i),k=Math.ceil(s*3);if(s<.2)return r[i];let a=0,w=0;for(let j=-k;j<=k;j++){const q=r[clamp(i+j,0,r.length-1)],g=Math.exp(-j*j/(2*s*s));a+=q*g;w+=g;}return a/w;});}
/** spec from a traced photo outline */
export function tracedSpec(t:{h:number;r:number[]},p:Pick<Product,'ratio'|'sq'|'neck'|'kind'>):Spec{
  const rn=Math.min((p.neck??25)/2*.92,Math.max(...t.r.slice(-14))); const rmax=Math.max(...t.r);
  let i=t.r.length-1; while(i>N*.5&&t.r[i]<Math.max(rn*1.12,rn+1.2))i--; const neckH=(t.r.length-1-i)/(t.r.length-1)*t.h;
  const cut=t.r.length-1-Math.round(neckH/t.h*(t.r.length-1));
  const r=gauss(t.r,k=>k>cut?.9:k<6?.5:1.9); r[0]=Math.min(r[0],r[4]*.92); const tz=neckH*.6,big=(p.neck??25)>=36; const topR=Math.max(...r.slice(-Math.max(4,Math.round(tz/t.h*N))))-(big?1.1:.95); for(let k=0;k<N;k++){const y=k/(N-1)*t.h;if(y>t.h-tz){const q=ss(t.h-tz,t.h-tz*.86,y);r[k]=lerp(r[k],topR,q);}}
  return{h:t.h,r,depth:p.ratio??1,n:p.sq??2,rn:Math.min(rn,rmax),neckH,thread:true};
}
/** cross-section area factor for |x/a|^n+|z/c|^n=1, times a*c */
export function areaK(n:number){let s=0;const m=64;for(let i=0;i<m;i++){const t=(i+.5)/m*Math.PI/2;const rho=Math.pow(Math.pow(Math.cos(t),n)+Math.pow(Math.sin(t),n),-1/n);s+=rho*rho/2*(Math.PI/2/m);}return 4*s;}
export function section(spec:Spec,y:number){const rm=Math.max(...spec.r);return(r:number)=>{const b=ss(0,.62,(r-spec.rn)/Math.max(.5,rm-spec.rn))*(y<spec.h-spec.neckH*.6?1:0);return{depth:lerp(1,spec.depth,b),n:lerp(2,spec.n,b)};};}
export function volume(spec:Spec,wall=.42,toY=spec.h){let v=0;const dy=spec.h/(spec.r.length-1);const rm=Math.max(...spec.r);const ks=new Map<number,number>();
  spec.r.forEach((r,i)=>{if(i*dy>toY)return;const b=ss(0,.62,(r-spec.rn)/Math.max(.5,rm-spec.rn))*(i*dy<spec.h-spec.neckH*.6?1:0);const n=+lerp(2,spec.n,b).toFixed(2);let k=ks.get(n);if(!k){k=areaK(n);ks.set(n,k);}const a=Math.max(0,r-wall);v+=k*a*Math.max(0,r*lerp(1,spec.depth,b)-wall)*dy;});return v/1000;}
type P=Pick<Design,'shape'|'ml'|'height'|'neck'|'shoulder'|'waist'|'base'|'ribs'>;
function outline(d:P,R:number):Spec{const h=d.height,rn=d.neck/2*.9,neckH=Math.min(h*.3,d.neck<33?17:15);const top=h-neckH;const sh=lerp(Math.max(3,(R-rn)*.45),Math.max(8,top*.62),d.shoulder);const y1=top-sh;const br=lerp(1.5,Math.min(R*.55,h*.14),d.base);const r:number[]=[];
  for(let i=0;i<N;i++){const y=i/(N-1)*h;let v:number;
    if(y>=top){v=rn;const q=(y-top)/neckH;if(q<.16)v=rn*lerp(1.02,1,q/.16);else if(q>.2&&q<.29)v=rn*1.1;}
    else if(y>y1){const t=(y-y1)/sh;const round=Math.sqrt(1-Math.pow(t,2.1));const slope=1-ss(0,1,t);v=rn+(R-rn)*lerp(round,slope,clamp(d.shoulder*1.15));}
    else{v=R;const t=clamp(y/Math.max(1,y1));if(d.waist)v-=R*.2*d.waist*Math.pow(Math.sin(Math.PI*clamp((t-.12)/.8)),2);if(d.ribs){const z=clamp((t-.14)/.7);if(z>0&&z<1){const w=Math.pow(Math.abs(Math.sin(Math.PI*d.ribs*z)),.55);v-=Math.min(1.6,R*.05)*(1-w);}}}
    if(y<br){const t=1-y/br;v-=br*.8*(1-Math.sqrt(1-t*t*.98));}
    r.push(v);}
  const oval=d.shape==='oval';return{h,r,depth:oval?.62:1,n:d.shape==='square'?5.2:oval?2.5:2,rn,neckH,thread:true};}
/** solve the body width so the bottle really holds the requested capacity (plus 7% headspace) */
export function designSpec(d:P):Spec&{R:number;fits:boolean}{let lo=d.neck/2*.9*1.0,hi=d.height*1.2;const want=d.ml*1.07;const minV=volume(outline(d,lo));for(let i=0;i<26;i++){const m=(lo+hi)/2;volume(outline(d,m))<want?lo=m:hi=m;}const R=(lo+hi)/2;return{...outline(d,R),R,fits:minV<=want*1.02};}
/** preform: the test-tube shape blown into a bottle */
export function preform(spec:Spec):Spec{const len=spec.h*.46+spec.neckH*.4,rt=spec.rn*.86;const r:number[]=[];for(let i=0;i<N;i++){const y=i/(N-1)*len;let v=rt;if(y>len-spec.neckH)v=spec.r[Math.round((spec.h-(len-y))/spec.h*(N-1))]??rt;const e=rt;if(y<e)v=rt*Math.sqrt(Math.max(.02,1-Math.pow(1-y/e,2)));r.push(v);}return{h:len,r,depth:1,n:2,rn:spec.rn,neckH:spec.neckH,thread:spec.thread};}
/** stretch first (length), then blow (width) */
export function blow(a:Spec,b:Spec,stretch:number,air:number):Spec{const h=lerp(a.h,b.h,stretch);const r=b.r.map((rb,i)=>{const y=i/(N-1)*h;const fromTop=h-y;if(fromTop<b.neckH)return b.r[Math.round((b.h-fromTop)/b.h*(N-1))]??rb;const ya=y*(a.h-a.neckH)/Math.max(1,h-b.neckH);const ra=a.r[Math.round(clamp(ya/a.h)*(N-1))];const yb=y*(b.h-b.neckH)/Math.max(1,h-b.neckH);const rbb=b.r[Math.round(clamp(yb/b.h)*(N-1))];const local=clamp(air*1.6-.6*Math.abs(y/h-.45)*1.2);return lerp(ra,rbb,ss(0,1,local));});return{h,r,depth:lerp(1,b.depth,air),n:lerp(2,b.n,air),rn:b.rn,neckH:b.neckH,thread:b.thread};}
export function slotDesign(p:Pick<Product,'shape'|'ml'|'neck'|'kind'|'pre'>):P{if(p.pre)return{shape:p.shape??'round',ml:p.ml??100,neck:p.neck??25,shoulder:p.pre[0],waist:p.pre[1],base:p.pre[2],ribs:p.pre[3],height:p.pre[4]};const ml=p.ml??100,neck=p.neck??25,jar=p.kind==='jar'||neck>=45;const height=jar?Math.cbrt(ml)*13.5+14:Math.cbrt(ml)*21+22;return{shape:p.shape??'round',ml,height,neck,shoulder:jar?.02:.18,waist:0,base:.35,ribs:0};}
/** SVG outline for icons and placeholders */
export function outlinePath(spec:Spec){const step=4;const pts:[number,number][]=[];for(let i=0;i<spec.r.length;i+=step)pts.push([spec.r[i],spec.h-i/(spec.r.length-1)*spec.h]);pts.push([spec.r.at(-1)!,0]);const R=Math.max(...spec.r);return{d:'M'+pts.map(([x,y])=>`${(R+x).toFixed(1)} ${y.toFixed(1)}`).join('L')+'L'+pts.reverse().map(([x,y])=>`${(R-x).toFixed(1)} ${y.toFixed(1)}`).join('L')+'Z',w:2*R,h:spec.h};}
