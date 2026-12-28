/** Interlocking brass teeth over a stitched denim seam. */
import { BoxGeometry,  type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

export function frame(): BufferGeometry {
  const p: Piece[] = [], box = new BoxGeometry();
  const x = OPEN.w/2 + .16, y = OPEN.h/2 + .16;
  for (const f of [-1,1]) {
    p.push({shape:box,at:[0,f*y,.13],size:[2*x+.32,.32,.26],color:"#244379"},
      {shape:box,at:[f*x,0,.13],size:[.32,2*y,.26],color:"#244379"});
    for (const g of [-1,1]) {
      for(let i=-10;i<=10;i++) p.push({shape:box,at:[i*.16+g*.04,f*y+g*.059,.27],size:[.068,.14,.068],color:g===1?"#ffc35c":"#dc9040"});
      for(let i=-6;i<=6;i++) p.push({shape:box,at:[f*x+g*.068,i*.164+g*.04,.263],size:[.15,.065,.048],color:"#ffd678"});
      p.push({shape:box,at:[f*x,g*y,.31],size:[.28,.26,.13],color:"#f59045"},
        {shape:box,at:[f*x-.133*f,g*y,.405],size:[.35,.15,.065],color:"#fbe4a8"},
        {shape:box,at:[f*x-.218*f,g*y,.441],size:[.128,.076,.011],color:"#593950"});
    }
  }
  return frameOf(p);
}
