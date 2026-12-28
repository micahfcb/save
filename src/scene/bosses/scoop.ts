/** The three scoops melt bottom first. The puddle keeps the flavor of the scoop that just melted. */
import { Group,Mesh,Vector3 } from "three";
import type { ScenePart,V3 } from "../../contract.ts";
import { SUN_BEAM,SUN_MIRRORS } from "../../worlds/sundae.ts";
import { jointed } from "../bricks/pieces.ts";
import { createStand } from "../bricks/stand.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { createMelt } from "./scoop/melt.ts";
import { DRIP_ANCHORS,draw,face,J,JOINT,JOINTS,SCOOP_BONES,TALL } from "./scoop/model.ts";
import { bend,layersOf,moodOf,pose,type Pose } from "./scoop/poses.ts";

bossSize.scoop={shade:1.44,high:TALL,wide:1.40};

export function createScoop():ScenePart{
  const root=new Group(),stand=createStand({tall:TALL,thick:1.71,jail:{side:-.25,up:.32,size:.85}});
  const now:Pose=JOINT.map(()=>[0,0,0]),tip=new Vector3();
  let body:Mesh|null=null,joints:ReturnType<typeof jointed>|null=null,looks:ReturnType<typeof face>|null=null;
  let fresh:ReturnType<typeof createMelt>|null=null,prior:ReturnType<typeof createMelt>|null=null;
  let flavor=0,history=0,since=-9,melting=false,source:V3=[0,0,0],floor:V3=[0,0,0],oldFloor:V3=[0,0,0];
  root.name="Baron Brainfreeze";
  return {
    root,
    async prepare(_setup,world,tier){
      stand.open(world);if(body)return;
      const fine=tier!=="low";
      joints=jointed(JOINTS,{rim:.87,gloss:.73,tight:32});looks=face(fine);
      body=new Mesh(draw(fine),joints.material);
      body.name="three layered scoops and waffle cape";body.frustumCulled=false;body.matrixAutoUpdate=false;
      fresh=createMelt(fine);prior=createMelt(fine);
      root.add(body,fresh.root,prior.root);
    },
    frame(dt,state,_events,alpha,time){
      if(!body||!joints||!looks||!fresh||!prior)return;
      const b=state.boss;body.visible=stand.frame(state,"scoop",dt,alpha,time);
      if(!b||!body.visible){fresh.hide();prior.hide();melting=false;since=-9;return;}
      const k=Math.min(1,b.t/Math.max(.01,b.dur)),hot=Math.max(0,Math.min(2,b.x.scoop??b.stage-1));
      body.matrix.copy(stand.matrix);body.matrixWorldNeedsUpdate=true;
      if(stand.beat){
        const soft=stand.first?1:.64,layer=layersOf(b.x);
        bend(joints.bones,now,pose(b.act,b.t,k,stand.way,Math.min(1,stand.speed/3),time,{layers:layer,melting:hot}),soft);
        looks.frame(joints.bones,joints.bones[J.head],moodOf(b.act,k,hot),stand.tick,[b.act==="melt"?-.52:.24*Math.sin(time*.93),b.act==="melt"?-.42:0],soft);
      }
      if(b.act==="melt"){
        tip.set(...DRIP_ANCHORS[hot]).applyMatrix4(joints.bones[SCOOP_BONES[hot]]).applyMatrix4(stand.matrix);
        source=[tip.x,Math.max(.16,tip.y),tip.z];
        floor=[b.pos[0]+.30,0,b.pos[2]+.78];
        flavor=hot;melting=true;
        fresh.frame(source,floor,flavor,b.t,b.dur);
      }else{
        if(melting){oldFloor=floor;history=flavor;since=time;melting=false;}
        fresh.hide();
      }
      const wet=1-(time-since)/3.3;
      if(wet>0)prior.frame(oldFloor,oldFloor,history,1,1,wet);else prior.hide();
    },
    clear(){body?.geometry.dispose();joints?.material.dispose();fresh?.clear();prior?.clear();root.clear();body=null;joints=null;looks=null;fresh=prior=null;melting=false;since=-9;},
  };
}

export const view:BossView={
  wide:1.9,slim:{back:2.9,lean:.48},
  stage:{at:[-5.35,2.49,4.1],headings:[.08,-.14,.25,-.31],keep:[SUN_BEAM,[-5,1.65,6],[-.2,5.4,2.4]],climb:.13,fit:[14.8,8.9],go:.69,back:.91,until:5.43},
  sheet(b,hero,upright){
    if(b.x.demo||!["ready","warn","chill","melt","settle"].includes(b.act))return null;
    const aim=SUN_MIRRORS[b.x.aim]??SUN_MIRRORS[b.stage-1];
    if(!aim)return null;
    const nearby=Math.hypot(hero.x-aim[0],hero.z-aim[2])<14;
    if(!nearby&&!["melt","settle"].includes(b.act))return null;
    const cloud=b.parts?.[8];
    // Give the cloud room before it reaches the light, so the moving shadow explains the cutoff.
    if(b.stage===2&&(b.act==="settle"||cloud?.act==="approach"||cloud?.act==="shade"))
      return {turn:0,back:upright?11.3:9.3,climb:.25,at:[-4.65,5.15],lean:.84,most:13};
    if(b.stage===3&&!upright)
      return {turn:0,back:9.0,climb:.29,at:[-2.60,.95],lean:.76,most:12};
    const viewX=b.stage===1?-4.77:aim[0]*.70+b.pos[0]*.30;
    const viewZ=b.act==="melt"?aim[2]*.50+b.pos[2]*.50:aim[2]+1.18;
    return {turn:0,back:upright?7.9:4.55,climb:.19,at:[viewX,viewZ],lean:.68,most:9.3};
  },
};
