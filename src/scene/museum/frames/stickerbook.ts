/** Foil stars on a glossy sheet. A corner of each sticker curls up. */
import { BoxGeometry,  type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

export function frame(): BufferGeometry {
  const p: Piece[] = [], box = new BoxGeometry();
  const x = OPEN.w/2 + .16, y = OPEN.h/2 + .16;
  for (const f of [-1,1]) {
    p.push({shape:box,at:[0,f*y,.13],size:[2*x+.32,.32,.26],color:"#432864"},
      {shape:box,at:[f*x,0,.13],size:[.32,2*y,.26],color:"#432864"});
    const foil=["#38eaca","#bc83ff","#ff68a2","#ffbf40","#6badf7"];
    for (let i=-6;i<=6;i++) p.push({shape:box,at:[.25*i,f*y,.27],size:[.21,.28,.04],turn:[0,0,-.16],color:foil[(i+6)%5],glow:.17});
    for (const g of [-1,1]) {
      for (const r of [.205,.177]) p.push({shape:box,at:[x*f,y*g,r>.18?.30:.33],size:[r*1.68,r*1.68,.036],turn:[0,0,f*g*.18],color:r>.18?"#fffdeb":"#fd5198"});
      for (let j=0;j<3;j++) p.push({shape:box,at:[x*f,y*g,.36],size:[.24,.055,.03],turn:[0,0,Math.PI*j/3],color:"#fff386"});
      p.push({shape:box,at:[x*f+.122,y*g-.104,.38],turn:[.63,.4,.2],size:[.098,.11,.03],color:"#fffde1"});
    }
  }
  return frameOf(p);
}
