/** Captain Pincer scuttles, raises his foam sword, and follows the announced swing line. */
import { Group,Mesh } from "three";
import type { ScenePart,V3 } from "../../contract.ts";
import { BOARD,CHEST } from "../../sim/treasure.ts";
import { jointed } from "../bricks/pieces.ts";
import { createStand } from "../bricks/stand.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { draw,face,J,JOINT,JOINTS,TALL } from "./pincer/model.ts";
import { bend,moodOf,pose,type Pose } from "./pincer/poses.ts";
import { createSwish } from "./pincer/swish.ts";

bossSize.pincer={shade:1.29,high:TALL,wide:1.26};

export function createPincer():ScenePart {
  const root=new Group(),stand=createStand({tall:TALL,thick:1.60,jail:{side:-.53,up:.31,size:.70}}),current:Pose=JOINT.map(()=>[0,0,0]);
  root.name="captain pincer";
  let figure:{body:Mesh;rig:ReturnType<typeof jointed>;eyes:ReturnType<typeof face>;swish:ReturnType<typeof createSwish>}|null=null;
  let beam:{at:V3;to:V3;width:number}|undefined,side=0,last=-1,oldX=0,oldZ=0;
  return {
    root,
    async prepare(_setup,world,tier){
      stand.open(world);
      if(figure)return;
      const fine=tier!=="low",rig=jointed(JOINTS,{rim:.64,gloss:.34,tight:23}),eyes=face(fine),swish=createSwish(fine);
      const body=new Mesh(draw(fine),rig.material);
      body.name="painted pirate crab and foam cutlass";
      body.matrixAutoUpdate=false;body.frustumCulled=false;
      root.add(body,swish.root);
      beam=undefined;last=-1;side=0;
      figure={body,rig,eyes,swish};
    },
    frame(dt,state,_events,alpha,time){
      if(!figure)return;
      const {body,rig,eyes,swish}=figure,b=state.boss;
      body.visible=stand.frame(state,"pincer",dt,alpha,time);
      if(!b||!body.visible){swish.root.visible=false;return;}
      body.matrix.copy(stand.matrix);
      body.matrixWorldNeedsUpdate=true;
      const warning=state.warnings.find(w=>w.id===b.x.m0);
      if(warning?.shape.kind==="line"){
        beam={at:warning.pos,to:warning.shape.to,width:warning.shape.w};
      }
      if(b.act!=="warn"&&b.act!=="swing")beam=undefined;
      if(b.act==="swing"){
        const at=beam?.at??b.pos, to:V3=beam?.to??[b.pos[0]+4.08*Math.sin(b.heading),0,b.pos[2]-4.08*Math.cos(b.heading)];
        swish.frame(at,to,b.t,b.dur,beam?.width);
      }else swish.root.visible=false;
      if(last!==state.time){
        const x=b.pos[0]-oldX,z=b.pos[2]-oldZ,d=Math.hypot(x,z);
        const goal=last>=0&&d>.002&&d<1.18?(Math.cos(stand.yaw)*x-Math.sin(stand.yaw)*z)/d:0;
        side+=(goal-side)*.73;
        oldX=b.pos[0];oldZ=b.pos[2];last=state.time;
      }
      if(stand.beat){
        const k=Math.min(1,b.t/Math.max(.01,b.dur)),soft=stand.first?1:.57;
        bend(rig.bones,current,pose(b.act,b.t,k,stand.way,Math.min(1,stand.speed/2.2),time,{side}),soft);
        const target=warning?.shape.kind==="line"?warning.shape.to:state.units.find(u=>u.id===state.active)?.pos;
        const glance=target?Math.sin(Math.atan2(target[0]-b.pos[0],b.pos[2]-target[2])-b.heading):0;
        eyes.frame(rig.bones,rig.bones[J.head],moodOf(b.act,k),stand.tick,[.51*glance,b.act==="found"?-.26:.08],soft);
      }
    },
    clear(){
      if(figure){figure.body.geometry.dispose();figure.rig.material.dispose();figure.swish.clear();}
      figure=null;root.clear();
    },
  };
}

export const view:BossView={
  stage:{
    at:[.02,1.85,2.65],headings:[.17,-.17,.34,-.31],
    keep:[[0,2.42,8.55],[0,2.6,-6.10],[-.1,.08,.1],[-8.6,1.57,0],[8.8,1.03,6.7]],
    climb:.30,fit:[17.0,12.0],go:.69,back:.84,until:5.84,
  },
  wide:1.47,slim:{back:2.23,lean:.48},
  sheet(b,hero,upright){
    if(b.x.demo||["warn","swing","carried","flying","dizzy","jailed"].includes(b.act))return null;
    const chest=b.parts?.[CHEST];
    if(chest&&chest.act!=="hidden"&&(b.act==="found"||b.act==="sneeze")){
      return {turn:.10,back:upright?4.6:2.2,climb:.20,at:[chest.pos[0],chest.pos[2]],lean:.69,most:5.8};
    }
    const board=b.parts?.[BOARD];
    if(board&&Math.hypot(hero.x-board.pos[0],hero.z-board.pos[2])<2.9){
      return {turn:0,back:upright?3.1:1.29,climb:.095,at:[board.pos[0],board.pos[2]],lean:.72,most:3.45};
    }
    if(b.x.read&&Math.abs(hero.x)<10.5&&Math.abs(hero.z)<7.4){
      return {turn:0,back:upright?5.1:2.65,climb:.29,at:[0,0],lean:upright?.60:.45,most:5.7};
    }
    return null;
  },
};
