import type { GameState,V3 } from "../../../contract.ts";
import { BOARD,CHEST,PALM,ROCK,SAND,beach,go } from "../../../sim/treasure.ts";

type Make=(at:V3,heading:number)=>GameState;

function shore(make:Make,stage:number,at:V3,clues=0){
  const state=make(at,.09), data=beach(4,stage);
  state.idea=data;
  data.x.clues=clues;data.x.read=1;
  go(data.parts[BOARD],"read");
  for(let i=0;i<3;i++)if(clues&(1<<i))go(data.parts[PALM+i],"seen");
  return {state,data};
}

function pirate(make:Make,stage:number,act:string,at:V3,t=.63,dur=1.02){
  const {state,data}=shore(make,stage,at,7);
  state.idea=null;state.phase="boss";state.units=state.units.filter(u=>u.side==="hero");
  state.boss={id:"pincer",stage,act,t,dur,heading:Math.PI-.25,pos:[-1.27,0,-4.68],vel:[0,0,0],size:1,solid:0,x:data.x,parts:data.parts};
  return {state,data};
}

export const scenes:Record<string,(make:Make)=>GameState>={
  photo(make){
    const {state}=shore(make,1,[-5.25,.9,15.15]);
    state.jail.door=state.jail.inside=0;return state;
  },
  coveBoard:(make)=>shore(make,2,[.28,.9,10.6]).state,
  coveLines:(make)=>shore(make,1,[-1.92,.9,13.9],7).state,
  coveSlide(make){
    const {state,data}=pirate(make,3,"move",[1.28,.9,11.26]);
    data.parts[ROCK].pos[0]=2.16;
    go(data.parts[ROCK],"slide",.76);
    Object.assign(data.x,{clues:1,stale:1,moveBy:1.06});
    go(data.parts[BOARD],"stale");
    return state;
  },
  coveSneeze(make){
    const {state,data}=pirate(make,3,"sneeze",[1.95,.9,9.75],.36,1.02);
    const p=data.parts[CHEST];p.pos=[-4.4,0,0];go(p,"false",1.24);p.t=.38;
    go(data.parts[SAND+3],"empty",8.2);
    return state;
  },
  coveTreasure(make){
    const {state,data}=pirate(make,1,"found",[.83,.9,9.7],.65,1.38);
    state.boss!.pos=[1.38,0,-2.26];go(data.parts[SAND+4],"found");
    go(data.parts[CHEST],"open");data.parts[CHEST].t=.51;data.x.open=1;
    return state;
  },
  coveSwing(make){
    const {state}=pirate(make,3,"swing",[2.19,.9,10.25],.25,.56);
    state.boss!.x.m0=41;
    state.warnings=[{id:41,shape:{kind:"line",to:[.15,0,3.8],w:3.5},pos:[-1.27,0,-4.68],t:.42,dur:.56}];
    return state;
  },
};
