import {compatible} from './save';
export function capabilities(asset:string|null){
 const verified=compatible(asset);
 return {verified,predict:true,automate:verified,mode:verified?'verified':'builtin'} as const;
}
