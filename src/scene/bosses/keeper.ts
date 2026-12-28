/** The Great Glove gathers, dives and gets up while keeping his place on the goal line. */
import { Group,Mesh } from "three";
import type { ScenePart } from "../../contract.ts";
import { CUP_GOAL_Z } from "../../worlds/cupnight.ts";
import { jointed } from "../bricks/pieces.ts";
import { createStand } from "../bricks/stand.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { draw,face,J,JOINT,JOINTS,TALL } from "./keeper/model.ts";
import { bend,moodOf,pose,type Pose } from "./keeper/poses.ts";

const PITCH=new Set(["enter","ready","fake","gather","dive","open","recover","save","warn","punt","goal"]);
bossSize.keeper={shade:1.48,high:TALL,wide:1.52};

export function createKeeper():ScenePart{
  const root=new Group(),stand=createStand({tall:TALL,thick:1.3,jail:{side:-.24,up:.28,size:.81}});
  const now:Pose=JOINT.map(()=>[0,0,0]);root.name="The Great Glove";
  let body:Mesh|null=null,joints:ReturnType<typeof jointed>|null=null,looks:ReturnType<typeof face>|null=null;
  return {
    root,
    async prepare(_setup,world,tier){
      stand.open(world);if(body)return;
      const fine=tier!=="low";joints=jointed(JOINTS,{rim:.73,gloss:.38,tight:23});looks=face(fine);
      body=new Mesh(draw(fine),joints.material);body.matrixAutoUpdate=false;body.frustumCulled=false;
      body.name="padded fingers and goalkeeper cuff";root.add(body);
    },
    frame(dt,state,_events,alpha,time){
      if(!body||!joints||!looks)return;
      const b=state.boss;body.visible=stand.frame(state,"keeper",dt,alpha,time);
      if(!b||!body.visible)return;
      body.matrix.copy(stand.matrix);body.matrixWorldNeedsUpdate=true;
      if(!stand.beat)return;
      const k=Math.min(1,b.t/Math.max(.01,b.dur)),soft=stand.first?1:.65;
      bend(joints.bones,now,pose(b.act,b.t,k,stand.way,Math.min(1,stand.speed/4),time,{side:b.x.side,commit:b.x.lean}),soft);
      const tracking=Math.max(-.81,Math.min(.81,(state.ball.pos[0]-b.pos[0])*.17));
      looks.frame(joints.bones,joints.bones[J.head],moodOf(b.act,k),stand.tick,[tracking,-.18],soft);
    },
    clear(){body?.geometry.dispose();joints?.material.dispose();body=null;joints=null;looks=null;root.clear();},
  };
}

export const view:BossView={
  wide:1.7,slim:{back:3.3,lean:.46},
  stage:{at:[0,1.47,-.58],headings:[0,.08,-.08],keep:[[-6.4,0,3.6],[6.4,0,3.6],[0,3.55,CUP_GOAL_Z]],climb:.26,fit:[16.5,11.9],go:.72,back:.82,until:5.16},
  sheet(b,hero,upright){
    if(!PITCH.has(b.act)||b.x.demo)return null;
    const finish=["dive","open","goal","save"].includes(b.act)||b.x.ball===2;
    const z=finish?Math.max(.56,hero.z-1.60):Math.max(1.93,hero.z-1.28);
    const lean=finish?.85:.94;
    const x=finish?1.42+hero.x*.09:.78+hero.x*.11;
    return {turn:0,back:(upright?13.6:8.9)+(finish?-.65:0),climb:upright?.30:.34,at:[x,z],lean,most:14.2};
  },
};
