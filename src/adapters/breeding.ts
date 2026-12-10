import type {BreedingData,Egg} from '../types';
import {projectMon} from './roster';
import {array,flag,integer,isRecord,object,reason,text} from './validation';

export function projectEgg(raw:unknown):Egg{
 const e=object(raw,'蛋'),out:Egg={id:integer(e.id,'蛋物种',1,9999999)};
 if(e.uid!==undefined)out.uid=text(e.uid,'蛋 uid');
 for(const key of ['k','laidAt','hatchAt'] as const)if(e[key]!==undefined)out[key]=integer(e[key],`蛋 ${key}`,0,key==='k'?Number.MAX_SAFE_INTEGER-200001:8640000000000000);
 if(Object.hasOwn(e,'shiny'))out.shiny=flag(e.shiny,'蛋 shiny');
 if(e.so!==undefined)out.so=integer(e.so,'服务器结果',0,1) as 0|1;
 if(e.sp!==undefined)out.sp=integer(e.sp,'亲代版本',0,2) as 0|1|2;
 if(e.bx!==undefined)out.bx=flag(e.bx,'蛋树果标记');
 return out;
}
export function projectBreeding(s:Record<string,unknown>):BreedingData{
 const empty:BreedingData={status:'unavailable',eggs:[],laid:null,laidSource:'unknown',hatched:null,queuedBerries:0,berryStock:null,waitingGifts:0,progressMs:null,goalMs:null,parents:[]};
 try{
  if(s.fmt!==undefined&&s.fmt!==2)throw new Error('未知压缩存档版本');
  const p=object(s.pension,'培育屋'),eggs=array(p.eggs,'蛋',1000).map(projectEgg);
  const parents=array(p.mons,'亲代',100).map(entry=>projectMon(object(entry,'亲代').mon,'pension'));
  const hatched=isRecord(s.stats)&&s.stats.hatched!==undefined?integer(s.stats.hatched,'已孵化计数'):null;
  const stored=p.laid!==undefined;
  const laid=stored?integer(p.laid,'产蛋计数'):hatched===null?null:integer(hatched+eggs.length,'回退产蛋计数');
  const queuedBerries=p.bx===undefined?0:integer(p.bx,'排队树果',0,4);
  const berryStock=isRecord(s.items)?integer(s.items['belue-berry']??0,'靛莓果库存'):null;
  if(new Set(eggs.filter(e=>e.uid).map(e=>e.uid)).size!==eggs.filter(e=>e.uid).length)throw new Error('蛋 uid 重复');
  if(new Set(eggs.filter(e=>e.k!==undefined).map(e=>e.k)).size!==eggs.filter(e=>e.k!==undefined).length)throw new Error('蛋 k 重复');
  if(stored&&eggs.some(e=>e.k!==undefined&&e.k>=laid!))throw new Error('蛋序号与产蛋计数不一致');
  const duration=(x:unknown,label:string)=>{if(x===undefined)return null;if(typeof x!=='number'||!Number.isFinite(x)||x<0||x>Number.MAX_SAFE_INTEGER)throw new Error(`${label} 数值异常`);return x;};
  return {status:'ready',eggs,parents,laid,laidSource:stored?'stored':laid===null?'unknown':'fallback',hatched,queuedBerries,berryStock,waitingGifts:p.wait===undefined?0:array(p.wait,'待生成赠送蛋').length,progressMs:duration(p.egg,'产蛋进度'),goalMs:duration(p.eggGoal,'产蛋目标')};
 }catch(e){return {...empty,reason:reason(e)};}
}
