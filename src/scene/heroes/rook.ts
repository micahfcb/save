/** Sir Straightline's cape, with a straight skate wake slaved to the actual hero. */
import { Group,Mesh } from "three";
import { draw,drawMask,face,J,JOINT,MARBLE,marbleMaterial } from "../bosses/rook/model.ts";
import { bend,moodOf,pose,type Pose } from "../bosses/rook/poses.ts";
import { createSlide,slidePose } from "../bosses/rook/slide.ts";
import { heroAt } from "../bricks/stand.ts";
import { PAL } from "../cast/moves/index.ts";
import { paint } from "../cast/rig.ts";
import { calm } from "../kit.ts";
import type { HeroFile,HeroPart } from "./types.ts";

const SIZE=.47;
function createPart():HeroPart {
  const root=new Group(), now:Pose=JOINT.map(()=>[0,0,0]);
  root.name="Sir Straightline hero";
  let body:Mesh|null=null,mask:Mesh|null=null,rig:ReturnType<typeof marbleMaterial>|null=null;
  let eyes:ReturnType<typeof face>|null=null,slide:ReturnType<typeof createSlide>|null=null,way=0;
  return {
    root,
    async prepare(tier){
      if(body)return;
      const fine=tier!=="low";
      rig=marbleMaterial();eyes=face(fine);
      body=new Mesh(draw(fine,true),rig.material);mask=new Mesh(drawMask(fine),rig.material);
      body.name="Sir Straightline's marble tower";mask.name="Sir Straightline's turned visor";
      for(const m of [body,mask]){m.frustumCulled=false;m.matrixAutoUpdate=false;root.add(m);}
      slide=createSlide(fine);slide.root.scale.setScalar(.001);root.add(slide.root);
    },
    frame(m,shots,_state,dt,time){
      if(!body||!mask||!rig||!eyes||!slide)return;
      const shot=shots[0],fx=shot?slidePose(shot):null,reduced=calm();
      slide.root.scale.setScalar(1);slide.frame(shot,time,reduced);
      body.visible=m!==null;mask.visible=!!m&&(m.masked||m.act==="turned");
      rig.turned.value=mask.visible?1:0;
      if(!m)return;
      way+=dt*m.speed/SIZE;heroAt(body.matrix,m,SIZE);body.matrixWorldNeedsUpdate=true;
      if(mask.visible){mask.matrix.copy(body.matrix);mask.matrixWorldNeedsUpdate=true;}
      if(!m.fresh)return;
      const act=fx?.slide?"slide":fx?.skid?"reset":m.act==="swapIn"?"cheer":m.act;
      const t=fx&&shot?shot.t:m.t,k=fx?fx.k:m.k;
      const pace=fx?.slide?1:Math.min(1,m.speed/6), v=reduced?time*.57:time;
      bend(rig.bones,now,pose(act,t,k,way,pace,v,{momentum:pace}),.67);
      eyes.frame(rig.bones,rig.bones[J.head],moodOf(act,k),m.tick);
    },
    clear(){
      body?.geometry.dispose();mask?.geometry.dispose();rig?.material.dispose();slide?.clear();
      root.clear();body=mask=rig=eyes=slide=null;
    },
  };
}

const CLAY={main:MARBLE.stone,second:MARBLE.rose,third:MARBLE.dark,trim:MARBLE.brass,cape:MARBLE.cape,white:MARBLE.white};
export const hero:HeroFile={
  id:"rook",body:{tall:1.61,top:1.65,thick:.47,wide:.52,stride:.71,swing:0,bob:.021,moves:PAL},
  colors:paint(CLAY),turned:paint(CLAY,{color:"#523c70",amount:.61}),
  load:async()=>({
    model:{bones:[
      {name:"body",pos:[0,0,0],parent:-1},{name:"head",pos:[0,.876,0],parent:0},
      ...(["L","R"] as const).flatMap((side,i)=>{
        const x=i?-.356:.356,at=2+i*3;
        return [
          {name:`arm${side}`,pos:[x,.814,-.032],parent:0},
          {name:`fore${side}`,pos:[x,.705,.031],parent:at},
          {name:`hand${side}`,pos:[x,.61,.094],parent:at+1},
        ] as {name:string;pos:[number,number,number];parent:number}[];
      }),
    ]},
    part:createPart(),
  }),
};
