/** Dusty drives the real program, shows each arrow, and rolls back from a bad turn. */
import { Group,Matrix4,Mesh } from "three";
import type { ScenePart } from "../../contract.ts";
import { DUSTY_ARROWS,DUSTY_ROUTES } from "../../worlds/rovervalley.ts";
import { createStand } from "../bricks/stand.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { createCommands,type Command } from "./dusty/commands.ts";
import { createDust } from "./dusty/dust.ts";
import { createRover,J,JOINT,TALL } from "./dusty/model.ts";
import { bend,moods,pose,rollWheels,wheelTravel,type Pose } from "./dusty/poses.ts";

const COMMAND:readonly Command[]=["forward","left","right"];
const COURSE=new Set(["enter","ready","turn","drive","shake","back","park","warn","dust"]);
bossSize.dusty={shade:1.30,high:TALL,wide:1.22};

export function createDusty():ScenePart{
  const root=new Group(),stand=createStand({tall:TALL,thick:1.93,jail:{side:-.09,up:.27,size:.78}});
  const now:Pose=JOINT.map(()=>[0,0,0]),drive=wheelTravel(),screen=new Matrix4().makeTranslation(.02,2.727,-.075);
  let vehicle:ReturnType<typeof createRover>|null=null,body:Mesh|null=null,badge:ReturnType<typeof createCommands>|null=null,dust:ReturnType<typeof createDust>|null=null,lastStage=0;
  root.name="Dusty Rover";
  return {
    root,
    async prepare(_setup,world,tier){
      stand.open(world);if(body)return;
      const fine=tier!=="low";
      vehicle=createRover(fine);badge=createCommands(fine);dust=createDust(fine);
      body=new Mesh(vehicle.geometry,vehicle.material);body.matrixAutoUpdate=false;body.frustumCulled=false;
      body.name="Dusty's body and four wheel drive";root.add(body,badge.root,dust.mesh);
    },
    frame(dt,state,events,alpha,time){
      if(!vehicle||!body||!badge||!dust)return;
      const b=state.boss;
      if(b?.id!=="dusty"){
        stand.frame(state,"dusty",dt,alpha,time);body.visible=badge.root.visible=false;dust.hide();drive.reset();lastStage=0;return;
      }
      const k=Math.min(1,b.t/Math.max(.01,b.dur)),show=COURSE.has(b.act),edge=b.x.crater&&(b.act==="shake"||b.act==="drive"||b.act==="back");
      const near=edge?(b.act==="shake"?1:b.act==="back"?1-k:k*k):0;
      stand.lift=show?.13+(b.act==="park"?.081*k:0)-near*.072:0;
      stand.lean=near*.069;
      body.visible=stand.frame(state,"dusty",dt,alpha,time);
      if(!body.visible){badge.root.visible=false;dust.hide();return;}
      if(lastStage!==b.stage){drive.reset();lastStage=b.stage;}
      body.matrix.copy(stand.matrix);body.matrixWorldNeedsUpdate=true;
      const wheels=drive.step(b.pos[0],b.pos[2],Math.PI-b.heading,dt),side=b.x.cmd===1?-1:1;
      if(stand.beat){
        const soft=stand.first?1:.68,speed=Math.min(1,stand.speed/5);
        bend(vehicle.bones,now,pose(b.act,b.t,k,stand.way,speed,time,{side,steer:wheels.steer}),soft);
        vehicle.face.frame(vehicle.bones,vehicle.bones[J.head],moods[b.act]??"glad",stand.tick,[side*(b.act==="turn"?.63:.19),edge?-.46:-.12],soft);
      }
      rollWheels(vehicle.bones,wheels.left,wheels.right,wheels.steer);
      badge.root.visible=show;
      if(show){
        const command=b.act==="shake"?"stop":b.act==="back"?"reverse":b.act==="park"?"ok":COMMAND[b.x.cmd]??"idle";
        badge.root.matrix.copy(stand.matrix).multiply(vehicle.bones[J.head]).multiply(screen);
        badge.root.matrixWorldNeedsUpdate=true;badge.show(command,time,Math.exp(-b.t*9));
      }
      dust.frame(dt,time,state.time,b,events);
    },
    clear(){
      vehicle?.geometry.dispose();vehicle?.material.dispose();badge?.clear();dust?.clear();
      vehicle=badge=dust=null;body=null;root.clear();drive.reset();lastStage=0;
    },
  };
}

export const view:BossView={
  wide:1.8,slim:{back:2.6,lean:.41},
  stage:{at:[-.12,1.51,2.72],headings:[0,.13,-.12,.23],keep:[DUSTY_ARROWS[1].pos,DUSTY_ARROWS[2].pos,[0,3.18,-2.25]],climb:.22,fit:[13.7,10.4],go:.68,back:.83,until:5.28},
  sheet(b,hero,upright){
    if(!COURSE.has(b.act)||b.x.demo)return null;
    const moving=["turn","drive","shake","back","park"].includes(b.act),end=DUSTY_ROUTES[b.stage-1]?.at(-1);
    const x=2.94+hero.x*.12;
    const z=b.act==="park"&&end?end[2]+6.0:moving?6.78:7.42;
    return {turn:0,back:upright?10.2:b.act==="park"?6.9:moving?7.6:7.3,climb:upright?.36:.38,at:[x,z],lean:.74,most:12};
  },
};
