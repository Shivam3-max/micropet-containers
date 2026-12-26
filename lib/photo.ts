/** Design photos: how many, and how small they must be to fit one quotation request (Vercel accepts about 4.5 MB). */
export const PER_DESIGN=4,PER_LIST=6,MAX_CHARS=430_000,MAX_BODY=4_300_000;
export const JPEG=/^data:image\/jpeg;base64,(\/9j\/[A-Za-z0-9+/]+={0,2})$/;
export const okPhoto=(s:unknown):s is string=>typeof s==='string'&&s.length<=MAX_CHARS&&JPEG.test(s);
/** Shrinks a picture on the buyer's own device and saves it as a plain JPEG, which also drops location data. */
export async function shrink(f:File):Promise<string>{
  if(f.size>40e6)throw new Error(`${f.name} is larger than 40 MB. Please choose a smaller photo.`);
  const url=URL.createObjectURL(f);const im=new Image();
  try{await new Promise<void>((y,n)=>{im.onload=()=>y();im.onerror=()=>n();im.src=url;}).catch(()=>{throw new Error(`We could not open ${f.name}. Please use a JPG, PNG or WebP photo.`);});
    const w=im.naturalWidth||1200,h=im.naturalHeight||1200;
    for(const[side,q]of [[1500,.84],[1300,.78],[1100,.72],[900,.66],[700,.6]]){const k=Math.min(1,side/Math.max(w,h));const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*k));c.height=Math.max(1,Math.round(h*k));const g=c.getContext('2d')!;g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);const s=c.toDataURL('image/jpeg',q);if(okPhoto(s))return s;}
    throw new Error(`We could not prepare ${f.name}. Please try another photo.`);
  }finally{URL.revokeObjectURL(url);}
}
