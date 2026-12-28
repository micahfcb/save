/** Big Yawn in his hero cape. The feather drift follows the simulator's actual shot. */
import { Group,Mesh } from "three";
import type { PowerShot,V3 } from "../../contract.ts";
import { createDrift } from "../bosses/yawn/feather.ts";
import { CLOTH,clothMaterial,draw,drawMask,face,J,JOINT } from "../bosses/yawn/model.ts";
import { bend,moodOf,pose,type Pose } from "../bosses/yawn/poses.ts";
import { heroAt } from "../bricks/stand.ts";
import { PAL } from "../cast/moves/index.ts";
import { paint } from "../cast/rig.ts";
import { calm,shadeUnder } from "../kit.ts";
import type { HeroFile,HeroPart } from "./types.ts";

const SIZE=.43;
const clamp=(n:number)=>Math.max(0,Math.min(1,n));
export function featherPose(s:PowerShot){
  const k=clamp(s.t/Math.max(.001,s.dur));
  const cast=s.act==="drift";
  return {land:cast?0:s.act==="fade"?1:Math.min(1,.19+k*2),fade:s.act==="fade"?k:0};
}
function createPart():HeroPart{
  const root=new Group(), angles:Pose=JOINT.map(()=>[0,0,0]);
  root.name="Big Yawn hero";
  const sleepers:V3[]=[];
  let body:Mesh|null=null,hood:Mesh|null=null,rig:ReturnType<typeof clothMaterial>|null=null;
  let looks:ReturnType<typeof face>|null=null,feathers:ReturnType<typeof createDrift>|null=null,way=0;
  return {
    root,
    async prepare(tier){
      if(body)return;
      const fine=tier!=="low";
      rig=clothMaterial();
      looks=face(fine);
      body=new Mesh(draw(fine,true),rig.material);
      hood=new Mesh(drawMask(fine),rig.material);
      body.name="Big Yawn in a hero cape";
      hood.name="Big Yawn's bandit mask";
      for(const m of [body,hood]){m.frustumCulled=false;m.matrixAutoUpdate=false;root.add(m);}
      feathers=createDrift(fine);
      feathers.root.scale.setScalar(.001);
      root.add(feathers.root);
    },
    frame(m,shots,state,dt,time){
      if(!body||!hood||!rig||!looks||!feathers)return;
      const s=shots[0],reduced=calm();
      feathers.root.visible=!!s;
      if(s){
        feathers.root.scale.setScalar(1);
        const p=featherPose(s);
        sleepers.length=0;
        for(const id of s.units??[]){
          const u=state.units.find(unit=>unit.id===id);
          if(u)sleepers.push(u.pos);
        }
        feathers.frame(s.pos,Math.PI-s.heading,s.r,time,p.land,p.fade,reduced,sleepers);
        shadeUnder(s.pos,s.r*(1-p.fade)*.64,.33*(1-p.fade));
      }
      body.visible=m!==null;
      hood.visible=!!m&&(m.masked||m.act==="turned");
      rig.turned.value=hood.visible?1:0;
      if(!m)return;
      way+=m.speed*dt/SIZE;
      heroAt(body.matrix,m,SIZE);
      body.matrixWorldNeedsUpdate=true;
      if(hood.visible){hood.matrix.copy(body.matrix);hood.matrixWorldNeedsUpdate=true;}
      if(!m.fresh)return;
      const act=m.act==="swapIn"?"cheer":m.act;
      bend(rig.bones,angles,pose(act,m.t,m.k,way,Math.min(1,m.speed/6),reduced?time*.63:time),.63);
      looks.frame(rig.bones,rig.bones[J.head],moodOf(act,m.k),m.tick);
    },
    clear(){
      body?.geometry.dispose();hood?.geometry.dispose();rig?.material.dispose();feathers?.clear();
      root.clear();body=hood=rig=looks=feathers=null;
    },
  };
}
const CLAY={main:CLOTH.navy,second:CLOTH.white,third:CLOTH.cap,trim:CLOTH.gold,cape:CLOTH.cape,white:CLOTH.pearl};
export const hero:HeroFile={
  id:"yawn",body:{tall:1.59,top:1.64,thick:.52,wide:.63,stride:.77,swing:0,bob:.027,moves:PAL},
  colors:paint(CLAY),turned:paint(CLAY,{color:"#745482",amount:.63}),
  load:async()=>({
    model:{bones:[
      {name:"body",pos:[0,0,0],parent:-1},{name:"head",pos:[0,.848,.004],parent:0},
      ...(["L","R"] as const).flatMap((side,i)=>{
        const x=i?-.433:.433,at=2+i*3;
        return [{name:`arm${side}`,pos:[x,.765,-.011],parent:0},
          {name:`fore${side}`,pos:[x,.601,.044],parent:at},
          {name:`hand${side}`,pos:[x,.446,.081],parent:at+1},
        ] as {name:string;pos:[number,number,number];parent:number}[];
      }),
    ]},
    part:createPart(),
  }),
};
