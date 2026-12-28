/** Splinter as a little woodshop hero. His mallet taps an offcut and the crooks hop. */
import { Group, Mesh } from "three";
import type { PowerShot } from "../../contract.ts";
import { createMalletPower } from "../bosses/splinter/mallet.ts";
import { draw, drawMask, face, J, JOINT, woodMaterial, WOOD } from "../bosses/splinter/model.ts";
import { bend, moods, pose, type Pose } from "../bosses/splinter/poses.ts";
import { heroAt } from "../bricks/stand.ts";
import { PAL } from "../cast/moves/index.ts";
import { paint } from "../cast/rig.ts";
import { shadeUnder } from "../kit.ts";
import type { HeroFile, HeroPart } from "./types.ts";

const SIZE=0.475;
const clamp=(n:number)=>Math.max(0,Math.min(1,n));

export function malletPose(shot:PowerShot) {
  const k=clamp(shot.t/Math.max(.001,shot.dur)), raise=shot.act==="raise", rip=shot.act==="ripple";
  return {
    wind:raise?clamp((k-.24)/.76):1,
    impact:rip?k:raise?0:1,
    fade:shot.act==="fade"?k:0,
    flash:!raise,
  };
}

function createPart():HeroPart {
  const root=new Group(), angles:Pose=JOINT.map(()=>[0,0,0]);
  root.name="Splinter hero";
  let body:Mesh|null=null, hood:Mesh|null=null, rig:ReturnType<typeof woodMaterial>|null=null;
  let look:ReturnType<typeof face>|null=null, power:ReturnType<typeof createMalletPower>|null=null, way=0;
  return {
    root,
    async prepare(tier) {
      if(body)return;
      const fine=tier!=="low";
      rig=woodMaterial();
      look=face(fine);
      body=new Mesh(draw(fine,true),rig.material);
      hood=new Mesh(drawMask(fine),rig.material);
      body.name="Splinter's carved body";
      hood.name="Splinter's painted bandit mask";
      for(const m of [body,hood]){
        m.frustumCulled=false;
        m.matrixAutoUpdate=false;
        root.add(m);
      }
      power=createMalletPower(fine);
      power.root.scale.setScalar(.001);
      root.add(power.root);
    },
    frame(m,shots,_state,dt,time) {
      if(!body||!hood||!rig||!look||!power)return;
      const shot=shots[0];
      power.root.visible=!!shot;
      if(shot){
        const p=malletPose(shot);
        power.root.position.fromArray(shot.pos);
        power.root.rotation.y=Math.PI-shot.heading;
        power.root.scale.setScalar(1);
        power.frame(p.wind,p.impact,p.fade,shot.r,p.flash);
        shadeUnder(shot.pos,.98,(1-p.fade)*.47);
      }
      body.visible=m!==null;
      hood.visible=!!m&&(m.masked||m.act==="turned");
      rig.turned.value=hood.visible?1:0;
      if(!m)return;
      way+=m.speed*dt/SIZE;
      heroAt(body.matrix,m,SIZE);
      body.matrixWorldNeedsUpdate=true;
      if(hood.visible){
        hood.matrix.copy(body.matrix);
        hood.matrixWorldNeedsUpdate=true;
      }
      if(!m.fresh)return;
      const act=m.act==="swapIn"?"cheer":m.act;
      bend(rig.bones,angles,pose(act,m.t,m.k,way,Math.min(1,m.speed/6),time),.64);
      look.frame(rig.bones,rig.bones[J.head],moods[act]??"glad",m.tick);
    },
    clear(){
      body?.geometry.dispose();
      hood?.geometry.dispose();
      rig?.material.dispose();
      power?.clear();
      root.clear();
      body=hood=rig=look=power=null;
    },
  };
}

const CLAY={main:WOOD.maple,second:WOOD.pale,third:WOOD.cut,trim:WOOD.teal,cape:WOOD.cape,white:WOOD.white};
export const hero:HeroFile={
  id:"splinter",body:{tall:1.61,top:1.64,thick:.46,wide:.55,stride:.77,swing:0,bob:.027,moves:PAL},
  colors:paint(CLAY),turned:paint(CLAY,{color:"#564b79",amount:.62}),
  load:async()=>({
    model:{bones:[
      {name:"body",pos:[0,0,0],parent:-1},{name:"head",pos:[0,.94,.019],parent:0},
      ...(["L","R"] as const).flatMap((side,i)=>{
        const x=i?-.414:.414,at=2+i*3;
        return [
          {name:`arm${side}`,pos:[x,.85,0],parent:0},
          {name:`fore${side}`,pos:[x,.63,.083],parent:at},
          {name:`hand${side}`,pos:[x,.49,.144],parent:at+1},
        ] as {name:string;pos:[number,number,number];parent:number}[];
      }),
    ]},
    part:createPart(),
  }),
};
