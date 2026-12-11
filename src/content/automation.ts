import {compatible} from '../adapters/save';
import type {AutoGoal} from '../core/automation';
import catalog from '../predictors/catalog.json';
import {decideAuto,readAutoState,roamingIds} from '../core/automation';
import chapters from '../data/chapters.json';
type Session={id:string;account:string;goal:AutoGoal;lastClick:number;misses:number;lastSelector:string;repeats:number};
let session:Session|null=null;
function click(selector:string):boolean{
 const nodes=Array.from(document.querySelectorAll<HTMLElement>(selector)).filter(e=>e.getClientRects().length>0&&!e.matches(':disabled,[aria-disabled="true"]'));
 if(nodes.length!==1)return false;
 if(session){session.repeats=session.lastSelector===selector?session.repeats+1:1;session.lastSelector=selector;if(session.repeats>3)throw Error('同一操作未推进游戏状态，自动操作已停止');}
 nodes[0].click();return true;
}
export function automate(message:{command:string;session:string;goal?:AutoGoal},asset:string|null){
 if(message.command==='STOP'){if(session?.id===message.session)session=null;return {status:'stopped',message:'自动操作已停止'};}
 try{
  if(!compatible(asset))throw Error('游戏版本未验证，自动操作已停止');
  const state=readAutoState(localStorage.getItem('gachamon-save-v1'));
  if(message.command==='START'){
   const g=message.goal;const validChapter=(x:unknown)=>typeof x==='number'&&Number.isInteger(x)&&x>=0&&x<chapters.length;
   if(!g||!(g.kind==='roam'?roamingIds.includes(g.id)&&(g.chapter===null||validChapter(g.chapter)):g.kind==='stone'&&catalog.some(c=>c.key===g.key&&c.channel!=='spot')&&validChapter(g.chapter)&&['any','normal','shiny'].includes(g.variant))||typeof message.session!=='string'||message.session.length>80)throw Error('目标无效');
   session={id:message.session,account:state.account,goal:structuredClone(g),lastClick:0,misses:0,lastSelector:'',repeats:0};
   return {status:'running',message:'自动任务已开启'};
  }
  if(message.command!=='TICK'||!session||session.id!==message.session)throw Error('自动任务不存在，请重新开启');
  if(state.account!==session.account)throw Error('账号已变化，自动追捕已停止');
  if(document.visibilityState!=='visible')throw Error('游戏标签页不可见，自动追捕已停止');
  const d=decideAuto(state,session.goal,Date.now());
  if(d.kind==='done'||d.kind==='pause'){session=null;return {status:d.kind==='done'?'completed':'paused',message:d.message};}
  if(d.kind==='wait'||Date.now()-session.lastClick<3500)return {status:'running',message:d.message};
  let acted=false,needed=true;
  if(d.kind==='adventure'){
   if(document.querySelector('#screen-adventure.active'))needed=false;
   else acted=click('#tabs [data-screen="adventure"]');
  }else{
   const ch=d.chapter!,region=chapters[ch]?.reg;
   if(!region)throw Error('目标地图未适配');
   if(!document.querySelector('#screen-map.active')){
    acted=document.querySelector('#screen-adventure.active')?click('#chapter-btn'):click('#tabs [data-screen="adventure"]');
   }else if(d.restart&&click('#screen-map .mp-restart[data-restart="'+ch+'"]'))acted=true;
   else if(!d.restart&&click('#screen-map .mp-go[data-go="'+ch+'"]'))acted=true;
   else if(document.querySelector('#screen-map .mp-row[data-ch="'+ch+'"]'))acted=click('#screen-map .mp-row[data-ch="'+ch+'"]');
   else acted=click('#screen-map .rg.open[data-rg="'+region+'"]');
  }
  if(acted){session.lastClick=Date.now();session.misses=0;}
  else if(needed&&++session.misses>=5)throw Error('未找到唯一可用的游戏按钮，请手动检查页面后重新开启');
  return {status:'running',message:d.message};
 }catch(e){session=null;return {status:'paused',message:e instanceof Error?e.message:'自动操作异常，已停止'};}
}
