/** Launch tower uprights, exhaust nozzles and a row of countdown lamps. */
import { BoxGeometry, SphereGeometry, CylinderGeometry, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

export function frame(): BufferGeometry {
  const p: Piece[] = [], box = new BoxGeometry(), lamp = new SphereGeometry(1,8,5), nozzle = new CylinderGeometry(.74,1,1.3,10);
  const x = OPEN.w/2 + .16, y = OPEN.h/2 + .16;
  for (const f of [-1,1]) {
    p.push({shape:box,at:[0,f*y,.13],size:[2*x+.32,.32,.26],color:"#273554"},
      {shape:box,at:[f*x,0,.13],size:[.32,2*y,.26],color:"#273554"});
    for(const k of [-1,1]) p.push({shape:box,at:[f*x+.126*k,0,.27],size:[.05,2*y,.07],color:"#dbeafe"});
    for(let i=-4;i<=4;i++) {
      p.push({shape:box,at:[f*x,.232*i,.28],size:[.307,.045,.08],turn:[0,0,i%2?.74:-.74],color:"#ff5c32"});
      p.push({shape:lamp,at:[.34*i,f*y,.294],size:[.089,.079,.057],color:i<0?"#fa6242":i===0?"#fee372":"#68ffbc",glow:.48});
    }
    for(const g of [-1,1]){
      p.push({shape:nozzle,at:[x*f,y*g,.3],turn:[1.571,0,0],size:.139,color:"#c4d3f5"},
        {shape:lamp,at:[x*f,y*g,.387],size:[.086,.086,.036],color:"#ff8a42",glow:.63});
    }
  }
  return frameOf(p);
}
