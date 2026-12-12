import type { Save } from '../types';
import {projectBreeding} from './breeding';
import {projectRoster} from './roster';
import {projectInsights} from './insights';
import compatibility from '../data/compatibility.json';
export const ASSET=compatibility.asset;
export const BUILD=compatibility.build;
export const compatible=(asset:string|null)=>asset===ASSET;
const record=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
export function parseSave(raw:string|null):Save {
 if(!raw)throw new Error('没有找到 gachamon-save-v1。请先进入游戏并等待保存。');
 if(raw.length>20_000_000)throw new Error('存档超过安全解析大小。');
 let s:unknown;try{s=JSON.parse(raw);if(typeof s==='string')s=JSON.parse(s);}catch{throw new Error('存档 JSON 损坏。');}
 if(record(s))s=s.state||s.data||s;
 if(!record(s)||!record(s.trainer))throw new Error('不兼容：缺少 trainer。');
 if(s.fmt!==undefined&&s.fmt!==2)throw new Error('未知存档格式，暂不读取；游戏版本号变化不会单独阻断。');
 const scalar=(x:unknown)=>typeof x==='string'&&x.length>0||typeof x==='number'&&Number.isFinite(x);
 if(!scalar(s.trainer.id)||!scalar(s.trainer.since))throw new Error('不兼容：trainer.id / since 缺失。');
 if(s.mega!==undefined&&!record(s.mega))throw new Error('不兼容：mega 结构异常。');
 const m=(s.mega||{}) as Record<string,unknown>,out:Record<string,unknown>={};
 for(const key of ['r','n','q','g','s','wait','qb']){
  const v=m[key]??{};if(!record(v))throw new Error(`不兼容：mega.${key} 不是对象。`);
  const copy:Record<string,unknown>=Object.create(null);
  for(const [k,x] of Object.entries(v)){
   if(key==='g'||key==='s') {if(!Array.isArray(x)||x.length!==2||!x.every(n=>Number.isSafeInteger(n)&&n>=0))throw new Error('不兼容：持有量异常。');copy[k]=[...x];}
   else {if(typeof x!=='number'||!Number.isSafeInteger(x)||x<0||x>Number.MAX_SAFE_INTEGER-200001)throw new Error('不兼容：计数器异常。');copy[k]=x;}
  }out[key]=copy;
 }
 return {trainer:{id:s.trainer.id as string|number,since:s.trainer.since as string|number},mega:out as unknown as Save['mega'],breeding:projectBreeding(s),roster:projectRoster(s),insights:projectInsights(s)};
}
