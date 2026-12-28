/** Bamboo rod, ring ripples and two little red cork floats. */
import { BoxGeometry, SphereGeometry, TorusGeometry, CylinderGeometry, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

export function frame(): BufferGeometry {
  const p: Piece[] = [], box = new BoxGeometry(),bamboo=new CylinderGeometry(1,1,2,8),loop=new TorusGeometry(1,.21,4,14),ball=new SphereGeometry(1,9,6);
  const x = OPEN.w/2 + .16, y = OPEN.h/2 + .16;
  for (const f of [-1,1]) {
    p.push({shape:box,at:[0,f*y,.13],size:[2*x+.32,.32,.26],color:"#297381"},
      {shape:box,at:[f*x,0,.13],size:[.32,2*y,.26],color:"#297381"});
    p.push({shape:bamboo,at:[x*f,0,.298],size:[.106,1.19,.105],color:"#c6c276"});
    for(const h of [-1,1]){
      p.push({shape:bamboo,at:[x*f,.64*h,.314],size:[.129,.047,.12],color:"#887530"},
        {shape:loop,at:[x*f,y*h,.29],size:.145,color:"#aeffff"});
    }
    p.push({shape:ball,at:[f*.9,f*y,.315],size:[.139,.154,.134],color:"#fff5da"},
      {shape:ball,at:[f*.9,f*y+.066,.353],size:[.134,.1,.132],color:"#f3493e"},
      {shape:box,at:[f*.9,f*y+.187,.336],size:[.036,.13,.052],color:"#ffdb87"});
  }
  return frameOf(p);
}
