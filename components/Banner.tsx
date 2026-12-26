import type {CSSProperties,ReactNode} from 'react';import Blown from './Blown';
/** Every page opens with one of these: a photo melting into a colour, large type, and our own bottles standing in front. */
export type Scene={tone:string;photo:string;at?:string;cut:[string,number][];light?:boolean};
const b=(n:string)=>`/banners/${n}.webp`;
const pl=(n:string)=>`/plant/${n}.webp`;
export const SCENES={
 products:{tone:'#0c4a31',photo:'',at:'50% 50%',cut:[['103',92],['142',96],['133',70],['58',74]]},
 pharma:{tone:'#0b0d0f',photo:b('pharma'),at:'50% 60%',cut:[['103',100],['106',88],['78',58]]},
 ayurveda:{tone:'#3d1c06',photo:b('spices'),at:'40% 60%',cut:[['58',92],['112',84],['117',52]]},
 'personal-care':{tone:'#1f3a47',photo:b('soap'),at:'40% 40%',cut:[['27',78],['142',96],['84',86]]},
 'food-beverage':{tone:'#0f0c08',photo:b('juice'),at:'30% 45%',cut:[['122',100],['133',72],['168',62]]},
 'agro-household':{tone:'#1c3a10',photo:b('field'),at:'50% 80%',cut:[['128',98],['129',90],['125',84]]},
 industries:{tone:'#0b2c3a',photo:pl('hall'),at:'50% 50%',cut:[['106',92],['128',96],['27',74]]},
 manufacturing:{tone:'#0b2c3a',photo:pl('hall'),at:'50% 50%',cut:[]},
 quality:{tone:'#0d3340',photo:pl('lab'),at:'50% 55%',cut:[]},
 export:{tone:'#4a1410',photo:b('port'),at:'50% 62%',cut:[['107',94],['130',100],['113',88]]},
 about:{tone:'#0c4a31',photo:pl('hall'),at:'50% 50%',cut:[]},
 contact:{tone:'#0c4a31',photo:pl('lab'),at:'20% 60%',cut:[]},
 match:{tone:'#16323b',photo:pl('lab'),at:'100% 20%',cut:[['94',96],['59',80]]},
 compare:{tone:'#0c4a31',photo:'',at:'50% 50%',cut:[['101',94],['106',90],['102',84]]},
 quote:{tone:'#0c4a31',photo:pl('hall'),at:'50% 55%',cut:[['98',74],['84',92],['117',56]]},
 studio:{tone:'#0c4a31',photo:pl('hall'),at:'50% 52%',cut:[]},
 caps:{tone:'#0d3340',photo:pl('lab'),at:'50% 60%',cut:[['160',46],['154',38],['151',38]]},
 pumps:{tone:'#1f3a47',photo:b('soap'),at:'40% 40%',cut:[['158',92],['27',74],['84',96]]},
} satisfies Record<string,Scene>;
export type SceneId=keyof typeof SCENES;
export const Cuts=({cut}:{cut:[string,number][]})=><div className="cuts" aria-hidden="true">{cut.map(([n,h])=><img key={n} src={`/real/${n}.webp`} style={{height:`${h}%`}} alt=""/>)}</div>;
export default function Banner({s,h,p,size='full',children}:{s:SceneId;h:string;p?:string;size?:'full'|'slim'|'strip';children?:ReactNode}){const c:Scene=SCENES[s];return <header className={`bnr ${size}`} style={{'--t':c.tone} as CSSProperties}>{c.photo&&<img key={c.photo} className="ph0" src={c.photo} style={{objectPosition:c.at}} alt=""/>}{c.cut.length>0&&<Cuts cut={c.cut}/>}<div className="wrap"><Blown as="h1">{h}</Blown>{p&&<p>{p}</p>}{children}</div></header>;}
