import {useMemo} from 'react';
import type {Snapshot} from '../types';
import {Card} from './Card';
import {Details} from './Details';
import {berryScenarios,evaluateEgg} from '../predictors/eggs';
import {speciesName} from '../core/species';
const sources={'server-saved':'存档已有服务器判定','explicit':'存档显式结果','legacy-local':'旧蛋本地规则已核对','server-pending':'等待服务器判定','unverified':'算法待验证'};
export function EggPanel({snapshot,rulesEnabled=true}:{snapshot:Snapshot;rulesEnabled?:boolean}){
 const b=snapshot.save.breeding;
 const results=useMemo(()=>rulesEnabled&&b?.status==='ready'?b.eggs.map(e=>evaluateEgg(e,snapshot.save.trainer)):[],[b,snapshot.save.trainer,rulesEnabled]);
 if(!b||b.status!=='ready')return <Card><h2>培育屋数据不可用</h2><p>{b?.reason||'存档没有培育屋字段'}</p></Card>;
 if(!rulesEnabled)return <><Card><h2>培育屋存档数据</h2><p>累计已孵化：{b.hatched??'—'} · 正在孵化：{b.eggs.length}</p><p>已生成：{b.laid??'—'} · 树果库存：{b.berryStock??'—'}</p></Card>{b.eggs.map((egg,i)=><Card key={egg.uid??i}><h2>{speciesName(egg.id)}</h2><p>存档标记：{egg.so!==undefined?`服务器结果 ${egg.so}`:egg.shiny!==undefined?`shiny=${egg.shiny}`:'尚无结果'}</p><small>未知版本不解释标记含义，也不计算未来闪光。</small></Card>)}</>;
 return <><div className="stats-strip"><div><strong>{b.hatched??'—'}</strong><span>累计已孵化</span></div><div><strong>{results.length}</strong><span>正在孵化</span></div></div>
 <p className="inline-note">在线新蛋等待服务器判定，无法预知下一次闪光。</p>
 <div className="result-list">{results.map((r,i)=><details className="result-card" key={r.egg.uid??i}><summary><span className={'gem '+(r.shiny?'shiny':'')}>◇</span><span className="result-name"><b>{speciesName(r.egg.id)}</b><small className="result-source">{sources[r.source]}</small></span><span className="tag">{r.shiny===null?'未确定':r.shiny?'✦ 闪光':'普通'}</span></summary><div className="detail-body"><p>生成索引：{r.egg.k??'旧蛋'} · 计划孵化：{r.egg.hatchAt?new Date(r.egg.hatchAt).toLocaleString('zh-CN'):'未记录'}</p><p>亲代标记：{r.egg.sp??0} · 树果标记：{r.egg.bx?'有':'无'}。</p><p>已有服务器结果优先于显式闪光标记；带 k 且无结果的蛋不作本地预测。旧蛋按 uid / laidAt 的本地规则计算。</p></div></details>)}</div>
 {!results.length&&<Card className="empty"><h2>目前没有正在孵化的蛋</h2></Card>}
 {results.some(r=>r.shiny&&r.egg.hatchAt!==undefined&&r.egg.hatchAt-snapshot.readAt<=300000)&&<p className="inline-note">✦ 已确定的闪光蛋临近或已到计划孵化时间</p>}
 <Card><h2>树果使用</h2><p>靛莓果库存 <b>{b.berryStock??'—'}</b> · 已排队 <b>{b.queuedBerries} / 4</b></p><p>自然产蛋前加入队列；每颗消耗一份，生成后再添加不会改变已有蛋。</p></Card>
 <Details title="亲代与树果方案"><p>{b.parents.map(m=>speciesName(m.id)+(m.shiny?'（闪光）':'')).join('、')||'培育屋暂无成员'}</p><table><thead><tr><th>客户端规则</th><th>闪光阈值</th></tr></thead><tbody>{berryScenarios.map(s=><tr key={s.label}><td>{s.label}</td><td>{Number((s.rate*100).toFixed(5))}%</td></tr>)}</tbody></table><p>以上不是在线开蛋保证；四份排队不叠加为四倍。混合亲代不能统一按闪光亲代计算。</p><p>橙橙果 / 桃桃果 / 文柚果分别推进产蛋进度 5 / 15 / 30 分钟。</p></Details>
 <Details title="产蛋计数与历史"><p>已生成：{b.laid??'—'}；待生成赠送蛋：{b.waitingGifts}。计数来源：{b.laidSource}。</p><p>保存时进度：{b.progressMs===null?'—':Math.floor(b.progressMs/60000)} / {b.goalMs===null?'—':Math.floor(b.goalMs/60000)} 分钟。</p><p>仍持有的孵化个体：{snapshot.save.roster?.mons.filter(m=>m.egg).length??'—'}。存档无完整孵化日志，不据此推算历史闪光率。</p></Details></>;
}
