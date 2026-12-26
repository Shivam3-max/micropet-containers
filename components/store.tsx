'use client';
import {createContext,useCallback,useContext,useEffect,useMemo,useRef,useState,type ReactNode} from 'react'; import Link from 'next/link'; import type {BasketItem} from '@/lib/types'; import {COUNTRIES} from '@/lib/taxonomy';import {uni} from '@/lib/catalog';
type Prefs={country:string;imp:boolean};
type S=Prefs&{ready:boolean;basket:BasketItem[];compare:number[];setCountry(c:string):void;setImp(b:boolean):void;add(i:BasketItem):void;patch(k:string,p:Partial<{qty:number;note:string;colour:string}>):void;drop(k:string):void;clear():void;toggleCompare(id:number):void;say(t:string,href?:string,label?:string):void;n(v:number):string;u(t:string):string};
const C=createContext<S>(null!);export const useStore=()=>useContext(C);
/** Server pages use this for text that has sizes in it. */
export function U({children}:{children:string}){return <>{useStore().u(children)}</>;}
export function Imp({t}:{t:string}){return useStore().imp?<>{t}</>:null;}
/** A neck size on a button: the mm name, with inches under it when inches are on. */
export function Nk({v}:{v:number}){const{imp}=useStore();return <>{v}{imp&&<small className="nki">{(v/25.4).toFixed(2)} in</small>}</>;}
export function Store({children}:{children:ReactNode}){
  const[ready,setReady]=useState(false),[prefs,setPrefs]=useState<Prefs>({country:'IN',imp:false}),[basket,setBasket]=useState<BasketItem[]>([]),[compare,setCompare]=useState<number[]>([]),[toast,setToast]=useState<{t:string;href?:string;label?:string}|null>(null);const tm=useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(()=>{try{const j=JSON.parse(localStorage.getItem('micropet')||'{}');if(j.prefs)setPrefs(j.prefs);if(Array.isArray(j.basket))setBasket(j.basket);if(Array.isArray(j.compare))setCompare(j.compare);}catch{}setReady(true);},[]);
  useEffect(()=>{if(!ready)return;const save=(b:BasketItem[])=>localStorage.setItem('micropet',JSON.stringify({prefs,basket:b,compare}));try{save(basket);}catch{/* storage full: drop 3D pictures first, they can be drawn again; uploaded photos cannot */const lean=basket.map(i=>i.type==='design'?{...i,image:undefined}:i);try{save(lean);}catch{try{save(lean.filter(i=>i.type!=='upload'));}catch{}}}},[ready,prefs,basket,compare]);
  const say=useCallback((t:string,href?:string,label?:string)=>{setToast({t,href,label});clearTimeout(tm.current);tm.current=setTimeout(()=>setToast(null),4200);},[]);
  const v=useMemo<S>(()=>({...prefs,ready,basket,compare,say,n:v=>v.toLocaleString(['IN','NP','BD'].includes(prefs.country)?'en-IN':'en-US'),
    setCountry:c=>setPrefs({country:c,imp:COUNTRIES.find(x=>x.id===c)?.imperial??false}),setImp:b=>{setPrefs(p=>({...p,imp:b}));if(b!==prefs.imp)say(b?'Sizes are now in inches, fl oz and oz':'Sizes are now in mm, ml and grams');},u:t=>uni(t,prefs.imp),
    add:i=>{setBasket(b=>{const e=b.find(x=>x.key===i.key);return e?b.map(x=>x.key===i.key?{...x,...i} as BasketItem:x):[...b,i];});say('Added to your quote list','/quote','Review and send');},
    patch:(k,p)=>setBasket(b=>b.map(x=>x.key===k?{...x,...p} as BasketItem:x)),drop:k=>setBasket(b=>b.filter(x=>x.key!==k)),clear:()=>setBasket([]),
    toggleCompare:id=>{if(!compare.includes(id)&&compare.length>=4){say('You can compare four at a time. Remove one first.');return;}setCompare(c=>c.includes(id)?c.filter(x=>x!==id):[...c,id]);}}),[prefs,ready,basket,compare,say]);
  return <C.Provider value={v}>{children}{toast&&<div className="toast" role="status">{toast.t}{toast.href&&<Link href={toast.href} onClick={()=>setToast(null)}>{toast.label}</Link>}</div>}</C.Provider>;
}
