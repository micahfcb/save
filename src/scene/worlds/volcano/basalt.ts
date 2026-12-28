import { BoxGeometry,CylinderGeometry,SphereGeometry } from "three";
import type { WorldSpec } from "../../../contract.ts";
import type { Piece } from "../../bricks/pieces.ts";
import { fixtures } from "../arena.ts";

export function basalt(spec:WorldSpec,low:boolean){
  const p:Piece[]=[],box=new BoxGeometry(),tube=new CylinderGeometry(1,1,1,low?10:24);
  const globe=new SphereGeometry(1,low?7:14,low?4:9);

  for(const [bone,s] of spec.solids.entries()){
    const wall=(x:number,y:number,z:number,w:number,h:number,d:number,color:string,angle=0)=>
      p.push({bone,shape:box,at:[x,y,z],size:[w,h,d],color,turn:[0,0,angle]});
    const disc=(y:number,r:number,h:number,color:string,x=0,z=0)=>
      p.push({bone,shape:tube,at:[x,y,z],size:[r,h,r],color});
    const oval=(x:number,y:number,z:number,w:number,h:number,d:number,color:string,glow=0)=>
      p.push({bone,shape:globe,at:[x,y,z],size:[w,h,d],color,glow});
    const navy="#303453",blue="#505d87",dusk="#71628b",seam="#ffa048",red="#ec5942";
    if(s.shape.kind==="round"){
      const r=s.shape.r;
      disc(.21,r,.41,navy);disc(.46,r*.956,.107,seam);
      disc(.739,r*.998,.455,blue);disc(.912,r,.173,navy);
      oval(0,1.011,0,r*.967,.496,r*.967,red);
      for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)
        oval(i*.544,1.52-.063*(i*i+j*j),j*.544,.079,.054,.079,seam);
    }else{
      const columns=s.h>3.4?5:3;
      for(let i=0;i<columns;i++){
        const k=i-(columns-1)/2, r=s.shape.w*.486/columns, x=k*r*2;
        const h=s.h*(.974-.131*((i+bone)%3));
        wall(x,h*.269,0,2*r,h*.53,s.shape.d*.97,navy);
        wall(x,.546*h,0,1.9*r,.079,s.shape.d*.852,seam);
        wall(x,h*.744,0,1.92*r,h*.409,s.shape.d*.93,i%2?dusk:blue);
        wall(x,h*.963,0,1.81*r,.211,s.shape.d*.875,"#8176a1");
        if(i===1||i===3){
          oval(x,h+.05,0,r*.944,.195,.364,red);
          oval(x,h+.077,0,r*.782,.219,.295,seam,.225);
          for(const side of [-1,1])oval(x+side*.117,h+.07,.284,.061,.065,.071,navy);
        }
      }
    }
  }
  return fixtures(spec,p,.38,.217);
}
