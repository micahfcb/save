/** Clear blue ice with snowflakes and a pair of red earmuffs. */
import { BoxGeometry, SphereGeometry, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

export function frame(): BufferGeometry {
  const p: Piece[] = [], box = new BoxGeometry(), globe=new SphereGeometry(1,10,6);
  const x = OPEN.w/2 + .16, y = OPEN.h/2 + .16;
  for (const f of [-1,1]) {
    p.push({shape:box,at:[0,f*y,.13],size:[2*x+.32,.32,.26],color:"#5cbae3"},
      {shape:box,at:[f*x,0,.13],size:[.32,2*y,.26],color:"#5cbae3"});
    for(let i=-4;i<=4;i++){
      p.push({shape:box,at:[i*.351,f*y,.27],size:[.33,.193,.086],color:i%2?"#86ecef":"#ddffff"});
      p.push({shape:box,at:[i*.351-.07,f*y,.321],size:[.036,.205,.029],turn:[0,0,-.48],color:"#ffffff"});
    }
    for(const h of [-1,1]){
      for(let j=0;j<3;j++)p.push({shape:box,at:[f*x,h*y,.34],size:[.056,.425,.06],turn:[0,0,j*Math.PI/3],color:"#ffffff"});
      p.push({shape:globe,at:[f*x,h*y,.396],size:[.07,.07,.058],color:"#a3e3ff"});
    }
    p.push({shape:globe,at:[f*x,0,.33],size:[.181,.259,.157],color:"#ff4355"});
  }
  return frameOf(p);
}
