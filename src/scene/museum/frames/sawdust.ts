/** Scarf joints, blond wood and proud square pegs. */
import { BoxGeometry, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

export function frame(): BufferGeometry {
  const p: Piece[] = [], box = new BoxGeometry();
  const x = OPEN.w/2 + .16, y = OPEN.h/2 + .16;
  for (const f of [-1,1]) {
    p.push({shape:box,at:[0,f*y,.13],size:[2*x+.32,.32,.26],color:"#724225"},
      {shape:box,at:[f*x,0,.13],size:[.32,2*y,.26],color:"#724225"});
    for (const d of [-1,0,1]) {
      p.push({shape:box,at:[0,f*y+.088*d,.255],size:[3.83,.085,.09+.016*d],color:["#d8853d","#efad5e","#eda256"][1+d]},
        {shape:box,at:[f*x+.086*d,0,.28],size:[.081,1.97,.07],color:d?"#c57636":"#ed9f55"});
    }
    for (let i=-4;i<=4;i++) p.push({shape:box,at:[i*.32,f*y,.32],size:[.066,.08,.03],turn:[0,0,.79],color:"#955736"});
    for(const g of [-1,1]){
      p.push({shape:box,at:[f*x,g*y,.322],turn:[0,0,-g*f*.13],size:[.236,.238,.09],color:"#593321"},
        {shape:box,at:[f*x,g*y,.37],turn:[0,0,-g*f*.13],size:[.155,.16,.142],color:"#ffe6a3"});
    }
  }
  return frameOf(p);
}
