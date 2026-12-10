import {parseSave} from '../adapters/save';
chrome.runtime.onMessage.addListener((message,sender,reply)=>{
 if(sender.id!==chrome.runtime.id||message?.type!=='POKECATCH_READ')return;
 try {
  const save=parseSave(localStorage.getItem('gachamon-save-v1'));
  const asset=Array.from(document.scripts).map(s=>s.src).map(s=>/^https:\/\/pokecatch-online\.app\/bundle\/(app\.[a-z0-9]+\.js)(?:\?r=[a-z0-9]+)?$/.exec(s)?.[1]).find(Boolean)||null;
  reply({ok:true,snapshot:{save,asset,readAt:Date.now()}});
 }catch(error){reply({ok:false,error:error instanceof Error?error.message:'读取失败'});}
});
