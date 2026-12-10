import rawMeta from '../data/species-meta.json';
import rawLocations from '../data/locations.json';
import type {Insights} from '../types';
export const meta:Record<string,{base:number;legendary:boolean;mythical:boolean;mega:boolean}>=rawMeta;
export const locations:Record<string,{place:string;condition:string}[]>=rawLocations;
const formsByBase=new Map<number,string[]>();for(const [id,m]of Object.entries(meta))if(!m.mega)formsByBase.set(m.base,[...(formsByBase.get(m.base)||[]),id]);
export const regions=[{key:'kanto',name:'关都',from:1,to:151},{key:'johto',name:'城都',from:152,to:251},{key:'hoenn',name:'丰缘',from:252,to:386},{key:'sinnoh',name:'神奥',from:387,to:493},{key:'unova',name:'合众',from:494,to:649},{key:'kalos',name:'卡洛斯',from:650,to:721}];
export function dexHas(dex:Insights['dex'],id:number,shiny=false):boolean{
 if(!dex)return false;
 return (formsByBase.get(id)||[]).some(key=>!!dex[key]&&(!shiny||dex[key].shiny));
}
export function regionComplete(dex:Insights['dex'],key:string):boolean|null{
 if(!dex)return null;const r=regions.find(x=>x.key===key);if(!r)return null;
 for(let id=r.from;id<=r.to;id++)if(!dexHas(dex,id))return false;return true;
}
