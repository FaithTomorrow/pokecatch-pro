import type {Insights} from '../types';
import {array,flag,integer,isRecord,object,reason} from './validation';
export function projectInsights(s:Record<string,unknown>):Insights{
 const out:Insights={status:'ready',dex:null,items:null,money:null,wildN:null,wildSource:'missing',enemies:[],chapter:null,place:null,special:false};
 try{
  if(s.fmt!==undefined&&s.fmt!==2)throw new Error('不支持的存档格式');
  if(s.dex!==undefined){out.dex=Object.create(null);const d=object(s.dex,'图鉴');for(const [key,value]of Object.entries(d)){if(!/^\d+$/.test(key))throw new Error('图鉴编号异常');if(s.fmt===2&&isRecord(s.mz)&&s.mz.dx===1&&Array.isArray(value))out.dex![key]={shiny:flag(value[3]??false,'图鉴闪光')};else out.dex![key]={shiny:flag(object(value,'图鉴记录').shiny,'图鉴闪光')};}}
  if(s.items!==undefined){out.items=Object.create(null);for(const [key,value]of Object.entries(object(s.items,'物品'))){if(!/^[a-z0-9:-]{1,80}$/.test(key))continue;out.items![key]=integer(value,'物品数量');}}
  if(s.money!==undefined)out.money=integer(s.money,'金币');
  if(s.wildN!==undefined){out.wildN=integer(s.wildN,'野外计数');out.wildSource='stored';}
  else if(isRecord(s.stats)&&s.stats.battles!==undefined){out.wildN=integer(s.stats.battles,'战斗计数回退');out.wildSource='fallback';}
  if(s.adv!==undefined&&s.adv!==null){const a=object(s.adv,'冒险');if(a.chapter!==undefined)out.chapter=integer(a.chapter,'章节');out.special=!!(a.event||a.zone||a.tower||a.league);if(Array.isArray(a.nodes)&&typeof a.node==='number'){const node=a.nodes[a.node];if(isRecord(node)&&typeof node.name==='string')out.place=node.name.slice(0,100);}if(isRecord(a.battle)){out.enemies=array(a.battle.enemies??[],'敌方',100).map(x=>{const e=object(x,'敌方');return {id:integer(e.id,'敌方编号',1,9999999),level:integer(e.level,'敌方等级',1,100)};});}}
  return out;
 }catch(e){return {...out,status:'unavailable',reason:reason(e),dex:null,items:null,money:null,wildN:null,enemies:[]};}
}
