import {describe,it,expect} from 'vitest';
import {projectInsights} from '../src/adapters/insights';
import {parseSave} from '../src/adapters/save';
import {regionComplete,dexHas,meta} from '../src/core/collection';
import {wildScenario} from '../src/predictors/wild';
import {effectiveness,suggestTeam} from '../src/battle/matchups';
import account from './fixtures/account-020.json';
import oracle from './fixtures/wild-oracle-051.json';
const full=()=>Object.fromEntries(Array.from({length:151},(_,i)=>[i+1,{shiny:false}]));
describe('insights projection',()=>{
 it('plain and packed dex parity',()=>{const plain=projectInsights({dex:{25:{shiny:true}},items:{'belue-berry':2},money:123,wildN:2}),packed=projectInsights({fmt:2,mz:{dx:1},dex:{25:[1,2,3,1,0]},items:{'belue-berry':2},money:123,wildN:2});expect(packed).toEqual(plain);});
 it('no missing data fabricated',()=>expect(projectInsights({})).toMatchObject({dex:null,items:null,wildN:null,money:null}));
 it('legacy counter fallback',()=>expect(projectInsights({stats:{battles:12}})).toMatchObject({wildN:12,wildSource:'fallback'}));
 it.each([-1,'2',null,Number.MAX_SAFE_INTEGER])('invalid counter fails closed %s',wildN=>expect(projectInsights({wildN}).status).toBe('unavailable'));
 it('extracts enemies, no credentials',()=>{const s={adv:{chapter:3,node:0,nodes:[{name:'合成地点'}],battle:{enemies:[{id:25,level:20,secret:'private'}]}},token:'private'};const before=JSON.stringify(s),r=projectInsights(s);expect(r).toMatchObject({chapter:3,place:'合成地点',enemies:[{id:25,level:20}]});expect(JSON.stringify(r)).not.toContain('private');expect(JSON.stringify(s)).toBe(before);});
 it('unknown format stops',()=>expect(projectInsights({fmt:3}).status).toBe('unavailable'));
});
describe('wild fixed-condition scenarios',()=>{
 it.each(oracle.vectors)('official hash golden $trainer.id / $current / $complete / $berry',v=>{const save=parseSave(JSON.stringify({...account,trainer:v.trainer,wildN:v.current,dex:v.complete?full():{}}));expect(wildScenario(save,'kanto',v.berry)).toEqual({current:v.current,next:v.next,remaining:v.remaining,rate:v.rate,complete:v.complete});});
 it('missing dex and counter block',()=>expect(wildScenario(parseSave(JSON.stringify(account)),'kanto',false)).toBeNull());
 it('bounded search is not a false zero',()=>{const s=parseSave(JSON.stringify({...account,wildN:0,dex:{}}));expect(wildScenario(s,'kanto',false,0)?.remaining).toBeNull();});
 it('regional collection uses normal records',()=>{expect(regionComplete(full(),'kanto')).toBe(true);const d=full();delete d[1];expect(regionComplete(d,'kanto')).toBe(false);expect(regionComplete(null,'kanto')).toBeNull();});
 it('Mega does not replace normal dex, alternate form does',()=>{const mega=Object.entries(meta).find(([,m])=>m.mega)!,form=Object.entries(meta).find(([id,m])=>+id!==m.base&&!m.mega)!;expect(dexHas({[mega[0]]:{shiny:true}},mega[1].base)).toBe(false);expect(dexHas({[form[0]]:{shiny:true}},form[1].base,true)).toBe(true);});
});
describe('owned-only team analysis',()=>{
 it.each([['electric',['water','flying'],4],['ground',['fire','flying'],0],['normal',['ghost'],0],['fire',['grass','steel'],4],['water',['water','dragon'],.25]] as const)('type interaction %s', (a,d,n)=>expect(effectiveness(a,[...d])).toBe(n));
 it('excludes pension, under, fainted and unknown; does not mutate',()=>{const mons=parseSave(JSON.stringify(account)).roster!.mons;const before=JSON.stringify(mons);const result=suggestTeam([...mons,{...mons[0],uid:'fainted',hp:0}],[{id:1,level:20}]);expect(result.length).toBeGreaterThan(0);for(const r of result){expect(['team','pc']).toContain(r.mon.location);expect(mons.some(m=>m.uid===r.mon.uid)).toBe(true);}expect(JSON.stringify(mons)).toBe(before);});
 it('no target or unknown target gives no invented team',()=>{const mons=parseSave(JSON.stringify(account)).roster!.mons;expect(suggestTeam(mons,[])).toEqual([]);expect(suggestTeam(mons,[{id:999999,level:20}])).toEqual([]);});
});
