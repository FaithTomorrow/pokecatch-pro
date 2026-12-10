// Numerical specification supplied in mega石头 (1).txt; independently expressed.
export function hash(text:string):number {
 let a=1779033703^(24348<<16|41597),b=3144134277^(15337<<16|49222);
 for(let i=0;i<text.length;i++){a=Math.imul(a^text.charCodeAt(i),2654435761);b=Math.imul(b^text.charCodeAt(i),1597334677);}
 a=Math.imul(a^(a>>>16),2246822507)^Math.imul(b^(b>>>13),3266489909);
 b=Math.imul(b^(b>>>16),2246822507)^Math.imul(a^(a>>>13),3266489909);
 return (4294967296*(b&2097151)+(a>>>0))/9007199254740992;
}
