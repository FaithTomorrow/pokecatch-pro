import {predict} from './mega';
import type {Save} from '../types';
self.onmessage=(event:MessageEvent<{id:number;save:Save}>)=>{try{self.postMessage({id:event.data.id,rows:predict(event.data.save)});}catch{self.postMessage({id:event.data.id,error:'预测计算失败'});}};
