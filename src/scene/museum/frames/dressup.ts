/** Plum curtains tied with gold cords and a mirror rim of warm lights. */
import { BoxGeometry, SphereGeometry, CylinderGeometry, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

export function frame(): BufferGeometry {
  const p: Piece[] = [], box = new BoxGeometry(), bulb=new SphereGeometry(1,8,5),fold=new CylinderGeometry(1,1,2,7);
  const x = OPEN.w/2 + .16, y = OPEN.h/2 + .16;
  for (const f of [-1,1]) {
    p.push({shape:box,at:[0,f*y,.13],size:[2*x+.32,.32,.26],color:"#61365f"},
      {shape:box,at:[f*x,0,.13],size:[.32,2*y,.26],color:"#61365f"});
    for(let i=-4;i<=4;i++)p.push({shape:bulb,at:[i*.34,f*y,.31],size:[.082,.082,.078],color:"#fff6b9",glow:.44});
    for(const h of [-1,1])for(let i=-1;i<=1;i++)p.push({shape:fold,at:[x*f+i*.083,y*.51*h,.308],size:[.096,.58,.093],turn:[0,0,-h*i*.121],color:i===0?"#eb5777":"#ac3163"});
    p.push({shape:box,at:[x*f,0,.372],size:[.352,.15,.104],color:"#eeaf50"},{shape:bulb,at:[x*f,0,.43],size:[.085,.097,.052],color:"#ace3ff"});
  }
  return frameOf(p);
}
