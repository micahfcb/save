/** T-Bone carries the completed parts on their intentionally mismatched joints. */
import { Group,Mesh } from "three";
import type { ScenePart,V3 } from "../../contract.ts";
import { SOCKETS } from "../../worlds/fossildig.ts";
import type { MoodName } from "../bricks/face.ts";
import { jointed,matte } from "../bricks/pieces.ts";
import { createStand } from "../bricks/stand.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { spot } from "../worlds/racetrack/forge.ts";
import { draw,drawFossil,drawSocket,face,J,JOINT,JOINTS,SOCKET_BONES,TALL } from "./bones/model.ts";
import { bend,pose,type Pose } from "./bones/poses.ts";

bossSize.bones={shade:1.22,high:TALL,wide:1.17};
const MOOD:Record<string,MoodName>={
  enter:"proud",look:"smug",giggle:"glad",snatch:"smug",rattle:"angry",shake:"shout",
  backwalk:"scared",trip:"shout",dizzy:"dizzy",carried:"scared",flying:"dizzy",jailed:"sad",
};
// Small offsets make the rim visible beyond the ribs, foot, tail, or snout.
const SEATS:[
  offset:V3,yaw:number,pitch:number,scale:number,
][]=[
  [[.04,0,.10],.28,-.07,.78],
  [[0,.037,.07],-.20,-.06,.57],
  [[.10,.04,.065],.60,-.09,.81],
  [[0,-.14,.13],.30,-.49,.83],
];

export function createBones():ScenePart {
  const root=new Group(),stand=createStand({tall:TALL,thick:1.23,jail:{side:-.55,up:.27,size:.68}}),now:Pose=JOINT.map(()=>[0,0,0]);
  root.name="t-bone";
  let figure:{
    body:Mesh;rig:ReturnType<typeof jointed>;eyes:ReturnType<typeof face>;
    ivory:ReturnType<typeof matte>;seats:{empty:Mesh;filled:Mesh}[];
  }|null=null;
  return {
    root,
    async prepare(_setup,world,tier){
      stand.open(world);
      if(figure)return;
      const fine=tier!=="low",rig=jointed(JOINTS,{rim:.59,gloss:.31,tight:24}),eyes=face(fine);
      const body=new Mesh(draw(fine),rig.material),ivory=matte({gloss:.23,tight:22});
      body.name="t-bone fossil rig";
      body.matrixAutoUpdate=false;
      body.frustumCulled=false;
      root.add(body);
      const seats=SOCKETS.map((slot,i)=>{
        const empty=new Mesh(drawSocket(i,fine),ivory),filled=new Mesh(drawFossil(i,fine),ivory);
        empty.name=slot.id;filled.name=`${slot.id} with mismatched fossil`;
        for(const mesh of [empty,filled]){mesh.matrixAutoUpdate=false;mesh.frustumCulled=false;root.add(mesh);}
        return {empty,filled};
      });
      figure={body,rig,eyes,ivory,seats};
    },
    frame(dt,state,_events,alpha,time){
      if(!figure)return;
      const {body,rig,eyes,seats}=figure,b=state.boss;
      const trip=b?.act==="trip"?Math.max(0,1-b.t/.53):0;
      stand.lift=b?.act==="backwalk"?.047*(1+Math.sin(stand.way*10.24)):Math.sin(Math.PI*trip)*.22;
      body.visible=stand.frame(state,"bones",dt,alpha,time);
      if(!b||!body.visible){for(const {empty,filled} of seats)empty.visible=filled.visible=false;return;}
      body.matrix.copy(stand.matrix);
      body.matrixWorldNeedsUpdate=true;
      if(stand.beat){
        const k=Math.min(1,b.t/Math.max(.01,b.dur)),soft=stand.first?1:.57;
        bend(rig.bones,now,pose(b.act,b.t,k,stand.way,Math.min(1,stand.speed/3),time,b.x.joke??0),soft);
        const goal=b.parts?.[b.x.held>=0?b.x.held+SOCKETS.length:Math.max(0,b.x.stolen)]?.pos;
        const side=goal?Math.sin(Math.atan2(goal[0]-b.pos[0],b.pos[2]-goal[2])-b.heading):0;
        const mood=b.x.joke>0?"glad":MOOD[b.act]??"smug";
        eyes.frame(rig.bones,rig.bones[J.head],mood,stand.tick,[.55*side,b.act==="look"?-.22:.02],soft);
      }
      for(const [i,{empty,filled}] of seats.entries()){
        const p=b.parts?.[i+SOCKETS.length],part=b.parts?.[i];
        const [x,y,z]=SOCKETS[i].at,[offset,yaw,pitch,scale]=SEATS[i];
        const match=b.x.held===i;
        empty.visible=p?.act==="open";
        filled.visible=p?.act==="filled";
        if(!empty.visible&&!filled.visible)continue;
        const t=part?.t??1;
        const pulse=filled.visible ? 1+.14*Math.sin(Math.PI*Math.min(1,t/.44)) : match ? 1.10+.04*Math.sin(time*7.1) : 1;
        const mesh=filled.visible?filled:empty;
        const local=spot(x+offset[0],y+offset[1],z+offset[2],yaw,scale*pulse,pitch);
        mesh.matrix.copy(stand.matrix).multiply(rig.bones[SOCKET_BONES[i]]).multiply(local);
        mesh.matrixWorldNeedsUpdate=true;
      }
    },
    clear(){
      if(figure){
        figure.body.geometry.dispose();figure.rig.material.dispose();figure.ivory.dispose();
        for(const {empty,filled} of figure.seats){empty.geometry.dispose();filled.geometry.dispose();}
      }
      figure=null;root.clear();
    },
  };
}

export const view:BossView={
  stage:{
    at:[-.1,1.60,.85],headings:[-.55,-.70,-.91,.44,.62],
    keep:[[0,2.5,-2.55],[-1.7,.48,5.8],[-5.1,.5,4.9],[0,.9,-4.7]],
    climb:.14,fit:[13.8,8.4],go:.73,back:.81,until:5.77,face:true,
  },
  tall:true,wide:1.8,slim:{back:2.2,lean:.52},
};
