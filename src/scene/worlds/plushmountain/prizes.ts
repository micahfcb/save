import { BoxGeometry,CylinderGeometry,SphereGeometry } from "three";
import type { WorldSpec } from "../../../contract.ts";
import type { Piece } from "../../bricks/pieces.ts";
import { fixtures } from "../arena.ts";

export function prizes(spec:WorldSpec,low:boolean){
  const p:Piece[]=[],box=new BoxGeometry(),tube=new CylinderGeometry(1,1,1,low?16:24);
  const globe=new SphereGeometry(1,low?9:14,low?6:9);
  for(const [bone,s] of spec.solids.entries()){
    const wall=(x:number,y:number,z:number,w:number,h:number,d:number,color:string,angle=0)=>
      p.push({bone,shape:box,at:[x,y,z],size:[w,h,d],color,turn:[0,0,angle]});
    const disc=(y:number,r:number,h:number,color:string,x=0,z=0)=>
      p.push({bone,shape:tube,at:[x,y,z],size:[r,h,r],color});
    const oval=(x:number,y:number,z:number,w:number,h:number,d:number,color:string,glow=0)=>
      p.push({bone,shape:globe,at:[x,y,z],size:[w,h,d],color,glow});
    const gold="#ffd65d",night="#402953",rose="#e94676",glass="#6cdded",white="#ffefd6";
    if(s.shape.kind==="round"){
      const r=s.shape.r;
      disc(.26,r,.48,night);disc(.61,r*.96,.27,glass);
      disc(.77,r,.17,white);disc(.95,r*.91,.23,rose);
      oval(0,1.04,0,r*.9,.49,r*.9,rose);
      for(let j=0;j<8;j++)oval(Math.cos(j*.7854)*r*.963,.61,Math.sin(j*.7854)*r*.963,.111,.111,.111,gold,.3);
    }else{
      const {w,d}=s.shape, tall=s.h>3.4;
      wall(0,.36,0,w,.72,d,night);
      wall(0,.63,0,w+.03,.2,d+.03,rose);
      if(tall){
        wall(0,2.26,-.31,w,3.27,.16,"#7753a6");
        wall(0,4.01,0,w,.52,d,rose);
        for(const side of [-1,1]){
          wall(side*(w*.5-.13),2.24,0,.27,3.13,d,glass);
          wall(side*(w*.5-.13),2.22,.46,.13,2.87,.07,white);
        }
        for(let k=-3;k<=3;k++)oval(k*.456,4.04,.44,.149,.15,.09,k%2?glass:gold,.45);
      }
      // Different soft bears peer over each shelf.
      const shelves=tall?2:1;
      for(let j=0;j<shelves;j++){
        const y=1.54+j*1.54;
        wall(0,y-.77,0,w,.15,d,gold);
        for(const side of [-1,1]){
          const x=side*.719,fur=[rose,"#b284f9","#83cfad","#eb824a"][(bone+j+(side+1))%4];
          oval(x,y-.24,.06,.546,.585,.38,fur);
          oval(x,y+.208,.085,.599,.49,.385,fur);
          for(const f of [-1,1]){
            oval(x+f*.386,y+.54,.07,.232,.242,.206,fur);
            oval(x+f*.224,y+.249,.448,.061,.076,.048,night);
          }
          oval(x,y+.09,.456,.231,.146,.071,white);
          oval(x,y+.145,.525,.08,.058,.043,night);
        }
      }
    }
  }
  return fixtures(spec,p,.38,.24);
}
