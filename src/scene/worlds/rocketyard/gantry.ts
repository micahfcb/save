/** Riveted towers, liquid fuel tanks and sprung rubber bumpers. */
import { BoxGeometry,CylinderGeometry,Mesh,SphereGeometry,type Vector3 } from "three";
import type { WorldSpec } from "../../../contract.ts";
import { jointed,piecesOf,type Piece } from "../../bricks/pieces.ts";
import { createAway } from "../away.ts";

export function gantry(spec:WorldSpec,low:boolean){
  const p:Piece[]=[],solids=[...spec.solids],hide=createAway(solids);
  const rig=jointed(solids.length,{rim:.46,gloss:.58});
  const box=new BoxGeometry(),tube=new CylinderGeometry(1,1,1,low?14:22),cap=new SphereGeometry(1,low?8:14,low?5:8);
  const dark="#343959",white="#e0efef",red="#e74932",beacon="#ffca54",blue="#4398bc";
  for(const [bone,s] of solids.entries()){
    const beam=(x:number,y:number,z:number,w:number,h:number,d:number,color:string,a=0,glow=0)=>
      p.push({bone,shape:box,at:[x,y,z],size:[w,h,d],turn:[0,0,a],color,glow});
    const tank=(x:number,y:number,w:number,h:number,color:string)=>
      p.push({bone,shape:tube,at:[x,y,0],size:[w,h,w],color});
    if(s.shape.kind==="round"){
      const r=s.shape.r;
      tank(0,.72,r*.8,1.44,dark);
      for(let i=0;i<3;i++)tank(0,.29+i*.48,r,.3,i===1?white:blue);
      tank(0,1.46,r*.89,.092,beacon);
      tank(0,1.52,r*.73,.061,dark);
      beam(0,1.56,0,1.27,.079,.34,white);
      beam(0,1.56,0,.34,.078,1.27,white);
    }else if(s.look==="wall"){
      for(const d of [-1,1]){
        beam(d*1.59,2.14,0,.34,4.26,.75,red);
        beam(d*1.59,4.32,0,.35,.19,.57,beacon,0,.85);
        for(let i=0;i<3;i++)beam(0,.74+i*1.33,d*.198,3.39,.14,.126,white,d*.387);
      }
      for(let j=0;j<4;j++)beam(0,.123+j*1.33,0,3.57,.22,.89,dark);
      beam(0,2.1,0,.55,3.83,.65,red);
      for(const d of [-1,1])for(let i=0;i<4;i++)beam(0,.44+i*.94,d*.334,.56,.44,.018,white);
    }else{
      beam(0,.24,0,3,.48,2,dark);
      for(const d of [-1,1]){
        const x=d*.717;
        tank(x,1.34,.677,2.29,white);
        for(const i of [1,2])tank(x,i,.686,.25,red);
        p.push({bone,shape:cap,at:[x,2.45,0],size:[.676,.41,.676],color:blue});
        tank(x,2.89,.21,.21,dark);
      }
    }
  }
  const mesh=new Mesh(piecesOf(p),rig.material);
  mesh.frustumCulled=false;
  return {mesh,frame(dt:number,eye:Vector3){
    hide.frame(dt,eye);
    solids.forEach((s,i)=>{
      const m=rig.bones[i];m.makeRotationY(-s.turn);m.elements[5]=1-.999*hide.gone[i];
      m.setPosition(s.pos[0],-.08*hide.gone[i],s.pos[2]);
    });
  },dispose(){mesh.geometry.dispose();mesh.material.dispose();}};
}
