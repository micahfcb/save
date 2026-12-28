/** Splinter plants his boots on the same tilted surface that the pegs stand on. */
import { Group,Matrix4,Mesh,Vector3 } from "three";
import type { Boss,ScenePart } from "../../contract.ts";
import { SPLINTER_BOARDS,SPLINTER_HALF,SPLINTER_PEGS } from "../../worlds/sawdust.ts";
import { createStand } from "../bricks/stand.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { createContact } from "../worlds/sawdust/contact.ts";
import { plankSlope } from "../worlds/sawdust/pads.ts";
import { draw,face,J,JOINT,TALL,woodMaterial } from "./splinter/model.ts";
import { bend,moods,pose,type Pose } from "./splinter/poses.ts";

const ON_FLOOR=new Set(["enter","lure","mount","balance","straighten","stamp","settle","warn","clack","dizzy"]);
const TASK=new Set(["lure","mount","balance","straighten","stamp","settle","warn","clack"]);
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
bossSize.splinter={shade:1.13,high:TALL,wide:1.23};

function contact(b:Boss){
  const [x,,z]=b.pos;
  if(!ON_FLOOR.has(b.act))return {lift:0,angle:0};
  for(const [i,p] of SPLINTER_BOARDS.entries()){
    const dx=SPLINTER_HALF.x-Math.abs(x-p[0]),dz=SPLINTER_HALF.z-Math.abs(z-p[2]);
    if(dx<0||dz<0)continue;
    const slope=plankSlope(b,i);
    const fit=b.x.loaded?1:clamp(Math.min(dx,dz)*1.9);
    const y=(p[1]+(z-p[2])*slope)*fit;
    return {lift:b.x.loaded?0:Math.max(0,y-b.pos[1]),angle:Math.atan(slope)*fit};
  }
  return {lift:0,angle:0};
}

export function createSplinter():ScenePart{
  const root=new Group(),stand=createStand({tall:TALL,thick:1.80,jail:{side:-1.05,up:.28}});
  const now:Pose=JOINT.map(()=>[0,0,0]),rotate=new Matrix4(),origin=new Vector3();
  let body:Mesh|null=null,rig:ReturnType<typeof woodMaterial>|null=null;
  let looks:ReturnType<typeof face>|null=null,chips:ReturnType<typeof createContact>|null=null;
  root.name="Splinter, the wooden beaver";
  return {
    root,
    async prepare(_setup,world,tier){
      stand.open(world);
      if(body)return;
      const fine=tier!=="low";
      rig=woodMaterial();looks=face(fine);chips=createContact(!fine);
      body=new Mesh(draw(fine),rig.material);
      body.name="Splinter's joints";body.frustumCulled=false;body.matrixAutoUpdate=false;
      root.add(body,chips.root);
    },
    frame(dt,state,events,alpha,time){
      if(!body||!rig||!looks||!chips)return;
      chips.frame(dt,state.time,events);
      const b=state.boss;
      const floor=b?.id==="splinter"?contact(b):{lift:0,angle:0};
      stand.lift=floor.lift;
      body.visible=stand.frame(state,"splinter",dt,alpha,time);
      if(!b||!body.visible)return;
      body.matrix.copy(stand.matrix);
      if(floor.angle){
        origin.setFromMatrixPosition(body.matrix);
        body.matrix.setPosition(0,0,0).premultiply(rotate.makeRotationX(-floor.angle)).setPosition(origin);
      }
      body.matrixWorldNeedsUpdate=true;
      if(!stand.beat)return;
      const k=clamp(b.t/Math.max(.01,b.dur)),local=floor.angle*Math.cos(stand.yaw);
      const side=(b.x.side||1)*(Math.cos(stand.yaw)<0?-1:1),soft=stand.first?1:.58;
      const speed=clamp(stand.speed/4.2);
      bend(rig.bones,now,pose(b.act,b.t,k,stand.way,speed,time,{tilt:local,impact:b.x.impact,side}),soft);
      const gaze=b.x.loaded?side*.31:.29*Math.sin(time*.72);
      looks.frame(rig.bones,rig.bones[J.head],moods[b.act]??"smug",stand.tick,[gaze,b.x.loaded?-.26:0],soft);
    },
    clear(){body?.geometry.dispose();rig?.material.dispose();chips?.dispose();root.clear();body=null;rig=null;looks=null;chips=null;},
  };
}

export const view:BossView={
  wide:1.5,slim:{back:2.8,lean:.48},
  stage:{at:[-.94,1.62,-.72],headings:[0,.3,-.28,.51],keep:[[-4.8,1.25,2.9],[-4.8,.76,-2.22],[4.8,.76,.2]],climb:.24,fit:[14.4,10.9],go:.75,back:.9,until:5.37},
  sheet(b,hero,upright){
    if(!TASK.has(b.act)||b.x.demo)return null;
    const p=SPLINTER_BOARDS[b.x.board],part=b.parts?.[b.x.loaded?2+b.x.peg:5];
    if(!p||!part)return null;
    const side=b.x.board===0?1:-1;
    const peg=SPLINTER_PEGS[b.stage-1]?.[b.x.peg];
    const nearEnd=!!peg&&peg.z<0;
    const aimZ=nearEnd?.64:b.x.loaded||b.act==="mount"?3.1:part.pos[2]*.24+1.53;
    const leadX=nearEnd?p[0]*.86+.31:p[0]*(upright?.92:.72)+.88;
    return {turn:side*(nearEnd?1.30:.43),back:upright?10.2:nearEnd?8.1:7.55,climb:upright?.36:.34,
      at:[leadX,aimZ+clamp((hero.z-8)/5)*.70],lean:.85,most:13};
  },
};
