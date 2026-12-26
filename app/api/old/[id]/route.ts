import {NextResponse} from 'next/server';import {byId} from '@/lib/catalog';
/** Old website addresses (/product/123) keep working. */
export async function GET(_:Request,{params}:{params:Promise<{id:string}>}){const p=byId.get(+(await params).id);return new NextResponse(null,{status:308,headers:{Location:p&&!p.slot?`/products/${p.slug}`:'/products'}});}
