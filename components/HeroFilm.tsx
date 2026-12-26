'use client';
import {useEffect,useRef,useState} from 'react';
export default function HeroFilm(){const v=useRef<HTMLVideoElement>(null);const[on,setOn]=useState(true);useEffect(()=>{if(matchMedia('(prefers-reduced-motion:reduce)').matches){v.current?.pause();setOn(false);}},[]);
  return <div className="film"><video ref={v} src="/factory/hero.mp4" poster="/factory/hero.jpg" autoPlay muted loop playsInline aria-label="Inside the Micropet factory"/>
    <div className="ctl"><span>Placeholder film</span><button onClick={()=>{const e=v.current!;if(e.paused){e.play();setOn(true);}else{e.pause();setOn(false);}}}>{on?'Pause':'Play'}</button></div>
    <div className="say"><div className="wrap"><h1>Find the right bottle. Or shape a new one.</h1><p>PET bottles, jars and closures for pharma, food and personal care, made in Kala Amb, India since 2006.</p></div></div></div>;}
