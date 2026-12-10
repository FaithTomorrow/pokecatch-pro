export const isRecord=(x:unknown):x is Record<string,unknown>=>x!==null&&typeof x==='object'&&!Array.isArray(x);
export function object(x:unknown,label:string):Record<string,unknown>{if(!isRecord(x))throw new Error(`${label} 结构异常`);return x;}
export function array(x:unknown,label:string,limit=10000):unknown[]{if(!Array.isArray(x)||x.length>limit)throw new Error(`${label} 列表异常`);return x;}
export function integer(x:unknown,label:string,min=0,max=Number.MAX_SAFE_INTEGER-200001):number{if(typeof x!=='number'||!Number.isSafeInteger(x)||x<min||x>max)throw new Error(`${label} 数值异常`);return x;}
export function flag(x:unknown,label:string):boolean{if(x===undefined||x===false||x===0)return false;if(x===true||x===1)return true;throw new Error(`${label} 标记异常`);}
export function text(x:unknown,label:string):string{if(typeof x!=='string'||!x.length||x.length>256)throw new Error(`${label} 文本异常`);return x;}
export const reason=(e:unknown)=>e instanceof Error?e.message:'未知数据结构';
