export type Channel = 'chapter' | 'wild' | 'spot';
export interface Save { trainer:{id:string|number;since:string|number}; mega:{r:Record<string,number>;n:Record<string,number>;q:Record<string,number>;g:Record<string,[number,number]>;s:Record<string,[number,number]>;wait:Record<string,number>;qb:Record<string,number>}; breeding?:BreedingData; roster?:RosterData; insights?:Insights; }
export interface Entry { key:string;name:string;channel:Channel;counter:string;rate:number;where:string;condition:string;fixedShiny?:boolean }
export interface Prediction extends Entry { shiny:boolean;current:number;status:'owned'|'future'|'impossible'|'not-found'|'pending';next:number|null;remaining:number|null;via:string }
export interface Snapshot {save:Save;asset:string|null;readAt:number;environment?:{weather:string|null;phase:string|null};}
export interface Egg { uid?:string;id:number;k?:number;shiny?:boolean;so?:0|1;sp?:0|1|2;bx?:boolean;laidAt?:number;hatchAt?:number; }
export interface Mon {uid:string;id:number;level:number;shiny:boolean;egg:boolean;rank:number;hp?:number;location:'team'|'pc'|'pension'|'under';teamSlot:number|null;}
export interface RosterData {status:'ready'|'unavailable';reason?:string;mons:Mon[];warnings:string[];format:'plain'|'compact'|'unknown';}
export interface BreedingData {status:'ready'|'unavailable';reason?:string;eggs:Egg[];laid:number|null;laidSource:'stored'|'fallback'|'unknown';hatched:number|null;queuedBerries:number;berryStock:number|null;waitingGifts:number;progressMs:number|null;goalMs:number|null;parents:Mon[];}
export interface EggResult {egg:Egg;shiny:boolean|null;source:'server-saved'|'explicit'|'legacy-local'|'server-pending'|'unverified';rate:number;}
export interface Enemy {id:number;level:number;}
export interface Insights {status:'ready'|'unavailable';reason?:string;dex:Record<string,{shiny:boolean}>|null;items:Record<string,number>|null;money:number|null;wildN:number|null;wildSource:'stored'|'fallback'|'missing';enemies:Enemy[];chapter:number|null;place:string|null;special:boolean;}
