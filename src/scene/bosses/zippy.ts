/** Zippy watches the slider and shakes when it catches on a tooth. */
import { Group,Mesh } from "three";
import type { ScenePart } from "../../contract.ts";
import { ZIP_TRACKS } from "../../sim/zip-route.ts";
import { ZIP_STAGES } from "../../worlds/zipperland.ts";
import { createStand } from "../bricks/stand.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { draw,face,J,JOINT,TALL,plushMaterial } from "./zippy/model.ts";
import { bend,moods,pose,type Pose } from "./zippy/poses.ts";

const ON_TAPE=new Set(["ready","zip","jam","reopen","sealed","warn","nip"]);
bossSize.zippy={shade:1.11,high:TALL,wide:1.21};

export function createZippy():ScenePart{
  const root=new Group(),stand=createStand({tall:TALL,thick:1.46,jail:{side:-.21,up:.32,size:.81}});
  const now:Pose=JOINT.map(()=>[0,0,0]);root.name="Zippy";
  let body:Mesh|null=null,rig:ReturnType<typeof plushMaterial>|null=null,eyes:ReturnType<typeof face>|null=null;
  return {
    root,
    async prepare(_setup,world,tier){
      stand.open(world);if(body)return;
      const fine=tier!=="low";
      rig=plushMaterial();eyes=face(fine);body=new Mesh(draw(fine),rig.material);
      body.name="sewn crocodile with moving snout and zipper";body.matrixAutoUpdate=false;body.frustumCulled=false;root.add(body);
    },
    frame(dt,state,_events,alpha,time){
      if(!body||!rig||!eyes)return;
      const b=state.boss;body.visible=stand.frame(state,"zippy",dt,alpha,time);
      if(!b||!body.visible)return;
      body.matrix.copy(stand.matrix);body.matrixWorldNeedsUpdate=true;
      if(!stand.beat)return;
      const k=Math.min(1,b.t/Math.max(.01,b.dur)),soft=stand.first?1:.63;
      const at=b.x.at>=0?b.x.at:b.x.sealed>=0?b.x.sealed:b.x.abandoned>=0?b.x.abandoned:ZIP_STAGES[b.stage-1]?.[0]??0;
      const side=at===0||at===2?-1:1,closed=b.x[`z${at}`]??0;
      bend(rig.bones,now,pose(b.act,b.t,k,stand.way,Math.min(1,stand.speed/3),time,{closed,side}),soft);
      eyes.frame(rig.bones,rig.bones[J.head],moods[b.act]??"smug",stand.tick,[side*(b.act==="jam"?.65:.25),b.act==="zip"||b.act==="jam"?-.44:-.10],soft);
    },
    clear(){body?.geometry.dispose();rig?.material.dispose();body=null;rig=null;eyes=null;root.clear();},
  };
}

export const view:BossView={
  wide:1.3,slim:{back:2.2,lean:.49},
  stage:{at:[-3.4,1.41,1.89],headings:[0,-.12,.15,-.28],keep:[[-5,0,9],[-5,0,3],[-2,3.02,-6.2]],climb:.24,fit:[11.8,11.3],go:.72,back:.94,until:5.43},
  sheet(b,hero,upright){
    if(!ON_TAPE.has(b.act)||b.x.demo)return null;
    // Start backing out as the second zip locks, before the two final zips appear.
    if(b.stage===2&&b.act==="sealed")return {turn:0,back:upright?10.8:9.1,climb:.38,at:[1.41,4.11],lean:.74,most:9.3};
    const available=b.parts?.slice(0,4).filter(p=>p.act==="ready");
    const p=b.x.at>=0?b.parts?.[b.x.at]:available?.sort((a,c)=>
      Math.hypot(a.pos[0]-hero.x,a.pos[2]-hero.z)-Math.hypot(c.pos[0]-hero.x,c.pos[2]-hero.z))[0];
    if(!p)return null;
    const track=ZIP_TRACKS[b.x.at],snag=track?.jam;
    const nearing=snag!==undefined&&!b.x[`fixed${b.x.at}`]&&snag-b.x.s<3.2;
    const retreat=b.act==="jam"||nearing||(b.act==="zip"&&b.x.back===1&&b.t<.45);
    const both=b.stage===3&&b.x.at<0&&available?.length===2;
    const [x,_y,z]=p.pos,lead=b.x.at>=0?-1.85:-1.12;
    // Bias the bend left and up on the display so Switch stays below the back-up area.
    return {
      turn:0,back:upright?8.4:both?9.8:retreat?5.8:4.7,climb:upright?.30:both?.39:retreat?.36:.31,
      at:[both?x*.20:retreat?x+1.04:x*.84,both?6.16:retreat?z+1.55:z+lead],lean:both?.83:retreat?.75:.68,most:12,
    };
  },
};
