/** Grabby joins the hero team with a cape and a little flying claw. */
import { Group,Mesh,Vector3 } from "three";
import { clawMaterial,draw,drawMask,ENAMEL,face,J,JOINT } from "../bosses/grabby/model.ts";
import { bend,moodOf,pose,type Pose } from "../bosses/grabby/poses.ts";
import { createClawShot } from "../bosses/grabby/power.ts";
import { heroAt } from "../bricks/stand.ts";
import { PAL } from "../cast/moves/index.ts";
import { paint } from "../cast/rig.ts";
import { calm } from "../kit.ts";
import type { HeroFile,HeroPart } from "./types.ts";

const SIZE=.631;
function createPart():HeroPart{
  const root=new Group(),now:Pose=JOINT.map(()=>[0,0,0]),shape=new Vector3(.84,.923,.91);
  let body:Mesh|null=null,mask:Mesh|null=null,rig:ReturnType<typeof clawMaterial>|null=null;
  let looks:ReturnType<typeof face>|null=null,power:ReturnType<typeof createClawShot>|null=null,way=0;
  root.name="Grabby hero";
  return {
    root,
    async prepare(tier){
      if(body)return;
      const fine=tier!=="low";
      rig=clawMaterial();looks=face(fine);power=createClawShot(fine);
      body=new Mesh(draw(fine,true),rig.material);mask=new Mesh(drawMask(fine),rig.material);
      body.name="Grabby caped body";mask.name="Grabby bandit mask";
      for(const m of [body,mask]){m.frustumCulled=false;m.matrixAutoUpdate=false;root.add(m);}
      root.add(power.root);
    },
    frame(m,shots,_state,dt,time){
      if(!body||!mask||!rig||!looks||!power)return;
      const reduced=calm(),s=shots[0];
      power.frame(s,time,reduced);
      body.visible=m!==null;mask.visible=!!m&&(m.masked||m.act==="turned");rig.turned.value=mask.visible?1:0;
      if(!m)return;
      way+=m.speed*dt/SIZE;
      heroAt(body.matrix,m,SIZE);body.matrix.scale(shape);body.matrixWorldNeedsUpdate=true;
      if(mask.visible){mask.matrix.copy(body.matrix);mask.matrixWorldNeedsUpdate=true;}
      if(!m.fresh)return;
      // He works the flying claw like a puppeteer. Its position comes from
      // the shot. His own shoulders mirror the pinch, effort and release.
      const using=s&&s.act!=="fade"&&!m.masked&&!m.carried&&!m.carries;
      const act=using?s.act:m.act==="swapIn"?"cheer":m.act;
      const t=using?s.t:m.t,k=using?s.t/Math.max(.01,s.dur):m.k;
      const next=pose(act,t,k,way,Math.min(1,m.speed/6),time,{quiet:reduced});
      if(using){
        const arc=Math.sin(Math.PI*Math.min(1,k)),up=act==="hoist"?1:act==="release"?1-k:0;
        const spread=act==="reach"?.34*arc:act==="release"?.26*arc:0;
        next[J.armL][0]-=.42*up+spread;
        next[J.armR][0]-=.51*up+spread;
        next[J.head][0]-=.12*up;
        next[J.head][2]+=(reduced?.04:.13)*arc;
      }else if(act==="idle"){
        next[J.head][2]+=.073;
        next[J.armL][2]-=.09;next[J.tipL][2]-=.19;
      }
      bend(rig.bones,now,next,.67);
      looks.frame(rig.bones,rig.bones[J.head],moodOf(act,k),m.tick,[.18,using?act==="hoist"?.49:-.21:0]);
    },
    clear(){
      body?.geometry.dispose();mask?.geometry.dispose();rig?.material.dispose();power?.clear();
      root.clear();body=mask=rig=looks=power=null;
    },
  };
}

const CLAY={main:ENAMEL.main,second:ENAMEL.light,third:ENAMEL.navy,trim:ENAMEL.orange,cape:ENAMEL.cape,white:ENAMEL.cream};
export const hero:HeroFile={
  id:"grabby",body:{tall:1.54,top:1.55,thick:.48,wide:.56,stride:.76,swing:0,bob:.024,moves:PAL},
  colors:paint(CLAY),turned:paint(CLAY,{color:ENAMEL.mask,amount:.56}),
  load:async()=>({
    model:{bones:[
      {name:"body",pos:[0,0,0],parent:-1},{name:"head",pos:[0,1.09,0],parent:0},
      ...(["L","R"] as const).flatMap((side,i)=>{
        const x=i?-.38:.38,at=2+i*3;
        return [
          {name:`arm${side}`,pos:[x,.853,.03],parent:0},
          {name:`fore${side}`,pos:[x*1.22,.493,.03],parent:at},
          {name:`hand${side}`,pos:[x*.96,.159,.09],parent:at+1},
        ] as {name:string;pos:[number,number,number];parent:number}[];
      }),
    ]},
    part:createPart(),
  }),
};
