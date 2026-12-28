import { STEP, type V3 } from "../../contract.ts";
import { calm, tough } from "../crooks/state.ts";
import { cast } from "../ground.ts";
import { dirX, dirZ, distToLine, headingOf, hyp } from "../math.ts";
import { active, at, flatDist, isAwake, say, setAct, units } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

const DESK:V3[]=[[-5.04,.26,5.16],[5.64,.26,3.64],[.98,.26,-3.30]];
const SPEED=10.8, FAR=7.7, REST=5.3;

/** Stepping across an airmail note sends it down the open path to a crook. */
const letters:WaveIdea={
  start(w,wave){
    w.state.idea={x:{caught:w.state.idea?.x.caught??0},parts:DESK.slice(0,wave===1?2:3)
      .map(pos=>({id:"letter",pos:at(pos),heading:Math.PI,act:"ready",t:0,dur:0}))};
  },
  step(w){
    const info=w.state.idea!,u=active(w);
    for(const [i,p] of info.parts!.entries()){
      p.t+=STEP;
      if(p.act==="off"){
        if(p.t>=REST)Object.assign(p,{act:"ready",pos:at(DESK[i]),t:0,dur:0});
        continue;
      }
      if(p.act==="ready"){
        if(w.state.phaseT<1.25||u.act!=="move"||hyp(u.mind.vx,u.mind.vz)<.72||flatDist(u.pos,p.pos)>1.24)continue;
        let best=FAR,target:null|V3=null;
        for(const c of units(w)){
          const d=flatDist(c.pos,p.pos);
          if(!isAwake(c)||d>best)continue;
          const h=headingOf(c.pos[0]-p.pos[0],c.pos[2]-p.pos[2]);
          if(cast(w.ground,p.pos[0],p.pos[2],dirX(h),dirZ(h),d,.40,"ball")<d-.09)continue;
          best=d;target=c.pos;
        }
        if(!target)continue;
        Object.assign(p,{act:"flight",t:0,dur:FAR/SPEED,heading:headingOf(target[0]-p.pos[0],target[2]-p.pos[2])});
        say(w,{type:"boss",what:"mail",pos:at(p.pos),stage:0});
        continue;
      }
      const x=p.pos[0],z=p.pos[2],dx=dirX(p.heading),dz=dirZ(p.heading),step=SPEED*STEP;
      const move=cast(w.ground,x,z,dx,dz,step,.40,"ball");
      p.pos[0]+=dx*move;p.pos[2]+=dz*move;
      p.pos[1]=.37+.26*Math.sin(Math.PI*Math.min(1,p.t/p.dur));
      const hit=units(w).find(c=>isAwake(c)&&distToLine(c.pos[0],c.pos[2],x,z,p.pos[0],p.pos[2])<.91);
      if(hit){
        calm(w,hit);setAct(hit,"flat",(5.9+w.tune.dizzyMore)*tough(w));
        info.x.caught++;
        say(w,{type:"boss",what:"caught",pos:at(hit.pos),stage:0});
      }
      if(hit||move<step-1e-6||p.t>=p.dur)Object.assign(p,{act:"off",t:0,dur:REST});
    }
  },
  hint(w){
    const info=w.state.idea!;
    if(w.state.wave!==1||info.x.caught>1||w.state.phaseT<1.5||!units(w).some(c=>c.act==="hunt"&&c.side==="crook"))return null;
    const u=active(w);
    const p=info.parts!.filter(q=>q.act==="ready").sort((a,b)=>flatDist(u.pos,a.pos)-flatDist(u.pos,b.pos))[0];
    return p?{hint:"stamps-wave",at:p.pos}:null;
  },
};

export const postoffice:LevelTable[]=[{idea:letters,waves:[
  crew([1,"grabber"],[4,"sneak"],[1,"dasher"]),
  crew([2,"grabber"],[3,"sneak"],[2,"dasher"]),
  crew([2,"grabber"],[2,"shield"],[3,"sneak"],[2,"dasher"]),
],gentle:[
  crew([1,"grabber"],[2,"sneak"]),
  crew([1,"grabber"],[1,"sneak"],[1,"dasher"]),
  crew([1,"grabber"],[1,"shield"],[1,"dasher"]),
]}];
