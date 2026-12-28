/** Pose, fabric patches, and tears for Boo-Boo Bear. The clinic draws the flying plasters. */
import { Group, Matrix4, Mesh } from "three";
import type { ScenePart, V3 } from "../../contract.ts";
import { WOUNDS } from "../../worlds/booclinic.ts";
import type { MoodName } from "../bricks/face.ts";
import { matte } from "../bricks/pieces.ts";
import { createStand } from "../bricks/stand.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { bearMaterial, draw, drawPlaster, drawWound, face, J, JOINT, TALL, WOUND_BONES } from "./booboo/model.ts";
import { bend, pose, type Pose } from "./booboo/poses.ts";
import { createTears } from "./booboo/tears.ts";

bossSize.booboo={ shade:1.07, high:TALL, wide:1.21 };
const MOOD: Record<string,MoodName> = { enter:"sad", point:"sad", sniff:"scared", cry:"shout", splash:"shout", relief:"glad", hug:"proud", dizzy:"dizzy", carried:"scared", flying:"dizzy", jailed:"glad" };
const SIZE=[.74,.67,.74,.68], TURN=[-.21,.20,-.07,.04], DEPTH=[.056,.043,.044,.055];

function patches(fine: boolean) {
  const material=matte({ rim:.46, gloss:.13 });
  const patches = WOUNDS.map(({shape},i)=>{
    const sore = new Mesh(drawWound(shape,fine),material), covered = new Mesh(drawPlaster(shape,fine),material);
    const root = new Group(); root.name = `booboo wound ${i}`; root.matrixAutoUpdate = false;
    const [x,y,z]=WOUNDS[i].at, joint=new Matrix4(), scale=new Matrix4(), anchor = new Matrix4().makeRotationY(TURN[i]);
    anchor.setPosition(x,y,z+DEPTH[i]);
    sore.position.z=0;
    covered.position.z=.012;
    root.add(sore,covered);
    return { root,sore,covered,joint,scale,anchor };
  });
  return { patches, dispose(){ for(const p of patches){p.sore.geometry.dispose();p.covered.geometry.dispose();} material.dispose(); } };
}

export function createBooboo(): ScenePart {
  const root=new Group(), stand=createStand({ tall:TALL, jail:{side:-1.0} }), now:Pose=JOINT.map(()=>[0,0,0]);
  root.name="booboo bear";
  let figure: { body:Mesh; rig:ReturnType<typeof bearMaterial>; eyes:ReturnType<typeof face>; patches:ReturnType<typeof patches>; tears:ReturnType<typeof createTears> } | null=null;
  let splash: V3 | undefined;
  return {
    root,
    async prepare(_setup,world,tier){
      stand.open(world);
      if(figure)return;
      const fine=tier!=="low", rig=bearMaterial(), eyes=face(fine), body=new Mesh(draw(fine),rig.material), care=patches(fine), tears=createTears(fine);
      body.name="booboo plush bear";
      body.frustumCulled=false;
      body.matrixAutoUpdate=false;
      body.add(...care.patches.map(p=>p.root));
      root.add(body,tears.mesh);
      figure={body,rig,eyes,patches:care,tears};
      splash=undefined;
    },
    frame(dt,state,events,alpha,time){
      if(!figure)return;
      const b=state.boss, { body,rig,eyes,patches:care,tears }=figure;
      body.visible=stand.frame(state,"booboo",dt,alpha,time);
      if(!b||!body.visible){tears.mesh.visible=false;return;}
      body.matrix.copy(stand.matrix);
      body.matrixWorldNeedsUpdate=true;
      const k=Math.min(1,b.t/Math.max(.01,b.dur)), need=b.x.need??-1;
      if(stand.beat){
        const ease=stand.first?1:.59;
        bend(rig.bones,now,pose(b.act,b.t,k,stand.way,Math.min(1,stand.speed/3),time,need),ease);
        const side=need===0||need===2?-.38:need===1?.43:0;
        eyes.frame(rig.bones,rig.bones[J.head],MOOD[b.act]??"sad",stand.tick,[side,need>0?-.42:.12],ease);
      }
      care.patches.forEach((p,i)=>{
        const mark=b.parts?.[3+i], act=mark?.act;
        p.root.visible=!!mark && act!=="hidden";
        if(!mark||!p.root.visible)return;
        const covered=act==="covered", active=act==="pointed";
        p.sore.visible=!covered;
        p.covered.visible=covered;
        const pop=covered ? .13*Math.sin(Math.PI*Math.min(1,mark.t/.23)) : active ? .035*Math.sin(time*4.4)+.065 : 0;
        const scale=SIZE[i]*(1+pop);
        p.root.matrix.copy(p.joint.multiplyMatrices(rig.bones[WOUND_BONES[i]],p.anchor)).multiply(p.scale.makeScale(scale,scale,scale));
        p.root.matrixWorldNeedsUpdate=true;
      });
      for(const e of events)if(e.type==="boss"&&e.what==="splash"&&e.pos)splash=e.pos;
      const target=b.act==="cry" ? state.warnings.find((w)=>w.id===b.x.m0)?.pos : b.act==="splash" ? splash : undefined;
      tears.show(b.act,b.t,b.dur,time,stand.matrix,rig.bones[J.head],target);
    },
    clear(){
      if(figure){figure.body.geometry.dispose();figure.rig.material.dispose();figure.patches.dispose();figure.tears.dispose();}
      figure=null;
      root.clear();
    },
  };
}

export const view: BossView = {
  stage:{ at:[-1,1.6,1.7],headings:[.28,.42,.61,-.3,-.44],keep:[[0,1.8,-2.15],[-4.25,.2,4.8],[0,.2,5.5],[4.25,.2,4.8]],climb:.13,fit:[12.8,7.1],go:.9,back:.95,until:5.7,face:true },
  tall:true,
  wide:1.4,
  slim:{back:2.25,lean:.40},
};
