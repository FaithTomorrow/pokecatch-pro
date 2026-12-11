import routes from '../data/stone-routes.json';
export type AutoGoal={kind:'roam';id:number;chapter:number|null}|{kind:'stone';key:string;chapter:number;variant:'any'|'normal'|'shiny'};
export interface AutoState {
 account:string;caught:number[];at:Record<string,{ch:number;until:number}>;
 chapter:number;unlocked:number;node:number;nodes:number;special:boolean;pending:boolean;
 stones:{normal:Record<string,number>;shiny:Record<string,number>};
}
export type AutoDecision={kind:'done'|'wait'|'pause'|'navigate'|'adventure';message:string;chapter?:number;restart?:boolean};
export function decideAuto(s:AutoState,goal:AutoGoal,now:number):AutoDecision {
 const obtained=goal.kind==='roam'?s.caught.includes(goal.id):goal.variant==='normal'?(s.stones.normal[goal.key]||0)>0:goal.variant==='shiny'?(s.stones.shiny[goal.key]||0)>0:(s.stones.normal[goal.key]||0)+(s.stones.shiny[goal.key]||0)>0;
 if(obtained)return {kind:'done',message:goal.kind==='roam'?'目标已捕获，自动追捕已停止':'目标进化石已获得，自动刷取已停止'};
 if(goal.kind==='stone'){if(goal.key==='lucarionite'&&goal.variant==='normal')return {kind:'pause',message:'此渠道的路卡利欧进化石固定闪光，请改选闪光或任意版本'};const allowed=(routes as Record<string,number[]>)[goal.key];if(allowed?.length&&!allowed.includes(goal.chapter))return {kind:'pause',message:'所选地图与目标已核对的掉落地点不匹配'};}
 if(s.special)return {kind:'pause',message:'当前处于特殊活动或区域战斗，自动操作已暂停'};
 if(s.pending)return {kind:'pause',message:'游戏需要处理选择或奖励，请手动处理后重新开启'};
 let chapter=goal.chapter;
 if(goal.kind==='roam'&&chapter===null){const spot=s.at[goal.id];if(!spot||spot.until<=now)return {kind:'wait',message:'等待存档记录目标的新位置'};chapter=spot.ch;}
 if(chapter===null)return {kind:'pause',message:'目标地图未确定'};
 if(chapter>s.unlocked)return {kind:'pause',message:'目标章节尚未解锁'};
 if(s.chapter!==chapter)return {kind:'navigate',chapter,message:'前往所选目标地图'};
 if(s.node>=s.nodes)return {kind:'navigate',chapter,restart:true,message:'继续刷取目标地图'};
 return {kind:'adventure',message:goal.kind==='roam'?'追捕中，等待游戏正常战斗与捕获':'刷取中，等待游戏正常战斗与掉落'};
}
export function readAutoState(raw:string|null):AutoState {
 if(!raw)throw Error('存档缺失');
 if(raw.length>20000000)throw Error('存档超过解析大小');
 let s=JSON.parse(raw);if(typeof s==='string')s=JSON.parse(s);s=s.state||s.data||s;
 if(!s?.trainer||!s.adv||!['string','number'].includes(typeof s.trainer.id)||!['string','number'].includes(typeof s.trainer.since))throw Error('缺少自动操作所需的存档字段');
 if(s.fmt!==undefined&&s.fmt!==2)throw Error('存档格式未验证');
 const num=(n:unknown)=>{if(typeof n!=='number'||!Number.isSafeInteger(n)||n<0)throw Error('存档计数异常');return n;};
 const at:AutoState['at']={};for(const [id,v]of Object.entries(s.roam?.at||{})){const x=v as {ch:unknown;until:unknown};at[id]={ch:num(x.ch),until:num(x.until)};}
 if(!Array.isArray(s.adv.nodes)||s.roam?.caught!==undefined&&!Array.isArray(s.roam.caught))throw Error('存档结构异常');
 const box=(v:unknown)=>{const result:Record<string,number>=Object.create(null);if(v===undefined)return result;if(!v||typeof v!=='object'||Array.isArray(v))throw Error('进化石持有量异常');for(const [k,x]of Object.entries(v)){if(!Array.isArray(x)||x.length!==2)throw Error('进化石持有量异常');result[k]=num(x[0])+num(x[1]);}return result;};
 return {account:JSON.stringify([s.trainer.id,s.trainer.since]),caught:(s.roam?.caught||[]).map(num),at,chapter:num(s.adv.chapter),unlocked:num(s.adv.unlocked),node:num(s.adv.node),nodes:s.adv.nodes.length,special:!!(s.adv.event||s.adv.zone||s.adv.tower||s.adv.league),pending:!!s.adv.pending,stones:{normal:box(s.mega?.g),shiny:box(s.mega?.s)}};
}
export const roamingIds=[243,244,245,380,381,481,641,642];
