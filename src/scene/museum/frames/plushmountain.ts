/** Claw cabinet with a brass pincer at the top and illuminated prize wells. */
import { BoxGeometry, SphereGeometry, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

export function frame(): BufferGeometry {
  const p: Piece[] = [], box = new BoxGeometry(), lamp=new SphereGeometry(1,8,5);
  const x = OPEN.w/2 + .16, y = OPEN.h/2 + .16;
  for (const f of [-1,1]) {
    p.push({shape:box,at:[0,f*y,.13],size:[2*x+.32,.32,.26],color:"#1e8699"},
      {shape:box,at:[f*x,0,.13],size:[.32,2*y,.26],color:"#1e8699"});
    for(let i=-3;i<=3;i++)p.push({shape:lamp,at:[x*f,i*.285,.312],size:[.103,.103,.083],color:i%2?"#fff8bf":"#ff7abb"});
    for(const h of [-1,1])p.push({shape:box,at:[x*f,y*h,.333],size:[.365,.344,.133],color:"#fb96bd"});
    p.push({shape:box,at:[.18*f,y+.047,.34],turn:[0,0,.69*f],size:[.105,.29,.129],color:"#fff1ac"},
      {shape:box,at:[.2*f,y-.118,.351],turn:[0,0,-.71*f],size:[.101,.18,.119],color:"#e5a545"},
      {shape:lamp,at:[.64*f,-y,.34],size:[.16,.17,.12],color:f>0?"#c3efb5":"#ffdb75"});
  }
  return frameOf(p);
}
