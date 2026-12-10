import {hash} from '../core/hash';
import type {Egg,EggResult,Save} from '../types';

// Verified client rules only. Online egg_open can override them; never search future k as actual results.
export function clientEggRate(egg:Pick<Egg,'sp'|'bx'>):number{
 const base=egg.sp===2?1/16:egg.sp===1?1/10:1/512;
 return base*(egg.bx?2:1);
}
export function evaluateEgg(egg:Egg,trainer:Save['trainer']):EggResult{
 const rate=clientEggRate(egg);
 if(egg.so!==undefined)return {egg,shiny:egg.so===1,source:'server-saved',rate};
 if(egg.shiny!==undefined)return {egg,shiny:egg.shiny,source:'explicit',rate};
 if(egg.k!==undefined)return {egg,shiny:null,source:'server-pending',rate};
 const seed=egg.uid??egg.laidAt;
 if(seed===undefined)return {egg,shiny:null,source:'unverified',rate};
 // Historical eggs without k bypass eggOpen; trainer seed is intentionally not used here.
 void trainer;
 return {egg,shiny:hash(String(seed))<rate,source:'legacy-local',rate};
}
export const berryScenarios=[
 {label:'普通亲代',sp:0 as const,bx:false},
 {label:'普通亲代 + 靛莓果标记',sp:0 as const,bx:true},
 {label:'新闪光亲代',sp:2 as const,bx:false},
 {label:'新闪光亲代 + 靛莓果标记',sp:2 as const,bx:true},
 {label:'旧蛋闪光亲代标记 sp=1',sp:1 as const,bx:false},
 {label:'旧蛋 sp=1 + 靛莓果标记',sp:1 as const,bx:true},
].map(s=>({...s,rate:clientEggRate(s)}));
