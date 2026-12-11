import routes from '../data/stone-routes.json';
import chapters from '../data/chapters.json';
import type {AutoGoal} from '../core/automation';
import {useEffect,useRef,useState} from 'react';
import type {Snapshot} from '../types';
import {species,speciesName,speciesTypes,typeNames} from '../core/species';
import {effectiveness} from '../battle/matchups';
import underground from '../data/underground.json';
import {roamingIds} from '../core/automation';
import {Card} from './Card';
import {Details} from './Details';
import {recommendUnderground} from '../battle/underground';
import conditions from '../data/stone-conditions.json';
import catalog from '../predictors/catalog.json';
export function AddonPanel({snapshot}:{snapshot:Snapshot}){
 const [target,setTarget]=useState(243),[kind,setKind]=useState<'roam'|'stone'>('roam'),[map,setMap]=useState('auto'),[gem,setGem]=useState('slowbronite'),[variant,setVariant]=useState<'any'|'normal'|'shiny'>('any'),[running,setRunning]=useState(false),[status,setStatus]=useState('未开启'),[theme,setTheme]=useState('flooded');
 const goal:AutoGoal=kind==='roam'?{kind,id:target,chapter:map==='auto'?null:+map}:{kind,key:gem,chapter:map==='auto'?(snapshot.save.insights?.chapter??0):+map,variant};
 const task=useRef<{id:string;tab:number}|null>(null),busy=useRef(false);
 const send=async(command:string,t=task.current)=>t?chrome.tabs.sendMessage(t.tab,{type:'POKECATCH_AUTOMATE',command,session:t.id,goal}):null;
 const stop=async()=>{const t=task.current;task.current=null;setRunning(false);setStatus('自动操作已停止');if(t)await send('STOP',t).catch(()=>{});};
 async function start(){if(busy.current)return;busy.current=true;try{
  const [tab]=await chrome.tabs.query({active:true,currentWindow:true});if(!tab.id||!tab.url?.startsWith('https://pokecatch-online.app/'))throw Error('请切换到游戏标签页');
  task.current={id:crypto.randomUUID(),tab:tab.id};const r=await send('START');setStatus(r?.message||'启动失败');setRunning(r?.status==='running');
 }catch(e){task.current=null;setStatus(e instanceof Error?e.message:'启动失败');}finally{busy.current=false;}}
 useEffect(()=>{if(!running)return;let disposed=false;const timer=setInterval(async()=>{if(busy.current||!task.current)return;busy.current=true;try{
  const [tab]=await chrome.tabs.query({active:true,currentWindow:true});if(tab.id!==task.current.tab){await stop();if(!disposed)setStatus('标签页已变化，自动操作已停止');return;}
  const r=await send('TICK');if(!disposed){setStatus(r?.message||'连接中断');if(r?.status!=='running'){setRunning(false);task.current=null;}}
 }catch{await stop();if(!disposed)setStatus('连接中断，请刷新游戏后重新开启');}finally{busy.current=false;}},3000);return()=>{disposed=true;clearInterval(timer);};},[running,target,kind,map,gem,variant]);
 useEffect(()=>()=>{const t=task.current;if(t)void chrome.tabs.sendMessage(t.tab,{type:'POKECATCH_AUTOMATE',command:'STOP',session:t.id}).catch(()=>{});},[]);
 const options=underground.themes.find(x=>x.key===theme)!,rows=recommendUnderground(snapshot.save.roster?.status==='ready'?snapshot.save.roster.mons:[],options.types);
 const env=snapshot.environment,matching=conditions.filter(x=>x.when&&(x.when===env?.weather||x.when===env?.phase)).map(x=>catalog.find(c=>c.key===x.key)).filter(Boolean);
 return <><Card><h2>自动目标任务</h2><label className="field-label">任务<select aria-label="自动任务类型" disabled={running} value={kind} onChange={e=>{setKind(e.target.value as 'roam'|'stone');setMap(e.target.value==='stone'?String(routes.slowbronite[0]):'auto');}}><option value="roam">游走神兽</option><option value="stone">Mega 进化石</option></select></label>
 {kind==='roam'?<label className="field-label">目标<select aria-label="追捕目标" value={target} disabled={running} onChange={e=>setTarget(+e.target.value)}>{roamingIds.map(id=><option key={id} value={id}>{speciesName(id)}</option>)}</select></label>:<><label className="field-label">目标进化石<select aria-label="自动进化石目标" disabled={running} value={gem} onChange={e=>{setGem(e.target.value);setMap(String((routes as Record<string,number[]>)[e.target.value]?.[0]??snapshot.save.insights?.chapter??0));}}>{catalog.filter(x=>x.channel!=='spot').map(x=><option key={x.key} value={x.key}>{x.name} · {x.channel==='chapter'?'Mega 章节团战':'野外掉落'}</option>)}</select></label><select aria-label="自动进化石版本" disabled={running} value={variant} onChange={e=>setVariant(e.target.value as typeof variant)}><option value="any">普通或闪光均可</option><option value="normal">普通</option><option value="shiny">闪光</option></select></>}
 <label className="field-label">目标地图<select aria-label="自动目标地图" disabled={running} value={map} onChange={e=>setMap(e.target.value)}><option value="auto">{kind==='roam'?'跟随存档中的游走位置':'使用当前地图'}</option>{chapters.map(c=><option key={c.index} value={c.index}>{c.index+1}. {c.region} · {c.name}</option>)}</select></label>
 {kind==='stone'&&<p className="muted">{catalog.find(x=>x.key===gem)?.where}。请选对应地图并满足前置条件；副本未开放时不会保证掉落。</p>}
 <button onClick={()=>void(running?stop():start())}>{running?'立即停止':'开启自动任务'}</button><p role="status">{status}</p><small>游戏原生战斗与捕获；确认目标已获得即停止插件操作。离开此页、切换标签页或关闭侧栏会停止操作。</small></Card>
 <p className="notice">自动操作可能违反游戏规则并带来封号风险。默认关闭，不购买物品、不加速、不直接修改存档。</p>
 <Details title="自动任务说明"><p>只点击游戏现有的章节选择、进入和重试按钮，捕获与掉落由游戏原生流程处理，不设置球类型或库存。</p><p>任务不会自动配队、处理礼物选择或领取隐藏 Spot。今日玩法仅支持普通地图及其中的 Mega 章节团战，不操作独立活动/区域副本。副本开放、天气、时段、目标物种及队伍条件仍以游戏为准。</p><p>已持有目标（包括已使用的进化石）时立即结束。选择指定地图后不会跟随神兽移走，选择跟随位置才会切换追踪。停止后游戏自身的自动战斗可能继续。</p><p>自动控制已做合成页面测试，尚未完成真实账号实战验收。首次使用请看着页面验证。</p></Details>
 <Card><h2>天气与进化石</h2><p>当前场景：{env?.weather||'未识别到特殊天气'} · {env?.phase||'时段未识别'}</p>{matching.length?matching.map(c=><p key={c!.key}>{c!.name} · {c!.where}</p>):<p>没有可确认的天气匹配候选。</p>}<small>仅说明天气/时段匹配；地点、队伍、物种和解锁条件仍需满足。点击刷新更新。</small></Card>
 <Card><h2>地下通道推荐</h2><label className="field-label">探险主题<select aria-label="地下主题" value={theme} onChange={e=>setTheme(e.target.value)}>{underground.themes.map(x=><option key={x.key} value={x.key}>{x.types.map(t=>typeNames[t]).join(' / ')}</option>)}</select></label><small>实际持有成员的属性与养成参考，不是通关层数预测。</small></Card>
 <div className="result-list">{rows.map((r,i)=><details className="result-card" key={r.mon.uid}><summary><span className="order-badge">{i+1}</span><span className="result-name"><b>{speciesName(r.mon.id)}</b><small>{speciesTypes(r.mon.id)} · 阶级 {r.mon.rank}</small></span><span className="tag">Lv.{r.mon.level}</span></summary><div className="detail-body">{options.types.map(t=><p key={t}>对 {typeNames[t]}：本系潜力最高 ×{Math.max(...species[r.mon.id].types.map(a=>effectiveness(a,[t])))}；承受该属性 ×{effectiveness(t,species[r.mon.id].types)}。</p>)}</div></details>)}</div>
 {!rows.length&&<p className="empty">没有可推荐的持有成员</p>}
 <Details title="地下推荐依据"><p>仅从队伍/PC 中选最多 3 只，参考主题属性覆盖、防守风险、等级和阶级。地下出发会重置生命值和状态，因此不按当前 HP 为 0 排除成员。</p><p>未核验今日已出发次数、跨地区出战限制或糖果工厂占用；实际可派遣情况以游戏按钮为准。没有调用游戏模拟器，不显示伪造层数或收益。</p></Details></>;
}
