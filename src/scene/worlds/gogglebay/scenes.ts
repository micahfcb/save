/** Staged photos of the swim lesson, using the same part order and route coordinates as the rules. */
import { HERO_H, HOVER, type Boss, type GameState, type V3 } from "../../../contract.ts";
import { NELLY_GOGGLES, NELLY_ROUTES, NELLY_WHIRL } from "../../../worlds/gogglebay.ts";

type Make = (at: V3, heading: number) => GameState;
type Part = NonNullable<Boss["parts"]>[number];
const prop = (id: string,pos: V3,act: string,t = 0.37):Part => ({ id,pos:[...pos],act,t,dur:2.45,heading:0 });

function scene(make: Make, route: number, act: string, at: V3, clear = false, fog = false, hunt = false, next = 0): GameState {
  const path = NELLY_ROUTES[route], s = make(at, 0.12), hero = s.units[0], ends = path[path.length - 1];
  const stage = route === 0 ? 1 : route === 3 ? 3 : 2;
  s.phase = "boss";
  s.units = s.units.filter(u=>u.id<=2);
  s.units[1].pos = [-1.35, HOVER, 7.65];
  s.ball.pos = [at[0] + 0.44, at[1], at[2] - 1.1];
  const wear = clear || fog;
  const pos = wear ? [at[0],at[1]+HERO_H*.71,at[2]] as V3 : NELLY_GOGGLES[stage-1];
  s.boss = {
    id:"nelly",pos:[ends[0]+0.32,0.16,ends[2]],vel:[0,0,0],heading:Math.PI+0.04,stage,act,t:0.61,dur:act==="whirl"?2.45:1.1,size:1,solid:0,
    x:{ route, wear:wear?hero.id:0, clear:Number(clear),fog:Number(fog),seen:Number(clear||hunt),hunt:Number(hunt),trail:hunt?.67:0,next,whirl:act==="whirl"?.72:0,demo:0 },
    parts:[
      prop("goggles",pos,fog?"fogged":wear?"wear":"floor"),
      ...Array.from({length:6},(_,i)=>prop("bubble-"+i,path[i]??[0,0,0],!path[i]?"off":i<next?"spent":clear?"clue":hunt?"trail":"hidden")),
      prop("bag",[route===1?6:-6,.14,2.9],stage===2?"float":"off"),
      prop("whirl",NELLY_WHIRL,act==="whirl"?"live":"off"),
    ],
  };
  return s;
}

export const scenes: Record<string,(make:Make)=>GameState> = {
  photo(make) {
    const s=make([-1,HOVER,13],0.12);
    s.jail={inside:0,door:0};
    s.idea={x:{},parts:[prop("pool",[-5.2,.14,3.1],"still"),prop("pool",[4.4,.14,.65],"still"),prop("pool",[0,.14,-6.3],"still")]};
    return s;
  },
  nellyGlint: (make)=>scene(make,0,"search",[0,HOVER,9.65]),
  nellyFog: (make)=>scene(make,2,"fog",[0,HOVER,8.58],false,true),
  nellyBag: (make)=>scene(make,1,"reveal",[4.2,HOVER,5.63],true),
  nellyTrail: (make)=>scene(make,1,"reveal",[-3.1,HOVER,7.98],true),
  nellySprint: (make)=>scene(make,3,"chase",[1.48,HOVER,5.89],false,false,true,1),
  nellyWhirl: (make)=>scene(make,3,"whirl",[3.1,HOVER,3.76],false,false,true,2),
};
