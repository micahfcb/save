import { BoxGeometry,CylinderGeometry,SphereGeometry } from "three";
import type { WorldSpec } from "../../../contract.ts";
import type { Piece } from "../../bricks/pieces.ts";
import { fixtures } from "../arena.ts";

/** Spinning stools and vinyl banquettes, with a chrome bumper round the edge. */
export function booths(spec:WorldSpec,low:boolean){
  const p:Piece[]=[],box=new BoxGeometry(),tube=new CylinderGeometry(1,1,1,low?14:20);
  const globe=new SphereGeometry(1,low?8:13,low?6:9);
  const rim="#bbcee1",steel="#516687",ink="#1a203e",vinyl="#d52342",white="#fff5d3",mint="#3ceed7";
  for(const [bone,s] of spec.solids.entries()){
    const block=(x:number,y:number,z:number,w:number,h:number,d:number,color:string,glow=0)=>
      p.push({bone,shape:box,at:[x,y,z],size:[w,h,d],color,glow});
    const disc=(y:number,r:number,h:number,color:string,x=0,z=0)=>
      p.push({bone,shape:tube,at:[x,y,z],size:[r,h,r],color});
    const oval=(x:number,y:number,z:number,w:number,h:number,d:number,color:string,glow=0)=>
      p.push({bone,shape:globe,at:[x,y,z],size:[w,h,d],color,glow});
    if(s.shape.kind==="round"){
      disc(.132,1.192,.264,steel);disc(.243,1.092,.151,rim);
      disc(.63,.347,.86,steel);disc(.783,.351,.285,rim);
      disc(.997,1.322,.159,ink);disc(1.111,1.393,.105,rim);
      disc(1.252,1.357,.197,vinyl);disc(1.289,1.37,.036,white);
      oval(0,1.315,0,1.365,.219,1.365,vinyl);
      for(const i of [-1,1])for(const k of [-1,1])disc(1.521,.054,.019,"#981438",i*.319,k*.319);
    }else if(s.h>3.35){
      block(0,1.87,-.09,3.56,3.74,.65,ink);
      block(0,2.184,.17,3.472,2.95,.342,vinyl);
      for(let i=-3;i<=3;i++)oval(.47*i,2.221,.29,.25,1.416,.173,i%2?"#fe5260":vinyl);
      block(0,.642,.125,3.6,.15,.652,rim);
      block(0,3.817,0,3.78,.26,.94,rim);
      block(0,4.029,0,3.71,.135,.76,mint,.41);
      block(0,4.213,0,3.72,.208,.756,steel);
      for(const f of [-1,1])block(f*1.703,2.181,.332,.093,3.056,.16,white);
    }else{
      block(0,1.27,0,2.78,2.47,1.8,"#258786");
      for(let i=0;i<5;i++)block(0,.621+i*.308,0,2.85,.09,1.88,mint,.17);
      block(0,2.441,0,3.05,.186,2.02,rim);
      block(0,2.61,0,3.03,.143,2.03,white);
      for(const f of [-1,1]){
        const x=.467*f;
        disc(3.023,.252,.714,f<0?"#ffb525":vinyl,x);
        disc(3.411,.169,.171,white,x);disc(3.552,.049,.211,white,x);
      }
      for(let i=-3;i<=3;i++)block(.429*i,2.344,.982,.43,.242,.06,i%2?ink:white);
    }
  }
  return fixtures(spec,p,.63,.52);
}
