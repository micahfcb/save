/** Local views of the pass, the two goal sides and the finish. */
import type { Boss,GameState,V3 } from "../../../contract.ts";
import { CUP_GOAL_HALF,CUP_GOAL_Z,CUP_KEEPER_Z } from "../../../worlds/cupnight.ts";

type Make=(at:V3,heading:number)=>GameState;
type Part=NonNullable<Boss["parts"]>[number];
const part=(id:string,act:string,pos:V3,t=0,dur=0,heading=0):Part=>({id,act,pos,t,dur,heading});

function wave(make:Make,hit=false){
  const s=make([-.5,.8,9.1],0);
  s.idea={x:{banks:Number(hit)},parts:[
    part("bank",hit?"hit":"ready",[-6.8,.38,-2],hit?.15:0,hit?.4:0,1.65),
    part("bank","ready",[6.8,.38,-1.6],0,0,-1.65),part("bank","ready",[0,.38,-8],0,0,Math.PI),
  ]};
  return s;
}

function pitch(make:Make,stage:number,act:string,left:V3,right:V3,t=.49,dur=0){
  const s=make(left,0);s.wave=3;s.phase="boss";s.units=s.units.filter(x=>x.side==="hero");
  s.units[1].pos=right;s.units[1].heading=0;
  s.units[2].pos=[-8.8,.03,-1.8];s.units[3].pos=[8.9,.03,-1.8];
  const gate=stage===1?3.6:6,from:V3=[left[0],.43,left[2]-.72],to:V3=[right[0],.43,right[2]-.72];
  const parts=[part("pass-gate","live",[0,.25,gate]),part("pass-start","lined",from),part("pass-end","lined",to),part("open-net","off",[CUP_GOAL_HALF[stage-1]-.56,.65,CUP_GOAL_Z])];
  const b:Boss={id:"keeper",stage,act,t,dur,heading:Math.PI,pos:[-2.25,0,CUP_KEEPER_Z],vel:[0,0,0],size:1,solid:0,
    parts,x:{side:-1,lean:-.55,gates:0,goals:stage-1,armed:0,passOK:1,lined:1,settle:1,ball:0,owner:s.active,fx:from[0],fy:from[1],fz:from[2],tx:to[0],ty:to[1],tz:to[2]},
  };
  s.boss=b;s.ball.pos=from;
  return {s,b,parts,from,to};
}

function open(make:Make,act:string,t=.67){
  const {s,b,parts,to}=pitch(make,3,act,[-6.2,.04,2.22],[6.4,.04,4.29],t,act==="goal"?1.25:5.8);
  b.pos[0]=-2.95;b.x.armed=1;b.x.gates=2;
  for(const p of parts.slice(0,3))p.act="off";
  parts[3].act=act==="open"?"open":"off";
  s.active=s.units[1].id;s.partner=s.units[0].id;s.ball.pos=act==="goal"?[2.67,.65,CUP_GOAL_Z]:to;
  return {s,b};
}

export const scenes:Record<string,(make:Make)=>GameState>={
  photo(make){
    const {s,b}=pitch(make,1,"ready",[-6.6,.04,5.13],[6.15,.04,3.57]);
    b.pos[0]=.43;b.x.side=1;b.x.lean=.14;
    return s;
  },
  cupBank:make=>wave(make,true),
  cupMiss(make){
    const {s,b,parts}=pitch(make,1,"ready",[-6.6,.04,1.34],[6.15,.04,3.4]);
    parts[1].act=parts[2].act="unlined";b.x.passOK=b.x.lined=b.x.settle=0;return s;
  },
  cupSet(make){
    const {s,b,parts}=pitch(make,3,"ready",[-5.94,.04,1.25],[6.2,.04,2.54]);
    parts[0].pos[2]=1.2;parts[1].act=parts[2].act="setting";b.x.gates=1;b.x.settle=.68;b.x.passOK=0;return s;
  },
  cupDive(make){
    const {s,b,parts}=pitch(make,2,"dive",[-6.4,.04,6.72],[6.4,.04,6.72],.24,.42);
    b.x.ball=1;b.x.armed=1;b.x.gates=1;b.x.lean=-.91;b.pos[0]=-2.78;
    s.ball.pos=[4.12,.43,6];s.ball.vel=[8.1,0,0];s.ball.state="flying";
    for(const p of parts)p.act="off";return s;
  },
  cupOpen:make=>open(make,"open").s,
  cupSave(make){
    const {s,b}=open(make,"save",.20);
    b.pos[0]=3.02;b.x.side=1;b.x.ball=3;b.x.armed=0;b.x.fx=2.61;b.x.fy=.65;b.x.fz=-7.20;
    s.ball.pos=[3.28,.81,-4.77];s.ball.vel=[2.3,0,8.9];s.ball.state="returning";
    return s;
  },
  cupGoal:make=>open(make,"goal",.51).s,
};
