import { BoxGeometry,CylinderGeometry,SphereGeometry } from "three";
import type { WorldSpec } from "../../../contract.ts";
import type { Piece } from "../../bricks/pieces.ts";
import { fixtures } from "../arena.ts";

export function wardrobe(spec:WorldSpec,low:boolean){
  const p:Piece[]=[],box=new BoxGeometry(),tube=new CylinderGeometry(1,1,1,low?10:16);
  const globe=new SphereGeometry(1,low?8:10,low?4:6);
  for(const [bone,s] of spec.solids.entries()){
    const wall=(x:number,y:number,z:number,w:number,h:number,d:number,color:string,angle=0)=>
      p.push({bone,shape:box,at:[x,y,z],size:[w,h,d],color,turn:[0,0,angle]});
    const disc=(y:number,r:number,h:number,color:string,x=0,z=0)=>
      p.push({bone,shape:tube,at:[x,y,z],size:[r,h,r],color});
    const oval=(x:number,y:number,z:number,w:number,h:number,d:number,color:string,glow=0)=>
      p.push({bone,shape:globe,at:[x,y,z],size:[w,h,d],color,glow});
    const gold="#e1a647",trim="#8b4040",wood="#5c2b36",cream="#ffe4ab",plum="#822650";
    if(s.shape.kind==="round"){
      const r=s.shape.r;
      disc(.19,r,.36,wood);disc(.42,r,.12,gold);
      disc(.75,r*.97,.56,plum);disc(.99,r,.084,gold);
      disc(1.137,r,.16,"#ba4464");
      disc(1.26,r*.91,.11,cream);
      disc(1.35,r*.85,.12,"#cf4566");
      oval(0,1.54,0,.14,.063,.14,gold);
      for(let k=0;k<8;k++){
        const a=k*.7854;
        oval(Math.cos(a)*r*.97,.73,Math.sin(a)*r*.97,.08,.096,.08,gold);
      }
    }else{
      const {w,d}=s.shape;
      wall(0,.29,0,w,.56,d,wood);wall(0,.49,0,w+.06,.14,d+.12,gold);
      if(s.h>3.4){
        // Brass vanity lights and a pair of tilted streaks in the glass.
        wall(0,2.3,-.08,w,3.55,.59,trim);
        wall(0,2.47,.214,w-.53,3.01,.13,gold);
        wall(0,2.47,.309,w-.73,2.86,.076,"#9abace");
        wall(-.277,2.4,.366,.29,2.82,.021,"#bfe1ef",-.45);
        wall(.103,2.4,.366,.11,2.82,.021,"#d1eff9",-.45);
        for(const f of [-1,1])for(let j=0;j<5;j++){
          oval(f*(w*.5-.18),1.15+.636*j,.349,.164,.164,.139,cream,.31);
        }
        wall(0,.79,0,w,.44,d,wood);
        oval(0,4.069,0,.529,.303,.186,gold);
        oval(0,4.069,.181,.24,.207,.091,"#ea5079");
      }else{
        for(const f of [-1,1]){
          wall(f*.56,.932,0,1.33,.96,1.55,plum);
          wall(f*.56,1.32,0,1.36,.19,1.59,cream);
          disc(1.59,.776,.147,gold,f*.649);
          disc(1.98,.628,.67,f<0?"#4a577d":"#bb4473",f*.649);
          disc(1.81,.641,.186,cream,f*.649);
          oval(f*.649,2.32,0,.61,.19,.61,f<0?"#4a577d":"#bb4473");
        }
      }
    }
  }
  return fixtures(spec,p,.42,.49);
}
