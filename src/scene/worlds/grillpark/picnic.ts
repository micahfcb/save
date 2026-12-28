/** Lantern racks, red coolers, and round barbecue grills with glowing coals. */
import { BoxGeometry,CylinderGeometry,SphereGeometry } from "three";
import type { WorldSpec } from "../../../contract.ts";
import type { Piece } from "../../bricks/pieces.ts";
import { fixtures } from "../arena.ts";

export function picnic(spec:WorldSpec,low:boolean){
  const p:Piece[]=[],box=new BoxGeometry(),disk=new CylinderGeometry(1,1,1,low?16:24);
  const lantern=new SphereGeometry(1,low?9:14,low?6:10);
  const red="#ce3b35",dark="#313251",white="#fff1c7",wood="#985034",gold="#ffc356";
  for(const [bone,s] of spec.solids.entries()){
    const slab=(x:number,y:number,z:number,w:number,h:number,d:number,color:string,glow=0)=>
      p.push({bone,shape:box,at:[x,y,z],size:[w,h,d],color,glow});
    const ring=(x:number,y:number,r:number,h:number,color:string,glow=0)=>
      p.push({bone,shape:disk,at:[x,y,0],size:[r,h,r],color,glow});
    if(s.shape.kind==="round"){
      const r=s.shape.r;
      ring(0,.15,r*.87,.32,dark);ring(0,.47,r*.57,.42,dark);
      ring(0,.83,r*.8,.47,red);ring(0,1.17,r,.43,dark);
      ring(0,1.408,.93*r,.067,"#ff7836",.3);
      for(let i=-4;i<=4;i++){
        const z=i*.275;
        slab(0,1.492,z,2*Math.sqrt(r*r-z*z),.07,.097,dark);
      }
    }else if(s.look==="wall"){
      slab(0,.25,0,3.61,.54,.91,wood);
      slab(0,.59,0,3.51,.16,.89,gold);
      for(const d of [-1,1])slab(d*1.67,2.32,0,.18,4.03,.41,wood);
      slab(0,4.19,0,3.66,.25,.67,dark);
      for(let i=-1;i<=1;i++){
        const x=1.016*i,y=i===0?2.36:2.96;
        const color=i===0?"#ff5d36":gold;
        ring(x,(4.2+y)*.5,.035,4.2-y,dark);
        p.push({bone,shape:lantern,at:[x,y,0],size:[.448,.684,.448],color,glow:.28});
        for(const d of [-1,1]){
          ring(x,y+d*.61,.237,.126,dark);
          ring(x,y+d*.32,.406,.043,white,.16);
        }
        ring(x,y-.86,.068,.39,red);
      }
    }else{
      slab(0,1.29,0,2.91,2.56,1.93,red);
      slab(0,2.655,0,3,.34,2,white);
      slab(0,2.937,0,1.51,.185,.25,dark);
      for(const d of [-1,1]){
        slab(0,1.4,d*.971,1.18,.223,.07,white);
        slab(0,1.4,d*.977,.223,1.05,.07,white);
        for(const j of [-1,1])slab(j*1.107,2.44,d*.981,.227,.59,.128,gold);
      }
    }
  }
  return fixtures(spec,p,.38,.4);
}
