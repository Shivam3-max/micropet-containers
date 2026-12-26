import type {Metadata} from 'next';import Catalogue from '@/components/Catalogue';
export const metadata:Metadata={title:'Products',description:'Search PET, HDPE and PP bottles, jars, caps, pumps and tubes by capacity, neck, shape and use.'};
export default async function P({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){const q=await searchParams;const u=new URLSearchParams();for(const[k,v]of Object.entries(q))if(typeof v==='string')u.set(k,v);return <Catalogue initial={u.toString()}/>;}
