/** Local proof views for assembly and the uninterrupted launch. */
import type { GameState,V3 } from "../../../contract.ts";
import { launchy } from "../../../sim/bosses/launchy.ts";
import { LAUNCH_BOLT,LAUNCH_BOLT_LOCK,LAUNCH_CABIN,LAUNCH_CONSOLE,LAUNCH_MODULES,LAUNCH_PAD,rocketyard } from "../../../worlds/rocketyard.ts";

type Make=(at:V3,heading:number)=>GameState;
const SPRINGS:V3[]=[[-4.6,0,6],[5.2,0,3.4],[-1.2,0,-3],[-8,0,-1.4],[8.4,0,-4.6]];

function pad(make:Make,stage:number,built:number,hero:V3){
  const state=make(hero,0);
  state.phase="boss";state.units=state.units.filter(u=>u.side==="hero");
  for(const [i,u] of state.units.slice(1).entries())u.pos=[(i%2===0?-1:1)*(8+i*1.4),.9,7.2-i*2.3];
  state.jail.door=0;state.jail.inside=0;
  const b=launchy.create({spec:rocketyard,state} as Parameters<typeof launchy.create>[0],stage),parts=b.parts!;
  b.pos=[...LAUNCH_CABIN];b.act="work";b.t=.52;
  Object.assign(b.x,{built,next:built,wind:1,hand:-1,fit:-1,bolt:Number(stage===3),demo:0});
  for(const [i,s] of LAUNCH_MODULES.entries()){
    const locked=i<built;
    Object.assign(parts[i],{pos:locked?[LAUNCH_PAD[0],s.y,LAUNCH_PAD[2]]:s.pos,act:locked?"attached":"loose"});
  }
  Object.assign(parts[4],{pos:stage===3?LAUNCH_BOLT_LOCK:LAUNCH_BOLT,act:stage===3?"locked":built===2?"loose":"off"});
  parts[3].act=built===3?"shut":"aim";parts[5].act=built===3?"start":"locked";
  state.boss=b;
  return {state,b,parts};
}
function countdown(make:Make,tick:number){
  const {state,b,parts}=pad(make,3,3,[LAUNCH_CONSOLE[0]-.55,.9,LAUNCH_CONSOLE[2]+1.15]);
  b.act=tick===0?"zero":"count";b.dur=tick===0?6.4:2.25;b.t=tick===0?.53:(3-tick)*.75+.27;
  b.x.tick=tick;parts[5].act=b.act;
  return state;
}
function climb(make:Make,t:number){
  const {state,b,parts}=pad(make,3,3,[4.55,.9,3.36]),k=t*t;
  b.act="ascent";b.t=t*1.85;b.dur=1.85;
  Object.assign(b.x,{flight:t,flame:1,tick:0});
  b.pos=[.75*k,3.84+14.16*k,-1-1.30*k];
  LAUNCH_MODULES.forEach((m,i)=>{parts[i].pos=[b.pos[0],b.pos[1]+m.y-3.84,b.pos[2]];});
  parts[4].pos=[b.pos[0]+1.02,b.pos[1]-1.89,b.pos[2]+.14];
  parts[5].act="pressed";
  return state;
}
function float(make:Make,t:number){
  const {state,b,parts}=pad(make,3,3,[.48,.9,4.3]);
  b.act=t===1?"land":"chute";b.t=t===1?.24:t*2.7;b.dur=t===1?.83:2.7;
  Object.assign(b.x,{flight:t,chute:t===1?.72:Math.min(1,t*5),tick:0});
  b.pos=[.75-3.5*t+.50*Math.sin(t*PI2),18*(1-t),-2.3+4.7*t];
  for(const [i,m] of LAUNCH_MODULES.entries()){
    const u=Math.min(1,t*2.7/(1.3+i*.25)),side=i===1?-1:1;
    Object.assign(parts[i],{act:u===1?"spent":"peel",pos:[.75+side*(5+i*2.8)*u,(18+m.y-3.84)*(1-u*u),-2.3-(1+i*1.20)*u],heading:Math.PI+side*u*2.4,t:t*2.7});
  }
  parts[4].act="off";parts[5].act="pressed";
  return state;
}
const PI2=Math.PI*2;

export const scenes:Record<string,(make:Make)=>GameState>={
  photo:make=>climb(make,.31),
  rocketBooster:make=>pad(make,1,0,[-3.5,.9,5.5]).state,
  rocketCarry(make){
    const {state,b,parts}=pad(make,2,1,[2.58,.9,3.45]);
    state.units[0].heading=-.62;state.units[0].act="move";
    Object.assign(parts[1],{pos:[2.38,1.88,3.18],act:"carry",heading:-.62});
    b.x.hand=1;b.x.owner=state.active;parts[3].act="marked";
    return state;
  },
  rocketBolt:make=>pad(make,2,2,[6.62,.9,-3.77]).state,
  rocketCount:make=>countdown(make,2),
  rocketZero:make=>countdown(make,0),
  rocketUp:make=>climb(make,.81),
  rocketPeel:make=>float(make,.19),
  rocketChute:make=>float(make,.52),
  rocketLand:make=>float(make,1),
  rocketSprings(make){
    const s=make([-1.2,.9,10.7],0);
    s.idea={x:{caught:1},parts:SPRINGS.map((pos,i)=>({id:"launch-spring",pos,heading:0,act:i===0?"boost":"ready",t:.16,dur:i===0?7:0}))};
    return s;
  },
};
