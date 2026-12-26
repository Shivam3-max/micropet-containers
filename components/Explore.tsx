import type {CSSProperties} from 'react';import Link from 'next/link';import {PRODUCTS} from '@/lib/catalog';import {CATS} from '@/lib/taxonomy';import Sentence from './Sentence';import Blown from './Blown';
const n=(...c:string[])=>PRODUCTS.filter(p=>c.includes(p.cat)).length;
// [id, title, line, tone, link, background photo and focus, product photos as [file, height %]]
const T:[string,string,string,string,string,[string,string],[string,number][]][]=[
['pharma','Pharma bottles','Syrup, tablet, tonic and dropper','#17343c','/products?cat=pharma',['pills','20% 60%'],[['98',58],['102',84],['106',90],['101',94],['78',56]]],
['cosmetic','Personal care','Shampoo, oil, lotion','#2a3542','/products?cat=cosmetic',['soap','40% 40%'],[['27',76],['142',94],['84',88]]],
['jars','Jars','Honey, protein, pickle','#2a1206','/products?cat=jars',['honey','60% 45%'],[['133',72],['168',80]]],
['beverages','Beverages','Juice, sharbat, water','#5a3206','/products?cat=beverages',['citrus','30% 60%'],[['122',96],['130',90],['114',72]]],
['closures','Caps and closures','Screw, flip-top, child-safe, dose cup','#24323a','/products?cat=closures.dispensing',['caliper','0% 50%'],[['160',44],['154',30]]],
['agro','Agro and household','Crop care, cleaners','#14391a','/products?cat=agro.household',['sprout','70% 50%'],[['128',94],['129',84]]]];
const CNT:Record<string,number>={closures:n('closures','dispensing'),agro:n('agro','household')};
export default function Explore(){return <section className="sec exs"><div className="wrap"><div className="head"><Blown>What do you need to pack?</Blown><Link className="link" href="/products">See all {PRODUCTS.length} products</Link></div><Sentence/>
  <div className="ex">{T.map(([id,t,d,c,h,[bg,at],ph])=><Link key={id} href={h} className={`x-${id}`} style={{'--t':c} as CSSProperties}><img className="bg" src={`/banners/${bg}.webp`} style={{objectPosition:at}} alt="" loading="lazy"/><div><h3>{t}</h3><p>{d}</p></div><span className="num">{CNT[id]??n(id)}</span><div className="row" aria-hidden="true">{ph.map(([f,k])=><img key={f} src={`/real/${f}.webp`} style={{height:`${k}%`}} alt="" loading="lazy"/>)}</div></Link>)}
  <Link href="/quote?custom=1" className="x-custom" style={{'--t':'#0c4a31'} as CSSProperties}><img className="bg" src="/banners/draft.webp" alt="" loading="lazy"/><div><h3>Your own size</h3><p>Bigger, smaller or a new shape, made to your need</p></div><span className="go">Tell us the size</span></Link></div>
  <p className="exmore"><span>Also:</span>{['preforms','tubes','film'].map(k=><Link key={k} href={`/products?cat=${k}`}>{CATS.find(c=>c.id===k)!.label}</Link>)}<Link href="/match">Match a bottle you already use</Link></p></div></section>;}
