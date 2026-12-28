/** The corners of Peely's holographic body roll up as the hero draws the glue out. */
import { Group } from "three";
import type { ScenePart } from "../../contract.ts";
import { createStand } from "../bricks/stand.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { createPeel } from "../worlds/stickerbook/peel.ts";
import { createPeelyRig,J,JOINT,TALL } from "./peely/model.ts";
import { bend,curlsOf,glowOf,moodOf,pose,type Pose } from "./peely/poses.ts";

bossSize.peely={shade:1.34,high:TALL,wide:1.66};

export function createPeely():ScenePart{
  const root=new Group(),stand=createStand({tall:TALL,thick:.21,jail:{side:-.23,up:.40,size:.79}});
  const now:Pose=JOINT.map(()=>[0,0,0]);root.name="Peely";
  let rig:ReturnType<typeof createPeelyRig>|null=null,pull:ReturnType<typeof createPeel>|null=null;
  return {
    root,
    async prepare(_setup,world,tier){
      stand.open(world);
      if(rig)return;
      rig=createPeelyRig(tier!=="low");pull=createPeel(tier==="low");
      root.add(rig.root,pull.root);
    },
    frame(dt,state,events,alpha,time){
      if(!rig||!pull)return;
      const b=state.boss;rig.root.visible=stand.frame(state,"peely",dt,alpha,time);
      if(!b||!rig.root.visible){pull.hide();return;}
      const k=Math.min(1,b.t/Math.max(.01,b.dur));
      const curls=curlsOf(b.stage,b.x,b.act,k);
      rig.root.matrix.copy(stand.matrix);rig.root.matrixWorldNeedsUpdate=true;
      rig.peel(curls,glowOf(b.act,b.t,k));
      if(stand.beat){
        const soft=stand.first?1:.57;
        bend(rig.bones,now,pose(b.act,b.t,k,stand.way,Math.min(1,stand.speed/3),time,{corner:b.x.corner,peel:b.x.peel}),soft);
        const looking=b.x.corner===0?-.68:b.x.corner===1?.68:.27*Math.sin(time*1.1);
        rig.face.frame(rig.bones,rig.bones[J.head],moodOf(b.act,b.act==="pulling"?b.x.peel:k),stand.tick,[looking,b.act==="pulling"?-.40:0],soft);
      }
      const holder=b.x.by?state.units.find(u=>u.id===b.x.by):undefined;
      pull.frame(dt,b,curls,stand.matrix,rig.bones[J.body],holder,events,alpha,time);
    },
    clear(){rig?.clear();pull?.dispose();rig=null;pull=null;root.clear();},
  };
}

export const view:BossView={
  wide:1.4,slim:{back:2.3,lean:.44},
  stage:{at:[-.28,1.45,-2.2],headings:[.12,-.14,.28,-.25],keep:[[-1.55,.95,-4.6],[-1.55,0,.65],[1.79,3.55,-5]],climb:.21,fit:[8.5,7.5],go:.63,back:.72,until:5.16},
  sheet(b,hero,upright){
    if(b.x.demo||!["ready","pulling","peel-off","restick","warn","snap"].includes(b.act))return null;
    const active=b.x.corner===0||b.x.corner===1?b.x.corner:b.parts?.findIndex(p=>p.act==="loose")??-1;
    const tab=b.parts?.[active];
    if(!tab)return null;
    const close=Math.hypot(hero.x-tab.pos[0],hero.z-tab.pos[2])<(b.stage===3?15:10);
    if(!close&&b.act!=="pulling")return null;
    const at:[number,number]=[b.pos[0]*.58+tab.pos[0]*.42,b.pos[2]+3.07];
    // On a wide screen, make a little room between the walking hero and the pull arrow.
    const turn=upright?0:(b.stage===3&&b.act!=="pulling"?.08:active===1?-.44:.44);
    return {turn,back:upright?5.6:3.7,climb:upright?.24:.29,at,lean:.70,most:7.5};
  },
};
