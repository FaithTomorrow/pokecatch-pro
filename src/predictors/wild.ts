import {hash} from '../core/hash';
import {regionComplete} from '../core/collection';
import type {Save} from '../types';
export function wildScenario(save:Save,region:string,berry:boolean,limit=200000){
 const data=save.insights,complete=regionComplete(data?.dex??null,region);
 if(data?.status!=='ready'||data.wildN===null||complete===null)return null;
 const rate=1/2048*(complete?2:1)*(berry?2:1),current=data.wildN;
 for(let k=current;k<current+limit;k++)if(hash(`${save.trainer.since}:${save.trainer.id}|wild|${k}|0`)<rate)return {current,next:k+1,remaining:k+1-current,rate,complete};
 return {current,next:null,remaining:null,rate,complete};
}
