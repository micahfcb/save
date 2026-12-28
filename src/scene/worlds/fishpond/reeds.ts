import { BoxGeometry,CylinderGeometry,SphereGeometry } from "three";
import type { WorldSpec } from "../../../contract.ts";
import type { Piece } from "../../bricks/pieces.ts";
import { fixtures } from "../arena.ts";

export function reeds(spec:WorldSpec,low:boolean){
  const p:Piece[]=[],box=new BoxGeometry(),tube=new CylinderGeometry(1,1,1,low?16:24);
  const globe=new SphereGeometry(1,low?9:14,low?6:9);
  for(const [bone,s] of spec.solids.entries()){
    const wall=(x:number,y:number,z:number,w:number,h:number,d:number,color:string,angle=0)=>
      p.push({bone,shape:box,at:[x,y,z],size:[w,h,d],color,turn:[0,0,angle]});
    const disc=(y:number,r:number,h:number,color:string,x=0,z=0)=>
      p.push({bone,shape:tube,at:[x,y,z],size:[r,h,r],color});
    const oval=(x:number,y:number,z:number,w:number,h:number,d:number,color:string,glow=0)=>
      p.push({bone,shape:globe,at:[x,y,z],size:[w,h,d],color,glow});
    const ink="#235555",green="#629852",lime="#a4ce6d",stem="#588243",white="#fff4d7",pink="#f88484";
    if(s.shape.kind==="round"){
      const r=s.shape.r;
      disc(.078,r,.22,ink);disc(.196,r,.126,green);
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4;
        p.push({bone,shape:globe,at:[Math.sin(a)*.496,.694,Math.cos(a)*.496],
          turn:[.85,a,0],size:[.366,.677,.257],color:i%2?pink:"#f6a69c"});
      }
      oval(0,.942,0,.629,.42,.629,white);oval(0,1.29,0,.329,.154,.329,"#f4bf57");
    }else if(s.h>3.4){
      for(let i=-3;i<=3;i++){
        const a=(bone+i)*.91,x=i*.495,h=2.54+.6*Math.cos(a);
        oval(x,.117,0,.448,.15,.425,i%2?green:lime);
        wall(x,h*.49,0,.107,h,.116,stem,-i*.041);
        const tip=x+i*.041*h*.5;
        oval(tip,h+.19,0,.166,.69,.166,i%2?"#895536":"#b15b49");
        oval(tip-.032,h+.37,.138,.063,.28,.029,"#e09666");
        for(const side of [-1,1])wall(x+side*.146,h*.24,.125,.193,h*.6,.1,side<0?green:lime,side*.23);
      }
    }else{
      oval(0,.378,0,1.45,.661,.967,ink);
      oval(-.52,.92,.087,.942,.669,.799,"#72868a");
      oval(.462,1.45,0,.744,1.25,.764,"#809594");
      oval(.523,2.373,0,.684,.411,.76,green);
      for(const f of [-1,1]){
        oval(f*.763,.066,.783,.676,.084,.51,lime);
        oval(.48+f*.248,2.79,.188,.194,.229,.204,white);
        oval(.48+f*.248,2.78,.367,.065,.094,.058,ink);
      }
    }
  }
  return fixtures(spec,p,.21,.15);
}
