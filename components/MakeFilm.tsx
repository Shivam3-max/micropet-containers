'use client';
import {useEffect,useRef,useState} from 'react';
/** The "what we can make" film: plays silently when it scrolls into view, one button turns the sound on. */
export default function MakeFilm(){const v=useRef<HTMLVideoElement>(null);const[sound,setSound]=useState(false),[play,setPlay]=useState(false),[ended,setEnded]=useState(false);const user=useRef(false);
  useEffect(()=>{const e=v.current!;if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;const o=new IntersectionObserver(([x])=>{if(x.isIntersecting&&!user.current)e.play().catch(()=>{});else if(!x.isIntersecting)e.pause();},{threshold:.45});o.observe(e);return()=>o.disconnect();},[]);
  const withSound=()=>{const e=v.current!;if(!sound){e.muted=false;e.currentTime=0;e.play();}else e.muted=true;setSound(!sound);user.current=false;};
  return <figure className="mk"><video ref={v} poster="/film/make.jpg" muted playsInline preload="metadata" onPlay={()=>{setPlay(true);setEnded(false);}} onPause={()=>setPlay(false)} onEnded={()=>setEnded(true)} aria-label="Film showing the bottles, jars and closures Micropet makes"><source src="/film/make.mp4" type="video/mp4"/><track kind="captions" src="/film/make.vtt" srcLang="en" label="English" default={false}/></video>
    <div className="mkc"><button className="btn" onClick={withSound}>{sound?'Sound off':'Play with sound'}</button><button className="btn line" onClick={()=>{const e=v.current!;if(e.paused){user.current=false;e.play();}else{user.current=true;e.pause();}}}>{play?'Pause':ended?'Play again':'Play'}</button></div></figure>;}
