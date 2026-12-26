// Pre-renders every traced product in every colour. Usage: node scripts/render.mjs
import fs from 'node:fs';import sharp from 'sharp';import {open} from './harness.mjs';
const prof=JSON.parse(fs.readFileSync('data/profiles.json'));const P=JSON.parse(fs.readFileSync('data/products.json')).filter(p=>p.cad);
fs.mkdirSync('public/r',{recursive:true});const only=process.argv[2]?.split(',').map(Number);const jobs=only?P.filter(p=>only.includes(p.id)):P;
const slice=k=>jobs.filter((_,i)=>i%3===k);const t=Date.now();let bytes=0,n=0;
await Promise.all([0,1,2].map(async k=>{const {pg,close}=await open();for(const p of slice(k)){const W=p.width,H=p.height;const h=600,w=Math.max(150,Math.round(h*(W*(p.shape==='square'?1.55:1.4))/(H*1.12)));
 for(const colour of ['amber','clear','green','blue','white','black']){const d=await pg.evaluate(o=>window.draw(o),{trace:prof[p.id],p,w,h,pad:1.12,yaw:p.shape==='square'?.42:0,pitch:.045,look:{colour,ground:'contact'}});const b=await sharp(Buffer.from(d.split(',')[1],'base64')).webp({quality:80}).toBuffer();fs.writeFileSync(`public/r/${p.id}-${colour}.webp`,b);bytes+=b.length;n++;}}await close();}));
console.log(n,'stills',(bytes/1e6).toFixed(1)+' MB',((Date.now()-t)/1000).toFixed(0)+'s');
