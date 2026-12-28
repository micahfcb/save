import type { GameState,V3 } from "../../../contract.ts";
import { fossils,go,SLOT,STASH,type FossilBed } from "../../../sim/fossils.ts";
import { CACHE,SOCKETS } from "../../../worlds/fossildig.ts";

type Make=(at:V3,heading:number)=>GameState;

function filled(bed:FossilBed,...indices:number[]){
  for(const i of indices){
    go(bed.parts[i],"fit");
    go(bed.parts[SLOT+i],"filled");
    bed.parts[i].pos=[...bed.parts[SLOT+i].pos];
    bed.parts[i].t=1;
  }
  bed.x.filled=indices.length;
}

function gallery(make:Make){
  const state=make([-1.5,.9,10.8],.10),bed=fossils(4);
  filled(bed,1);
  state.idea=bed;
  return state;
}

function figure(make:Make,act:string,t:number,dur:number,at:V3=[1.2,.9,6.7],heading=Math.PI-.33){
  const state=make(at,.15),bed=fossils(4),pos:V3=[0,0,-2.55];
  state.phase="boss";state.units=state.units.filter(u=>u.side==="hero");
  state.boss={id:"bones",stage:3,act,t,dur,size:1,heading,pos,vel:[0,0,0],solid:0,x:bed.x,parts:bed.parts};
  const c=Math.cos(heading),s=Math.sin(heading);
  for(const [i,{at:[x,y,z]}] of SOCKETS.entries()){
    const socket=bed.parts[i+SLOT];
    socket.pos=[pos[0]+s*z-c*x,y,pos[2]-c*z-s*x];
    socket.heading=heading;
  }
  return {state,bed};
}

export const scenes:Record<string,(make:Make)=>GameState>={
  photo(make){const s=gallery(make);s.jail.door=s.jail.inside=0;return s;},
  digPieces:gallery,
  digMatch(make){
    const {state,bed}=figure(make,"look",.97,7.1,[1.1,.9,5.65]);
    filled(bed,0,1,2);
    go(bed.parts[3],"held");
    bed.parts[3].pos=[1.1,2.0,5.20];
    Object.assign(bed.x,{held:3,by:1});
    return state;
  },
  digNose(make){
    const {state,bed}=figure(make,"look",.97,7.1,[1.1,.9,4.85]);
    filled(bed,0,1,2,3);
    return state;
  },
  digTrip(make){
    const {state,bed}=figure(make,"trip",.69,1.15,[1.1,.9,6.25]);
    filled(bed,0,1,2,3);
    return state;
  },
  digStolen(make){
    const {state,bed}=figure(make,"snatch",.52,.88,[3.0,.9,6.12],Math.PI-.63);
    filled(bed,1,2);
    go(bed.parts[STASH],"ready");
    bed.x.stolen=0;
    bed.parts[0].pos=[...CACHE];
    return state;
  },
};
