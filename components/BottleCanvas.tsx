'use client';
import {useEffect,useRef,useState} from 'react'; import type {Spec} from '@/lib/bottle/profile'; import type {Look,Stage} from '@/lib/bottle/stage'; import {fmtLen} from '@/lib/catalog'; import {useStore} from './store';
const lerp=(a:number,b:number,t:number)=>a+(b-a)*t;
const mix=(a:Spec,b:Spec,t:number):Spec=>({h:lerp(a.h,b.h,t),r:b.r.map((v,i)=>lerp(a.r[i],v,t)),depth:lerp(a.depth,b.depth,t),n:lerp(a.n,b.n,t),rn:lerp(a.rn,b.rn,t),neckH:lerp(a.neckH,b.neckH,t),thread:b.thread});
const TOP:Record<string,number>={none:0,screw:4,crc:5,fliptop:9,pump:46,dosecup:16};
type Props={spec:Spec|null;look:Look;dims?:boolean;neckMm?:number|null;minH?:number;yaw0?:number;still?:string;alt:string;snap?:(fn:()=>string)=>void;onFail?:()=>void};
export default function BottleCanvas({spec,look,dims=true,neckMm,minH=0,yaw0=.35,still,alt,snap,onFail}:Props){
  const box=useRef<HTMLDivElement>(null),cv=useRef<HTMLCanvasElement>(null),svg=useRef<SVGSVGElement>(null);const st=useRef<Stage|null>(null),cur=useRef<Spec|null>(null),want=useRef({spec,look,minH,dims,neckMm}),anim=useRef(0),yaw=useRef(yaw0),vel=useRef(0),raf=useRef(0),vis=useRef(false),dirty=useRef(true),from=useRef<Spec|null>(null),t0=useRef(0);const[ok,setOk]=useState(false),[fail,setFail]=useState(false);const{imp}=useStore();const impR=useRef(imp);
  want.current={spec,look,minH,dims,neckMm};impR.current=imp;
  const kick=useRef(()=>{});
  useEffect(()=>{let dead=false;let ro:ResizeObserver,io:IntersectionObserver;
    const draw=()=>{raf.current=0;const s=st.current,w=want.current;if(!s||!w.spec||!vis.current)return;let again=false;const now=performance.now();
      if(from.current){const t=Math.min(1,(now-t0.current)/620),e=1-Math.pow(1-t,3);cur.current=mix(from.current,w.spec,e);if(t<1)again=true;else{from.current=null;cur.current=w.spec;}dirty.current=true;}
      if(dirty.current){s.bottle(cur.current!,{...w.look,cols:from.current?72:160});dirty.current=false;}
      if(Math.abs(vel.current)>.0004){yaw.current+=vel.current;vel.current*=.94;again=true;}
      const c=cur.current!,R=Math.max(...c.r),top=c.h+(TOP[w.look.closure??'none']??0)*Math.max(.6,c.rn/12);const H=Math.max(top,w.minH??0);s.yaw=yaw.current;s.pitch=.07;s.frame(H,R*2*(w.dims?1.9:1.35),w.dims?1.2:1.12,0,H/2-H*.015);s.render();lines(s,c,R);
      if(again)raf.current=requestAnimationFrame(draw);};
    const lines=(s:Stage,c:Spec,R:number)=>{const g=svg.current;if(!g)return;const w=want.current;g.style.display=w.dims?'':'none';if(!w.dims)return;const x=-R*1.32,a=s.project(x,0),b=s.project(x,c.h),l=s.project(-R,0),r=s.project(R,0),n0=s.project(-c.rn,c.h),n1=s.project(c.rn,c.h);const L=g.querySelectorAll('line'),T=g.querySelectorAll('text');const set=(e:SVGLineElement,x1:number,y1:number,x2:number,y2:number)=>{e.setAttribute('x1',''+x1);e.setAttribute('y1',''+y1);e.setAttribute('x2',''+x2);e.setAttribute('y2',''+y2);};
      set(L[0],a.x,a.y,b.x,b.y);set(L[1],a.x-6,a.y,a.x+6,a.y);set(L[2],b.x-6,b.y,b.x+6,b.y);const yb=Math.min(s.H-8,l.y+26);set(L[3],l.x,yb,r.x,yb);set(L[4],l.x,yb-6,l.x,yb+6);set(L[5],r.x,yb-6,r.x,yb+6);
      const put=(e:SVGTextElement,X:number,Y:number,t:string,an:string)=>{e.setAttribute('x',''+X);e.setAttribute('y',''+Y);e.setAttribute('text-anchor',an);if(e.textContent!==t)e.textContent=t;};put(T[0],a.x-12,(a.y+b.y)/2,fmtLen(c.h,impR.current),'end');put(T[1],(l.x+r.x)/2,yb-8,fmtLen(R*2,impR.current),'middle');const show=(w.look.closure??'none')==='none'&&w.neckMm;put(T[2],n1.x+14,n1.y+14,show?(impR.current?`${(w.neckMm!/25.4).toFixed(2)} in neck`:`${w.neckMm} mm neck`):'','start');};
    kick.current=()=>{if(!raf.current&&vis.current)raf.current=requestAnimationFrame(draw);};
    (async()=>{try{const{Stage}=await import('@/lib/bottle/stage');if(dead)return;const s=new Stage(cv.current!,{preserve:!!snap});st.current=s;const size=()=>{if(!box.current)return;const r=box.current!.getBoundingClientRect();s.size(r.width,r.height);kick.current();};
      if(!cur.current&&want.current.spec)cur.current=want.current.spec;vis.current=true;size();ro=new ResizeObserver(size);ro.observe(box.current!);io=new IntersectionObserver(([e])=>{vis.current=e.isIntersecting;if(e.isIntersecting)kick.current();},{rootMargin:'80px'});io.observe(box.current!);setOk(true);
      snap?.(()=>{const g=want.current;s.bottle(g.spec!,g.look);s.render();const k=document.createElement('canvas');const q=s.r.domElement;const m=Math.min(1,700/q.height);k.width=q.width*m;k.height=q.height*m;const cx=k.getContext('2d')!;cx.drawImage(q,0,0,k.width,k.height);return k.toDataURL('image/jpeg',.82);});
    }catch{if(!dead){setFail(true);onFail?.();}}})();
    return()=>{dead=true;ro?.disconnect();io?.disconnect();cancelAnimationFrame(raf.current);raf.current=0;st.current?.dispose();st.current=null;};
  // eslint-disable-next-line
  },[]);
  useEffect(()=>{if(!spec)return;const red=matchMedia('(prefers-reduced-motion:reduce)').matches;if(cur.current&&cur.current!==spec&&!red){from.current=cur.current;t0.current=performance.now();}else cur.current=spec;dirty.current=true;kick.current();},[spec]);
  useEffect(()=>{dirty.current=true;kick.current();},[look,dims,minH,imp,neckMm]);
  const down=useRef<number|null>(null);
  return <div className="bc" ref={box} role="img" aria-label={`${alt}. Drag to turn.`} tabIndex={0} onKeyDown={e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){vel.current=e.key==='ArrowLeft'?-.05:.05;kick.current();e.preventDefault();}}}
    onPointerDown={e=>{down.current=e.clientX;(e.target as Element).setPointerCapture?.(e.pointerId);}} onPointerMove={e=>{if(down.current==null)return;const d=(e.clientX-down.current)*.009;down.current=e.clientX;yaw.current+=d;vel.current=d*.7;kick.current();}} onPointerUp={()=>{down.current=null;}} onPointerCancel={()=>{down.current=null;}}>
    {!fail&&<canvas ref={cv} style={{opacity:ok?1:0,transition:'opacity .4s'}}/>}{(fail||!ok)&&still&&<img className="fall" src={still} alt=""/>}
    <svg className="dim" ref={svg} aria-hidden="true">{[0,1,2,3,4,5].map(i=><line key={i}/>)}{[0,1,2].map(i=><text key={i}/>)}</svg></div>;
}
