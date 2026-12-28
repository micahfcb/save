/** One caped Launchy, with a real hop, exhaust and a radial landing puff. */
import { Group,Mesh } from "three";
import { boostPose,createHop } from "../bosses/launchy/boost.ts";
import { draw,drawMask,face,J,JOINT,PAINT,rocketMaterial } from "../bosses/launchy/model.ts";
import { bend,moodOf,pose,type Pose } from "../bosses/launchy/poses.ts";
import { heroAt } from "../bricks/stand.ts";
import { PAL } from "../cast/moves/index.ts";
import { paint } from "../cast/rig.ts";
import { calm,shadeUnder } from "../kit.ts";
import type { HeroFile,HeroPart } from "./types.ts";

const SIZE=.50;
function createPart():HeroPart{
  const root=new Group(), angles:Pose=JOINT.map(()=>[0,0,0]);
  root.name="Launchy hero";
  let body:Mesh|null=null,mask:Mesh|null=null,rig:ReturnType<typeof rocketMaterial>|null=null;
  let eyes:ReturnType<typeof face>|null=null,hop:ReturnType<typeof createHop>|null=null,way=0;
  return {
    root,
    async prepare(tier){
      if(body)return;
      const fine=tier!=="low";
      rig=rocketMaterial();eyes=face(fine);
      body=new Mesh(draw(fine,true),rig.material);mask=new Mesh(drawMask(fine),rig.material);
      body.name="Launchy's toy rocket cabin";mask.name="Launchy's bandit visor";
      for(const m of [body,mask]){m.frustumCulled=false;m.matrixAutoUpdate=false;root.add(m);}
      hop=createHop(fine);
      hop.root.scale.setScalar(.001);root.add(hop.root);
    },
    frame(m,shots,_state,dt,time){
      if(!body||!mask||!rig||!eyes||!hop)return;
      const shot=shots[0],p=shot?boostPose(shot):null,reduced=calm();
      hop.root.scale.setScalar(1);hop.frame(shot,dt,time,reduced);
      if(shot&&p?.land)shadeUnder(shot.pos,shot.r*.66,.44*(1-p.progress));
      body.visible=m!==null;mask.visible=!!m&&(m.masked||m.act==="turned");
      rig.heat.value=p?.heat??0;rig.turned.value=mask.visible?1:0;
      if(!m)return;
      way+=dt*m.speed/SIZE;heroAt(body.matrix,m,SIZE);body.matrixWorldNeedsUpdate=true;
      if(mask.visible){mask.matrix.copy(body.matrix);mask.matrixWorldNeedsUpdate=true;}
      if(!m.fresh)return;
      const act=p?.boost?"ascent":m.act==="swapIn"?"cheer":m.act;
      const t=p?.boost&&shot?shot.t:m.t,k=p?.boost?p.progress:m.k;
      bend(rig.bones,angles,pose(act,t,k,way,Math.min(1,m.speed/6),time,{thrust:p?.heat,tremble:p?.prime ? .36 : 0}),.64);
      eyes.frame(rig.bones,rig.bones[J.head],moodOf(act,k),m.tick);
    },
    clear(){
      body?.geometry.dispose();mask?.geometry.dispose();rig?.material.dispose();hop?.clear();
      root.clear();body=mask=rig=eyes=hop=null;
    },
  };
}
const CLAY={main:PAINT.cream,second:PAINT.sky,third:PAINT.navy,trim:PAINT.coral,cape:PAINT.cape,white:PAINT.ice};
export const hero:HeroFile={
  id:"launchy",body:{tall:1.61,top:1.65,thick:.47,wide:.6,stride:.72,swing:0,bob:.021,moves:PAL},
  colors:paint(CLAY),turned:paint(CLAY,{color:"#514476",amount:.62}),
  load:async()=>({
    model:{bones:[
      {name:"body",pos:[0,0,0],parent:-1},{name:"head",pos:[0,.76,0],parent:0},
      ...(["L","R"] as const).flatMap((s,i)=>{
        const x=i?-.436:.436,at=2+i*3;
        return [{name:`arm${s}`,pos:[x,.646,-.032],parent:0},
          {name:`fore${s}`,pos:[x,.556,0],parent:at},
          {name:`hand${s}`,pos:[x,.447,.052],parent:at+1},
        ] as {name:string;pos:[number,number,number];parent:number}[];
      }),
    ]},
    part:createPart(),
  }),
};
