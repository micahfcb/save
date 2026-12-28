/** The practice pinball and Tilt's second ball, both following the real table. */
import { Group } from "three";
import type { Boss } from "../../../contract.ts";
import { FIRST,type PinPart } from "../../../sim/flippers.ts";
import { BALL_R } from "../../../worlds/pinball.ts";
import { createTiltRig,J,JOINT } from "../../bosses/tilt/model.ts";
import { bend,moodOf,pose,pulseOf,type Pose } from "../../bosses/tilt/poses.ts";
import { spot } from "../racetrack/forge.ts";

export function createBalls(low:boolean){
  const root=new Group(),balls=[0,1].map(()=>{
    const rig=createTiltRig(!low),now:Pose=JOINT.map(()=>[0,0,0]);
    root.add(rig.root);
    return {rig,now,tick:-1,act:"hidden"};
  });
  root.name="practice ball and multiball";
  return {
    root,
    frame(parts:Boss["parts"]|undefined,boss:boolean,time:number){
      for(const [i,ball] of balls.entries()){
        const p=parts?.[FIRST+i] as PinPart|undefined;
        const {rig,now}=ball,visible=!!p&&p.act!=="hidden"&&(i>0||!boss);
        rig.root.visible=visible;
        if(!p||!visible){ball.act="hidden";continue;}
        const size=boss?1:.88,turn=Math.PI-p.heading,k=Math.min(1,p.t/Math.max(.01,p.dur)),tick=Math.floor(time*14);
        rig.root.matrix.copy(spot(p.pos[0],p.pos[1]-BALL_R*size,p.pos[2],turn,size));
        rig.root.matrixWorldNeedsUpdate=true;
        rig.pulse(pulseOf(p.act,p.t,k));
        if(ball.tick!==tick||ball.act!==p.act){
          const soft=ball.act==="hidden"?1:.62;
          bend(rig.bones,now,pose(p.act,p.t,k,0,p.act==="ready"?0:.85,time,{roll:p.roll}),soft);
          rig.face.frame(rig.bones,rig.bones[J.head],moodOf(p.act,k),tick,[0,0],soft);
          ball.tick=tick;ball.act=p.act;
        }
      }
    },
    dispose(){for(const {rig} of balls)rig.clear();root.clear();},
  };
}
