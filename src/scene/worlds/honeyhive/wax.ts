import { BoxGeometry,CylinderGeometry,SphereGeometry } from "three";
import type { WorldSpec } from "../../../contract.ts";
import type { Piece } from "../../bricks/pieces.ts";
import { fixtures } from "../arena.ts";

export function wax(spec:WorldSpec,low:boolean){
  const p:Piece[]=[],box=new BoxGeometry(),tube=new CylinderGeometry(1,1,1,low?16:24);
  const globe=new SphereGeometry(1,low?9:14,low?6:9);
  for(const [bone,s] of spec.solids.entries()){
    const wall=(x:number,y:number,z:number,w:number,h:number,d:number,color:string,angle=0)=>
      p.push({bone,shape:box,at:[x,y,z],size:[w,h,d],color,turn:[0,0,angle]});
    const disc=(y:number,r:number,h:number,color:string,x=0,z=0)=>
      p.push({bone,shape:tube,at:[x,y,z],size:[r,h,r],color});
    const oval=(x:number,y:number,z:number,w:number,h:number,d:number,color:string,glow=0)=>
      p.push({bone,shape:globe,at:[x,y,z],size:[w,h,d],color,glow});
    const dark="#793229",gold="#f5a51c",pollen="#ffe070",leaf="#67a049",cream="#fff0ac";
    if(s.shape.kind==="round"){
      const r=s.shape.r;
      disc(.24,r,.46,dark);disc(.59,r*.94,.29,leaf);
      for(let j=0;j<9;j++){
        const a=Math.PI*j*2/9;
        p.push({bone,shape:globe,at:[.68*r*Math.sin(a),.89,.68*r*Math.cos(a)],
          size:[.314,.28,r*.46],turn:[0,a,0],color:j%2?cream:"#ffffe4"});
      }
      oval(0,1.08,0,r*.65,.373,r*.65,gold);
      for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)
        oval(i*.351,1.434-.064*(i*i+j*j),j*.334,.113,.082,.113,pollen);
    }else if(s.h>3.4){
      wall(0,.18,0,3.51,.351,.883,dark);
      for(let i=-2;i<=2;i++){
        const x=i*.69,h=3.99-.71*((bone+i+2)%3),wax=i%2?pollen:gold;
        wall(x,h*.5,0,.69,h,.704,wax);
        oval(x,h,0,.342,.187,.363,wax);
        oval(x,h-.035,.329,.163,.612,.129,cream);
        wall(x,h+.115,0,.059,.31,.063,dark);
        oval(x,h+.249,0,.125,.128,.127,cream,.23);
        wall(x,.74,.352,.69,.4,.025,dark);
      }
    }else{
      wall(0,.261,0,3,.52,2,leaf);
      for(const side of [-1,1]){
        const x=.732*side;
        oval(x,1.33,0,.752,1.08,.869,"#ad5d2b");
        disc(2.136,.605,.333,gold,x);disc(2.336,.669,.154,cream,x);
        oval(x,2.49,0,.57,.223,.57,leaf);
        oval(x,1.37,.83,.419,.539,.099,cream);
        oval(x,1.388,.942,.278,.197,.058,gold);
        oval(x,1.39,1.0,.066,.191,.03,dark);
      }
    }
  }
  return fixtures(spec,p,.26,.31);
}
