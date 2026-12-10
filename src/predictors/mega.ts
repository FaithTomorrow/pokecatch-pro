import catalog from './catalog.json';
import {hash} from '../core/hash';
import type {Entry,Prediction,Save} from '../types';
export type Profile='txt'|'current';
export function entries(profile:Profile):Entry[]{return (catalog as Entry[]).map(e=>({...e,rate:profile==='txt'?e.rate:e.channel==='chapter'?(e.fixedShiny?1:.03):e.channel==='wild'?(e.rate===.05?.03:e.rate===.025?.015:e.rate):e.rate}));}
export const owned=(box:Save['mega']['g'],key:string)=>!!box[key]&&box[key][0]+box[key][1]>0;
export function predict(save:Save,profile:Profile='current',limit=200000):Prediction[]{
 const result:Prediction[]=[],all=entries(profile);
 const roll=(prefix:string,key:string,i:number,slot:number)=>hash(`${save.trainer.since}:${save.trainer.id}|${prefix}:${key}|${i}|${slot}`);
 for(const channel of ['chapter','wild','spot'] as const){
  const list=all.filter(e=>e.channel===channel);
  for(const counter of new Set(list.map(e=>e.counter))){
   const group=list.filter(e=>e.counter===counter),current=save.mega[channel==='chapter'?'r':channel==='wild'?'n':'q'][counter]||0;
   const rows=group.flatMap(e=>[false,true].map(shiny=>({ ...e,shiny,current,status:owned(shiny?save.mega.s:save.mega.g,e.key)?'owned':e.fixedShiny&&!shiny?'impossible':'not-found',next:null,remaining:owned(shiny?save.mega.s:save.mega.g,e.key)?0:null,via:''} as Prediction)));
   const state=new Map(group.map(e=>[e.key,[owned(save.mega.g,e.key),owned(save.mega.s,e.key)]]));
   if(channel==='spot'&&profile==='current'&&Object.hasOwn(save.mega.wait,counter)){
    for(const row of rows)if(row.status!=='owned'){row.status='pending';row.via='已有待领取隐藏点；领取后刷新再计算';}
   }else for(let i=current;i<current+limit;i++){
    if(rows.every(r=>r.status!=='not-found'))break;
    const prefix=channel==='chapter'?'mraid':channel==='wild'?'gem':'spot';
    let chosen=group[0],shiny=false,via='随机闪光/普通判定';
    if(channel==='chapter'){
     shiny=!!chosen.fixedShiny||roll(prefix,counter,i,0)<.1;
     if(roll(prefix,counter,i,1)>=chosen.rate)continue;
    }else{
     if(roll(prefix,counter,i,0)>=chosen.rate)continue;
     const eligible=group.filter(e=>!state.get(e.key)!.every(Boolean));if(!eligible.length)break;
     if(channel==='wild')chosen=eligible[Math.min(eligible.length-1,Math.floor(roll(prefix,counter,i,1)*eligible.length))];
     const [normal,hadShiny]=state.get(chosen.key)!;
     shiny=normal?true:hadShiny?false:roll(prefix,counter,i,channel==='wild'?2:1)<.1;
     via=normal?'普通已有，成功触发补闪光':hadShiny?'闪光已有，成功触发补普通':'首次随机判定';
     state.get(chosen.key)![shiny?1:0]=true;
    }
    const row=rows.find(r=>r.key===chosen.key&&r.shiny===shiny)!;
    if(row.status==='not-found'){row.status='future';row.next=i+1;row.remaining=i+1-current;row.via=via;}
   }
   result.push(...rows);
  }
 }
 return result;
}
