/** The wolf folds into the mouse as the larger shadow frightens him across the stage. */
import { Group,Mesh } from "three";
import type { ScenePart } from "../../contract.ts";
import type { MoodName } from "../bricks/face.ts";
import { jointed } from "../bricks/pieces.ts";
import { createStand } from "../bricks/stand.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { FOCUS_DEPTH } from "../../worlds/shadowstage.ts";
import { draw,face,J,JOINT,JOINTS,MOUSE_TALL } from "./wolfie/model.ts";
import { bend,pose,type Pose } from "./wolfie/poses.ts";

bossSize.wolfie={shade:.88,high:MOUSE_TALL,wide:.91};
const MOOD:Record<string,MoodName>={
  enter:"proud",prowl:"smug",warn:"angry",swipe:"shout",flinch:"scared",flee:"scared",
  trap:"sad",dizzy:"dizzy",carried:"scared",flying:"dizzy",jailed:"sad",
};

export function createWolfie():ScenePart {
  const root=new Group(),stand=createStand({tall:MOUSE_TALL,thick:.84,jail:{side:-.62,up:.25,size:.73}}),now:Pose=JOINT.map(()=>[0,0,0]);
  root.name="shadow wolfie";
  let figure:{body:Mesh;rig:ReturnType<typeof jointed>;eyes:ReturnType<typeof face>}|null=null;
  return {
    root,
    async prepare(_setup,world,tier){
      stand.open(world);
      if(figure)return;
      const fine=tier!=="low",rig=jointed(JOINTS,{rim:.63,gloss:.23,tight:21}),eyes=face(fine);
      const body=new Mesh(draw(fine),rig.material);
      body.name="wolf disguise and mouse on the same rig";
      body.matrixAutoUpdate=false;
      body.frustumCulled=false;
      root.add(body);
      figure={body,rig,eyes};
    },
    frame(dt,state,_events,alpha,time){
      if(!figure)return;
      const {body,rig,eyes}=figure,b=state.boss;
      const shrink=b?.act==="flinch"?Math.min(1,b.t/Math.max(.01,b.dur)):0;
      stand.lift=b?.act==="flinch"?.19*Math.sin(Math.PI*shrink):b?.act==="flee"?.09*Math.abs(Math.sin(stand.way*9)):0;
      body.visible=stand.frame(state,"wolfie",dt,alpha,time);
      if(!b||!body.visible)return;
      body.matrix.copy(stand.matrix);
      body.matrixWorldNeedsUpdate=true;
      if(stand.beat){
        const progress=Math.min(1,b.t/Math.max(.01,b.dur)),soft=stand.first?1:.58,mask=b.x.mask??1;
        bend(rig.bones,now,pose(b.act,b.t,progress,stand.way,Math.min(1,stand.speed/3),time,mask),soft);
        const target=b.act==="warn"?state.warnings.find(w=>w.id===b.x.m0)?.pos:b.parts?.[b.x.lamp]?.pos;
        const side=target?Math.sin(Math.atan2(target[0]-b.pos[0],b.pos[2]-target[2])-b.heading):.25*Math.sin(time*.93);
        eyes.frame(rig.bones,rig.bones[J.head],MOOD[b.act]??"smug",stand.tick,[.5*side,b.act==="flinch"?.38:.08],soft);
      }
    },
    clear(){
      if(figure){figure.body.geometry.dispose();figure.rig.material.dispose();}
      figure=null;root.clear();
    },
  };
}

export const view:BossView={
  stage:{
    at:[-1.40,3.46,1.43],headings:[.16,-.16,.31,-.31],keep:[[-3.8,.04,4.35],[0,4.6,-11.8],[0,1.4,-6.25]],
    climb:.065,fit:[14.9,15.8],go:.74,back:.77,until:5.90,
  },
  wide:1.55,slim:{back:2.20,lean:.44},
  sheet(b,hero,upright){
    if(b.x.demo||!["prowl","warn","swipe"].includes(b.act))return null;
    const lamp=b.parts?.[b.x.lamp];
    if(!lamp||Math.abs(hero.z-lamp.pos[2]+FOCUS_DEPTH)>8.1)return null;
    if(b.stage===3&&upright)return {turn:0,back:15.8,climb:.03,at:[.55,.31],lean:.82,most:5.7};
    return {turn:0,back:upright?4.9:3.3,climb:.06,at:[b.stage===3?0:lamp.pos[0]*.58,-4.55],lean:upright?.51:.43,most:4.7};
  },
};
