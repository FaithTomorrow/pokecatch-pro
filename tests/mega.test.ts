import {describe,it,expect} from 'vitest';
import {parseSave,compatible} from '../src/adapters/save';
import {hash} from '../src/core/hash';
import {entries,predict} from '../src/predictors/mega';
import cases from './fixtures/original-vectors.json';
import hashes from './fixtures/hash-vectors.json';
import current from './fixtures/current-vectors-040.json';
describe('存档边界',()=>{
 it.each([null,'','nope','{}','{"trainer":{"id":1}}','{"trainer":{"id":1,"since":2},"mega":{"r":{"x":-1}}}'])('rejects missing/corrupt input %s',raw=>expect(()=>parseSave(raw)).toThrow());
 it('支持直接、state、data 与双编码存档',()=>{for(const x of [cases[0].save,{state:cases[0].save},{data:cases[0].save},JSON.stringify(cases[0].save)])expect(parseSave(JSON.stringify(x)).trainer.id).toBe('synthetic-0');});
 it('只返回必要字段',()=>expect(parseSave(JSON.stringify({...cases[0].save,secret:'never',mons:[{}]}))).not.toHaveProperty('secret'));
 it('拒绝异常持有数据',()=>expect(()=>parseSave(JSON.stringify({...cases[0].save,mega:{g:{x:[-1,0]}}}))).toThrow());
 it('拒绝未知版本',()=>{expect(compatible('app.4a1547283b.js')).toBe(true);expect(compatible('app.04653a29e3.js')).toBe(false);expect(compatible('app.future.js')).toBe(false);expect(compatible(null)).toBe(false);});
});
describe('原 TXT 冻结对照',()=>{
 it.each(hashes)('Hash $input',({input,value})=>expect(hash(input)).toBe(value));
 it.each(cases.map((c,i)=>({c,i})))('全部渠道/普通闪光/共享计数器，合成账号 $i',({c})=>{
  const rows=predict(parseSave(JSON.stringify(c.save)),'txt');
  for(const row of rows){
   const original=[...c.result.chapterRows,...c.result.wildRows,...c.result.spotRows].find(r=>r.Mega石===row.name)!;
   const value=row.shiny?original.闪光版:original.普通版;
   const remaining=row.shiny?original.闪光还需:original.普通还需;
   if(value==='已拥有')expect(row.status).toBe('owned');
   else if(value==='固定闪光，无普通版')expect(row.status).toBe('impossible');
   else {expect(row.next).toBe(Number(value.match(/第 (\d+)/)?.[1]));expect(row.remaining).toBe(Number(remaining.match(/还要 (\d+)/)?.[1]));expect(row.next!-row.current).toBe(row.remaining);}
  }
 });
});
describe('当前版本规则',()=>{
 it.each(current.map((c,i)=>({c,i})))('与官网野外/Spot函数实际执行的合成对照一致 $i',({c})=>{const rows=predict(parseSave(JSON.stringify(c.save)));for(const event of c.events){const row=rows.find(r=>r.key===event.key&&r.shiny===event.shiny)!;expect(row.status).toBe('future');expect(row.next).toBe(event.next);}});
 it('当前掉率独立于 TXT',()=>{const get=(k:string)=>entries('current').find(e=>e.key===k)!.rate;expect(get('slowbronite')).toBe(.03);expect(get('pinsirite')).toBe(.03);expect(get('houndoominite')).toBe(.015);expect(get('mawilite')).toBe(.03);});
 it('路卡利欧固定闪光必掉；无普通团战掉落',()=>{const rows=predict(parseSave(JSON.stringify(cases[0].save)));expect(rows.find(r=>r.key==='lucarionite'&&r.shiny)?.remaining).toBe(1);expect(rows.find(r=>r.key==='lucarionite'&&!r.shiny)?.status).toBe('impossible');});
 it('X/Y 共用当前计数器，获取事件不冲突',()=>{const rows=predict(parseSave(JSON.stringify(cases[1].save))).filter(r=>r.counter==='charizardite');expect(new Set(rows.map(r=>r.current)).size).toBe(1);const next=rows.filter(r=>r.next!==null).map(r=>r.next);expect(new Set(next).size).toBe(next.length);});
 it('已使用普通和闪光计入已拥有',()=>{const s=parseSave(JSON.stringify(cases[0].save));s.mega.g.gengarite=[0,1];s.mega.s.gengarite=[0,1];expect(predict(s).filter(r=>r.key==='gengarite').every(r=>r.status==='owned')).toBe(true);});
 it('待领取 Spot 不继续产生虚假序号',()=>{const s=parseSave(JSON.stringify(cases[0].save));s.mega.wait.gengarite=0;expect(predict(s).filter(r=>r.key==='gengarite').every(r=>r.status==='pending'&&r.next===null)).toBe(true);});
 it('搜索上限返回未找到而非虚构结果',()=>expect(predict(parseSave(JSON.stringify(cases[0].save)),'txt',0).some(r=>r.status==='not-found'&&r.next===null)).toBe(true));
 it('保持输入不可变',()=>{const s=parseSave(JSON.stringify(cases[1].save)),before=JSON.stringify(s);predict(s);expect(JSON.stringify(s)).toBe(before);});
});
