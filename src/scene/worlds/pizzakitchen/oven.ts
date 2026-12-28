import { BoxGeometry,CylinderGeometry,SphereGeometry } from "three";
import type { WorldSpec } from "../../../contract.ts";
import type { Piece } from "../../bricks/pieces.ts";
import { fixtures } from "../arena.ts";

export function oven(spec:WorldSpec,low:boolean){
  const p:Piece[]=[],box=new BoxGeometry(),tube=new CylinderGeometry(1,1,1,low?16:24);
  const globe=new SphereGeometry(1,low?9:14,low?6:9);
  for(const [bone,s] of spec.solids.entries()){
    const wall=(x:number,y:number,z:number,w:number,h:number,d:number,color:string,angle=0)=>
      p.push({bone,shape:box,at:[x,y,z],size:[w,h,d],color,turn:[0,0,angle]});
    const disc=(y:number,r:number,h:number,color:string,x=0,z=0)=>
      p.push({bone,shape:tube,at:[x,y,z],size:[r,h,r],color});
    const oval=(x:number,y:number,z:number,w:number,h:number,d:number,color:string,glow=0)=>
      p.push({bone,shape:globe,at:[x,y,z],size:[w,h,d],color,glow});
    const stone="#d8926b",green="#3f8163",soot="#462632",cream="#ffdda3",red="#d93a33",wood="#884039";
    if(s.shape.kind==="round"){
      const r=s.shape.r;
      disc(.207,r,.414,wood);disc(.678,r*.943,.667,red);
      disc(.44,r,.173,cream);disc(.75,r*.976,.36,green);
      disc(1.146,r,.264,cream);disc(1.343,r*.882,.153,red);
      for(let i=0;i<3;i++){
        const a=i*Math.PI*2/3, x=.43*Math.cos(a), z=.43*Math.sin(a);
        oval(x,1.443,z,.419,.188,.399,green);
        oval(x,1.591,z,.225,.092,.201,"#89ab63");
      }
    }else if(s.h>3.4){
      wall(0,.25,0,3.62,.48,1,soot);wall(0,1.25,0,3.49,1.64,.78,stone);
      wall(0,1.924,0,3.61,.24,1.14,cream);
      oval(0,2.08,0,1.739,1.565,.481,"#b54d34");
      wall(0,3.74,0,.82,1.08,.794,wood);wall(0,4.21,0,.985,.27,.90,cream);
      oval(0,2.102,.308,1.23,1.101,.252,soot);
      for(let j=-3;j<=3;j++){
        const t=j*.448;
        wall(Math.sin(t)*1.365,2.06+1.201*Math.cos(t),.369,.558,.295,.39,cream,-t);
      }
      for(let k=-2;k<=2;k++){
        oval(k*.341,2.251,.548,.194,.215+.12*Math.cos(k),.095,"#f15420",.21);
        oval(k*.341,2.148,.627,.13,.144,.064,"#ffcc33",.5);
      }
    }else{
      wall(0,.772,0,3,1.53,1.91,wood);wall(0,1.555,0,3,.167,2,cream);
      for(const f of [-1,1]){
        wall(f*.71,.814,.985,1.21,1.16,.064,stone);
        oval(f*.427,.826,1.03,.094,.081,.076,soot);
        disc(1.995,.544,.822,f<0?red:green,f*.622);disc(2.456,.584,.169,cream,f*.622);
        oval(f*.622,2.624,0,.158,.112,.16,wood);
      }
    }
  }
  return fixtures(spec,p,.28,.36);
}
