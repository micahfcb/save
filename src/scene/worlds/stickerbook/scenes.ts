/** Local scenes for the pages, pull and playfield. */
import type { Boss,GameState,V3 } from "../../../contract.ts";
import { PEELY_PAGES } from "../../../worlds/stickerbook.ts";

type Make=(at:V3,heading:number)=>GameState;
const TRAPS:readonly V3[]=[[-4.6,0,6],[5.2,0,3.4],[-1.2,0,-3],[-8,0,-1.4],[8.4,0,-4.6]];
function wave(make:Make,used=false){
  const s=make([-1.7,.60,11.8],0);s.phase="wave";
  s.idea={x:{caught:Number(used)},parts:TRAPS.map((pos,i)=>({id:"pad",act:used&&i===0?"used":"sit",pos:[...pos],t:.24,dur:used&&i===0?7:0,heading:.28*i-.12}))};
  return s;
}
function peel(make:Make,stage:number,act:string,corner=-1,by=0,progress=0){
  const [x,y,z]=PEELY_PAGES[stage-1],side=corner===1?1:-1;
  const s=make([x+side*(.92+progress*.55),.03,z+3.74+progress*2.07],0);
  s.phase="boss";s.units=s.units.filter(u=>u.side==="hero");
  for(const [i,u] of s.units.slice(1).entries())u.pos=[x+(i%2?1:-1)*(2.9+i*.44),.02,z+4.9+i*.76];
  const b:Boss={id:"peely",pos:[x,y,z],vel:[0,0,0],heading:Math.PI,stage,act,t:.49,dur:1.05,size:1,solid:0,
    x:{corner,peel:progress,by:by?s.active:0,demo:0,teach:0,left:0,right:0},
    parts:[0,1].map(i=>({id:i?"tab-right":"tab-left",pos:[x+(i?1.55:-1.55),.95,z+.4],act:stage!==3&&i!==stage-1?"sealed":i===corner&&by?"held":"loose",t:.45,dur:0,heading:Math.PI})),
  };
  s.boss=b;return {s,b};
}
export const scenes:Record<string,(make:Make)=>GameState>={
  photo(make){
    const {s}=peel(make,1,"ready");
    s.idea=wave(make).idea;
    return s;
  },
  albumTrap:make=>wave(make,true),
  albumLeft:make=>peel(make,1,"ready").s,
  albumStretch:make=>peel(make,2,"pulling",1,1,.73).s,
  albumBoth:make=>peel(make,3,"ready").s,
  albumOther(make){
    const {s,b}=peel(make,3,"ready");b.x.left=1;b.parts![0].act="peeled";return s;
  },
  albumPeeled(make){
    const {s,b}=peel(make,3,"dizzy");b.x.left=b.x.right=1;
    for(const p of b.parts!)p.act="peeled";
    return s;
  },
};
