import {automate} from './automation';
import {parseSave} from '../adapters/save';
chrome.runtime.onMessage.addListener((message,sender,reply)=>{
 if(sender.id!==chrome.runtime.id)return;
 if(message?.type==='POKECATCH_AUTOMATE'){const asset=Array.from(document.scripts).map(s=>/^https:\/\/pokecatch-online\.app\/bundle\/(app\.[a-z0-9]+\.js)(?:\?r=[a-z0-9]+)?$/.exec(s.src)?.[1]).find(Boolean)||null;reply(automate(message,asset));return;}
 if(message?.type!=='POKECATCH_READ')return;
 try {
  const save=parseSave(localStorage.getItem('gachamon-save-v1'));
  const asset=Array.from(document.scripts).map(s=>s.src).map(s=>/^https:\/\/pokecatch-online\.app\/bundle\/(app\.[a-z0-9]+\.js)(?:\?r=[a-z0-9]+)?$/.exec(s)?.[1]).find(Boolean)||null;
  const arena=document.querySelector<HTMLElement>('#arena'),visible=!!arena?.getClientRects().length;
  const weather=visible&&/^[a-z-]{1,24}$/.test(arena?.dataset.weather||'')?arena!.dataset.weather!:null;
  const phase=visible?document.querySelector('#scene-bar [data-cond=\"morning\"],#scene-bar [data-cond=\"day\"],#scene-bar [data-cond=\"night\"]')?.getAttribute('data-cond')||null:null;
  reply({ok:true,snapshot:{save,asset,readAt:Date.now(),environment:{weather,phase}}});
 }catch(error){reply({ok:false,error:error instanceof Error?error.message:'读取失败'});}
});
