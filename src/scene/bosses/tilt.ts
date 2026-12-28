/** Tilt, with chrome reflections rotating independently of his expression. */
import { Group } from "three";
import type { ScenePart } from "../../contract.ts";
import { FIRST } from "../../sim/flippers.ts";
import { PADS } from "../../worlds/pinball.ts";
import { createStand } from "../bricks/stand.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { createTiltRig,J,JOINT,TALL } from "./tilt/model.ts";
import { bend,moodOf,pose,pulseOf,type Pose } from "./tilt/poses.ts";

bossSize.tilt={shade:.78,high:TALL,wide:.75};

export function createTilt():ScenePart{
  const root=new Group(),stand=createStand({tall:TALL,thick:1.36,jail:{side:-.21,up:.22,size:.72}});
  const now:Pose=JOINT.map(()=>[0,0,0]);root.name="Tilt";
  let rig:ReturnType<typeof createTiltRig>|null=null;
  return {
    root,
    async prepare(_setup,world,tier){
      stand.open(world);
      if(!rig){rig=createTiltRig(tier!=="low");root.add(rig.root);}
    },
    frame(dt,state,_events,alpha,time){
      if(!rig)return;
      const b=state.boss,show=stand.frame(state,"tilt",dt,alpha,time);
      rig.root.visible=show&&!(b?.act==="sink"&&b.parts?.[FIRST]?.act==="hidden");
      if(!b||!rig.root.visible)return;
      rig.root.matrix.copy(stand.matrix);rig.root.matrixWorldNeedsUpdate=true;
      const k=Math.min(1,b.t/Math.max(.01,b.dur));rig.pulse(pulseOf(b.act,b.t,k));
      if(!stand.beat)return;
      const soft=stand.first?1:.59;
      bend(rig.bones,now,pose(b.act,b.t,k,stand.way,Math.min(1,stand.speed/7),time,{roll:b.x.roll}),soft);
      rig.face.frame(rig.bones,rig.bones[J.head],moodOf(b.act,k),stand.tick,[.32*Math.sin(time*.9),-.15],soft);
    },
    clear(){rig?.clear();rig=null;root.clear();},
  };
}

export const view:BossView={
  wide:2.0,slim:{back:2.5,lean:.55},
  stage:{at:[-1.25,2.1,.6],headings:[.12,-.16,.29,-.31],keep:[[-4.7,0,6.85],[-7.2,0,-7.75],[-8.85,.68,1.45]],climb:.19,fit:[15.8,13],go:.68,back:.83,until:5.87},
  sheet(b,_hero,upright){
    if(b.act==="jackpot"||(b.act==="dizzy"&&b.x.total>=5))
      return {turn:0,back:upright?6.4:3.7,climb:.11,at:[b.pos[0],b.pos[2]],lean:.76,most:11};
    const pad=PADS[b.x.lit];
    if(!pad||b.x.demo||b.act==="enter")return null;
    // Keep the flipper and the pocket in one shot, above the thumb controls.
    const multi=b.stage===3;
    return {turn:0,back:upright?12:multi?9:8,climb:.34,at:[pad[0]*.65,multi?6.4:5.2],lean:multi?.82:.72,most:11};
  },
};
