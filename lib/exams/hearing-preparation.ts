// Preparation windows from the existing B1 editorial audio plans. These do not
// contain scripts or answers. Unknown models use the standard 30 s window.
const b1:Record<'goethe'|'oesd',Record<number,readonly number[]>>={
 goethe:{3:[30,60,60,60],4:[30,60,60,60],10:[30,30,45,60]},
 oesd:{3:[30,60,60,60],4:[30,60,60,60],10:[30,30,45,60]},
}
export function hearingPreparation(provider:string,level:string,model:number|null,part:number):number {
 if(level.toLowerCase()!=='b1'||(provider!=='goethe'&&provider!=='oesd'))return 10
 return (model===null?undefined:b1[provider][model]?.[part])??30
}
