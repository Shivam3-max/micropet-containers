'use client';
import {useEffect,useRef,type ReactNode} from 'react';
/** Section headings widen as they arrive, the way a preform is blown out to size. */
export default function Blown({children,as:T='h2'}:{children:ReactNode;as?:'h1'|'h2'}){const r=useRef<HTMLHeadingElement>(null);useEffect(()=>{const e=r.current!;const o=new IntersectionObserver(([x])=>{if(x.isIntersecting){e.classList.add('on');o.disconnect();}},{threshold:.3});o.observe(e);return()=>o.disconnect();},[]);return <T ref={r} className="blown">{children}</T>;}
