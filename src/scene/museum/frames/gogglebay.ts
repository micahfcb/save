/** Paired swim goggles and a strap threaded between pool tiles. */
import { BoxGeometry, SphereGeometry, TorusGeometry, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

export function frame(): BufferGeometry {
  const p: Piece[] = [], box = new BoxGeometry(), lens = new SphereGeometry(1,8,5), ring = new TorusGeometry(1,.2,5,10);
  const x = OPEN.w/2 + .16, y = OPEN.h/2 + .16;
  for (const f of [-1,1]) {
    p.push({shape:box,at:[0,f*y,.13],size:[2*x+.32,.32,.26],color:"#165579"},
      {shape:box,at:[f*x,0,.13],size:[.32,2*y,.26],color:"#165579"});
    for (let i=-5;i<=5;i++) p.push({shape:box,at:[i*.30,f*y,.27],size:[.28,.26,.07],color:i%2?"#39d8da":"#c1f7fb"});
    p.push({shape:box,at:[f*x,0,.27],size:[.105,2*y,.08],color:"#fe9f62"});
    for (const g of [-1,1]) for (const h of [-1,1]) {
      const a=f*(x-.15)+h*.135;
      p.push({shape:ring,at:[a,g*y,.34],size:[.127,.104,.115],color:"#ff8145"},
        {shape:lens,at:[a,g*y,.34],size:[.11,.093,.064],color:"#70edfb",glow:.18},
        {shape:box,at:[a-.03,g*y+.04,.403],turn:[0,0,.3],size:[.08,.021,.01],color:"#fffefe",glow:.5});
    }
  }
  return frameOf(p);
}
