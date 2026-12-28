/** A padded silk headboard, striped footstools and a collection of toy chests. */
import { BoxGeometry,CylinderGeometry,Mesh,SphereGeometry,type Vector3 } from "three";
import type { WorldSpec } from "../../../contract.ts";
import { jointed,piecesOf,type Piece } from "../../bricks/pieces.ts";
import { createAway } from "../away.ts";

export function bedroom(spec:WorldSpec,low:boolean){
  const p:Piece[]=[],solids=[...spec.solids],hide=createAway(solids);
  const rig=jointed(solids.length,{rim:.66,gloss:.24});
  const box=new BoxGeometry(),roll=new CylinderGeometry(1,1,1,low?16:24),puff=new SphereGeometry(1,low?8:12,low?5:7);
  const satin="#7455ac",piping="#f7c58b",cherry="#ac4667",ice="#aadce4",oak="#764057";
  for(const [bone,s] of solids.entries()){
    const slab=(x:number,y:number,z:number,w:number,h:number,d:number,color:string)=>
      p.push({bone,shape:box,at:[x,y,z],size:[w,h,d],color});
    const ball=(x:number,y:number,z:number,w:number,h:number,d:number,color:string,glow=0)=>
      p.push({bone,shape:puff,at:[x,y,z],size:[w,h,d],color,glow});
    if(s.shape.kind==="round"){
      const r=s.shape.r;
      for(let i=0;i<5;i++)p.push({bone,shape:roll,at:[0,.128+i*.24,0],size:[r,.242,r],color:i%2?cherry:"#ffd4ac"});
      ball(0,1.18,0,r*1.05,.39,r*1.05,cherry);
      ball(0,1.57,0,.14,.046,.14,piping);
    }else if(s.look==="wall"){
      slab(0,1.98,0,3.49,3.96,.59,oak);
      ball(0,3.88,0,1.78,.52,.33,oak);
      for(const d of [-1,1]){
        slab(d*1.63,2,0,.25,4.09,.83,piping);
        ball(d*1.63,4.17,0,.235,.235,.23,piping,.14);
        slab(0,2.01,d*.31,3.01,3.9,.14,satin);
        for(const i of [-1,0,1])for(const j of [-1,0,1]){
          const y=2.07+j*1.16;
          ball(i*.98,y,d*.36,.607,.738,.096,"#937ccc");
          ball(i*.98,y,d*.461,.079,.079,.033,piping);
        }
      }
    }else{
      slab(0,1.23,0,2.91,2.41,1.96,"#417b96");
      slab(0,2.56,0,3,.33,2.03,ice);
      for(const d of [-1,1]){
        slab(d*1.035,1.37,0,.22,2.77,2.059,oak);
        slab(0,2.12,d*1.02,.58,.66,.09,piping);
        slab(0,2.15,d*1.08,.13,.3,.033,oak);
        ball(d*.69,2.677,0,.63,.29,.8,d<0?"#fac6a0":"#e8899d");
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
