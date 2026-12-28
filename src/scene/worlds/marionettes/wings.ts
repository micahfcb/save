import { BoxGeometry,CylinderGeometry,SphereGeometry } from "three";
import type { WorldSpec } from "../../../contract.ts";
import type { Piece } from "../../bricks/pieces.ts";
import { fixtures } from "../arena.ts";

export function wings(spec:WorldSpec,low:boolean){
  const p:Piece[]=[],box=new BoxGeometry(),tube=new CylinderGeometry(1,1,1,low?16:24);
  const globe=new SphereGeometry(1,low?9:14,low?6:9);

  for(const [bone,s] of spec.solids.entries()){
    const wall=(x:number,y:number,z:number,w:number,h:number,d:number,color:string,angle=0)=>
      p.push({bone,shape:box,at:[x,y,z],size:[w,h,d],color,turn:[0,0,angle]});
    const disc=(y:number,r:number,h:number,color:string,x=0,z=0)=>
      p.push({bone,shape:tube,at:[x,y,z],size:[r,h,r],color});
    const oval=(x:number,y:number,z:number,w:number,h:number,d:number,color:string,glow=0)=>
      p.push({bone,shape:globe,at:[x,y,z],size:[w,h,d],color,glow});
    const brass="#daa349",ink="#392340",ruby="#ae1b38",coral="#e8494b",lit="#ffd591";
    if(s.shape.kind==="round"){
      const r=s.shape.r;
      disc(.176,r,.352,ink);disc(.487,r*.976,.245,brass);
      disc(.813,r*.961,.49,ruby);
      disc(1.09,r,.116,brass);disc(1.191,r*.95,.099,ink);
      oval(0,1.232,0,r*.734,.229,r*.734,lit,.437);
      for(let j=0;j<9;j++){
        const a=j*.698132;
        oval(r*Math.cos(a),.829,r*Math.sin(a),.085,.087,.091,lit,.31);
      }
    }else if(s.h>3.35){
      wall(0,.293,0,3.59,.58,.914,ink);wall(0,.521,0,3.63,.189,.978,brass);
      wall(0,2.26,-.22,3.52,3.23,.412,ink);
      // Hand-painted scenery flats, with two ranks of velvet folds.
      for(let j=-4;j<=4;j++){
        const x=j*.369, edge=Math.abs(j);
        oval(x,2.14+edge*.039,.094,.28,1.89,.248,j%2?ruby:coral);
        oval(x,3.957-.098*(4-edge),.336,.245,.26,.165,brass);
      }
      wall(0,3.94,0,3.57,.327,.925,ruby);
      for(const f of [-1,1]){
        oval(f*1.54,4.129,0,.207,.287,.207,brass);
        wall(f*1.49,2.311,.39,.062,3.214,.042,lit);
        oval(f*1.486,1.182,.411,.176,.238,.133,brass);
      }
    }else{
      wall(0,.813,0,2.914,1.622,2,ink);wall(0,1.433,0,3,.226,2.013,brass);
      wall(0,1.681,0,2.94,.292,1.945,ruby);
      for(const f of [-1,1]){
        wall(f*.732,2.157,0,.186,.861,1.445,brass,.737);
        wall(f*.732,2.157,0,.186,.861,1.445,brass,-.737);
        oval(f*.732,2.59,0,.386,.432,.386,lit,.174);
      }
    }
  }
  return fixtures(spec,p,.42,.34);
}
