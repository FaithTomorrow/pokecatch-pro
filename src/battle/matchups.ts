import chartData from '../data/type-chart.json';
import {species} from '../core/species';
import {meta} from '../core/collection';
import type {Enemy,Mon} from '../types';
const chart:Record<string,Record<string,number>>=chartData;
export function effectiveness(attack:string,defenders:string[]):number{return defenders.reduce((n,t)=>n*(chart[attack]?.[t]??1),1);}
export function rankTeam(mons:Mon[],enemies:Enemy[]){
 if(!enemies.length||enemies.some(e=>!species[e.id]))return [];
 return mons.filter(m=>(m.location==='pc'||m.location==='team')&&m.hp!==0&&species[m.id]).map(mon=>{
  const types=species[mon.id].types;
  const matchups=enemies.map(e=>{const other=species[e.id].types;return {enemy:e,attack:Math.max(...types.map(t=>effectiveness(t,other))),risk:Math.max(...other.map(t=>effectiveness(t,types))),gap:mon.level-e.level};});
  // Transparent heuristic, not damage/simulation. Potential STAB coverage does not assert learned moves.
  const score=matchups.reduce((n,m)=>n+Math.log2(Math.max(.125,m.attack))-Math.log2(Math.max(.125,m.risk))+Math.max(-2,Math.min(2,m.gap/10)),0)/matchups.length;
  return {mon,matchups,score};
 }).sort((a,b)=>b.score-a.score||b.mon.level-a.mon.level);
}
export function suggestTeam(mons:Mon[],enemies:Enemy[]){
 const ranked=rankTeam(mons,enemies),picked:typeof ranked=[];let mega=false,legend=false;const bases=new Set<number>();
 for(const row of ranked){const m=meta[row.mon.id];if(!m||bases.has(m.base)||m.mega&&mega||(m.legendary||m.mythical)&&legend)continue;bases.add(m.base);mega||=m.mega;legend||=m.legendary||m.mythical;picked.push(row);if(picked.length===6)break;}
 return picked;
}
