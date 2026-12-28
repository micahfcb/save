/** A chessboard of alternating ebony and ivory over clipped boxwood. */
import { BoxGeometry, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

export function frame(): BufferGeometry {
  const p: Piece[] = [], box = new BoxGeometry();
  const x = OPEN.w/2 + .16, y = OPEN.h/2 + .16;
  for (const f of [-1,1]) {
    p.push({shape:box,at:[0,f*y,.13],size:[2*x+.32,.32,.26],color:"#2e7164"},
      {shape:box,at:[f*x,0,.13],size:[.32,2*y,.26],color:"#2e7164"});
    for(let i=-6;i<=6;i++)p.push({shape:box,at:[i*.224,f*y,.303],size:[.218,.225,.08],color:(i+f)%2?"#faf1d9":"#312d4c"});
    for(const h of [-1,1]){
      p.push({shape:box,at:[f*x,h*y,.31],size:[.36,.36,.119],color:"#b47c37"});
      p.push({shape:box,at:[f*x,h*y,.391],size:[.22,.209,.08],color:"#fff6e6"});
      for(const j of [-1,0,1])p.push({shape:box,at:[f*x+j*.096,h*y+.127,.401],size:[.068,.1,.084],color:"#fff2d7"});
    }
  }
  return frameOf(p);
}
