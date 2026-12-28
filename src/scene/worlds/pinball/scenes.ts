/** Local scene fixtures for the cabinet and each payoff. */
import type { GameState,V3 } from "../../../contract.ts";
import { BANK,FIRST,ORDERS,POCKET,go,pinTable } from "../../../sim/flippers.ts";
import { BALL_R,POCKETS,RETURN_LANES,ROUTES } from "../../../worlds/pinball.ts";

type Make=(at:V3,heading:number)=>GameState;
function table(make:Make,stage:number){
  const state=make([0,.90,13.8],0),data=pinTable(ORDERS[stage-1],3);
  const p=data.parts[FIRST];go(p,"ready");p.heading=Math.PI;p.pos=[...RETURN_LANES[0]];
  state.idea=data;
  return {state,data,p};
}

function tilt(make:Make,stage:number,act:string,at:V3,t:number,dur:number){
  const {state,data,p}=table(make,stage);
  state.idea=null;state.phase="boss";state.units=state.units.filter(u=>u.side==="hero");
  const b=state.boss={id:"tilt",stage,act,t,dur,heading:Math.PI-.48,pos:[at[0],at[1]-BALL_R,at[2]],vel:[0,0,0],size:1,solid:0,x:data.x,parts:data.parts};
  p.pos=[...at];go(p,act,dur);p.t=t;p.route=data.x.lit;
  return {state,data,p,b};
}

export const scenes:Record<string,(make:Make)=>GameState>={
  photo(make){
    const {state,data,p}=table(make,1);
    p.pos=[-3.92,BALL_R,2.75];
    const extra=data.parts[FIRST+1];go(extra,"ready");extra.heading=Math.PI;extra.pos=[5.08,BALL_R,.92];
    return state;
  },
  pinReady:make=>table(make,1).state,
  pinBank(make){
    const {state,data}=tilt(make,2,"shot",ROUTES[1][1],.13,.83);
    go(data.parts[1],"flip",.27);data.parts[1].t=.16;
    go(data.parts[BANK],"hit",.32);data.parts[BANK].t=.12;
    return state;
  },
  pinCharge(make){
    const {state,data}=tilt(make,3,"ready",RETURN_LANES[0],.38,0);
    Object.assign(data.x,{arm:2,settle:.66,deliberate:1,extra:1,total:3});
    go(data.parts[2],"charge");
    const extra=data.parts[FIRST+1];go(extra,"feed",1);extra.t=.29;extra.pos=[4.7,BALL_R,5];
    return state;
  },
  pinRim(make){
    const {state,data}=tilt(make,2,"rim",[-7.95,.77,-6.92],.18,.72);
    go(data.parts[POCKET],"rim",.72);data.parts[POCKET].t=.18;
    return state;
  },
  pinSink(make){
    const {state,data}=tilt(make,3,"sink",[0,.30,-10.45],.31,.51);
    go(data.parts[POCKET+2],"sink",.51);data.parts[POCKET+2].t=.31;
    return state;
  },
  pinJackpot(make){
    const pos=POCKETS[1];
    const {state,data}=tilt(make,3,"jackpot",[pos[0],1.53,pos[2]],.69,1.85);
    Object.assign(data.x,{lit:-1,lastPocket:1,total:5,jackpot:.51});
    for(const i of [1,2])go(data.parts[POCKET+i],"earned");
    return state;
  },
};
