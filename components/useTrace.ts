'use client';
import {useEffect,useState} from 'react';import type {Product} from '@/lib/types';import {tracedSpec,type Spec} from '@/lib/bottle/profile';
const cache=new Map<number,Spec>();
export async function loadSpec(p:Product){if(!cache.has(p.id)){const r=await fetch(`/p/${p.id}.json`);if(!r.ok)throw new Error('profile');cache.set(p.id,tracedSpec(await r.json(),p));}return cache.get(p.id)!;}
export function useTrace(p:Product|null|undefined){const[s,set]=useState<Spec|null>(p?cache.get(p.id)??null:null);useEffect(()=>{let on=true;if(p?.cad)loadSpec(p).then(x=>on&&set(x)).catch(()=>{});return()=>{on=false;};},[p]);return s;}
