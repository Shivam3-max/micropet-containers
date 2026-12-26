export type Kind='bottle'|'jar'|'cap'|'cup'|'pump'|'fliptop'|'crc'|'film'|'tube'|'preform';
export type Product={id:number;slug:string;title:string;style:string;kind:Kind;cat:string;ml:number|null;cap:string|null;neck:number|null;height:number|null;weight:number|null;width:number|null;depth:number|null;ratio:number|null;sq:number;shape:'round'|'oval'|'square'|null;look:string[];use:string[];colour:Colour|null;material:string;cad:boolean;slot:boolean;art?:string;pre?:[number,number,number,number,number]};
export type Colour='amber'|'clear'|'green'|'blue'|'white'|'black';
export type Design={shape:'round'|'oval'|'square';ml:number;height:number;neck:number;shoulder:number;waist:number;base:number;ribs:number;colour:Colour;frosted:boolean;closure:ClosureKind;capColour:string;labelText:string;labelColour:string;fill:number};
export type ClosureKind='screw'|'crc'|'fliptop'|'pump'|'dosecup'|'none';
export type BasketItem={key:string;type:'product';id:number;qty:number;colour:string;note:string}|{key:string;type:'design';design:Design;ref:string;qty:number;note:string;image?:string};
