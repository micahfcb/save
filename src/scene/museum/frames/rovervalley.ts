/** Solar cells, copper wiring and the chevrons that tell Dusty where to drive. */
import { BoxGeometry, CylinderGeometry, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

export function frame(): BufferGeometry {
  const p: Piece[] = [], box = new BoxGeometry(), disc = new CylinderGeometry(1,1,1,8);
  const x = OPEN.w/2 + .16, y = OPEN.h/2 + .16;
  for (const f of [-1,1]) {
    p.push({shape:box,at:[0,f*y,.13],size:[2*x+.32,.32,.26],color:"#a94b3b"},
      {shape:box,at:[f*x,0,.13],size:[.32,2*y,.26],color:"#a94b3b"});
    for(let i=-5;i<=5;i++){
      p.push({shape:box,at:[i*.286,f*y,.26],size:[.26,.225,.06],color:"#252865"});
      for(const g of [-1,1]) p.push({shape:box,at:[i*.286+g*.05,f*y,.3],size:[.012,.225,.02],color:"#67d9ff",glow:.22});
    }
    for(let j=-3;j<=3;j++)for(const h of [-1,1])p.push({shape:box,at:[f*x+.051*h,.26*j,.298],size:[.16,.06,.09],turn:[0,0,f*h*.72],color:"#ffc457"});
    for(const h of [-1,1])p.push({shape:disc,at:[f*x,h*y,.285],turn:[1.57,0,0],size:[.144,.11,.144],color:"#cbc5ba"},
      {shape:box,at:[f*x,h*y,.35],size:[.186,.038,.04],turn:[0,0,.7],color:"#58435a"});
  }
  return frameOf(p);
}
