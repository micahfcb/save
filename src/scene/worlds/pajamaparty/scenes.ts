/** Named local views of each corner, a squeaky toy, and the last bedside light. */
import type { GameState,V3 } from "../../../contract.ts";
import { yawn } from "../../../sim/bosses/yawn.ts";
import { YAWN_CORNERS,YAWN_DETOUR,YAWN_LAMP,pajamaparty } from "../../../worlds/pajamaparty.ts";

type Make=(at:V3,heading:number)=>GameState;
const CUSHIONS:V3[]=[[-4.6,0,6],[5.2,0,3.4],[-1.2,0,-3],[-8,0,-1.4],[8.4,0,-4.6]];

function bedside(make:Make,stage:number,at:V3,heading=0){
  const state=make(at,heading),active=state.units[0];
  state.phase="boss";state.units=state.units.filter(u=>u.side==="hero");
  for(const [i,u] of state.units.slice(1).entries())u.pos=[(i%2===0?-1:1)*(7.5+i),.9,4.1+i];
  state.jail.door=0;state.jail.inside=0;
  const b=yawn.create({spec:pajamaparty,state,byId:new Map([[active.id,active]])} as Parameters<typeof yawn.create>[0],stage);
  state.boss=b;b.act="bed";b.t=.66;b.dur=1;
  Object.assign(b.x,{recline:1,owner:state.active,grip:-1});
  return {state,b,parts:b.parts!,active};
}
function pull(make:Make,stage:number,i:number,part:number){
  const p=YAWN_CORNERS[i],side=i===0?-1:1;
  const {state,b,parts,active}=bedside(make,stage,[p[0]+side*.63,.86,p[2]+1.02],side*.34);
  b.act="tug";b.t=part;b.x.grip=i;b.x.pull=part;
  if(stage===3&&i===1){b.x.left=1;parts[0].act="tucked";}
  b.x.blanket=(b.x.left+b.x.right+part)/(stage===1?1:2);
  parts[i].act="pulling";active.act="grab";active.t=part;active.dur=1.2;
  return state;
}
function lamp(make:Make,off:boolean,noise=false){
  const {state,b,parts}=bedside(make,3,noise?[3.58,.9,-1.99]:[YAWN_LAMP[0]-.56,.9,1.24]);
  b.x.left=b.x.right=b.x.blanket=1;b.x.dark=Number(off);
  b.act=off?"snore":"bed";b.t=off?.6:.38;b.dur=off?.96:0;
  parts[0].act=parts[1].act="tucked";parts[2].act=off?"off":"on";
  if(noise){
    b.x.noise=.85;b.x.ruffle=.77;parts[3].act="squeak";parts[3].t=.14;parts[3].dur=.55;
    Object.assign(parts[6],{act:"live",pos:YAWN_DETOUR});
  }
  return state;
}

export const scenes:Record<string,(make:Make)=>GameState>={
  photo:make=>pull(make,3,1,.52),
  yawnLeft:make=>pull(make,1,0,.63),
  yawnRight:make=>pull(make,3,1,.66),
  yawnNoise:make=>lamp(make,false,true),
  yawnLamp:make=>lamp(make,false),
  yawnSnore:make=>lamp(make,true),
  yawnCushions(make){
    const s=make([-1.55,.9,10.3],0);
    s.idea={x:{caught:1},parts:CUSHIONS.map((pos,i)=>({id:"nap-cushion",pos,heading:0,act:i===0?"sunk":"plump",t:.19,dur:i===0?7:0}))};
    return s;
  },
};
