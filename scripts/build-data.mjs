// Turns the crawled catalogue + traced outlines into the data the site uses.
import fs from 'node:fs';
const rows = fs.readFileSync('data/source.csv','utf8').trim().split(/\r?\n/).slice(1).map(l=>{
  const c=l.match(/("([^"]|"")*"|[^,]*)(,|$)/g).map(x=>x.replace(/,$/,'').replace(/^"|"$/g,'')); return {id:c[0],name:c[1],cat:c[2],neck:+c[3]||null,height:+c[4]||null,weight:+c[5]||null};
});
const prof = JSON.parse(fs.readFileSync('data/profiles.json','utf8'));
const CAT={'Pharmacy':'pharma','Agro':'agro','Cosmetic':'cosmetic','Cups and Caps':'closures','Jar':'jars','Beverages':'beverages','PVC Rolls':'film','LamiTubes':'tubes'};
const slugify=s=>s.toLowerCase().replace(/[^a-z0-9.]+/g,'-').replace(/\./g,'-').replace(/^-|-$/g,'');
const colourOf=(c,a)=>{const[r,g,b]=c,mx=Math.max(...c),mn=Math.min(...c); if(mx<60)return'black'; if(mx-mn<26&&mn>188)return'clear'; if(g>r+50&&g>b+30)return'green'; if(b>r+40)return'blue'; if(r>g+25)return'amber'; return'clear'};
const WHITE=new Set(['47','80','113','150','164']), CLEAR=new Set(['104','105','139','168','131','134','135']);
const out=[];
for(const r of rows){
  const n=r.name, m=n.match(/(\d+(?:\.\d+)?)\s*(ml|l|gm|kg|cc)\b/i), closure=r.cat==='Cups and Caps';
  let cap=null,capLabel=null;
  if(m&&!closure){const v=+m[1],u=m[2].toLowerCase(); cap=(u==='l'||u==='kg')?v*1000:v; capLabel=u==='l'?`${v} L`:u==='gm'?`${v} g`:u==='kg'?`${v} kg`:u==='cc'?`${v} cc`:`${v} ml`;}
  let style=n.replace(/^Pet\s+/i,'').replace(/(\d+(?:\.\d+)?)\s*(ml|l|gm|kg|cc)\b/i,'').replace(/\b\d+mm\b/ig,'').replace(/\b(Bottle|Jar|Screw)\b/ig,'').replace(/\s+/g,' ').trim();
  let kind=closure?(/Cup/i.test(n)?'cup':/Pump/i.test(n)?'pump':/FTC/i.test(n)?'fliptop':/CRC/i.test(n)?'crc':'cap'):r.cat==='PVC Rolls'?'film':r.cat==='LamiTubes'?'tube':(/Jar/i.test(n)?'jar':'bottle');
  let title;
  if(kind==='fliptop')title=`Flip-top cap, ${/Short/.test(n)?'short':'medium'}, 24 mm`;
  else if(kind==='crc')title='Child-resistant cap, 38 mm'; else if(kind==='pump')title='Dispenser pump, 28 mm';
  else if(kind==='cup')title=/30ml/i.test(n)?'Dose cup, 30 ml':`${/Flat/.test(n)?'Flat':'Round'} dose cup, ${r.neck} mm`;
  else if(kind==='cap')title=`${style.replace(/ ?Cap$/,'')} screw cap, ${r.neck||28} mm`;
  else if(kind==='film')title='PVC blister film rolls'; else if(kind==='tube')title='Laminated tubes, ABL and PBL';
  else title=`${style} ${capLabel} ${kind}`;
  const neck=r.neck??(kind==='fliptop'?24:kind==='crc'?38:(kind==='pump'||/Soda/.test(n))?28:null);
  const p=prof[r.id]; let shape=null,depth=1,sq=2;
  if(p){
    const ratio=(cap||0)/p.full;
    if(/Tulip|Kesh|Amaira|Flat|Disinfectant|Gripe|Forte|Handwash|Classic/i.test(n)){shape='oval';depth=Math.min(.95,Math.max(.46,ratio+.06));sq=/Handwash|Amaira|Flat|Gripe/.test(n)?3.2:2.3;}
    else if(/Square|Honey/i.test(n)){shape='square';sq=/Honey/.test(n)?4:6;}
    else if(/ASB \d*mm|ASB$/i.test(style)&&kind==='jar'&&neck===83||/Micropet 700/.test(title)){shape='square';sq=3.6;}
    else if(/Oval/i.test(n)){shape='round';}
    else shape='round';
  }
  const look=[]; if(p){ if(/Brute|Kesh|Amaira|Long Neck|Rooh|Baidyanath|Oil|Sentivani|ORS/i.test(n))look.push('long-neck'); if(/Rib|Butterfly|ASB|Ayurvedic|Rooh|Baidyanath|Square 46|Round 46|Disinfectant 28|3\.7L/i.test(n)&&!/Tablet/.test(n))look.push('ribbed'); if(/Oval|Dome|Tulip/i.test(n))look.push('domed'); }
  const use=new Set();
  if(kind==='jar'){ if(/cc|Tablet/i.test(n)){use.add('tablets');use.add('supplements');} else if(/Honey/i.test(n))use.add('honey'); else if(/Chyawan/i.test(n)){use.add('ayurveda');use.add('supplements');} else if(/Pickle/i.test(n))use.add('food'); else {use.add('food');use.add('supplements');} }
  if(kind==='bottle'){
    if(r.cat==='Pharmacy'&&!/Disinfectant|Agro|Olive|Honey/i.test(n)&&(cap||0)<=700)use.add('syrup');
    if(/Honey/i.test(n))use.add('honey'); if(/Ayurvedic|Himalayan|Sentivani|Forte|Gripe/i.test(n))use.add('ayurveda');
    if(r.cat==='Cosmetic'){ if(/Handwash|BIO/i.test(n))use.add('handwash'); else use.add('hair-skin'); if(/Oil/i.test(n))use.add('oil'); if(/Gulab/i.test(n))use.add('hair-skin'); }
    if(/Disinfectant/i.test(n))use.add('household'); if(/Agro/i.test(n)||r.cat==='Agro')use.add('agrochemical');
    if(r.cat==='Beverages')use.add('drinks'); if(/ORS/i.test(n)){use.add('syrup');} if(/Olive/i.test(n))use.add('oil'); if(/Dome 28/i.test(n)){use.add('household');}
  }
  if(kind==='tube'){use.add('ointment');use.add('hair-skin');} if(kind==='film')use.add('tablets');
  const colour=p?(WHITE.has(r.id)?'white':CLEAR.has(r.id)?'clear':/Honey|ORS|Chyawan(?!prash 38)/.test(n)&&r.id!=='67'?'clear':colourOf(p.col,p.alpha)):null;
  const width=p?+(2*Math.max(...p.r)).toFixed(1):null;
  out.push({id:+r.id,slug:slugify(`${title}-${r.id}`),title,style,kind,cat:CAT[r.cat],ml:cap,cap:capLabel,neck,height:r.height,weight:r.weight,width,depth:p?+(width*depth).toFixed(1):null,ratio:p?+depth.toFixed(3):null,sq,shape,look,use:[...use],colour,material:kind==='film'?'PVC':kind==='tube'?'ABL/PBL':closure?'PP':'PET',cad:!!p});
}
for(const p of out)if(p.kind==='pump')p.cat='dispensing';
for(const p of out)p.slot=false;
const real=out.length;
JSON.parse(fs.readFileSync('data/slots.json','utf8')).forEach(([t,kind,cat,material,ml,unit,neck,shape,colour,use],i)=>{
  const id=901+i,cap=ml==null?null:unit==='ml'&&ml>=1000?`${ml/1000} L`:`${ml} ${unit}`; const title=cap?`${t}, ${cap}`:`${t}, ${neck} mm`;
  out.push({id,slug:slugify(`${title}-${id}`),title,style:t,kind,cat,ml,cap,neck,height:null,weight:null,width:null,depth:null,ratio:shape==='oval'?.65:shape?1:null,sq:shape==='square'?4.5:2.3,shape,look:[],use,colour,material,cad:false,slot:true});
});
JSON.parse(fs.readFileSync('data/range.json','utf8')).forEach((o,i)=>{
  const id=1001+i,ml=o.ml,cap=ml==null?null:o.unit==='ml'&&ml>=1000?`${ml/1000} L`:o.unit==='g'&&ml>=1000?`${ml/1000} kg`:`${ml} ${o.unit}`;const title=cap?`${o.t}, ${cap}, ${o.neck} mm neck`:`${o.t}, ${o.neck} mm`;
  out.push({id,slug:slugify(`${title}-${id}`),title,style:o.t,kind:o.kind,cat:o.cat,ml,cap,neck:o.neck,height:null,weight:null,width:null,depth:null,ratio:o.shape==='oval'?.62:o.shape?1:null,sq:o.shape==='square'?5.2:o.shape==='oval'?2.5:2,shape:o.shape,look:o.look,use:o.use,colour:o.colour,material:o.mat,cad:false,slot:true,...(o.art?{art:o.art}:{}),...(o.pre?{pre:o.pre}:{})});
});
// earlier placeholders borrow the closest preview
for(const p of out)if(p.slot&&!p.art){const k={cap:/ROPP/.test(p.title)?'c-ropp':/Induction/.test(p.title)?'c-blue':'c-green',crc:'c-crc',fliptop:'c-fliptop',pump:/Lotion/.test(p.title)?'c-pump':'',preform:'preform'}[p.kind];if(k)p.art=k;else if(p.kind==='bottle'||p.kind==='jar'){const q=out.filter(x=>x.pre&&x.kind===p.kind&&x.shape===p.shape&&x.material===p.material);const b=q.sort((a,c)=>(a.cat===p.cat?0:1)-(c.cat===p.cat?0:1)||Math.abs(Math.log(a.ml/p.ml))+Math.abs(a.neck-p.neck)/20-Math.abs(Math.log(c.ml/p.ml))-Math.abs(c.neck-p.neck)/20)[0];if(b){p.art=b.art;}}}
fs.writeFileSync('data/products.json',JSON.stringify(out));
fs.mkdirSync('public/p',{recursive:true}); for(const [id,p] of Object.entries(prof)) fs.writeFileSync(`public/p/${id}.json`,JSON.stringify({h:p.h,r:p.r}));
// weight model: ln(w)=a+b ln(ml)+c ln(neck), least squares
const X=out.filter(p=>!p.slot&&p.cad&&p.weight&&p.ml&&p.neck&&p.id!==46).map(p=>[1,Math.log(p.ml),Math.log(p.neck),Math.log(p.weight)]);
const A=[[0,0,0,0],[0,0,0,0],[0,0,0,0]]; for(const x of X)for(let i=0;i<3;i++)for(let j=0;j<4;j++)A[i][j]+=x[i]*x[j];
for(let i=0;i<3;i++){const d=A[i][i];for(let j=0;j<4;j++)A[i][j]/=d;for(let k=0;k<3;k++)if(k!==i){const f=A[k][i];for(let j=0;j<4;j++)A[k][j]-=f*A[i][j];}}
const c=A.map(a=>a[3]); const err=X.map(x=>Math.abs(Math.exp(c[0]+c[1]*x[1]+c[2]*x[2])/Math.exp(x[3])-1)).sort((a,b)=>a-b);
fs.writeFileSync('data/weight-model.json',JSON.stringify({c,medianError:err[err.length>>1]}));
const cnt=k=>out.reduce((m,p)=>{for(const v of [].concat(p[k]??'-'))m[v]=(m[v]||0)+1;return m},{});
console.log(out.length,{kind:cnt('kind'),cat:cnt('cat'),shape:cnt('shape'),use:cnt('use'),colour:cnt('colour'),look:cnt('look')},'weight err',err[err.length>>1].toFixed(3),'slugs unique',new Set(out.map(p=>p.slug)).size);
console.log(out.filter(p=>p.shape!=='round').map(p=>`${p.title} ${p.shape} ${p.ratio}`).join('\n'));
