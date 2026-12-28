/** Frank's hero body and the mustard ribbon left by the actual ink head. */
import { Group,Mesh,Vector3 } from "three";
import { CASING,draw,drawMask,face,J,JOINT,sausageMaterial } from "../bosses/frank/model.ts";
import { createMustard } from "../bosses/frank/mustard.ts";
import { bend,moodOf,pose,type Pose } from "../bosses/frank/poses.ts";
import { heroAt } from "../bricks/stand.ts";
import { PAL } from "../cast/moves/index.ts";
import { paint } from "../cast/rig.ts";
import { calm } from "../kit.ts";
import type { HeroFile,HeroPart } from "./types.ts";

const SIZE=.753, SHORT=.465;
function createPart():HeroPart{
  const root=new Group(),now:Pose=JOINT.map(()=>[0,0,0]),shape=new Vector3(1,1,SHORT);
  root.name="Frank Longdog hero";
  let body:Mesh|null=null,mask:Mesh|null=null,rig:ReturnType<typeof sausageMaterial>|null=null;
  let eyes:ReturnType<typeof face>|null=null,mustard:ReturnType<typeof createMustard>|null=null,way=0;
  return {
    root,
    async prepare(tier){
      if(body)return;
      const fine=tier!=="low";
      rig=sausageMaterial();eyes=face(fine);
      body=new Mesh(draw(fine,true),rig.material);mask=new Mesh(drawMask(fine),rig.material);
      body.name="Frank's short caped figure";mask.name="Frank's bandit mask";
      for(const m of [body,mask]){m.frustumCulled=false;m.matrixAutoUpdate=false;root.add(m);}
      mustard=createMustard(fine);root.add(mustard.root);
    },
    frame(m,shots,_state,dt,time){
      if(!body||!mask||!rig||!eyes||!mustard)return;
      const shot=shots[0],reduced=calm();
      mustard.frame(shot,time,reduced);
      body.visible=m!==null;
      mask.visible=!!m&&(m.masked||m.act==="turned");
      rig.turned.value=mask.visible?1:0;
      if(!m)return;
      way+=m.speed*dt/SIZE;
      heroAt(body.matrix,m,SIZE);body.matrix.scale(shape);body.matrixWorldNeedsUpdate=true;
      if(mask.visible){mask.matrix.copy(body.matrix);mask.matrixWorldNeedsUpdate=true;}
      if(!m.fresh)return;
      const power=shot?.act==="squirt",act=power?"squirt":m.act==="swapIn"?"cheer":m.act;
      const t=power?shot.t:m.t,k=power?shot.t/Math.max(.01,shot.dur):m.k;
      bend(rig.bones,now,pose(act,t,k,way,Math.min(1,m.speed/6),reduced?time*.57:time),.62);
      eyes.frame(rig.bones,rig.bones[J.head],moodOf(act,k),m.tick);
    },
    clear(){
      body?.geometry.dispose();mask?.geometry.dispose();rig?.material.dispose();mustard?.clear();
      root.clear();body=mask=rig=eyes=mustard=null;
    },
  };
}

const CLAY={main:CASING.coral,second:CASING.peach,third:CASING.crust,trim:CASING.yellow,cape:CASING.bib,white:CASING.cream};
export const hero:HeroFile={
  id:"frank",body:{tall:1.57,top:1.60,thick:.56,wide:.55,stride:.74,swing:0,bob:.023,moves:PAL},
  colors:paint(CLAY),turned:paint(CLAY,{color:"#603f7e",amount:.63}),
  load:async()=>({
    model:{bones:[
      {name:"body",pos:[0,0,0],parent:-1},{name:"head",pos:[0,.9,.659],parent:0},
      ...(["L","R"] as const).flatMap((s,i)=>{
        const x=i?-.338:.338,at=2+i*3;
        return [
          {name:`arm${s}`,pos:[x,.555,.644],parent:0},
          {name:`fore${s}`,pos:[x,.392,.661],parent:at},
          {name:`hand${s}`,pos:[x,.147,.675],parent:at+1},
        ] as {name:string;pos:[number,number,number];parent:number}[];
      }),
    ]},
    part:createPart(),
  }),
};
