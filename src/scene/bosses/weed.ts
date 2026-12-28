/** Wally Weed's petals, seed crown and blows. The garden scene grows the sunflowers. */
import { Group,Mesh } from "three";
import type { ScenePart,V3 } from "../../contract.ts";
import type { MoodName } from "../bricks/face.ts";
import { jointed } from "../bricks/pieces.ts";
import { createStand } from "../bricks/stand.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { createGust } from "./weed/gust.ts";
import { draw,face,J,JOINT,JOINTS,TALL } from "./weed/model.ts";
import { bend,pose,type Pose } from "./weed/poses.ts";

bossSize.weed={shade:1.05,high:TALL,wide:1.26};
const MOOD:Record<string,MoodName>={enter:"proud",sun:"smug",aim:"angry",gust:"shout",shade:"scared",dizzy:"dizzy",carried:"scared",flying:"dizzy",jailed:"sad"};

export function createWeed():ScenePart {
  const root=new Group(), stand=createStand({tall:TALL,jail:{side:-.95,up:.37}}), now:Pose=JOINT.map(()=>[0,0,0]);
  root.name="wally weed";
  let figure:{body:Mesh;rig:ReturnType<typeof jointed>;eyes:ReturnType<typeof face>;gust:ReturnType<typeof createGust>}|null=null;
  let gustTarget:V3|undefined;
  return {
    root,
    async prepare(_setup,world,tier){
      stand.open(world);
      if(figure)return;
      const fine=tier!=="low", rig=jointed(JOINTS,{rim:.58,gloss:.24,tight:21}), eyes=face(fine), body=new Mesh(draw(fine),rig.material), gust=createGust(fine);
      body.name="wally folded leaves and crown";
      body.matrixAutoUpdate=false;
      body.frustumCulled=false;
      root.add(body,gust.mesh);
      figure={body,rig,eyes,gust};
      gustTarget=undefined;
    },
    frame(dt,state,events,alpha,time){
      if(!figure)return;
      const {body,rig,eyes,gust}=figure,b=state.boss;
      body.visible=stand.frame(state,"weed",dt,alpha,time);
      if(!b||!body.visible){gust.mesh.visible=false;return;}
      body.matrix.copy(stand.matrix);
      body.matrixWorldNeedsUpdate=true;
      const warning=b.act==="aim"?state.warnings.find(w=>w.id===b.x.m0)?.pos:undefined;
      for(const e of events)if(e.type==="boss"&&e.what==="gust"&&e.pos)gustTarget=e.pos;
      if(stand.beat){
        const k=Math.min(1,b.t/Math.max(.01,b.dur)), soft=stand.first?1:.57;
        bend(rig.bones,now,pose(b.act,b.t,k,stand.way,Math.min(1,stand.speed/3),time),soft);
        const goal=warning??b.parts?.[b.x.need]?.pos, direction=goal?Math.atan2(goal[0]-b.pos[0],b.pos[2]-goal[2]):b.heading;
        eyes.frame(rig.bones,rig.bones[J.head],MOOD[b.act]??"smug",stand.tick,[.63*Math.sin(direction-b.heading),b.act==="sun"?-.19:.10],soft);
      }
      gust.show(b.act,b.t,b.dur,time,stand.matrix,rig.bones[J.head],b.act==="aim"?warning:gustTarget);
    },
    clear(){
      if(figure){figure.body.geometry.dispose();figure.rig.material.dispose();figure.gust.dispose();}
      figure=null;root.clear();
    },
  };
}

export const view: BossView={
  stage:{ at:[-1.85,2.15,-2.8],headings:[.61,.78,.96,-.55,-.75],keep:[[-3.9,2.9,1.6],[0,1.75,-7],[-3.9,.3,1.6]],climb:.13,fit:[12.9,8.8],go:.95,back:1.0,until:5.77 },
  tall:true,
  wide:1.8,
  slim:{back:2.4,lean:.46},
};
