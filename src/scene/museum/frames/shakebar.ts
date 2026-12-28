/** A neon checker counter with whipped cream finials and a striped straw. */
import { BoxGeometry, SphereGeometry, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

export function frame(): BufferGeometry {
  const p: Piece[] = [], box = new BoxGeometry(),globe=new SphereGeometry(1,10,6);
  const x = OPEN.w/2 + .16, y = OPEN.h/2 + .16;
  for (const f of [-1,1]) {
    p.push({shape:box,at:[0,f*y,.13],size:[2*x+.32,.32,.26],color:"#b32f69"},
      {shape:box,at:[f*x,0,.13],size:[.32,2*y,.26],color:"#b32f69"});
    p.push({shape:box,at:[f*x,0,.31],size:[.16,1.92,.11],color:"#fff7dc"});
    for(let i=-4;i<=4;i++)p.push({shape:box,at:[f*x,i*.209,.381],size:[.17,.086,.04],turn:[0,0,.39],color:"#ec4974"});
    for(let i=-6;i<=6;i++)p.push({shape:box,at:[i*.232,f*y,.294],size:[.227,.226,.07],color:i%2?"#dcfffe":"#287a9c"});
    for(const h of [-1,1]){
      p.push({shape:globe,at:[f*x,h*y,.295],size:[.203,.16,.105],color:"#fff1d7"});
      p.push({shape:globe,at:[f*x,h*y+.082,.405],size:[.087,.09,.092],color:"#df274f"});
    }
  }
  return frameOf(p);
}
