/** Quilted cotton with a four-point glint on each button. */
import { BoxGeometry, SphereGeometry, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

export function frame(): BufferGeometry {
  const p: Piece[] = [], box = new BoxGeometry(), puff = new SphereGeometry(1,7,4);
  const x = OPEN.w/2 + .16, y = OPEN.h/2 + .16;
  for (const f of [-1,1]) {
    p.push({shape:box,at:[0,f*y,.13],size:[2*x+.32,.32,.26],color:"#6b4b9b"},
      {shape:box,at:[f*x,0,.13],size:[.32,2*y,.26],color:"#6b4b9b"});
    for(let i=-5;i<=5;i++)p.push({shape:puff,at:[.3*i,y*f,.209],size:[.19,.156,.129],color:i%2?"#aa91ef":"#f4aecc"});
    for(let i=-3;i<=3;i++)p.push({shape:puff,at:[x*f,.284*i,.209],size:[.158,.176,.132],color:i%2?"#aa91ef":"#afc9ee"});
    for(const g of [-1,1]) {
      p.push({shape:puff,at:[x*f,y*g,.238],size:[.184,.185,.152],color:"#5c408c"});
      for(const h of [-1,1]) p.push({shape:puff,at:[x*f,y*g,.372],size:[.036,.152,.038],turn:[0,0,h*.78],color:"#ffe9a3",glow:.45});
    }
  }
  return frameOf(p);
}
