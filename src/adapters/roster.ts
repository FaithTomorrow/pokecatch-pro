import type {Mon,RosterData} from '../types';
import {array,flag,integer,isRecord,object,reason,text} from './validation';

// SaveWire fmt=2 slots 0/1/2 are uid/species/level; slot 7 overrides base fields.
// Project only required fields; never copy arbitrary compressed extras into the snapshot.
export function compactMon(raw:unknown):Record<string,unknown>{
 if(!Array.isArray(raw))return object(raw,'宝可梦');
 if(raw.length>8)throw new Error('未知压缩宝可梦格式');
 const extras=raw[7]==null?{}:object(raw[7],'压缩字段');
 const value=(key:string,base:unknown)=>Object.hasOwn(extras,key)?extras[key]:base;
 return {uid:value('uid',raw[0]),id:value('id',raw[1]),level:value('level',raw[2]),shiny:value('shiny',false),egg:extras.egg,rank:extras.rank,hp:extras.hp};
}
export function projectMon(raw:unknown,location:Mon['location'],team:string[]=[]):Mon{
 const m=object(raw,'宝可梦'),uid=text(m.uid,'uid'),slot=team.indexOf(uid);
 if(m.hp!==undefined&&(typeof m.hp!=='number'||!Number.isFinite(m.hp)||m.hp<0))throw new Error('生命值异常');
 return {uid,id:integer(m.id,'物种编号',1,9999999),level:integer(m.level,'等级',1,100),shiny:flag(m.shiny,'闪光'),egg:flag(m.egg,'孵化来源'),rank:m.rank===undefined?0:integer(m.rank,'阶级',0,100),...(m.hp===undefined?{}:{hp:m.hp as number}),location:location==='pc'&&slot>=0?'team':location,teamSlot:location==='pc'&&slot>=0?slot+1:null};
}
export function projectRoster(s:Record<string,unknown>):RosterData{
 try{
  if(s.fmt!==undefined&&s.fmt!==2)throw new Error('未知压缩存档版本');
  const team=s.team===undefined?[]:array(s.team,'队伍',6).map(x=>text(x,'队伍 uid'));
  if(new Set(team).size!==team.length)throw new Error('队伍 uid 重复');
  const compact=s.fmt===2;
  const raw=compact?array(object(s.mz,'mz').m,'mz.m'):array(s.mons,'mons');
  const mons=raw.map(m=>projectMon(compact?compactMon(m):m,'pc',team));
  if(s.pension!==undefined){const p=object(s.pension,'培育屋');for(const entry of array(p.mons??[],'培育屋亲代',100))mons.push(projectMon(object(entry,'亲代').mon,'pension'));}
  if(s.under!==undefined){for(const slot of array(object(s.under,'地下探险').slots??[],'探险槽',100))for(const m of array(object(slot,'探险槽').mons??[],'探险宝可梦'))mons.push(projectMon(m,'under'));}
  const ids=new Set<string>();for(const m of mons){if(ids.has(m.uid))throw new Error('宝可梦 uid 重复，无法确认持有范围');ids.add(m.uid);}
  const warnings:string[]=[];
  if(team.some(uid=>!ids.has(uid)))warnings.push('部分出战 uid 不在可解析持有列表，未补造成员。');
  if(isRecord(s.tradeOut)||isRecord(s.tradeIn)||Array.isArray(s.mktOut)&&s.mktOut.length)warnings.push('交易或寄售中的宝可梦不计入此持有列表。');
  return {status:'ready',mons,warnings,format:compact?'compact':'plain'};
 }catch(e){return {status:'unavailable',reason:reason(e),mons:[],warnings:[],format:'unknown'};}
}
