import {describe,it,expect} from 'vitest';
import {decideAuto,readAutoState,type AutoGoal} from '../src/core/automation';
import {recommendUnderground} from '../src/battle/underground';
import {parseSave} from '../src/adapters/save';
import account from './fixtures/account-020.json';
const raw=()=>({...structuredClone(account),adv:{chapter:1,unlocked:20,node:0,nodes:[{}]},roam:{caught:[],at:{243:{ch:0,until:20000}}}});
const goal:AutoGoal={kind:'roam',id:243,chapter:null};
describe('自动任务状态机',()=>{
 it('跟随有效位置切图',()=>expect(decideAuto(readAutoState(JSON.stringify(raw())),goal,1000)).toMatchObject({kind:'navigate',chapter:0}));
 it('固定地图优先于游走位置',()=>expect(decideAuto(readAutoState(JSON.stringify(raw())),{...goal,chapter:2},1000)).toMatchObject({chapter:2}));
 it('过期位置不盲目点击',()=>expect(decideAuto(readAutoState(JSON.stringify(raw())),goal,30000).kind).toBe('wait'));
 it('抓到后结束，哪怕仍有奖励弹窗',()=>{const s=readAutoState(JSON.stringify(raw()));s.caught=[243];s.pending=true;expect(decideAuto(s,goal,1000).kind).toBe('done');});
 it('锁定地图暂停',()=>{const s=readAutoState(JSON.stringify(raw()));s.unlocked=0;expect(decideAuto(s,{...goal,chapter:20},1000).kind).toBe('pause');});
 it('地图结束重新进入',()=>{const s=readAutoState(JSON.stringify(raw()));s.chapter=0;s.node=1;expect(decideAuto(s,goal,1000)).toMatchObject({kind:'navigate',restart:true});});
 it('地图内交给原生战斗，不点投球按钮',()=>{const s=readAutoState(JSON.stringify(raw()));s.chapter=0;expect(decideAuto(s,goal,1000).kind).toBe('adventure');});
 it.each(['pending','special'] as const)('%s 状态停止',k=>{const s=readAutoState(JSON.stringify(raw()));s[k]=true;expect(decideAuto(s,goal,1000).kind).toBe('pause');});
 it('已使用进化石计入结束条件',()=>{const s=readAutoState(JSON.stringify({...raw(),mega:{g:{slowbronite:[0,1]}}}));expect(decideAuto(s,{kind:'stone',key:'slowbronite',chapter:0,variant:'normal'},1000).kind).toBe('done');});
 it('普通版不冒充闪光目标完成',()=>{const s=readAutoState(JSON.stringify({...raw(),mega:{g:{houndoominite:[1,0]}}}));expect(decideAuto(s,{kind:'stone',key:'houndoominite',chapter:1,variant:'shiny'},1000).kind).toBe('adventure');});
 it('不提供路卡利欧无普通掉落的无限任务',()=>expect(decideAuto(readAutoState(JSON.stringify(raw())),{kind:'stone',key:'lucarionite',chapter:0,variant:'normal'},1000).kind).toBe('pause'));
 it('不依赖精灵球库存',()=>{const r=raw() as Record<string,unknown>;delete r.items;expect(readAutoState(JSON.stringify(r))).not.toHaveProperty('masterBalls');});
 it.each([null,'{}','broken'])('缺失存档拒绝 %s',raw=>expect(()=>readAutoState(raw)).toThrow());
 it('不会将原始存档透传或改写',()=>{const r={...raw(),token:'private'},before=JSON.stringify(r),s=readAutoState(before);expect(JSON.stringify(s)).not.toContain('private');expect(JSON.stringify(r)).toBe(before);});
});
describe('地下通道推荐',()=>{
 it('仅实际持有队伍/PC，最多三位',()=>{const mons=parseSave(JSON.stringify(account)).roster!.mons,rows=recommendUnderground(mons,['water','grass','electric']);expect(rows.length).toBeLessThanOrEqual(3);for(const r of rows)expect(['pc','team']).toContain(r.mon.location);});
 it('地下出发重置 HP，不排除暂时倒下的实际成员',()=>{const m=parseSave(JSON.stringify(account)).roster!.mons.find(m=>m.location==='team')!;expect(recommendUnderground([{...m,hp:0}],['water'])).toHaveLength(1);});
 it('未知主题无伪造推荐',()=>expect(recommendUnderground([],[])).toEqual([]));
});
