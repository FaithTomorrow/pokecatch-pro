import {describe,it,expect} from 'vitest';
import {parseSave,compatible,ASSET,BUILD} from '../src/adapters/save';
import plain from './fixtures/account-040-plain.json';
import compact from './fixtures/account-040-compact.json';
import decoded from './fixtures/account-040-decoded.json';
import locations from '../src/data/locations.json';
describe('2026-12-10 compatibility',()=>{
 it('only the inspected asset is allowed',()=>{expect(ASSET).toBe('app.4a1547283b.js');expect(BUILD).toBe('095768bf4e');expect(compatible(ASSET)).toBe(true);expect(compatible('app.04653a29e3.js')).toBe(false);expect(compatible('app.unknown.js')).toBe(false);});
 it('new official SaveWire round trip preserves projected fields',()=>{const a=parseSave(JSON.stringify(plain)),b=parseSave(JSON.stringify(compact)),c=parseSave(JSON.stringify(decoded));expect(b.insights).toEqual(a.insights);expect(c.insights).toEqual(a.insights);expect(b.breeding).toEqual(a.breeding);expect(b.roster?.mons).toEqual(a.roster?.mons);expect(b.mega).toEqual(a.mega);});
 it.each([[650,'day'],[653,'sun'],[656,'rain']] as const)('updated Kalos starter %s has verified condition %s',(id,condition)=>{expect(locations[String(id) as keyof typeof locations].some(p=>p.condition===condition)).toBe(true);});
});
