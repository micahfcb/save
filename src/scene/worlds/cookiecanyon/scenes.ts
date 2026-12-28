import type { GameState,V3 } from "../../../contract.ts";
import { BRACE,FINISH,LEFT,MILK,RIGHT,TWIST,cookieRig,go,type CookieRig } from "../../../sim/twist.ts";
import { COOKIE_Z } from "../../../worlds/cookiecanyon.ts";

type Make=(at:V3,heading:number)=>GameState;

function planted(make:Make){
  const s=make([-2.35,.9,12.6],.07), parts=cookieRig(1,true);
  Object.assign(parts.x,{armed:1,brace:-2,turn:.39,grip:1});
  go(parts.parts[BRACE],"wedge");
  go(parts.parts[TWIST],"held");
  s.idea=parts;
  return s;
}

function spread(g:CookieRig,k:number){
  g.x.turn=k;g.x.reveal=1;
  go(g.parts[TWIST],"held");
  go(g.parts[FINISH],"arrow");
  g.parts[g.x.side===-1?RIGHT:LEFT].heading+=.95*g.x.dir*k;
}

function fight(make:Make,stage:number,act:string,at:V3,t=.54,dur=1.16){
  const state=make(at,.05),g=cookieRig(stage);
  state.phase="boss";
  state.units=state.units.filter((u)=>u.side==="hero");
  for(const p of g.parts)p.t=.77;
  for(const i of [LEFT,RIGHT])g.parts[i].heading=Math.PI;
  state.boss={id:"crumble",act,stage,t,dur,size:1,heading:Math.PI,pos:[0,0,COOKIE_Z],vel:[0,0,0],solid:0,x:g.x,parts:g.parts};
  return {state,g};
}

export const scenes:Record<string,(make:Make)=>GameState>={
  photo(make){const s=planted(make);s.jail.inside=s.jail.door=0;return s;},
  canyonPractice:planted,
  canyonSwitch(make){
    const {state,g}=fight(make,1,"idle",[-4.25,.9,-1.80]);
    Object.assign(g.x,{armed:1,anchor:state.active,brace:state.active});
    go(g.parts[BRACE],"held");
    return state;
  },
  canyonTwist(make){
    const {state,g}=fight(make,1,"idle",[4.02,.9,-.48]);
    Object.assign(g.x,{armed:1,anchor:state.units[1].id,brace:state.units[1].id,grip:state.active});
    go(g.parts[BRACE],"held");
    state.units[1].pos=[...g.parts[BRACE].pos];state.units[1].pos[1]=.9;
    spread(g,.49);
    return state;
  },
  canyonYawn(make){
    const {state,g}=fight(make,2,"yawn",[-3.72,.9,6.85],.51,.93);
    spread(g,.09);go(g.parts[BRACE],"held");
    g.x.grip=state.active;
    return state;
  },
  canyonMilk(make){
    const {state,g}=fight(make,3,"splash",[.25,.9,8.4],.27,.61),p=g.parts[MILK];
    go(p,"flow",.61);p.t=.27;p.pos=[4.24,0,-8.87];p.heading=Math.PI;
    return state;
  },
  canyonSplit(make){
    const {state,g}=fight(make,3,"split",[1.08,.9,6.82],.80,1.16);
    spread(g,1);
    Object.assign(g.x,{done:1,split:1.26});
    go(g.parts[BRACE],"held");go(g.parts[FINISH],"done");go(g.parts[TWIST],"done");
    g.parts[LEFT].pos[0]= -1.88;g.parts[RIGHT].pos[0]=1.88;
    return state;
  },
};
