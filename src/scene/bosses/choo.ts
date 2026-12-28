/** Chuck's wheel rotation, stack steam and final pillow squash follow the running railway. */
import { Group,Mesh,Vector3 } from "three";
import { STEP,type ScenePart,type V3 } from "../../contract.ts";
import { GAP,TRACK_END } from "../../sim/trackwork.ts";
import { PILLOW } from "../../worlds/trainroom.ts";
import { jointed } from "../bricks/pieces.ts";
import { createStand } from "../bricks/stand.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { createPuff } from "../worlds/trainroom/puff.ts";
import { trackAt } from "../worlds/trainroom/track.ts";
import { draw,face,J,JOINT,JOINTS,STACK_TOP,TALL } from "./choo/model.ts";
import { bend,moodOf,pose,rollWheels,type Pose } from "./choo/poses.ts";
import { createSteam } from "./choo/steam.ts";

bossSize.choo={shade:1.0,high:TALL,wide:1.05};
const ON_RAIL=new Set(["enter","run","brake","back","steam","puff","pillow"]);

export function createChoo():ScenePart {
  const root=new Group(),stand=createStand({tall:TALL,thick:1.50,jail:{side:-.61,up:.30,size:.72}}),current:Pose=JOINT.map(()=>[0,0,0]);
  const chimney=new Vector3();
  root.name="choo choo chuck";
  let figure:{body:Mesh;rig:ReturnType<typeof jointed>;eyes:ReturnType<typeof face>;steam:ReturnType<typeof createSteam>;cloud:ReturnType<typeof createPuff>}|null=null;
  let grade=0, target:V3|undefined;
  return {
    root,
    async prepare(_setup,world,tier){
      stand.open(world);
      if(figure)return;
      const fine=tier!=="low",rig=jointed(JOINTS,{rim:.55,gloss:.37,tight:27}),eyes=face(fine),steam=createSteam(fine),cloud=createPuff(!fine);
      const body=new Mesh(draw(fine),rig.material);
      body.name="painted steam engine and rolling gears";
      body.matrixAutoUpdate=false;
      body.frustumCulled=false;
      root.add(body,steam.root,cloud.mesh);
      grade=0;target=undefined;
      figure={body,rig,eyes,steam,cloud};
    },
    frame(dt,state,events,alpha,time){
      if(!figure)return;
      const {body,rig,eyes,steam,cloud}=figure,b=state.boss;
      const speed=b?.x.speed??0,rail=Math.max(0,(b?.x.rail??0)-speed*STEP*(1-alpha));
      const on=b&&ON_RAIL.has(b.act);
      const slope=on?Math.atan2(trackAt(rail+.78).pos[1]-trackAt(rail-.78).pos[1],1.56):0;
      grade+=(-slope-grade)*(1-Math.exp(-18*dt));
      stand.lean=grade;
      stand.lift=(on||b?.act==="dizzy")?.115:0;
      body.visible=stand.frame(state,"choo",dt,alpha,time);
      if(!b||!body.visible){steam.root.visible=cloud.mesh.visible=false;return;}
      body.matrix.copy(stand.matrix);
      body.matrixWorldNeedsUpdate=true;
      const warning=b.act==="steam"||b.act==="puff"?state.warnings.find((w)=>w.id===b.x.m0)?.pos:undefined;
      if(warning)target=warning;
      for(const e of events)if(e.type==="boss"&&e.what==="puff")target=e.pos;
      const k=Math.min(1,b.t/Math.max(.01,b.dur));
      if(stand.beat){
        const soft=stand.first?1:.57;
        bend(rig.bones,current,pose(b.act,b.t,k,stand.way,Math.min(1,Math.abs(speed)/5.5),time,{rail,speed,sink:b.x.sink}),soft);
        const aim=warning??b.parts?.[GAP+b.x.need]?.pos;
        const side=aim?Math.sin(Math.atan2(aim[0]-b.pos[0],b.pos[2]-aim[2])-b.heading):Math.sin(time*.58)*.31;
        eyes.frame(rig.bones,rig.bones[J.head],moodOf(b.act,k),stand.tick,[.51*side,b.act==="pillow"?-.28:.04],soft);
      }else rollWheels(rig.bones,rail);
      chimney.set(...STACK_TOP).applyMatrix4(rig.bones[J.stack]).applyMatrix4(stand.matrix);
      const strength=b.act==="puff"?1-.42*k:b.act==="steam"?.26+.40*k:b.act==="run"||b.act==="back"?.43+.21*Math.abs(Math.sin(rail*4.21)):b.act==="brake"?.28:b.act==="pillow"?.41*(1-k):0;
      const back:V3=[-Math.sin(stand.yaw),0,-Math.cos(stand.yaw)];
      steam.frame(chimney.toArray(),back,b.act==="puff"?b.t:time*1.25,strength,b.act==="puff"?target:undefined);
      cloud.frame(b.act==="puff"?target:undefined,b.t);
    },
    clear(){
      if(figure){figure.body.geometry.dispose();figure.rig.material.dispose();figure.steam.clear();figure.cloud.dispose();}
      figure=null;root.clear();
    },
  };
}

export const view:BossView={
  stage:{
    at:[2.63,1.60,5.36],headings:[-.26,-.37,-.18],
    keep:[[-10.8,1.4,-4.4],[-5.1,.12,-4.4],[2.42,.10,-3.5],[5.73,1.04,9.6],[-6.7,.72,2.25]],
    climb:.14,fit:[19.2,15.7],go:.69,back:.88,until:5.89,
  },
  wide:1.56,slim:{back:2.21,lean:.40},
  sheet(b,hero,upright){
    if(b.x.demo)return null;
    if(b.x.need<0&&b.x.rail>TRACK_END-7.5&&(b.act==="run"||b.act==="pillow")){
      return {turn:-.14,back:upright?6.4:5.4,climb:.12,at:[PILLOW[0],PILLOW[2]+1.0],lean:.975,most:15.2};
    }
    if(b.x.need<0||!["brake","run","back"].includes(b.act))return null;
    const rack=b.parts?.[b.x.held>=0?b.x.held:b.x.need],gap=b.parts?.[GAP+Math.max(0,b.x.held>=0?b.x.held:b.x.need)];
    if(!rack||!gap || Math.hypot(hero.x-rack.pos[0],hero.z-rack.pos[2])>9.6)return null;
    return {turn:0,back:upright?4.15:2.13,climb:.17,at:[(rack.pos[0]+gap.pos[0])*.50,(rack.pos[2]+gap.pos[2])*.50],lean:upright?.54:.37,most:4.62};
  },
};
