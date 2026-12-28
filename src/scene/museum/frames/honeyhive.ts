/** Little cells full of honey, capped with tiny wax wings. */
import { BoxGeometry, SphereGeometry, CylinderGeometry, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

export function frame(): BufferGeometry {
  const p: Piece[] = [], box = new BoxGeometry(), hex=new CylinderGeometry(1,1,1,6), globe=new SphereGeometry(1,8,5);
  const x = OPEN.w/2 + .16, y = OPEN.h/2 + .16;
  for (const f of [-1,1]) {
    p.push({shape:box,at:[0,f*y,.13],size:[2*x+.32,.32,.26],color:"#af5315"},
      {shape:box,at:[f*x,0,.13],size:[.32,2*y,.26],color:"#af5315"});
    for(let i=-7;i<=7;i++){
      const at:[number,number,number]=[i*.215,f*y,.305];
      p.push({shape:hex,at,turn:[Math.PI/2,0,0],size:[.122,.095,.122],color:"#ffe79b"});
      p.push({shape:hex,at:[at[0],f*y,.365],turn:[Math.PI/2,0,0],size:[.094,.05,.094],color:i%3?"#f49c1e":"#ffc82f"});
    }
    for(const h of [-1,1]){
      p.push({shape:globe,at:[f*x,h*y,.313],size:[.135,.21,.123],color:"#ffc22c"});
      for(const j of [-1,1]){
        p.push({shape:globe,at:[f*x+j*.123,h*y+.081,.37],size:[.075,.131,.048],turn:[0,0,-j*.7],color:"#dcffff"});
        p.push({shape:globe,at:[f*x,h*y+j*.063,.33],size:[.136,.038,.127],color:"#503455"});
      }
    }
  }
  return frameOf(p);
}
