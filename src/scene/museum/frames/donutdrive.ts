import { BoxGeometry, TorusGeometry, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

/** A pink bakery box with piped vanilla stripes and sugared rings. */
export function frame(): BufferGeometry {
  const box = new BoxGeometry(), ring = new TorusGeometry(.16,.079,8,24);
  const p: Piece[] = [], x = OPEN.w/2+.16, y = OPEN.h/2+.16;
  const sugar = ["#fff6cc","#8cf0dc","#fff7ef","#fcd354","#78365e"];
  for (const sign of [-1,1]) {
    p.push({shape:box, at:[0,sign*y,.14],size:[x*2+.32,.32,.26],color:"#ec4d87"},
      {shape:box, at:[sign*x,0,.14],size:[.32,y*2,.26],color:"#ff91b0"});
    for (let i=-8;i<=8;i++) p.push({shape:box,at:[i*.177,sign*y+.045*Math.sin(i*3),.28],turn:[0,0,i*.95],size:[.096,.037,.038],color:sugar[(i+8)%5]});
    for (let i=-4;i<=4;i++) p.push({shape:box,at:[sign*x,i*.192,.28],turn:[0,0,.4],size:[.28,.069,.045],color:"#fff3d4"});
    for (const other of [-1,1]) {
      const at = sign*x, h = other*y;
      p.push({shape:ring,at:[at,h,.29],color:"#be6229"},{shape:ring,at:[at,h,.35],color:sign===other?"#ff98ce":"#76e4e4"});
      for(let i=0;i<8;i++) p.push({shape:box,at:[at+.16*Math.cos(i*.785),h+.16*Math.sin(i*.785),.43],size:[.063,.023,.018],turn:[0,0,i*1.4],color:sugar[i%5]});
    }
  }
  return frameOf(p);
}
