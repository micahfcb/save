/** Checker tape, boot prints and brass magnifying glasses. */
import { BoxGeometry, SphereGeometry, TorusGeometry, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

export function frame(): BufferGeometry {
  const p: Piece[] = [], box = new BoxGeometry(),globe=new SphereGeometry(1,8,5),glass=new TorusGeometry(1,.22,6,12);
  const x = OPEN.w/2 + .16, y = OPEN.h/2 + .16;
  for (const f of [-1,1]) {
    p.push({shape:box,at:[0,f*y,.13],size:[2*x+.32,.32,.26],color:"#493b5e"},
      {shape:box,at:[f*x,0,.13],size:[.32,2*y,.26],color:"#493b5e"});
    for(let j=0;j<2;j++)for(let i=-6;i<=6;i++)p.push({shape:box,at:[i*.22,f*y+(j-.5)*.125,.283],size:[.209,.119,.066],color:(i+j)%2?"#372e40":"#f8c75c"});
    for(let i=-2;i<=2;i++){
      const h=f*x+.046*(i%2?1:-1);
      p.push({shape:globe,at:[h,i*.34+.054,.296],size:[.071,.098,.059],color:"#d4a896"});
      p.push({shape:globe,at:[h,i*.34-.091,.296],size:[.058,.045,.054],color:"#d4a896"});
    }
    for(const h of [-1,1]){
      p.push({shape:box,at:[f*(x-.14),h*y-.136,.34],size:[.088,.315,.082],turn:[0,0,-.78*f],color:"#e8b16c"});
      p.push({shape:glass,at:[f*x,h*y,.405],size:.164,color:"#ffe49c"});
      p.push({shape:globe,at:[f*x,h*y,.37],size:[.163,.16,.052],color:"#9fe8ed"});
    }
  }
  return frameOf(p);
}
