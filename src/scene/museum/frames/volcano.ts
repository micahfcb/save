/** A glowing seam of lava runs between pillows of basalt. */
import { BoxGeometry, CylinderGeometry, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

export function frame(): BufferGeometry {
  const p: Piece[] = [], box = new BoxGeometry(),cone=new CylinderGeometry(.48,1,1,8);
  const x = OPEN.w/2 + .16, y = OPEN.h/2 + .16;
  for (const f of [-1,1]) {
    p.push({shape:box,at:[0,f*y,.13],size:[2*x+.32,.32,.26],color:"#eb6230"},
      {shape:box,at:[f*x,0,.13],size:[.32,2*y,.26],color:"#eb6230"});
    for(let i=-5;i<=5;i++){
      p.push({shape:box,at:[i*.283,f*y,.285],size:[.261,.295,.121+(i%3)*.023],turn:[0,0,i%2*.098],color:i%2?"#383454":"#473f60"});
    }
    for(const h of [-1,1]){
      p.push({shape:cone,at:[f*x,h*y,.309],size:[.216,.31,.16],color:"#403359"});
      p.push({shape:box,at:[f*x,h*y+.109,.412],size:[.235,.08,.073],color:"#ffbf35"});
      for(const j of [-1,1])p.push({shape:box,at:[f*x+j*.072,h*y+.22,.405],turn:[0,0,-j*.51],size:[.07,.1,.05],color:"#ff9625"});
    }
  }
  return frameOf(p);
}
