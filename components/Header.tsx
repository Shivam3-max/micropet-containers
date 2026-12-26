'use client';
import Link from 'next/link'; import {usePathname} from 'next/navigation'; import {useEffect,useRef,useState} from 'react'; import {useStore,Nk} from './store'; import {CATS,COUNTRIES} from '@/lib/taxonomy';
export default function Header(){const s=useStore(),path=usePathname();const[mega,setMega]=useState(false),[open,setOpen]=useState(false);const ref=useRef<HTMLElement>(null);
  useEffect(()=>{setMega(false);setOpen(false);},[path]);
  useEffect(()=>{const k=(e:KeyboardEvent)=>e.key==='Escape'&&(setMega(false),setOpen(false));const c=(e:MouseEvent)=>{if(!ref.current?.contains(e.target as Node))setMega(false);};addEventListener('keydown',k);addEventListener('mousedown',c);return()=>{removeEventListener('keydown',k);removeEventListener('mousedown',c);};},[]);
  const units=(c:string)=><div className={`unit${c}`} role="group" aria-label="Units"><button aria-pressed={!s.imp} title="Millimetres, millilitres, grams" onClick={()=>s.setImp(false)}>mm</button><button aria-pressed={s.imp} title="Inches, fluid ounces, ounces" onClick={()=>s.setImp(true)}>inch</button></div>;const L=(h:string,t:string)=><div><Link className="top" href={h} aria-current={path===h?'page':undefined}>{t}</Link></div>;const close=()=>{setMega(false);setOpen(false);};
  return <header className="hdr" ref={ref}><a className="skip" href="#main">Skip to content</a><div className="wrap">
    <Link href="/" className="logo" aria-label="Micropet Containers, home"><img src="/logo.svg" width={95} height={66} alt="Micropet Containers Inc"/></Link>
    <nav className={`nav${open?' open':''}`} aria-label="Main"><div><button className="top" aria-expanded={mega} onClick={()=>setMega(!mega)}>Products</button>{mega&&<div className="mega"><div className="wrap">
      <div><h4>Categories</h4><ul className="cats">{CATS.map(c=><li key={c.id}><Link href={`/products?cat=${c.id}`} onClick={close}><b>{c.label}</b><span>{c.blurb}</span></Link></li>)}</ul></div>
      <div><h4>By neck size</h4><div className="necks">{[19,22,24,25,28,38,46,53,83,100].map(n=><Link key={n} href={`/products?neck=${n}`} onClick={close}><Nk v={n}/></Link>)}</div></div>
      <div><h4>Find it faster</h4><ul><li><Link href="/products" onClick={close}><b>All products</b></Link></li><li><Link href="/match" onClick={close}><b>Match my bottle</b><span>Enter a size, get the closest fit</span></Link></li><li><Link href="/compare" onClick={close}><b>Compare side by side</b></Link></li></ul></div></div></div>}</div>
    {L('/studio','Mould Studio')}{L('/industries','Industries')}{L('/manufacturing','Manufacturing')}{L('/quality','Quality')}{L('/export','Export')}{units(' m')}</nav>
    <div className="tools"><label className="sel"><span className="skip">Ship to</span><select value={s.country} onChange={e=>s.setCountry(e.target.value)} aria-label="Ship to country">{COUNTRIES.map(c=><option key={c.id} value={c.id}>{c.label}</option>)}</select></label>
      {units('')}
      <Link href="/quote" className="btn sm basket" aria-label={`Quote list, ${s.basket.length} items`}><span className="tx">Quote list</span><b>{s.ready?s.basket.length:0}</b></Link>
      <button className="burger" aria-expanded={open} onClick={()=>setOpen(!open)}>{open?'Close':'Menu'}</button></div></div></header>;}
