import {describe,it,expect} from 'vitest';
import {parseSave,compatible,ASSET,BUILD} from '../src/adapters/save';
import plain from './fixtures/account-040-plain.json';
import compact from './fixtures/account-040-compact.json';
import decoded from './fixtures/account-040-decoded.json';
import locations from '../src/data/locations.json';
import {capabilities} from '../src/adapters/compatibility';

describe('版本变化按功能降级',()=>{
 it.each(['app.future.js',null])('unknown %s keeps built-in predictions available',asset=>{expect(capabilities(asset)).toEqual({verified:false,predict:true,automate:false,mode:'builtin'});expect(parseSave(JSON.stringify(plain)).roster?.status).toBe('ready');});
 it('old game assets also retain predictions without enabling automation',()=>expect(capabilities('app.4a1547283b.js')).toEqual({verified:false,predict:true,automate:false,mode:'builtin'}));
 it('verified rules need no estimate switch',()=>expect(capabilities(ASSET)).toEqual({verified:true,predict:true,automate:true,mode:'verified'}));
 it('a changed save schema still fails closed',()=>expect(()=>parseSave(JSON.stringify({...plain,fmt:3}))).toThrow('未知存档格式'));
});
describe('2026-12-11 compatibility',()=>{
 it('rejects the previous game asset after this release',()=>expect(compatible('app.4a1547283b.js')).toBe(false));
 it.each([[610,'quest:axew-nest'],[611,'quest:axew-nest'],[636,'quest:egg:636'],[442,'quest:spiritomb']] as const)('new quest habitat %s retains its prerequisite %s',(id,condition)=>expect(locations[String(id) as keyof typeof locations].some(p=>p.condition===condition)).toBe(true));
 it('only the inspected asset is allowed',()=>{expect(ASSET).toBe('app.221fb9ce33.js');expect(BUILD).toBe('53e07250b5');expect(compatible(ASSET)).toBe(true);expect(compatible('app.04653a29e3.js')).toBe(false);expect(compatible('app.unknown.js')).toBe(false);});
 it('new official SaveWire round trip preserves projected fields',()=>{const a=parseSave(JSON.stringify(plain)),b=parseSave(JSON.stringify(compact)),c=parseSave(JSON.stringify(decoded));expect(b.insights).toEqual(a.insights);expect(c.insights).toEqual(a.insights);expect(b.breeding).toEqual(a.breeding);expect(b.roster?.mons).toEqual(a.roster?.mons);expect(b.mega).toEqual(a.mega);});
 it.each([[650,'day'],[653,'sun'],[656,'rain']] as const)('updated Kalos starter %s has verified condition %s',(id,condition)=>{expect(locations[String(id) as keyof typeof locations].some(p=>p.condition===condition)).toBe(true);});
});
