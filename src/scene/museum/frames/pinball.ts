/** A chased light rail and four raised bumper caps. */
import { BoxGeometry, SphereGeometry, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

export function frame(): BufferGeometry {
  const p:Piece[]=[],box=new BoxGeometry(), globe=new SphereGeometry(1,7,4);
  const x=OPEN.w/2+.16,y=OPEN.h/2+.16;
  for(const f of [-1,1]) {
    p.push({shape:box,at:[0,f*y,.14],size:[2*x+.32,.32,.28],color:"#402476"},
      {shape:box,at:[f*x,0,.14],size:[.32,2*y,.28],color:"#2a3061"});
    for (let i=-6;i<=6;i++) p.push({shape:globe,at:[i*.23,f*y,.29],size:.074,color:i%2?"#fff075":"#ff6689",glow:.55});
    for (let i=-3;i<=3;i++) p.push({shape:globe,at:[f*x,i*.25,.29],size:.076,color:i%2?"#51ffe7":"#97bdff",glow:.55});
    for(const g of [-1,1]) {
      for(const [r,z,color] of [[.22,.31,"#a0cbe5"],[.163,.373,"#ef3660"],[.083,.435,"#ffec62"]] as const)
        p.push({shape:globe,at:[f*x,g*y,z],size:[r,r,.083],color,glow:.14});
    }
  }
  return frameOf(p);
}
