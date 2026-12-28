/** Sir Straightline follows the real grid and comes away dripping from each fountain. */
import { Group,Mesh } from "three";
import type { ScenePart } from "../../contract.ts";
import { ROOK_HOOF,ROOK_LEAF } from "../../worlds/chessgarden.ts";
import { createStand } from "../bricks/stand.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { createChessProps } from "../worlds/chessgarden/pads.ts";
import { draw,face,J,JOINT,marbleMaterial,TALL } from "./rook/model.ts";
import { bend,moodOf,pose,type Pose } from "./rook/poses.ts";
import { createSoak } from "./rook/water.ts";

const BOARD=new Set(["think","slide","splash","reset"]);
const clamp=(n:number)=>Math.max(0,Math.min(1,n));
bossSize.rook={shade:.99,high:TALL,wide:1.23};

export function createRook():ScenePart{
  const root=new Group(),stand=createStand({tall:TALL,thick:1.72,jail:{side:-.65,up:.27,size:.74}}),now:Pose=JOINT.map(()=>[0,0,0]);
  let body:Mesh|null=null,rig:ReturnType<typeof marbleMaterial>|null=null,looks:ReturnType<typeof face>|null=null;
  let props:ReturnType<typeof createChessProps>|null=null,soak:ReturnType<typeof createSoak>|null=null,splash:ReturnType<typeof createSoak>|null=null;
  root.name="Sir Straightline";
  return {
    root,
    async prepare(_setup,world,tier){
      stand.open(world);if(body)return;
      const fine=tier!=="low";
      rig=marbleMaterial();looks=face(fine);props=createChessProps(!fine);soak=createSoak(fine);splash=createSoak(fine);
      body=new Mesh(draw(fine),rig.material);body.name="Clockwork marble tower";body.frustumCulled=false;body.matrixAutoUpdate=false;
      soak.root.matrixAutoUpdate=false;root.add(props.root,body,soak.root,splash.root);
    },
    frame(dt,state,_events,alpha,time){
      if(!body||!rig||!props||!soak||!splash||!looks)return;
      const b=state.boss?.id==="rook"?state.boss:undefined,real=b?.parts?.[0]?.id==="fountain-a";
      props.frame(state,real?b:undefined,time);
      body.visible=stand.frame(state,"rook",dt,alpha,time);
      const wet=b?.x.wet??0;
      soak.root.matrix.copy(stand.matrix);soak.root.matrixWorldNeedsUpdate=true;
      soak.frame(body.visible?wet:0,time);
      const fountain=real&&b.act==="splash"?b.parts?.[b.x.hit]:undefined;
      if(fountain)splash.root.position.set(...fountain.pos);
      splash.frame(0,time,fountain?fountain.t:-1);
      if(!b||!body.visible)return;
      body.matrix.copy(stand.matrix);body.matrixWorldNeedsUpdate=true;rig.wet.value=wet;
      if(!stand.beat)return;
      const k=clamp(b.t/Math.max(.01,b.dur)),soft=stand.first?1:.62;
      bend(rig.bones,now,pose(b.act,b.t,k,stand.way,clamp(stand.speed/8),time,{momentum:b.x.speed,wet,side:b.x.side}),soft);
      const sign=b.parts?.[4],look=sign&&sign.act!=="off"?Math.sign(sign.pos[0]-b.pos[0])*.28:Math.sin(time*.9)*.23;
      looks.frame(rig.bones,rig.bones[J.head],moodOf(b.act,k),stand.tick,[look,b.act==="slide"?-.06:.12],soft);
    },
    clear(){body?.geometry.dispose();rig?.material.dispose();props?.dispose();soak?.clear();splash?.clear();root.clear();body=null;rig=null;looks=null;props=null;soak=null;splash=null;},
  };
}

export const view:BossView={
  wide:1.55,slim:{back:2.9,lean:.46},
  stage:{at:[.75,1.16,-.62],headings:[0,.115,-.14],keep:[[-3.05,1.7,-1],[6.1,.23,-1]],climb:.43,fit:[16.2,13.9],go:.72,back:.85,until:5.39},
  sheet(b,hero,upright){
    if(!b.parts?.length||b.x.demo||!BOARD.has(b.act))return null;
    const switchAt=b.stage===2?ROOK_HOOF:ROOK_LEAF;
    const nearPlate=b.stage>1&&Math.hypot(hero.x-switchAt[0],hero.z-switchAt[2])<3.6;
    const x=(nearPlate?3.05:b.stage>1?2.32:1.17)+Math.max(-.37,Math.min(.37,b.pos[0]*.063));
    const z=3.26+.25*clamp((hero.z-4)/7);
    return {turn:.06,back:upright?13.55:11.7,climb:upright?.40:.41,at:[x,z],lean:.91,most:15};
  },
};
