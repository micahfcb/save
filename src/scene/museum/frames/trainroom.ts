/** Pine sleepers and steel toy rails. */
import { BoxGeometry, CylinderGeometry, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

export function frame(): BufferGeometry {
  const p:Piece[]=[],box = new BoxGeometry(), hub = new CylinderGeometry(1,1,1,12);
  const x=OPEN.w/2+.16, y=OPEN.h/2+.16;
  for(const f of [-1,1]) {
    for(let i=-7;i<=7;i++) p.push({shape:box, at:[i*.22,f*y,.13], size:[.145,.32,.24],color:"#b27040"});
    for(let i=-4;i<=4;i++) p.push({shape:box, at:[f*x,i*.22,.13], size:[.32,.145,.24],color:"#b27040"});
    for(const g of [-1,1]) {
      p.push({shape:box, at:[0,f*y+g*.088,.27], size:[2*x,.044,.056],color:"#afcbe1"},
        {shape:box, at:[f*x+g*.088,0,.27], size:[.044,2*y,.056],color:"#afcbe1"});
      for(const [size,z,color] of [[.19,.31,"#1c3353"],[.142,.35,"#e83f32"],[.063,.39,"#ffcb46"]] as const) {
        p.push({shape:hub,at:[f*x,g*y,z],turn:[Math.PI/2,0,0],size:[size,.056,size],color});
      }
    }
  }
  return frameOf(p);
}
