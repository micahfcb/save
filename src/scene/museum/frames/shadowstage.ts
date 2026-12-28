/** A gilded stage with scalloped velvet and amber footlights. */
import { BoxGeometry, SphereGeometry, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

export function frame(): BufferGeometry {
  const p: Piece[] = [], box = new BoxGeometry(), fold = new SphereGeometry(1,8,6);
  const x = OPEN.w/2+.16, y = OPEN.h/2+.16;
  for (const f of [-1,1]) {
    p.push({shape:box,at:[0,f*y,.14],size:[OPEN.w+.64,.32,.28],color:"#a46826"},
      {shape:box,at:[f*x,0,.14],size:[.32,OPEN.h,.28],color:"#651138"});
    for (const i of [-1,0,1]) p.push({shape:fold, at:[f*x+i*.091,0,.29],size:[.07,1.15,.092],
      color:i===0?"#b2234c":"#84173e"});
    p.push({shape:box,at:[f*x,-.1,.39],size:[.32,.1,.052],color:"#ffd552",turn:[0,0,-.25*f]});
  }
  for (let i=-3;i<=3;i++) {
    p.push({shape:fold,at:[.48*i,y,.31],size:[.3,.151,.11],color:i%2?"#861536":"#b51f43"},
      {shape:fold,at:[.48*i,-y,.3],size:[.084,.084,.069],color:"#fff1aa",glow:.68});
  }
  return frameOf(p);
}
