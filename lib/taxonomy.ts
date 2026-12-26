import type {Colour} from './types';
export const CATS:{id:string;label:string;blurb:string}[]=[
{id:'pharma',label:'Pharma bottles',blurb:'Syrup, suspension, tablet and dropper packs'},
{id:'cosmetic',label:'Cosmetic and personal care',blurb:'Hair oil, lotion, gel and handwash'},
{id:'jars',label:'Food and supplement jars',blurb:'Honey, chyawanprash, protein, pickle'},
{id:'beverages',label:'Beverages',blurb:'ORS, sharbat, juice and water'},
{id:'agro',label:'Agrochemical',blurb:'Pesticide and crop-care packs'},
{id:'household',label:'Household',blurb:'Disinfectant, cleaner and sanitiser'},
{id:'closures',label:'Caps and dose cups',blurb:'Screw, flip-top, child-resistant, measuring'},
{id:'dispensing',label:'Pumps and sprayers',blurb:'Lotion pump, mist, trigger, dropper'},
{id:'preforms',label:'Preforms',blurb:'For customers who blow their own'},
{id:'tubes',label:'Laminated tubes',blurb:'ABL and PBL, 16 to 30 mm'},
{id:'film',label:'Blister film',blurb:'Rigid PVC rolls for tablets'}];
export const USES:Record<string,string>={syrup:'Syrup and liquid medicine',tablets:'Tablets and capsules',drops:'Drops and nasal spray',supplements:'Vitamins and supplements',ayurveda:'Ayurveda and herbal','hair-skin':'Hair and skin care',handwash:'Handwash and sanitiser',ointment:'Creams and ointments',honey:'Honey',food:'Food and snacks',oil:'Oils',drinks:'Drinks',household:'Household cleaning',agrochemical:'Crop care'};
export const COLOURS:Record<Colour,{label:string;hex:string}>={amber:{label:'Amber',hex:'#8A3A12'},clear:{label:'Clear',hex:'#EAF1F0'},green:{label:'Green',hex:'#0B9A48'},blue:{label:'Blue',hex:'#1263B0'},white:{label:'White',hex:'#FFFFFF'},black:{label:'Black',hex:'#1C2024'}};
export const SHAPES:Record<string,string>={round:'Round',oval:'Oval and flat',square:'Square'};
export const LOOKS:Record<string,string>={'long-neck':'Long neck',domed:'Domed shoulder',ribbed:'Ribbed grip'};
export const CLOSURES:Record<string,string>={cap:'Screw cap',crc:'Child-resistant',fliptop:'Flip-top',pump:'Pump or sprayer',cup:'Dose cup'};
export const COUNTRIES=[
{id:'IN',label:'India',imperial:false},{id:'US',label:'United States',imperial:true},{id:'AE',label:'United Arab Emirates',imperial:false},{id:'SA',label:'Saudi Arabia',imperial:false},{id:'GB',label:'United Kingdom',imperial:false},{id:'SG',label:'Singapore',imperial:false},{id:'KE',label:'Kenya',imperial:false},{id:'NG',label:'Nigeria',imperial:false},{id:'GH',label:'Ghana',imperial:false},{id:'NP',label:'Nepal',imperial:false},{id:'BD',label:'Bangladesh',imperial:false},{id:'LK',label:'Sri Lanka',imperial:false},{id:'DE',label:'Germany',imperial:false},{id:'FR',label:'France',imperial:false},{id:'CA',label:'Canada',imperial:false},{id:'AU',label:'Australia',imperial:false},{id:'OT',label:'Another country',imperial:false}];
