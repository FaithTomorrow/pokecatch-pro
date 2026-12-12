import {compatible} from './save';
export function capabilities(asset:string|null,allowEstimates=false){
 const verified=compatible(asset);
 return {verified,predict:verified||allowEstimates,automate:verified,mode:verified?'verified':allowEstimates?'estimate':'data'} as const;
}
