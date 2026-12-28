/** Carved proscenium with a velvet swag, brass rods and star-shaped finials. */
import { BoxGeometry, SphereGeometry, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

export function frame(): BufferGeometry {
  const p: Piece[] = [], box = new BoxGeometry(),globe=new SphereGeometry(1,8,5);
  const x = OPEN.w/2 + .16, y = OPEN.h/2 + .16;
  for (const f of [-1,1]) {
    p.push({shape:box,at:[0,f*y,.13],size:[2*x+.32,.32,.26],color:"#933750"},
      {shape:box,at:[f*x,0,.13],size:[.32,2*y,.26],color:"#933750"});
    for(let i=-5;i<=5;i++)p.push({shape:globe,at:[i*.282,f*y,.286],size:[.169,.132,.099],color:i%2?"#a82853":"#bf244b"});
    p.push({shape:box,at:[f*x,0,.31],size:[.168,1.98,.106],color:"#edac53"});
    for(const h of [-1,1]){
      p.push({shape:globe,at:[f*x,h*y,.339],size:[.2,.202,.092],color:"#70365a"});
      for(const j of [-1,1])p.push({shape:box,at:[f*x,h*y,.446],turn:[0,0,j*.785],size:[.357,.076,.053],color:"#ffe888"});
      p.push({shape:globe,at:[f*x,h*y,.467],size:[.087,.087,.062],color:"#fffba9"});
    }
  }
  return frameOf(p);
}
