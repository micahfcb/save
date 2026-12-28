/** Hinged solar sails, battery crates and shock-absorbing tire stacks. */
import { BoxGeometry,CylinderGeometry,Mesh, type Vector3 } from "three";
import type { WorldSpec } from "../../../contract.ts";
import { jointed,piecesOf,type Piece } from "../../bricks/pieces.ts";
import { createAway } from "../away.ts";

export function outpost(spec:WorldSpec,low:boolean) {
  const box=new BoxGeometry(),ring=new CylinderGeometry(1,1,1,low?16:26);
  const steel="#4c4257",enamel="#ffecce",amber="#ffad4f",aqua="#a5feff";
  const p:Piece[]=[], solids=[...spec.solids];
  const hide=createAway(solids),rig=jointed(solids.length,{rim:.42,gloss:.36});
  for(const [bone,s] of solids.entries()){
    const slab=(x:number,y:number,z:number,w:number,h:number,d:number,color:string,glow=0)=>
      p.push({shape:box,bone,at:[x,y,z],size:[w,h,d],color,glow});
    const drum=(y:number,r:number,h:number,color:string,glow=0)=>
      p.push({shape:ring,bone,at:[0,y,0],size:[r,h,r],color,glow});
    if(s.shape.kind==="round"){
      const r=s.shape.r;
      drum(.25,r,.5,steel);drum(.75,r*.96,.57,amber);drum(1.21,r,.58,steel);
      drum(1.5,r*.76,.04,enamel);drum(1.53,r*.6,.04,"#48445f");drum(1.56,r*.28,.055,aqua,.47);
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4;
        p.push({shape:box,bone,at:[Math.sin(a)*r*.95,.75,Math.cos(a)*r*.95],size:[.245,.46,.1],turn:[0,a,0],color:enamel});
      }
      continue;
    }
    if(s.look==="wall"){
      slab(0,.37,0,3.6,.75,.9,steel);
      slab(0,.69,0,3.4,.23,.92,amber);
      for(const d of [-1,1])slab(d*1.28,1.65,0,.22,2.47,.41,enamel);
      slab(0,2.92,0,3.55,2.94,.32,"#bccadb");
      for(const side of [-1,1]){
        slab(0,2.92,side*.18,3.39,2.79,.07,"#6da5c9");
        for(let i=0;i<4;i++)for(let j=0;j<3;j++)
          slab((i-1.5)*.836,2.92+(j-1)*.91,.225*side,.785,.846,.045,(j+i)%2?"#353c77":"#36508b");
        slab(0,.38,.465,1.6,.084,.04,aqua,.64);
      }
    }else{
      slab(0,1.45,0,2.96,2.95,2,amber);
      for(const d of [-1,1]){
        slab(0,1.43,d,2.24,1.65,.06,steel);
        for(let i=-1;i<=1;i++)slab(i*.64,1.43,d*1.05,.41,1.15,.07,i===1?"#62c7ca":aqua,.3);
        slab(d*1.26,1.51,0,.24,3.01,2.08,enamel);
      }
      slab(0,2.95,0,1.5,.08,.8,steel);
    }
  }
  const mesh=new Mesh(piecesOf(p),rig.material);
  box.dispose();ring.dispose();mesh.frustumCulled=false;
  return {mesh,frame(dt:number,eye:Vector3){
    hide.frame(dt,eye);
    solids.forEach((s,i)=>{
      const scale=1-.999*hide.gone[i],m=rig.bones[i];
      m.makeRotationY(-s.turn);
      m.elements[5]=scale;
      m.setPosition(s.pos[0],-.07*hide.gone[i],s.pos[2]);
    });
  },dispose(){mesh.geometry.dispose();mesh.material.dispose();}};
}
