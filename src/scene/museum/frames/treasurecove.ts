/** Brass straps across a weathered sea chest. */
import { BoxGeometry, CylinderGeometry, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

export function frame(): BufferGeometry {
  const p:Piece[]=[],box = new BoxGeometry(), coin = new CylinderGeometry(1,1,1,10);
  const x=OPEN.w/2+.16,y=OPEN.h/2+.16;
  for(const f of [-1,1]) {
    p.push({shape:box,at:[0,f*y,.14],size:[2*x+.32,.32,.28],color:"#965130"},
      {shape:box,at:[f*x,0,.14],size:[.32,2*y,.28],color:"#71391e"});
    for(const g of [-1,1]) {
      p.push({shape:box,at:[f*1.24,g*y,.29],size:[.18,.32,.056],color:"#d99738"},
        {shape:box,at:[f*x,g*.67,.29],size:[.32,.18,.056],color:"#d99738"});
      for(const [dx,dy,size] of [[0,0,.206],[0,.67-y,.052],[1.24-x,0,.052]]) {
        p.push({shape:coin,at:[f*(x+dx),g*(y+dy),.34],size:[size,.05,size],turn:[Math.PI/2,0,0],color:"#ffe478"});
      }
      p.push({shape:box,at:[f*x,g*y,.38],size:[.155,.155,.06],turn:[0,0,Math.PI/4],color:"#0bebcb",glow:.23});
    }
  }
  return frameOf(p);
}
