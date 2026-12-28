/** Hedges clipped into arches, towers of boxwood and giant stone pawns. */
import { BoxGeometry,CylinderGeometry,IcosahedronGeometry,SphereGeometry } from "three";
import type { WorldSpec } from "../../../contract.ts";
import { type Piece } from "../../bricks/pieces.ts";
import { fixtures } from "../arena.ts";

export function garden(spec:WorldSpec,low:boolean){
  const p:Piece[]=[],solids=[...spec.solids];
  const box=new BoxGeometry(),tube=new CylinderGeometry(1,1,1,low?16:24),taper=new CylinderGeometry(.56,1,1,low?16:24);
  const globe=new SphereGeometry(1,low?10:16,low?6:10),leaf=new IcosahedronGeometry(1,low?0:1);
  const green="#247267",dark="#275161",white="#ffebc9",gold="#d99043";
  for(const [bone,s] of solids.entries()){
    const wall=(x:number,y:number,z:number,w:number,h:number,d:number,color:string)=>
      p.push({bone,shape:box,at:[x,y,z],size:[w,h,d],color});
    const column=(y:number,r:number,h:number,color:string,shape=tube)=>
      p.push({bone,shape,at:[0,y,0],size:[r,h,r],color});
    const ball=(x:number,y:number,z:number,r:number,color:string,shape:SphereGeometry|IcosahedronGeometry=globe)=>
      p.push({bone,shape,at:[x,y,z],size:r,color});
    if(s.shape.kind==="round"){
      const r=s.shape.r;
      column(.17,r,.39,dark);column(.41,r*.94,.16,gold);
      column(.7,r*.89,.51,green,taper);column(.95,r*.78,.19,white);
      column(1.16,r*.69,.24,dark);column(1.32,r*.69,.14,gold);
      column(1.407,r*.59,.067,green);
      for(let i=0;i<6;i++) {
        const a=i*Math.PI/3;
        p.push({bone,shape:box,at:[r*.55*Math.sin(a),1.433,r*.55*Math.cos(a)],turn:[0,a,0],size:[.36,.142,.31],color:white});
      }
    }else if(s.look==="wall"){
      wall(0,.34,0,3.61,.71,.95,dark);wall(0,.71,0,3.65,.11,1,white);
      wall(0,2.28,0,3.48,3.24,.73,green);
      for(const d of [-1,1]) {
        wall(d*1.57,2.06,0,.282,3.82,.88,"#83b970");
        ball(d*1.57,4.08,0,.299,"#a6c768",leaf);
      }
      for(let i=-2;i<=2;i++) {
        ball(i*.57,3.90-.089*Math.abs(i),0,.521,i%2?"#589853":"#76ad65",leaf);
        for(const d of [-1,1]){
          const y=2.93-.24*i*i;
          ball(i*.57,y,d*.371,.169,i%2?"#ef927c":"#ffe988",leaf);
          ball(i*.57+.156,y+.161,d*.37,.135,"#8dc765",leaf);
        }
      }
    }else{
      wall(0,.31,0,2.98,.62,1.9,dark);
      wall(0,.68,0,3,.15,2,gold);
      wall(0,.99,0,2.92,.52,1.88,white);
      for(const d of [-1,1]){
        ball(d*.7,1.68,0,.78,green,leaf);
        ball(d*.7,2.31,0,.609,"#76ad65",leaf);
        ball(d*.7,2.921,0,.138,gold);
      }
    }
  }
  return fixtures(spec,p,.26,.26);
}
