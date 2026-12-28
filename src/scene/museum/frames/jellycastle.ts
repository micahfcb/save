/** Plum jelly battlements with sugar highlights. */
import { BoxGeometry, SphereGeometry, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

export function frame(): BufferGeometry {
  const p: Piece[] = [], box = new BoxGeometry(), ball = new SphereGeometry(1,8,5);
  const x = OPEN.w/2 + .16, y = OPEN.h/2 + .16;
  for (const f of [-1,1]) {
    p.push({shape:box,at:[0,f*y,.13],size:[2*x+.32,.32,.26],color:"#6a2894"},
      {shape:box,at:[f*x,0,.13],size:[.32,2*y,.26],color:"#6a2894"});
    for(let i=-5;i<=5;i++) {
      const h=i%2?.155:.092;
      p.push({shape:ball,at:[.32*i,f*y,.255],size:[.192,h,.144],color:i%2?"#67eab0":"#21b88f"},
        {shape:ball,at:[.32*i-.047,f*y+h*.46,.372],size:[.066,.021,.014],color:"#d7fff7"});
    }
    for (let j=-3;j<=3;j++) p.push({shape:ball,at:[f*x,.32*j,.24],size:[.143,.202,.119],color:"#c767fb"});
    for(const g of [-1,1]) for (let i=-1;i<=1;i++)
      p.push({shape:box,at:[f*x+i*.11,g*y+(i?0:.041),.34],size:[.1,i?.189:.279,.093],color:"#ffca35"});
  }
  return frameOf(p);
}
