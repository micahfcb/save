/** Clothbound books with gilt bands and red bookmark ribbons. */
import { BoxGeometry, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

export function frame(): BufferGeometry {
  const p: Piece[] = [], box = new BoxGeometry();
  const x = OPEN.w/2 + .16, y = OPEN.h/2 + .16;
  for (const f of [-1,1]) {
    p.push({shape:box,at:[0,f*y,.13],size:[2*x+.32,.32,.26],color:"#673d35"},
      {shape:box,at:[f*x,0,.13],size:[.32,2*y,.26],color:"#673d35"});
    const cloth=["#24837c","#8d3e49","#453b72","#a36235","#34586e"];
    for(let j=0;j<13;j++){
      const w=.206,h=.185+((j+2)%4)*.035,a=(j-6)*.226;
      p.push({shape:box,at:[a,f*y,.285],size:[w,h,.157],color:cloth[(j+f+5)%5]});
      for(const b of [-1,1])p.push({shape:box,at:[a,f*y+b*h*.28,.375],size:[w,.023,.035],color:"#f2d89b"});
    }
    for(let j=0;j<7;j++){
      p.push({shape:box,at:[f*x,(j-3)*.273,.266],size:[.242,.241,.102],color:cloth[(j+3)%5]});
      p.push({shape:box,at:[f*x,(j-3)*.273,.347],size:[.21,.156,.064],color:"#fbe5c1"});
    }
    for(const h of [-1,1]){
      p.push({shape:box,at:[f*x,h*y,.32],size:[.354,.317,.14],color:"#4b322b"});
      p.push({shape:box,at:[f*x,h*y-.05,.402],size:[.127,.309,.039],color:"#db373b"});
    }
  }
  return frameOf(p);
}
