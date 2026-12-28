/** Checked picnic linen with mustard on toasted rolls. */
import { BoxGeometry, SphereGeometry, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

export function frame(): BufferGeometry {
  const p: Piece[] = [], box = new BoxGeometry(), bread = new SphereGeometry(1,12,10);
  const x = OPEN.w/2 + .16, y = OPEN.h/2 + .16;
  for (const f of [-1,1]) {
    p.push({shape:box,at:[0,f*y,.13],size:[2*x+.32,.32,.26],color:"#cc4344"},
      {shape:box,at:[f*x,0,.13],size:[.32,2*y,.26],color:"#cc4344"});
    for(let i=-9;i<=9;i++)for(let j=0;j<2;j++){
      const c=i%2?j?"#ea7062":"#ffccc0":j?"#ffccc0":"#fff4d7";
      p.push({shape:box,at:[.181*i,y*f+j*.13-.065,.27],size:[.18,.129,.052],color:c});
    }
    p.push({shape:bread,at:[f*x,0,.28],size:[.188,.99,.125],color:"#e99245"},
      {shape:bread,at:[f*x,0,.355],size:[.106,.98,.08],color:"#ad3b25"});
    for(let i=-5;i<=5;i++)p.push({shape:box,at:[f*x,i*.142,.44],size:[.044,.217,.033],turn:[0,0,i%2?.8:-.8],color:"#ffdb40"});
  }
  return frameOf(p);
}
