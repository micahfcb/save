import type { GameState,V3 } from "../../../contract.ts";
import { FULL_ROW,SHORT_ROW,go,runway } from "../../../sim/runway.ts";

type Make=(at:V3,heading:number)=>GameState;

function row(make:Make,short:boolean,lit:number,at:V3=[-1.45,.9,10.3]){
  const state=make(at,.06), order=short?SHORT_ROW:FULL_ROW, layout=runway(order,short);
  for(const [i,slot] of order.entries())go(layout.parts[slot],i<lit?"on":i===lit?"next":"off");
  Object.assign(layout.x,{next:order[lit]??-1,lit});
  state.idea=layout;
  return state;
}

function plane(make:Make,act:string,pos:V3,t:number,dur:number,short:boolean,lit:number,at:V3=[-.6,.9,12.3]){
  const state=row(make,short,lit,at),layout=state.idea!;
  state.phase="boss";state.idea=null;
  state.units=state.units.filter((u)=>u.side==="hero");
  state.boss={id:"jumbo",stage:short?3:1,act,t,dur,size:1,heading:Math.PI,pos,vel:[0,0,0],solid:0,x:{...layout.x,bank:0,m0:0},parts:layout.parts};
  return state;
}

export const scenes:Record<string,(make:Make)=>GameState>={
  photo(make){
    const state=row(make,false,4);
    state.jail.door=state.jail.inside=0;
    return state;
  },
  airportLights:(make)=>row(make,true,1),
  airportApproach:(make)=>plane(make,"approach",[.2,3.13,-9.4],1.34,1.58,false,4,[1.2,.9,7.4]),
  airportLand:(make)=>plane(make,"land",[0,1.55,-3.7],.75,1.7,false,4),
  airportTaxi:(make)=>plane(make,"taxi",[0,0,5.4],.19,.84,true,3,[2.55,.9,12.85]),
  airportGust(make){
    const state=plane(make,"aim",[-5.10,4.18,-5.6],.94,1.48,true,1,[.9,.9,9.8]);
    const boss=state.boss!;
    boss.heading=2.3;boss.x.bank=.32;boss.x.m0=71;
    go(boss.parts![1],"warning");
    state.warnings=[{id:71,shape:{kind:"line",to:[6.4,0,-4],w:3.6},pos:[-6.4,0,-4],t:.94,dur:1.48}];
    return state;
  },
};
