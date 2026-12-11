import {describe,it,expect} from 'vitest';
import {parseSave} from '../src/adapters/save';
import {projectBreeding,projectEgg} from '../src/adapters/breeding';
import {projectRoster,compactMon} from '../src/adapters/roster';
import {evaluateEgg,clientEggRate,berryScenarios} from '../src/predictors/eggs';
import {speciesName,speciesTypes} from '../src/core/species';
import oracle from './fixtures/egg-oracle-051.json';
import account from './fixtures/account-020.json';
import packed from './fixtures/account-020-compact.json';
import decoded from './fixtures/account-020-decoded.json';
const trainer=account.trainer;
describe('当前官网孵化函数对照',()=>{
 it.each(oracle.vectors.map((v,i)=>({v,i})))('client rate / hatch precedence / online block $i',({v})=>{
  const egg=projectEgg(v.egg),r=evaluateEgg(egg,v.trainer);
  expect(r.rate).toBe(v.expected.rate);
  if(v.expected.blocked){expect(r.source).toBe('server-pending');expect(r.shiny).toBeNull();}
  else {expect(r.shiny).toBe(v.expected.actual);expect(r.source).not.toBe('server-pending');}
 });
 it('服务器保存结果优先于相反 shiny 标记',()=>expect(evaluateEgg({id:1,k:2,so:0,shiny:true},trainer)).toMatchObject({shiny:false,source:'server-saved'}));
 it('旧蛋种子无 trainer 依赖，只有 laidAt 时可验证',()=>{const e={id:25,laidAt:1700000000000};expect(evaluateEgg(e,trainer)).toMatchObject({source:'legacy-local'});expect(evaluateEgg(e,trainer).shiny).toBe(evaluateEgg(e,{id:99,since:20}).shiny);});
 it('没有种子的旧蛋不编造结果',()=>expect(evaluateEgg({id:25},trainer)).toMatchObject({source:'unverified',shiny:null}));
 it('所有有 k 的未判定蛋一律不显示本地结果',()=>{for(let k=0;k<1000;k++)expect(evaluateEgg({id:1,k,sp:2,bx:true},trainer).shiny).toBeNull();});
 it('倍数只作用于单颗标记，旧/新亲代不同',()=>{expect(clientEggRate({sp:0,bx:true})).toBe(1/256);expect(clientEggRate({sp:2,bx:true})).toBe(1/8);expect(clientEggRate({sp:1,bx:true})).toBe(.2);expect(berryScenarios).toHaveLength(6);});
});
describe('孵蛋存档边界',()=>{
 it('读取实际字段，不携带亲代谱系或签名',()=>{const s=parseSave(JSON.stringify(account));expect(s.breeding).toMatchObject({status:'ready',laid:20,laidSource:'stored',hatched:16,queuedBerries:2,berryStock:3,waitingGifts:1});const egg=projectEgg({...account.pension.eggs[0],sig:'private',sg:3,pa:{anything:'private'}});expect(egg).not.toHaveProperty('sig');expect(egg).not.toHaveProperty('pa');});
 it('旧存档 laid 按 hatched + eggs.length 回退，不包括待生成赠送蛋',()=>{const s=structuredClone(account) as Record<string,any>;delete s.pension.laid;expect(projectBreeding(s)).toMatchObject({laid:20,laidSource:'fallback'});});
 it('未知孵化数不能伪造 fallback',()=>{const s=structuredClone(account) as Record<string,any>;delete s.pension.laid;delete s.stats.hatched;expect(projectBreeding(s)).toMatchObject({status:'ready',laid:null,laidSource:'unknown',hatched:null});});
 it.each([-1,Infinity,NaN,'20',null])('拒绝异常 laid %s',(n)=>{const s=structuredClone(account) as Record<string,any>;s.pension.laid=n;expect(projectBreeding(s).status).toBe('unavailable');});
 it.each([{so:2},{so:'1'},{sp:3},{bx:4},{k:-1},{shiny:'false'},{hatchAt:-1}])('拒绝异常蛋标记 %s',extra=>expect(()=>projectEgg({id:1,...extra})).toThrow());
 it('已生成索引不能越过 laid',()=>{const s=structuredClone(account);s.pension.laid=1;expect(projectBreeding(s).status).toBe('unavailable');});
 it('重复蛋不能当多个个体',()=>{const s=structuredClone(account);s.pension.eggs.push(s.pension.eggs[0]);expect(projectBreeding(s).status).toBe('unavailable');});
 it('不兼容培育屋不阻断 Mega 或展示空列表',()=>{const s=parseSave(JSON.stringify({...account,pension:{eggs:'broken'}}));expect(s.mega.r).toEqual({});expect(s.breeding?.status).toBe('unavailable');});
 it('不修改输入',()=>{const s=structuredClone(account),before=JSON.stringify(s);projectBreeding(s);projectRoster(s);expect(JSON.stringify(s)).toBe(before);});
 it('无产蛋亲代时 eggGoal=0 合法，历史比例缩放进度允许小数',()=>{const s=structuredClone(account);s.pension.eggGoal=0;s.pension.egg=.5;expect(projectBreeding(s)).toMatchObject({status:'ready',goalMs:0,progressMs:.5});});
 it('超出 JavaScript 日期范围不能伪造孵化时间',()=>expect(()=>projectEgg({id:1,hatchAt:8640000000000001})).toThrow());
});
describe('真实持有数据适配',()=>{
 it('普通与官网 SaveWire 压缩/解压 fixture 投影一致',()=>{expect(projectRoster(packed)).toEqual({...projectRoster(decoded),format:'compact'});expect(projectRoster(decoded)).toEqual(projectRoster(account));expect(projectBreeding(packed)).toEqual(projectBreeding(account));});
 it('队伍、PC、培育屋、地下四种来源；交易排除',()=>{const r=projectRoster(account);expect(r.status).toBe('ready');expect(r.mons).toHaveLength(6);expect(r.mons.find(m=>m.id===6)).toMatchObject({location:'team',teamSlot:1,shiny:true,level:64,egg:true});expect(r.mons.find(m=>m.id===448)?.location).toBe('under');expect(r.mons.some(m=>m.id===150)).toBe(false);expect(r.warnings).toHaveLength(1);});
 it('缺失/未知压缩结构不误报 0 持有',()=>{expect(projectRoster({}).status).toBe('unavailable');expect(projectRoster({...account,fmt:3}).status).toBe('unavailable');expect(projectRoster({...account,fmt:2,mz:{m:'broken'}}).status).toBe('unavailable');});
 it('slot 7 同官网规则覆盖基础字段，仅投影必要字段',()=>{const m=compactMon(['uid',1,3,0,0,0,0,{id:25,shiny:true,private:'never',sig:'no'}]);expect(m).toMatchObject({id:25,shiny:true});expect(m).not.toHaveProperty('private');expect(m).not.toHaveProperty('sig');});
 it('重复 uid 拒绝持有统计',()=>{const s=structuredClone(account);s.mons.push(s.mons[0]);expect(projectRoster(s).status).toBe('unavailable');});
 it('不补造缺失出战 uid',()=>{const s={...account,team:['not-owned']};const r=projectRoster(s);expect(r.status).toBe('ready');expect(r.mons.every(m=>m.location!=='team')).toBe(true);expect(r.warnings.some(w=>w.includes('未补造'))).toBe(true);});
 it('只有白名单字段离开内容脚本',()=>{const s=parseSave(JSON.stringify({...account,token:'secret',pension:{...account.pension,secret:'never'},mons:[{...account.mons[0],ot:'someone',sig:'secret'}]}));expect(JSON.stringify(s)).not.toContain('secret');expect(JSON.stringify(s)).not.toContain('someone');});
 it('事实名称/属性与未知物种退化显示',()=>{expect(speciesName(1)).toBe('妙蛙种子');expect(speciesTypes(70061)).toBe('火 / 龙');expect(speciesName(999999)).toContain('#999999');expect(speciesTypes(999999)).toBe('属性未适配');});
});
