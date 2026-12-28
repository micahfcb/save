/** Ice cream drips and bright sprinkles on a waffle rim. */
import { BoxGeometry, SphereGeometry, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

export function frame(): BufferGeometry {
  const p: Piece[] = [], box = new BoxGeometry(), ball = new SphereGeometry(1,8,5);
  const x = OPEN.w/2 + .16, y = OPEN.h/2 + .16;
  for (const f of [-1,1]) {
    p.push({shape:box,at:[0,f*y,.13],size:[2*x+.32,.32,.26],color:"#cc7c47"},
      {shape:box,at:[f*x,0,.13],size:[.32,2*y,.26],color:"#cc7c47"});
    for (let i=-5;i<=5;i++) {
      const flavor=f>0?"#ff9ac9":"#9ef7dc";
      p.push({shape:ball,at:[i*.328,f*y,.245],size:[.209,.146,.107],color:flavor},
        {shape:box,at:[i*.328,f*y+.046*Math.sin(i*8),.354],size:[.12,.042,.024],turn:[0,0,i*5],color:i%2?"#e34058":"#fffbcb"});
    }
    for (let i=-5;i<=5;i++) for (const g of [-1,1])
      p.push({shape:box,at:[f*x,i*.18,.276],size:[.35,.035,.036],turn:[0,0,g*.56],color:"#f5bb6c"});
    for (const g of [-1,1]) p.push({shape:ball,at:[f*x,g*y,.29],size:.177,color:"#d52145"},
      {shape:ball,at:[f*x-.056,g*y+.054,.445],size:.045,color:"#ffdbbe"});
  }
  return frameOf(p);
}
