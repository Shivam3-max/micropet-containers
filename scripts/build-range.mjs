// Standard sizes the factory's range should cover but the old site never listed. Writes data/range.json and data/range-to-confirm.csv
import fs from 'node:fs';import {designSpec} from '../lib/bottle/profile.ts';
const B='bottle',J='jar',SY=[30,50,60,90,100,120,150,170,200,225,250,300,450,500];
// title, kind, category, material, unit, shape, colour, uses, looks, sizes, necks, [shoulder,waist,base,ribs,tallness]
const F=[
['Syrup bottle, round shoulder',B,'pharma','PET','ml','round','amber',['syrup'],[],SY,[25,28],[.12,0,.35,0,1]],
['Syrup bottle, sloping shoulder',B,'pharma','PET','ml','round','amber',['syrup'],['domed'],SY,[25,28],[.5,0,.4,0,1.06]],
['Syrup bottle, oval',B,'pharma','PET','ml','oval','amber',['syrup'],[],[50,60,100,120,150,170,200],[25,28],[.25,0,.4,0,1.02]],
['Syrup bottle, square',B,'pharma','PET','ml','square','amber',['syrup'],[],[60,100,120,150,170,200,225,300,450],[25,28],[.18,0,.3,0,1]],
['Syrup bottle, ribbed grip',B,'pharma','PET','ml','round','amber',['syrup'],['ribbed'],[60,100,150,200,225,300,450],[25,28],[.2,0,.35,6,1.03]],
['Syrup bottle, shaped grip',B,'pharma','PET','ml','round','amber',['syrup'],[],[100,150,170,200,225,450],[25,28],[.3,.45,.4,0,1.05]],
['HDPE dry syrup bottle',B,'pharma','HDPE','ml','round','white',['syrup'],[],[30,40,60,75,100,120,150],[25,28],[.15,0,.4,0,.98]],
['Tablet bottle',B,'pharma','PET','cc','round','amber',['tablets','supplements'],[],[30,50,60,75,100,120,150,175,200,250,300,500,750,1000],[33,38,45],[.05,0,.3,0,.8]],
['HDPE tablet bottle',B,'pharma','HDPE','cc','round','white',['tablets','supplements'],[],[30,40,50,60,75,100,120,150,175,200,250,300,500,750,1000],[33,38,45],[.05,0,.35,0,.8]],
['HDPE tablet bottle, square',B,'pharma','HDPE','cc','square','white',['tablets','supplements'],[],[60,100,150,200,250,300,500],[38,45],[.08,0,.3,0,.8]],
['Dropper bottle',B,'pharma','PET','ml','round','amber',['drops'],[],[5,10,15,20,30,50,60,100],[18,20],[.12,0,.3,0,.86]],
['Nasal spray bottle',B,'pharma','HDPE','ml','round','white',['drops'],[],[10,15,20,30],[18,20],[.3,0,.35,0,.95]],
['Mouthwash bottle',B,'pharma','PET','ml','oval','clear',['syrup'],[],[100,150,200,250,500],[28,33],[.3,.2,.4,0,1]],
['Ointment jar',J,'pharma','PP','g','round','white',['ointment'],[],[15,25,50,75,100,200],[38,53],[.02,0,.3,0,.62]],
['Arishta tonic bottle',B,'pharma','PET','ml','round','green',['ayurveda','syrup'],['long-neck'],[200,225,450,680,750,1000],[25,28],[.8,0,.35,0,1.14]],
['Herbal oil bottle',B,'pharma','PET','ml','square','clear',['ayurveda','oil','hair-skin'],['long-neck'],[50,60,100,120,150,200,300,500],[24,25,28],[.55,0,.25,0,1.1]],
['Churna jar',J,'jars','PET','g','round','amber',['ayurveda','food'],[],[50,60,100,120,150,200,250],[53,63],[.02,0,.3,0,.72]],
['Chyawanprash jar',J,'jars','PET','g','round','clear',['ayurveda','supplements'],[],[250,500,900,1000,2000],[83,100],[.05,.15,.4,0,.72]],
['Boston round bottle',B,'cosmetic','PET','ml','round','amber',['hair-skin'],[],[30,50,60,100,120,150,200,250,300,500,1000],[20,24,28],[.16,0,.3,0,.96]],
['Cylinder bottle',B,'cosmetic','PET','ml','round','clear',['hair-skin'],[],[30,50,60,100,120,150,200,250,300,500],[20,24,28],[.02,0,.12,0,1.14]],
['Shampoo bottle, oval',B,'cosmetic','PET','ml','oval','blue',['hair-skin'],[],[100,180,200,250,340,400,500,650,1000],[24,28],[.3,0,.4,0,1.05]],
['Lotion bottle, square',B,'cosmetic','PET','ml','square','white',['hair-skin'],[],[50,100,150,200,250,300,400,500],[24,28],[.05,0,.2,0,1.05]],
['Hair oil bottle, flat',B,'cosmetic','PET','ml','oval','clear',['hair-skin','oil'],[],[50,100,150,200,300,500],[20,22,24],[.45,0,.35,0,1.1]],
['Handwash bottle',B,'cosmetic','PET','ml','oval','clear',['handwash'],[],[200,250,300,400,500],[24,28,33],[.2,.15,.4,0,.98]],
['Serum bottle',B,'cosmetic','PET','ml','round','amber',['hair-skin','drops'],[],[10,15,20,30,50],[18,20],[.05,0,.12,0,1]],
['Cream jar',J,'cosmetic','PET','g','round','white',['hair-skin','ointment'],[],[25,50,100,150,200,250,300,500],[53,63,83],[.02,0,.25,0,.62]],
['Talc bottle',B,'cosmetic','HDPE','g','oval','white',['hair-skin'],[],[50,100,200,300,400],[33,38],[.15,.2,.4,0,1.05]],
['Round jar',J,'jars','PET','ml','round','clear',['food'],[],[100,150,200,250,300,350,400,500,650,750,1000,1500,2000,3000,5000],[63,83,100,120],[.03,0,.35,0,.78]],
['Square jar',J,'jars','PET','ml','square','clear',['food'],[],[250,300,400,500,650,750,1000,1500,2000,3000,5000],[63,83,100,120],[.03,0,.3,0,.78]],
['Ribbed grip jar',J,'jars','PET','ml','round','clear',['food'],['ribbed'],[500,750,1000,1500,2000,3000,5000],[83,100,120],[.04,0,.35,5,.8]],
['Protein jar',J,'jars','HDPE','g','round','black',['supplements'],[],[250,500,750,1000,2000,3000,4000,5000],[83,100,120],[.05,0,.35,0,.78]],
['Honey jar, square',J,'jars','PET','g','square','clear',['honey'],[],[50,100,250,500,1000],[38,46,63],[.2,0,.35,0,.82]],
['Pickle jar',J,'jars','PET','g','round','clear',['food'],[],[200,300,400,500,1000,2000,5000],[63,83,100],[.12,.12,.45,0,.75]],
['Ghee jar',J,'jars','PET','ml','square','clear',['food','oil'],[],[200,500,1000,2000,5000],[63,83,100],[.1,0,.4,0,.78]],
['Spice jar',J,'jars','PET','ml','round','clear',['food'],[],[50,75,100,150,200,250],[38,46,53],[.04,0,.25,0,.82]],
['Water bottle',B,'beverages','PET','ml','round','clear',['drinks'],['ribbed'],[200,250,300,500,750,1000,1500,2000],[28,30],[.4,0,.4,7,1.12]],
['Juice bottle',B,'beverages','PET','ml','square','clear',['drinks'],[],[200,250,300,500,750,1000],[28,38],[.3,0,.35,0,1]],
['Sharbat bottle',B,'beverages','PET','ml','round','clear',['drinks'],['long-neck'],[500,700,750,1000],[28,30],[.75,0,.35,0,1.16]],
['Milk bottle',B,'beverages','PET','ml','round','white',['drinks'],[],[200,250,500,1000],[38],[.35,0,.35,0,1]],
['Edible oil bottle',B,'beverages','PET','ml','square','clear',['oil','food'],['ribbed'],[200,500,1000,2000,5000],[28,46],[.25,0,.3,5,.98]],
['Pesticide bottle, round',B,'agro','PET','ml','round','blue',['agrochemical'],[],[50,100,250,500,1000,1500],[28,38,46],[.15,0,.35,0,.95]],
['Pesticide bottle, square',B,'agro','PET','ml','square','amber',['agrochemical'],['ribbed'],[100,250,500,1000],[38,46],[.12,0,.3,4,.95]],
['Granule jar',J,'agro','HDPE','g','round','white',['agrochemical'],[],[250,500,1000],[63,83],[.04,0,.35,0,.8]],
['Disinfectant bottle',B,'household','PET','ml','oval','clear',['household'],['ribbed'],[200,500,1000,2000,5000],[28,38],[.25,.1,.35,5,1]],
['Dishwash bottle',B,'household','PET','ml','oval','green',['household'],[],[250,500,750,1000],[24,28],[.4,.25,.4,0,1.05]],
['Glass cleaner bottle',B,'household','PET','ml','round','blue',['household'],[],[250,500,750,1000],[28],[.6,.2,.35,0,1.05]],
['Sanitiser bottle',B,'household','PET','ml','oval','clear',['handwash','household'],[],[50,60,100,200,250,500],[20,24],[.2,0,.35,0,.98]],
];
// only pair necks with sizes they are normally sold in
const sane=(n,ml,kind,cat)=>kind==='jar'?!(n>=120&&ml<2000||n===100&&ml<750||n===83&&(ml<250||ml>2000)&&ml!==5000||n===63&&ml>500||n===53&&ml>250||n===46&&ml>250):!(n===20&&ml>150||n===18&&ml>30||n===45&&ml<200||n===38&&(ml<100||ml>=1000)&&cat==='pharma'||n===33&&ml>200||n===46&&ml<250||n===30&&ml<1000||n===25&&ml>250||n===28&&ml<60||n===24&&ml>500);
const out=[],img={};let dropped=0;
F.forEach(([t,kind,cat,mat,unit,shape,colour,use,look,sizes,necks,[sh,wa,ba,ri,tall]],fi)=>{for(const neck of necks)for(const[si,q]of sizes.entries()){
  if(!sane(neck,q,kind,cat))continue;const ml=q;let h=Math.cbrt(ml)*21*tall+(neck<=33?20:14);let d,s,ok=false;
  for(let k=0;k<14;k++){d={shape,ml,height:h,neck,shoulder:sh,waist:wa,base:ba,ribs:ri};s=designSpec(d);if(s.fits&&s.R>neck/2*.9*1.05){ok=true;break;}h*=.94;}
  if(!ok||h/(2*s.R)<.72){dropped++;continue;}
  const size=['s','m','l'][Math.min(2,Math.floor(si/sizes.length*3))],art=`f${fi+1}-${neck}${size}`;h=Math.round(h);
  (img[art]??=[]).push({shape,ml,height:h,neck,shoulder:sh,waist:wa,base:ba,ribs:ri});
  out.push({t,kind,cat,mat,ml:q,unit,neck,shape,colour,use,look,art,pre:[sh,wa,ba,ri,h]});}});
const C=(t,kind,cat,mat,necks,use,art)=>necks.forEach(n=>out.push({t,kind,cat,mat,ml:null,unit:'',neck:n,shape:null,colour:null,use,look:[],art,pre:null}));
C('Ribbed screw cap','cap','closures','PP',[18,20,22,24,25,28,30,33,38,45,46,53,63,83,100,120],['syrup','food'],'c-screw');
C('Smooth screw cap','cap','closures','PP',[18,20,24,28,33,38,46,53,63,83,100,120],['hair-skin','food'],'c-smooth');
C('Child-resistant cap','crc','closures','PP',[18,20,24,33,45,53],['syrup','tablets'],'c-crc');
C('Flip-top cap','fliptop','closures','PP',[18,20,22,28,33,38],['hair-skin','handwash'],'c-fliptop');
C('Disc-top cap','fliptop','closures','PP',[18,20,28],['hair-skin'],'c-fliptop');
C('Aluminium ROPP cap','cap','closures','Aluminium',[18,22,28],['syrup'],'c-ropp');
C('Tamper-evident cap','cap','closures','PP',[22,25,30,38,46],['syrup','drinks'],'c-green');
C('Induction-seal cap','cap','closures','PP',[28,33,45,53,63,83,100],['tablets','supplements'],'c-blue');
C('Cap with dose cup','cup','closures','PP',[22,28],['syrup'],'c-dosecup');
C('Lotion pump','pump','dispensing','PP',[20,33,38],['hair-skin','handwash'],'c-pump');
C('Fine mist sprayer','pump','dispensing','PP',[18,20,22,28],['hair-skin','drops'],'');
C('Trigger sprayer','pump','dispensing','PP',[24],['household'],'');
C('PET preform','preform','preforms','PET',[22,24,25,30,38,53,63],['drinks','syrup'],'preform');
const taken=new Set(JSON.parse(fs.readFileSync('data/slots.json')).map(a=>`${a[0]}|${a[4]}|${a[6]}`));
const L=out.filter(o=>!taken.has(`${o.t}|${o.ml}|${o.neck}`));
// interleave families so the list never shows twenty near-identical bottles in a row
const by={};for(const o of L)(by[o.t]??=[]).push(o);const mixd=[];for(let i=0;mixd.length<L.length;i++)for(const a of Object.values(by)){const k=(i*7)%a.length;if(i<a.length){const j=[...a.keys()].sort((x,y)=>((x*7919)%a.length)-((y*7919)%a.length)||x-y)[i];mixd.push(a[j]);}}
fs.writeFileSync('data/range.json',JSON.stringify(mixd));
const med=Object.fromEntries(Object.entries(img).map(([k,a])=>[k,a[a.length>>1]]));fs.writeFileSync('data/range-art.json',JSON.stringify(med));
fs.writeFileSync('data/range-to-confirm.csv','Do we make it? (yes/no),Product,Category,Size,Neck mm,Material,Shape\n'+L.map(o=>['',`"${o.t}"`,o.cat,o.ml?`${o.ml} ${o.unit}`:'',o.neck,o.mat,o.shape??''].join(',')).join('\n')+'\n');
console.log('extra',L.length,'dropped as impossible',dropped,'art',Object.keys(med).length);
