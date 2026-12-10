import {useMemo,useState} from 'react';
import type {RosterData} from '../types';
import {speciesName,speciesTypes} from '../core/species';
import {Details} from './Details';
import {Card} from './Card';
const locations={team:'当前队伍',pc:'PC 持有',pension:'培育屋',under:'地下探险'};
export function RosterPanel({data}:{data:RosterData|undefined}){
 const [query,setQuery]=useState(''),[where,setWhere]=useState('all'),[shiny,setShiny]=useState('all'),[sort,setSort]=useState('level'),[page,setPage]=useState(0);
 const rows=useMemo(()=>(data?.mons||[]).filter(m=>(speciesName(m.id)+' '+m.id+' '+speciesTypes(m.id)).includes(query)&&(where==='all'||m.location===where)&&(shiny==='all'||m.shiny===(shiny==='shiny'))).sort((a,b)=>sort==='level'?b.level-a.level||a.id-b.id:sort==='species'?a.id-b.id:(a.teamSlot??99)-(b.teamSlot??99)),[data,query,where,shiny,sort]);
 if(!data||data.status!=='ready')return <Card><h2>持有宝可梦数据不可用</h2><p>{data?.reason||'尚未读取持有列表'}。不会填充示例阵容。</p></Card>;
 const size=30,last=Math.max(0,Math.ceil(rows.length/size)-1),current=Math.min(page,last);
 return <><div className="stats-strip"><div><strong>{data.mons.length}</strong><span>实际持有宝可梦</span></div><div><strong>{data.mons.filter(m=>m.shiny).length}</strong><span>闪光个体</span></div></div>

 <div className="filters"><input aria-label="搜索持有宝可梦" placeholder="搜索名称、编号或属性…" value={query} onChange={e=>{setQuery(e.target.value);setPage(0);}}/><div><select aria-label="持有位置" value={where} onChange={e=>{setWhere(e.target.value);setPage(0);}}><option value="all">所有位置</option>{Object.entries(locations).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select><select aria-label="持有闪光筛选" value={shiny} onChange={e=>{setShiny(e.target.value);setPage(0);}}><option value="all">普通与闪光</option><option value="normal">普通</option><option value="shiny">闪光</option></select><select aria-label="持有排序" value={sort} onChange={e=>{setSort(e.target.value);setPage(0);}}><option value="level">等级降序</option><option value="species">物种编号</option><option value="team">出战顺序</option></select></div></div>
 <small className="muted">{rows.length} 个符合条件的持有个体</small>
 {rows.slice(current*size,(current+1)*size).map(m=><details className="result-card" key={m.uid}><summary className="row-title"><span className={`gem ${m.shiny?'shiny':''}`}>◇</span><div><h2>{speciesName(m.id)}</h2><small>#{m.id} · {speciesTypes(m.id)}</small></div><span className="badge">Lv.{m.level}</span></summary><div className="detail-body"><p>{m.shiny?'✦ 闪光':'普通'} · {locations[m.location]}{m.teamSlot!==null?` · 第 ${m.teamSlot} 位`:''} · 阶级 {m.rank}{m.egg?' · 孵化来源':''}</p>{m.location==='pension'||m.location==='under'?<p>当前不在可直接出战的 PC/队伍列表，须先在游戏中取回。</p>:null}</div></details>)}
 {!rows.length&&<Card><p>没有符合条件的持有个体。</p></Card>}
 {rows.length>size&&<div className="pagination"><button disabled={current===0} onClick={()=>setPage(current-1)}>上一页</button><small>{current+1} / {last+1}</small><button disabled={current===last} onClick={()=>setPage(current+1)}>下一页</button></div>}
 <Details title="数据与培养说明">{data.warnings.map(w=><p key={w}>{w}</p>)}<p>格式：{data.format==='compact'?'fmt=2 压缩存档':'普通存档'}。优先在智能推图中查看当前等级差距与属性覆盖；完整技能培养路线仍待验证。</p><p>属性来自当前资源的物种资料，不等同于实时战斗修正。未知物种显示编号，不猜测名称或属性。交易/寄售中的个体不计入本列表。</p></Details></>;
}
