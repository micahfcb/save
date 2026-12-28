import type { GameState,V3 } from "../../../contract.ts";
import { CART,CUSHION,GAP,GAP_HALF,GAP_MILES,SIGNAL,TRACK_END,go,onTrack,railway } from "../../../sim/trackwork.ts";

type Make=(at:V3,heading:number)=>GameState;

function practice(make:Make){
  const state=make([-3.7,.9,12.05],.12),track=railway([1],true,true);
  go(track.parts[CART],"roll");
  track.x.rail=3.91;
  onTrack(track.parts[CART],track.x.rail);
  state.idea=track;
  return state;
}

function train(make:Make,act:string,mile:number,missing:number[],at:V3,t=.58,dur=1.16){
  const state=make(at,.12),line=railway(missing,true),pos:V3=[0,0,0];
  state.phase="boss";
  state.units=state.units.filter(u=>u.side==="hero");
  state.boss={id:"choo",stage:3,act,t,dur,size:1,heading:0,pos,vel:[0,0,0],solid:0,x:line.x,parts:line.parts};
  onTrack(state.boss,mile);
  line.x.rail=mile;
  line.x.speed=act==="run"?4.8:0;
  return {state,line};
}

export const scenes:Record<string,(make:Make)=>GameState>={
  photo(make){
    const state=practice(make);
    state.jail.door=state.jail.inside=0;
    return state;
  },
  trainPieces:practice,
  trainBrake(make){
    const {state,line}=train(make,"brake",GAP_MILES[1]-GAP_HALF,[1,2],[-.42,.9,7.0]);
    go(line.parts[SIGNAL],"red");
    line.parts[SIGNAL].pos=[line.parts[GAP+1].pos[0],0,line.parts[GAP+1].pos[2]-.92];
    return state;
  },
  trainCarry(make){
    const {state,line}=train(make,"brake",GAP_MILES[1]-GAP_HALF,[1,2],[1.02,.90,.88]);
    go(line.parts[1],"held");line.parts[1].pos=[1.02,1.88,.37];
    Object.assign(line.x,{held:1,by:state.active});
    return state;
  },
  trainBridge:(make)=>train(make,"run",GAP_MILES[2],[],[.67,.9,10.65]).state,
  trainPillow(make){
    const {state,line}=train(make,"pillow",TRACK_END,[],[.49,.9,10.91],.50,1.16);
    go(line.parts[CUSHION],"bounce",1.16);
    line.x.sink=.91;
    return state;
  },
  trainSteam(make){
    const {state,line}=train(make,"puff",11.75,[1],[.14,.90,7.15],.30,.58);
    line.x.m0=48;
    state.warnings=[{id:48,shape:{kind:"ring",r:2.35},pos:[-1.34,0,1.52],t:.3,dur:.58}];
    return state;
  },
};
