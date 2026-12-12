import {useMemo,useState} from 'react';
import type {Save} from '../types';
import {species,speciesName,speciesTypes,typeNames} from '../core/species';
import {dexHas,locations,meta,regions} from '../core/collection';
import {wildScenario} from '../predictors/wild';
import {suggestTeam} from '../battle/matchups';
import {Card} from './Card';
import {Details} from './Details';
import {Icon} from './Icon';
const conditions:Record<string,string>={base:'常规',day:'白天',night:'夜晚',rain:'雨天',storm:'雷暴',sun:'晴天',snow:'雪天',fog:'雾天'};
function Places({id}:{id:number}){const list=locations[id]||[];const unique=[...new Map(list.map(x=>[x.place+'|'+x.condition,x])).values()];return <>{unique.length?unique.slice(0,8).map(x=><p key={x.place+x.condition}>{x.place} <span className="muted">{conditions[x.condition]||x.condition}</span></p>):<p>暂无已核对的地点记录。</p>}<small>这是公开遭遇表中的候选地点，仍受剧情、时间与天气影响；不代表当前已解锁或必定遇到。</small></>}
export function CollectionPanel({save,legends=false}:{save:Save;legends?:boolean}){
 const [q,setQ]=useState(''),[filter,setFilter]=useState('all'),[region,setRegion]=useState('all'),[page,setPage]=useState(0);
 const dex=save.insights?.status==='ready'?save.insights.dex:null;
 const pool=useMemo(()=>Object.entries(meta).filter(([id,m])=>Number(id)===m.base&&(!legends||m.legendary||m.mythical)).map(([id])=>+id),[legends]);
 const rows=pool.filter(id=>{const r=regions.find(r=>r.key===region);return (!r||id>=r.from&&id<=r.to)&&(speciesName(id)+id+speciesTypes(id)).includes(q)&&(filter==='all'||filter==='missing'&&!dexHas(dex,id)||filter==='shiny'&&dexHas(dex,id,true));});
 if(!dex)return <Card className="empty"><Icon name="book" size={36}/><h2>尚未读取图鉴</h2><p>{save.insights?.reason||'进入游戏后刷新，即可查看收集进度。'}</p></Card>;
 const have=pool.filter(id=>dexHas(dex,id)).length,shiny=pool.filter(id=>dexHas(dex,id,true)).length,current=Math.min(page,Math.max(0,Math.ceil(rows.length/24)-1));
 return <><div className="stats-strip"><div><strong>{have}<small> / {pool.length}</small></strong><span>{legends?'神兽与幻兽':'图鉴已收录'}</span></div><div><strong>{shiny}</strong><span>闪光收录</span></div></div><div className="collection-line"><i style={{width:`${have/pool.length*100}%`}}/></div>
 <div className="search-field"><Icon name="search"/><input aria-label="搜索图鉴" placeholder="搜索名称、编号或属性" value={q} onChange={e=>{setQ(e.target.value);setPage(0);}}/></div>
 <div className="filter-row"><select aria-label="图鉴范围" value={filter} onChange={e=>{setFilter(e.target.value);setPage(0);}}><option value="all">全部</option><option value="missing">未收录</option><option value="shiny">已有闪光</option></select><select aria-label="图鉴地区" value={region} onChange={e=>{setRegion(e.target.value);setPage(0);}}><option value="all">所有地区</option>{regions.map(r=><option key={r.key} value={r.key}>{r.name}</option>)}</select><span className="muted">{rows.length} 种</span></div>
 <div className="result-list">{rows.slice(current*24,current*24+24).map(id=><details className="result-card" key={id}><summary><span className={`mon-avatar type-${species[id]?.types[0]}`}>{String(id).padStart(3,'0')}</span><span className="result-name"><b>{speciesName(id)}</b><small>{speciesTypes(id)}</small></span><span className={`tag ${dexHas(dex,id)?'positive':''}`}>{dexHas(dex,id,true)?'✦ 闪光':dexHas(dex,id)?'已收录':'未收录'}</span></summary><div className="detail-body"><h3>获取地点</h3><Places id={id}/><p>当前仍持有 {save.roster?.mons.filter(m=>meta[m.id]?.base===id).length??0} 只。图鉴为历史收录，不等于仍持有。</p></div></details>)}</div>
 {!rows.length&&<p className="empty">没有符合筛选的宝可梦。</p>}
 {rows.length>24&&<div className="pagination"><button disabled={!current} onClick={()=>setPage(current-1)}>上一页</button><small>{current+1} / {Math.ceil(rows.length/24)}</small><button disabled={(current+1)*24>=rows.length} onClick={()=>setPage(current+1)}>下一页</button></div>}
 <Details title="收集统计说明"><p>按基础物种统计，普通形态合并，Mega 形态单独不替代基础收录。神兽页面包含 legendary 和 mythical 标记的物种。只统计已核对的 1–721 号。</p></Details></>;
}
export function WildPanel({save}:{save:Save}){
 const [region,setRegion]=useState('kanto');
 const normal=useMemo(()=>wildScenario(save,region,false),[save,region]),berry=useMemo(()=>wildScenario(save,region,true),[save,region]);
 return <><div className="section-head"><span>选择计划刷取的地区</span><select aria-label="闪光地区" value={region} onChange={e=>setRegion(e.target.value)}>{regions.map(r=><option key={r.key} value={r.key}>{r.name}</option>)}</select></div>
 <p className="inline-note"><Icon name="spark" size={16}/>固定条件推算，不包含特殊遭遇</p>
 {normal?<><div className="scenario-grid">{[{title:'不使用树果',r:normal},{title:'星桃果持续生效',r:berry!}].map(({title,r})=><Card key={title}><small>{title}</small><strong className="scenario-number">{r.remaining??'—'}</strong><p>次有效遭遇后</p><span className="tag">{r.rate===1/512?'1 / 512':r.rate===1/1024?'1 / 1024':'1 / 2048'}</span></Card>)}</div>{normal.remaining!==null&&normal.remaining<=5&&<p className="inline-note">✦ 无树果情景距下次闪光判定仅 {normal.remaining} 次有效遭遇</p>}<p className="muted">地区图鉴{normal.complete?'已集齐，享受 ×2 加成':'尚未集齐'}。树果方案需保持效果覆盖到目标遭遇。</p></>:<Card className="empty"><h2>暂不能推算</h2><p>缺少野外计数或图鉴记录，请刷新游戏存档。</p></Card>}
 {save.insights?.special&&<p className="inline-note">当前为特殊冒险；回到普通野外后刷新再使用本页。</p>}
 <Card><h2>怎么刷更合适</h2><p>优先选择已集齐地区图鉴的普通野外节点。目标宝可梦的候选地点可在图鉴中展开查看。</p><p>星桃果提升客户端闪光阈值，但不会锁定目标物种。切换地图不会重置野外计数。</p></Card>
 <Details title="计数与适用条件"><p>当前计数：{normal?.current??'未记录'}；无树果预计累计序号：{normal?.next??'—'}；树果方案累计序号：{berry?.next??'—'}。</p><p>按当前种子与 wildN，从下一个尚未消费的判定开始搜索。无 wildN 时按游戏规则回退 stats.battles。本页不声称自动识别你当前地图或实际树果有效期。</p><p>保持所选地区的收集加成及所选树果方案不变，才适用上述次数。游走神兽、活动、区域战斗等不消耗相同序列；群聚、伪装、特殊物种的最终捕获不由此页保证。中途回退遭遇、获得地区加成或改变效果后须刷新。</p><p>上限 200,000 次；无结果显示“—”，不是永远不会闪光。规则已核对公开实现并用合成输入对照，尚未完成真实账号实战验收。</p></Details></>;
}
export function BattlePanel({save,mode,verified=true}:{save:Save;mode:'story'|'team';verified?:boolean}){
 const [target,setTarget]=useState('');
 const stored=save.insights?.status==='ready'?save.insights.enemies:[];
 const enemies=target?[{id:+target,level:stored[0]?.level??(save.roster?.mons.find(m=>m.location==='team')?.level||1)}]:stored;
 const recommendations=useMemo(()=>suggestTeam(save.roster?.status==='ready'?save.roster.mons:[],enemies),[save.roster,enemies.map(e=>`${e.id}:${e.level}`).join(',')]);
 const low=save.roster?.mons.filter(m=>m.location==='team'&&enemies.length&&m.level<Math.max(...enemies.map(e=>e.level))-5)||[];
 return <><div className="inline-note"><Icon name="team" size={16}/>属性与等级参考，不代表模拟胜率</div>
 {!verified&&<p className="muted">根据实际持有成员与本地属性表推荐。游戏新版本的属性或组队限制若有变化，建议可能需要调整。</p>}
 <label className="field-label">{stored.length?'当前对手 / 手动对比':'选择对手'}<select aria-label="对手选择" value={target} onChange={e=>setTarget(e.target.value)}><option value="">{stored.length?'使用当前战斗阵容':'请选择宝可梦'}</option>{Object.keys(species).filter(id=>+id<=721).map(id=><option key={id} value={id}>{speciesName(+id)}</option>)}</select></label>
 {enemies.length?<Card><div className="section-head"><h2>{target?'手动对比':'当前对手'}</h2><span className="tag">{enemies.length} 只</span></div><div className="enemy-list">{enemies.map((e,i)=><div key={i}><b>{speciesName(e.id)}</b><span>{speciesTypes(e.id)}{` · Lv.${e.level}`}</span></div>)}</div>{target&&<small>手动对比等级取当前敌方或队伍首位；均缺失时用 Lv.1，仅作属性对比。</small>}</Card>:<Card className="empty"><Icon name="team" size={36}/><h2>先了解对手</h2><p>游戏进入战斗后刷新，或从上方选择一个对手。</p></Card>}
 {mode==='story'&&enemies.length>0&&<Card><h2>推图关注点</h2>{low.length?<p>等级偏低：{low.map(m=>speciesName(m.id)).join('、')}。先缩小与对手的等级差距。</p>:<p>优先检查属性覆盖与队伍状态，再决定是否继续练级。</p>}{save.roster?.mons.some(m=>m.location==='team'&&m.hp===0)&&<p>队伍有失去战斗能力的成员，请先恢复。</p>}<p>当前地点：{save.insights?.place||'未记录'}{save.insights?.chapter!==null&&save.insights?.chapter!==undefined?` · 第 ${save.insights.chapter+1} 章`:''}</p></Card>}
 {recommendations.length>0&&<><div className="section-head"><h2>{mode==='team'?'建议候选顺序':'可优先考虑'}</h2><span className="muted">仅你的持有成员</span></div><div className="result-list">{recommendations.map((r,i)=><details className="result-card" key={r.mon.uid}><summary><span className="order-badge">{i+1}</span><span className="result-name"><b>{speciesName(r.mon.id)}</b><small>{speciesTypes(r.mon.id)}</small></span><span className="tag">Lv.{r.mon.level}</span></summary><div className="detail-body">{r.matchups.map((m,j)=><p key={j}>对 {speciesName(m.enemy.id)}：本系属性潜在最高 ×{m.attack}；对方本系最高 ×{m.risk}；等级差 {m.gap>0?'+':''}{m.gap}。</p>)}<p>检查是否已解锁 {species[r.mon.id].types.map(t=>typeNames[t]).join(' / ')} 输出技能；本版未将物种属性当作已学技能。</p></div></details>)}</div></>}
 {enemies.length>0&&!recommendations.length&&<p className="empty">没有可解析的可出战成员，或对手物种尚未适配。</p>}
 <Details title="推荐依据与战斗模拟"><p>从实际持有的队伍/PC 中筛选，排除培育屋、探险及已知 HP 为 0 的个体。按潜在本系属性覆盖、防守风险和等级差排序；避免同基础物种重复，最多推荐一个 Mega 和一个神兽/幻兽。</p><p>这是可解释的启发式参考，尚未计算实际技能、命中、天气、状态、能力或关卡特殊限制。真实可出战条件仍以游戏为准。完整战斗模拟未验证，因此不显示胜率。</p></Details></>;
}
const itemNames:Record<string,string>={'poke-ball':'精灵球','great-ball':'超级球','ultra-ball':'高级球','master-ball':'大师球','belue-berry':'靛莓果','starf-berry':'星桃果','berry-oran':'橙橙果','berry-pecha':'桃桃果','berry-sitrus':'文柚果','exp-candy':'经验糖果','rare-candy':'神奇糖果','razz-berry':'蔓莓果','golden-razz-berry':'金色蔓莓果','pinap-berry':'凰梨果','lansat-berry':'兰萨果','rowap-berry':'嘉珍果','pomeg-berry':'榴石果'};
export function ResourcePanel({save}:{save:Save}){const a=save.insights;const [q,setQ]=useState('');if(a?.status!=='ready')return <Card className="empty"><h2>资源数据不可用</h2><p>{a?.reason||'请刷新存档'}</p></Card>;const rows=Object.entries(a.items||{}).filter(([k,n])=>n>0&&(itemNames[k]||k).includes(q)).sort((a,b)=>b[1]-a[1]);return <><div className="stats-strip"><div><strong>{a.money===null?'—':a.money.toLocaleString('zh-CN')}</strong><span>存档金币</span></div><div><strong>{a.items===null?'—':Object.values(a.items).filter(n=>n>0).length}</strong><span>持有物品种类</span></div></div><div className="search-field"><Icon name="search"/><input aria-label="搜索资源" placeholder="搜索物品" value={q} onChange={e=>setQ(e.target.value)}/></div><div className="result-list">{rows.map(([k,n])=><div className="resource-row" key={k}><span>{itemNames[k]||k}</span><b>{n.toLocaleString('zh-CN')}</b></div>)}</div>{!rows.length&&<p className="empty">{a.items===null?'存档未提供物品表':'没有符合条件的物品'}</p>}<Details title="资源使用参考"><p>靛莓果用于自然产蛋前排队；星桃果用于野外闪光倍率；橙橙果、桃桃果、文柚果推进产蛋进度。请结合当前目标选择，不自动消耗资源。</p><p>金币为存档 money 字段，跨地区钱包/托管金额不在此数值中。没有完整收入时间序列，本版不生成刷钱效率或收益曲线。</p></Details></>}
