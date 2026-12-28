import type { Boss, GameState, V3 } from "../../../contract.ts";
import { boxX, shapesOf } from "../../../sim/booboo.ts";
import { WOUNDS } from "../../../worlds/booclinic.ts";

type Make=(at:V3,heading:number)=>GameState;
const POS:V3=[0,0,-2.15];

function before(make: Make) {
  const state=make([1.9,.9,9.2],0);
  state.idea={ x:boxX(), parts:shapesOf() };
  return state;
}
function treat(make:Make,need:number,act:string,fly=false):GameState {
  const state=before(make), x={...boxX(), need, shape:WOUNDS[need].shape, demo:0, m0:0, count:4, healed:2}, parts=shapesOf();
  WOUNDS.forEach((w,i)=>parts.push({ id:w.id, pos:[w.at[0]+POS[0],w.at[1],w.at[2]+POS[2]],act:act==="relief"||i<need?"covered":i===need?"pointed":"sore",t:.28,dur:0,heading:Math.PI }));
  if(fly){ const patch=parts[x.shape]; patch.pos=[-.9,2.83,1.1];patch.act="fly";patch.t=.21;patch.dur=.5;patch.heading=0;x.sent=x.shape; }
  if(act==="cry"){
    state.warnings=[{id:77,shape:{kind:"ring",r:2.2},pos:[-1.98,0,3.5],t:.82,dur:1.6}];
    x.m0=77;
  }
  state.phase="boss";
  state.idea=null;
  state.units=state.units.filter(u=>u.side==="hero");
  state.units[1].pos=[4.6,.9,6.2];
  state.boss={id:"booboo",stage:3,pos:[...POS],vel:[0,0,0],heading:Math.PI,act,t:act==="cry"?1.12:.52,dur:act==="cry"?1.6:4,size:1,solid:0,x,parts} as Boss;
  return state;
}

export const scenes:Record<string,(make:Make)=>GameState>={
  photo(make){ const state=before(make); state.jail.door=state.jail.inside=0; return state; },
  clinicMats: before,
  clinicPoint: (make)=>treat(make,2,"point"),
  clinicThrow: (make)=>treat(make,0,"point",true),
  clinicTears: (make)=>treat(make,1,"cry"),
  clinicRelief: (make)=>treat(make,3,"relief"),
};
