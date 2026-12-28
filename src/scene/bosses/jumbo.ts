/** Jumbo's moving landing gear, bank and wind. The scene draws the runway from simulation parts. */
import { Group,Mesh } from "three";
import type { ScenePart,V3 } from "../../contract.ts";
import type { MoodName } from "../bricks/face.ts";
import { jointed } from "../bricks/pieces.ts";
import { createStand } from "../bricks/stand.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { createGust } from "./jumbo/gust.ts";
import { draw,face,J,JOINT,JOINTS,TALL } from "./jumbo/model.ts";
import { bend,pose,type Pose } from "./jumbo/poses.ts";

bossSize.jumbo={shade:1.30,high:TALL,wide:2.15};
const MOOD:Record<string,MoodName>={
  enter:"glad",loop:"asleep",aim:"angry",gust:"shout",approach:"glad",land:"scared",taxi:"glad",
  takeoff:"proud",dizzy:"dizzy",carried:"scared",flying:"dizzy",jailed:"sad",
};

export function createJumbo():ScenePart {
  const root=new Group(),stand=createStand({tall:TALL,thick:2.1,jail:{size:.64,up:.25}}),now:Pose=JOINT.map(()=>[0,0,0]);
  root.name="jumbo";
  let figure:{body:Mesh;rig:ReturnType<typeof jointed>;eyes:ReturnType<typeof face>;gust:ReturnType<typeof createGust>}|null=null;
  let gustTarget:V3|undefined;
  return {
    root,
    async prepare(_setup,world,tier){
      stand.open(world);
      if(figure)return;
      const fine=tier!=="low",rig=jointed(JOINTS,{rim:.62,gloss:.37,tight:26}),eyes=face(fine);
      const body=new Mesh(draw(fine),rig.material),gust=createGust(fine);
      body.name="jumbo linked plane and landing gear";
      body.matrixAutoUpdate=false;
      body.frustumCulled=false;
      root.add(body,gust.mesh);
      figure={body,rig,eyes,gust};
      gustTarget=undefined;
    },
    frame(dt,state,events,alpha,time){
      if(!figure)return;
      const {body,rig,eyes,gust}=figure,b=state.boss;
      body.visible=stand.frame(state,"jumbo",dt,alpha,time);
      if(!b||!body.visible){gust.mesh.visible=false;return;}
      body.matrix.copy(stand.matrix);
      body.matrixWorldNeedsUpdate=true;
      const danger=b.act==="aim"?state.warnings.find(w=>w.id===b.x.m0):undefined;
      const warning:V3|undefined=danger?.shape.kind==="line"?[(danger.pos[0]+danger.shape.to[0])*.5,.1,(danger.pos[2]+danger.shape.to[2])*.5]:danger?.pos;
      for(const e of events)if(e.type==="boss"&&e.what==="gust")gustTarget=e.pos;
      if(stand.beat){
        const k=Math.min(1,b.t/Math.max(.01,b.dur)),soft=stand.first?1:.57;
        bend(rig.bones,now,pose(b.act,b.t,k,stand.way,Math.min(1,stand.speed/3),time,b.x.bank??0),soft);
        const goal=warning??b.parts?.[b.x.next]?.pos;
        const side=goal?Math.sin(Math.atan2(goal[0]-b.pos[0],b.pos[2]-goal[2])-b.heading):Math.sin(time*.76);
        eyes.frame(rig.bones,rig.bones[J.head],MOOD[b.act]??"smug",stand.tick,[.49*side,b.act==="land"?-.27:.04],soft);
      }
      gust.show(b.act,b.t,b.dur,time,stand.matrix,rig.bones[J.head],warning??gustTarget);
    },
    clear(){
      if(figure){figure.body.geometry.dispose();figure.rig.material.dispose();figure.gust.dispose();}
      figure=null;root.clear();
    },
  };
}

export const view:BossView={
  stage:{
    at:[-1.3,2.10,.85],headings:[.83,.96,1.08,-.79,-.95],
    keep:[[0,0,-9],[0,0,7.56],[-7.5,4.2,-7.5],[0,2.6,-5]],
    climb:.16,fit:[19,13.2],go:.72,back:.88,until:5.88,
  },
  tall:true,
  wide:2.5,
  slim:{back:3.5,lean:.45},
};
