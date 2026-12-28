/** The Twins' faces and filling follow both wafer positions while the brace keeps one side still. */
import { Group,Mesh } from "three";
import type { ScenePart } from "../../contract.ts";
import { BRACE,TWIST } from "../../sim/twist.ts";
import { jointed } from "../bricks/pieces.ts";
import { createStand } from "../bricks/stand.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { draw,face,J,JOINT,JOINTS,TALL } from "./crumble/model.ts";
import { bend,mechanism,moodOf,pose,type Pose } from "./crumble/poses.ts";

bossSize.crumble={shade:1.41,high:TALL,wide:1.34};

export function createCrumble():ScenePart {
  const root=new Group(),stand=createStand({tall:TALL,thick:1.67,jail:{up:.25,side:-.22,size:.64}}),now:Pose=JOINT.map(()=>[0,0,0]);
  root.name="cream cookie twins";
  let figure:{mesh:Mesh;rig:ReturnType<typeof jointed>;eyes:ReturnType<typeof face>}|null=null;
  return {
    root,
    async prepare(_setup,world,tier){
      stand.open(world);
      if(figure)return;
      const fine=tier!=="low",rig=jointed(JOINTS,{rim:.58,gloss:.31,tight:24}),eyes=face(fine);
      const mesh=new Mesh(draw(fine),rig.material);
      mesh.name="embossed chocolate wafers and stretched cream";
      mesh.matrixAutoUpdate=false;
      mesh.frustumCulled=false;
      root.add(mesh);
      figure={mesh,rig,eyes};
    },
    frame(dt,state,_events,alpha,time){
      if(!figure)return;
      const b=state.boss,{mesh,rig,eyes}=figure;
      const k=b?Math.min(1,b.t/Math.max(.01,b.dur)):0;
      stand.lift=b?.act==="split"?.075*Math.sin(k*Math.PI):0;
      mesh.visible=stand.frame(state,"crumble",dt,alpha,time);
      if(!b||!mesh.visible)return;
      mesh.matrix.copy(stand.matrix);
      mesh.matrixWorldNeedsUpdate=true;
      if(stand.beat){
        const soft=stand.first?1:.57;
        bend(rig.bones,now,pose(b.act,b.t,k,stand.way,Math.min(1,stand.speed/3),time,mechanism(b)),soft);
        const p=b.parts?.[b.x.grip>=0?TWIST:BRACE]?.pos;
        const glance=p?Math.sin(Math.atan2(p[0]-b.pos[0],b.pos[2]-p[2])-b.heading)*.46:Math.sin(time*.79)*.25;
        eyes.frame(rig.bones,rig.bones[J.head],moodOf(b.act,k),stand.tick,[glance,b.act==="yawn"?.22:-.10],soft);
      }
    },
    clear(){
      if(figure){figure.mesh.geometry.dispose();figure.rig.material.dispose();}
      figure=null;root.clear();
    },
  };
}

export const view:BossView={
  stage:{
    at:[1.19,1.48,.46],headings:[.14,-.11,.28,-.29],keep:[[-4.25,.02,-1.85],[4.25,.02,-1.85],[3.48,.02,1.15],[0,2.73,-1.85]],
    climb:.16,fit:[15.0,9.25],go:.68,back:.85,until:5.83,face:true,
  },
  wide:1.8,slim:{back:2.5,lean:.49},
  sheet(b,hero,upright){
    if(b.x.demo||b.x.done||!b.x.armed||Math.abs(hero.z)>7.5)return null;
    const p=b.parts?.[b.x.grip>=0?TWIST:BRACE];
    if(!p)return null;
    return {turn:0,back:upright?3.32:1.56,climb:.12,at:[upright?p.pos[0]*.27:0,b.pos[2]],lean:upright?.55:.40,most:4.17};
  },
};
