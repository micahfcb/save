/** Cocoa ridges split by a vanilla seam, with four chocolate chip coins. */
import { BoxGeometry, SphereGeometry, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

export function frame(): BufferGeometry {
  const p: Piece[] = [], wafer = new BoxGeometry(), ball = new SphereGeometry(1,10,6);
  const x = OPEN.w/2+.16, y = OPEN.h/2+.16;
  for (const f of [1,-1]) {
    for (const i of [1,0,-1]) {
      const color = i ? "#723920" : "#fff0cd", z = i ? .15 : .13;
      p.push({shape:wafer,at:[0,f*y+i*.105,z],size:[OPEN.w+.64,.11,z*2],color},
        {shape:wafer,at:[f*x+i*.105,0,z],size:[.11,OPEN.h,z*2],color});
    }
    for (const g of [1,-1]) {
      p.push({shape:ball,at:[f*x,g*y,.312],size:[.213,.213,.071],color:"#e1974d"});
      for (const [dx,dy] of [[-.086,.07],[.065,.048],[-.019,-.1]]) {
        p.push({shape:ball,at:[f*x+dx,g*y+dy,.377],size:[.044,.043,.022],color:"#572920"});
      }
    }
  }
  return frameOf(p);
}
