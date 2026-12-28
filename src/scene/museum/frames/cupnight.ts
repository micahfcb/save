/** Floodlights, striped goalposts and pitch markings. */
import { BoxGeometry, CylinderGeometry, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

export function frame(): BufferGeometry {
  const p: Piece[] = [], box = new BoxGeometry(), coin = new CylinderGeometry(1,1,1,12);
  const x = OPEN.w/2 + .16, y = OPEN.h/2 + .16;
  for (const f of [-1,1]) {
    p.push({shape:box,at:[0,f*y,.13],size:[2*x+.32,.32,.26],color:"#116054"},
      {shape:box,at:[f*x,0,.13],size:[.32,2*y,.26],color:"#116054"});
    for (const g of [-1,1]) {
      p.push({shape:box,at:[f*x+.108*g,0,.28],size:[.026,2*y,.035],color:"#e0f8e9"},
        {shape:box,at:[0,f*y+.098*g,.28],size:[2*x,.026,.035],color:"#d0ffe9"});
      for (const dx of [-.12,0,.12]) for (const dy of [-.068,.068])
        p.push({shape:coin,at:[f*x+dx,g*y+dy,.33],turn:[Math.PI/2,0,0],size:[.055,.082,.055],color:"#fff7c5",glow:.82});
    }
    for (let j=-4;j<=4;j++) p.push({shape:box,at:[f*x,j*.222,.295],size:[.148,.222,.066],color:j%2?"#ef4f38":"#fff6ee"});
  }
  return frameOf(p);
}
