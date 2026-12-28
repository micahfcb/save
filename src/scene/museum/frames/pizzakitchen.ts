/** A thick crust, basil and red pepperoni. */
import { BoxGeometry, SphereGeometry, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

export function frame(): BufferGeometry {
  const p: Piece[] = [], box = new BoxGeometry(), globe=new SphereGeometry(1,9,5);
  const x = OPEN.w/2 + .16, y = OPEN.h/2 + .16;
  for (const f of [-1,1]) {
    p.push({shape:box,at:[0,f*y,.13],size:[2*x+.32,.32,.26],color:"#c1702d"},
      {shape:box,at:[f*x,0,.13],size:[.32,2*y,.26],color:"#c1702d"});
    p.push({shape:box,at:[0,f*y,.26],size:[3.37,.248,.092],color:"#ffc458"});
    for(let i=-6;i<=6;i++){
      p.push({shape:globe,at:[i*.25,f*y,.324],size:[.092,.093,.026],color:i%3?"#ef4929":"#fff3b7"});
    }
    for(const h of [-1,1]){
      p.push({shape:globe,at:[f*x,h*y,.31],size:[.194,.184,.084],color:"#cc3034"});
      for(const j of [-1,1])p.push({shape:globe,at:[f*x+j*.075,h*y+.075,.405],turn:[0,0,-j*.8],size:[.059,.128,.037],color:"#79bc35"});
    }
  }
  return frameOf(p);
}
