import {capabilities} from '../adapters/compatibility';
import {AddonPanel} from '../components/AddonPanel';
import React,{useEffect,useMemo,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Icon} from '../components/Icon';
import {Details} from '../components/Details';
import {WildPanel,BattlePanel,CollectionPanel,ResourcePanel} from '../components/FeaturePanels';
import {Card} from '../components/Card';
import {ASSET,BUILD} from '../adapters/save';
import {zhCN} from '../locales/zh-CN';
import type {Prediction,Snapshot} from '../types';
import './style.css';
import {EggPanel} from '../components/EggPanel';
import {RosterPanel} from '../components/RosterPanel';
const channels={chapter:'章节团战',wild:'野外特殊掉落',spot:'隐藏 Spot'};
const units={chapter:'场团战胜利',wild:'次有效战斗',spot:'次有效 Spot 判定'};
function App(){
 const [page,setPage]=useState(0),[snapshot,setSnapshot]=useState<Snapshot|null>(null),[rows,setRows]=useState<Prediction[]>([]),[error,setError]=useState(''),[busy,setBusy]=useState(false),[auto,setAuto]=useState(false),[query,setQuery]=useState(''),[filter,setFilter]=useState('all'),[channel,setChannel]=useState('all'),[sort,setSort]=useState('remaining'),[theme,setTheme]=useState(()=>localStorage.getItem('theme')||'light');
 const [allowEstimates,setAllowEstimates]=useState(false);
 const calculation=useRef(0),generation=useRef(0),lock=useRef(false),worker=useRef<Worker|null>(null),sourceTab=useRef<number|null>(null);
 useEffect(()=>{document.documentElement.dataset.theme=theme;localStorage.setItem('theme',theme);},[theme]);
 useEffect(()=>{worker.current=new Worker(new URL('../predictors/worker.ts',import.meta.url),{type:'module'});worker.current.onmessage=e=>{if(e.data.id!==calculation.current)return;setRows(e.data.rows||[]);setError(e.data.error||'');setBusy(false);};worker.current.onerror=()=>{setBusy(false);setError('计算线程异常，请关闭侧边栏后重试。');};return()=>worker.current?.terminate();},[]);
 async function refresh(){
  if(lock.current)return;lock.current=true;const id=++generation.current;setBusy(true);setError('');setSnapshot(null);setRows([]);
  try{
   if(!globalThis.chrome?.tabs)throw new Error('未连接 Chrome 扩展环境。请加载 dist 并打开游戏官网。');
   const [tab]=await chrome.tabs.query({active:true,currentWindow:true});
   if(!tab?.id||!tab.url?.startsWith('https://pokecatch-online.app/'))throw new Error('未连接：请切换到 pokecatch-online.app 游戏标签页，再刷新。');
   sourceTab.current=tab.id;
   const response=await chrome.tabs.sendMessage(tab.id,{type:'POKECATCH_READ'});
   if(id!==generation.current)return;
   if(!response?.ok)throw new Error(response?.error||'读取失败，请刷新游戏页面后重试。');
   const s=response.snapshot as Snapshot;setSnapshot(s);
   setBusy(false);
  }catch(e){if(id===generation.current){setError(e instanceof Error?e.message:'读取失败');setBusy(false);}}finally{lock.current=false;}
 }
 useEffect(()=>{void refresh();const clear=()=>{generation.current++;setRows([]);setSnapshot(null);setBusy(false);setError('标签页已变化，请刷新以读取当前账号。');};const update=(tabId:number,info:{status?:string;url?:string})=>{if(tabId===sourceTab.current&&(info.status==='loading'||info.url))clear();};globalThis.chrome?.tabs?.onActivated?.addListener(clear);globalThis.chrome?.tabs?.onUpdated?.addListener(update);return()=>{globalThis.chrome?.tabs?.onActivated?.removeListener(clear);globalThis.chrome?.tabs?.onUpdated?.removeListener(update);};},[]);
 useEffect(()=>{if(!auto||page===11)return;const timer=setInterval(()=>void refresh(),15000);return()=>clearInterval(timer);},[auto,page]);
 useEffect(()=>{const id=++calculation.current;setRows([]);if(snapshot&&capabilities(snapshot.asset,allowEstimates).predict){setBusy(true);worker.current?.postMessage({id,save:{trainer:snapshot.save.trainer,mega:snapshot.save.mega}});}else setBusy(false);},[snapshot,allowEstimates]);
 useEffect(()=>{setAllowEstimates(false);},[snapshot?.asset]);
 const visible=useMemo(()=>rows.filter(r=>(r.name+r.key+r.where).toLowerCase().includes(query.toLowerCase())&&(channel==='all'||r.channel===channel)&&(filter==='all'||filter==='normal'&&!r.shiny||filter==='shiny'&&r.shiny||filter==='missing'&&r.status!=='owned'&&r.status!=='impossible')).sort((a,b)=>sort==='name'?a.name.localeCompare(b.name,'zh-CN'):(a.status==='future'?a.remaining!:Infinity)-(b.status==='future'?b.remaining!:Infinity)),[rows,query,filter,channel,sort]);
 const total=rows.filter(r=>r.status!=='impossible').length,have=rows.filter(r=>r.status==='owned').length,near=rows.filter(r=>r.status==='future'&&r.remaining!<=5),valid=!!snapshot,caps=capabilities(snapshot?.asset??null,allowEstimates);

 const groups=[{label:'总览',icon:'home',pages:[0]},{label:'预测',icon:'gem',pages:[1,2,3]},{label:'队伍',icon:'team',pages:[4,5,6]},{label:'收集',icon:'book',pages:[7,8]},{label:'工具',icon:'tool',pages:[9,11,10]}];
 const group=groups.find(g=>g.pages.includes(page))!;
 const move=(n:number)=>{setPage(n);window.scrollTo(0,0);};
 const megaRow=(r:Prediction)=><details className="result-card mega-result" key={r.key+String(r.shiny)}><summary><span className={'gem '+(r.shiny?'shiny':'')}>◇</span><span className="result-name"><b>{r.name.replace('进化石','')}</b><small>{r.shiny?'✦ 闪光':'普通'} · {r.where}</small></span><span className="remaining"><b>{r.status==='future'?r.remaining:r.status==='owned'?'已拥有':r.status==='pending'?'待领取':r.status==='impossible'?'无普通版':'—'}</b><small>{r.status==='future'?units[r.channel]:channels[r.channel]}</small></span></summary><div className="detail-body"><dl><div><dt>当前有效计数</dt><dd>{r.current}</dd></div><div><dt>预计累计序号</dt><dd>{r.next??'—'}</dd></div></dl><p>获取地点：{r.where}</p><p>{r.condition}</p><p>{r.via}</p><small>计数器：{r.counter}。累计序号、剩余有效次数和普通战斗次数不同。{r.counter==='charizardite'?'X / Y 共用计数器。':''}{r.status==='not-found'?'未来 200,000 次内未找到。':''}</small></div></details>;
 return <><header><div className="brand"><span className="brand-icon"><Icon name="gem" size={24}/></span><b>PokéCatch <em>PRO</em></b></div><div className="header-actions"><button className="icon-button" aria-label="切换主题" onClick={()=>setTheme(theme==='dark'?'light':'dark')}><Icon name={theme==='dark'?'sun':'moon'}/></button><button className="icon-button" aria-label="刷新" disabled={busy} onClick={()=>void refresh()}><Icon name="refresh"/></button></div></header>
 <main><div className="connection"><span className={valid?'dot online':'dot'}/>{busy?'读取中…':valid?'已连接':snapshot?'数据可读':'未连接'}<span>{snapshot?new Date(snapshot.readAt).toLocaleTimeString('zh-CN'):'本地计算'}</span></div><div className="heading"><h1>{zhCN.nav[page]}</h1>{page===0&&<span className="tag">训练家工作台</span>}</div>
 {group.pages.length>1&&<nav className="tabs" aria-label="功能导航">{group.pages.map(n=><button key={n} aria-current={page===n?'page':undefined} className={page===n?'active':''} onClick={()=>move(n)}>{zhCN.nav[n]}</button>)}</nav>}
 {error&&<div role="alert" className="notice">{error.includes('Receiving end')?'请刷新游戏官网后重试。':error}</div>}
 {snapshot&&!caps.verified&&<Card><p role="status">兼容模式：存档数据可读，当前游戏规则尚未验证。</p><label className="setting">按上次规则估算<input type="checkbox" checked={allowEstimates} onChange={e=>setAllowEstimates(e.target.checked)}/></label><small>估算可能与新版不符；自动操作暂停。图鉴地点与属性资料来自上次核验版本。</small></Card>}
 {snapshot&&caps.mode==='estimate'&&<p role="alert" className="notice">旧规则估算 · 非当前版本已验证预测</p>}
 {page===0&&<><Card className="hero"><div><span className="eyebrow">MEGA COLLECTION</span><h2>下一颗，近在眼前</h2><p>{valid&&caps.predict?'已收集 '+have+' / '+total+' 个可预测版本':valid?'存档已连接 · 预测规则待验证':'连接游戏，查看你的收集进度'}</p><button onClick={()=>move(1)}>查看掉落 <Icon name="arrow" size={16}/></button></div><div className="progress-ring"><b>{total?Math.round(have/total*100):'—'}<small>%</small></b></div></Card>
 <div className="quick-grid"><button onClick={()=>move(2)}><Icon name="egg"/><strong>{valid?snapshot?.save.breeding?.eggs.length??'—':'—'}</strong><span>正在孵化</span></button><button onClick={()=>move(6)}><Icon name="team"/><strong>{valid?snapshot?.save.roster?.mons.length??'—':'—'}</strong><span>持有宝可梦</span></button></div>
 <div className="section-head"><h2>最近的掉落</h2><button className="text-button" onClick={()=>move(1)}>查看全部 →</button></div><p className="muted">按满足获取条件的有效次数计算</p><div className="result-list">{rows.filter(r=>r.status==='future').sort((a,b)=>a.remaining!-b.remaining!).slice(0,3).map(megaRow)}</div>{!valid&&<Card className="empty"><Icon name="gem" size={36}/><h2>你的冒险，从这里连接</h2><p>打开游戏官网并进入存档，再点击右上角刷新。</p></Card>}
 {near.length>0&&<div className="inline-note"><Icon name="spark" size={16}/>{near.length} 项掉落已进入 5 次有效判定内</div>}</>}
 {page===1&&<><div className="stats-strip"><div><strong>{have}<small> / {total||'—'}</small></strong><span>可预测版本已拥有</span></div><div><strong>{near.length}</strong><span>临近掉落</span></div></div><div className="search-field"><Icon name="search"/><input aria-label="搜索 Mega 石" placeholder="搜索宝可梦或地点" value={query} onChange={e=>setQuery(e.target.value)}/></div><div className="filter-row"><select aria-label="版本筛选" value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">全部版本</option><option value="normal">普通</option><option value="shiny">闪光</option><option value="missing">未拥有</option></select><select aria-label="渠道筛选" value={channel} onChange={e=>setChannel(e.target.value)}><option value="all">全部渠道</option>{Object.entries(channels).map(([k,n])=><option key={k} value={k}>{n}</option>)}</select><select aria-label="排序" value={sort} onChange={e=>setSort(e.target.value)}><option value="remaining">最近掉落</option><option value="name">名称排序</option></select></div><p className="muted">仅计满足条件的有效判定 · {visible.length} 项</p><div className="result-list">{visible.map(megaRow)}</div>{!visible.length&&<Card className="empty"><h2>{valid?(caps.predict?'暂无匹配结果':'算法待验证；可开启旧规则估算'):'等待连接游戏'}</h2></Card>}<Details title="预测范围与规则"><p>覆盖 32 种石头、63 个可掉落版本。Spot 受冷却和待领取状态影响，路卡利欧本渠道固定闪光。展开单项查看条件。</p><p>已核对设置中列出的版本；其他版本只提供显式开启的旧规则估算。尚未经过真实账号实战验收。</p></Details></>}
 {((page>=2&&page<=9)||page===11)&&!valid&&<Card className="empty"><h2>等待兼容的游戏存档</h2><p>进入游戏官网后点击刷新。</p></Card>}
 {valid&&snapshot&&<>{page===11&&(caps.automate?<AddonPanel snapshot={snapshot}/>:<Card><h2>自动操作等待版本验证</h2><p>基础数据仍可使用；旧规则估算开关不会启用自动操作。</p></Card>)}{page===2&&<EggPanel snapshot={snapshot} rulesEnabled={caps.predict}/>} {page===3&&(caps.predict?<WildPanel save={snapshot.save}/>:<Card><h2>野外规则待验证</h2><p>存档遭遇计数：{snapshot.save.insights?.wildN??'—'}</p></Card>)} {(page===4||page===5)&&(caps.predict?<BattlePanel key={page} save={snapshot.save} mode={page===4?'story':'team'}/>:<Card><h2>配队规则待验证</h2><p>仍可在宝可梦培养中查看实际持有成员。</p></Card>)} {page===6&&<RosterPanel data={snapshot.save.roster}/>} {(page===7||page===8)&&<CollectionPanel key={page} save={snapshot.save} legends={page===8}/>} {page===9&&<ResourcePanel save={snapshot.save}/>}</>}
 {page===10&&<><Card><h2>偏好设置</h2><label className="setting">自动刷新 · 每 15 秒<input type="checkbox" checked={auto} onChange={e=>setAuto(e.target.checked)}/></label><label className="setting">外观<select value={theme} onChange={e=>setTheme(e.target.value)}><option value="light">浅色</option><option value="dark">深色</option></select></label></Card><Details title="兼容性与功能状态"><p>PokéCatch Pro 0.5.1 · 简体中文</p><p>已验证规则：{ASSET} / {BUILD}。当前资源：{snapshot?.asset||'未识别'}。其他版本按存档结构读取，估算需手动开启。</p><p>Mega：已核对；野外：固定条件推算；在线孵蛋未来闪光：算法待验证；配队：属性与等级参考。完整技能战斗模拟、最优练级路线与收益历史尚未实现。</p></Details><Details title="隐私与关于"><p>仅在本地读取游戏存档必要字段，不上传、不直接改写存档；仅附加助手显式开启时点击游戏按钮。仅保存主题偏好。</p><p>官网未找到明确允许第三方预测工具的规则，不代表官方认可。与 Pokémon、Nintendo、Game Freak 和 PokéCatch 官方无隶属关系。</p></Details></>}
 <footer>PokéCatch Pro · 非官方游戏助手</footer></main><nav className="dock" aria-label="主导航">{groups.map(g=><button key={g.label} aria-label={g.label} aria-current={g===group?'page':undefined} className={g===group?'active':''} onClick={()=>move(g.pages[0])}><Icon name={g.icon}/><span>{g.label}</span></button>)}</nav></>;
}
createRoot(document.getElementById('root')!).render(<App/>);
