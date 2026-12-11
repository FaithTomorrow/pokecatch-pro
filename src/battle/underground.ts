import {species} from '../core/species';
import {meta} from '../core/collection';
import {effectiveness} from './matchups';
import type {Mon} from '../types';
export function recommendUnderground(mons:Mon[],theme:string[]){
 if(!theme.length)return [];
 const rows=mons.filter(m=>(m.location==='pc'||m.location==='team')&&species[m.id]).map(mon=>{
 const types=species[mon.id].types;
 const score=theme.reduce((n,t)=>n+Math.log2(Math.max(.125,...types.map(a=>effectiveness(a,[t]))))-Math.log2(Math.max(.125,effectiveness(t,types))),0)/theme.length+mon.level/50+Math.min(mon.rank,5)*.5;
 return {mon,score};}).sort((a,b)=>b.score-a.score||a.mon.uid.localeCompare(b.mon.uid));
 const bases=new Set<number>();return rows.filter(r=>{const base=meta[r.mon.id]?.base;if(base===undefined||bases.has(base))return false;bases.add(base);return true;}).slice(0,3);
}
