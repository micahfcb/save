/** A strip of runway lights coming out of the evening clouds. */
import { BoxGeometry, SphereGeometry, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

export function frame(): BufferGeometry {
  const p: Piece[] = [], rail = new BoxGeometry(), ball = new SphereGeometry(1, 8, 5);
  for (const side of [-1, 1]) {
    const x = side * (OPEN.w / 2 + .16), y = side * (OPEN.h / 2 + .16);
    p.push({shape:rail,at:[0,y,.14],size:[OPEN.w+.64,.32,.28],color:side>0?"#dd6e86":"#453c73"},
      {shape:rail,at:[x,0,.14],size:[.32,OPEN.h,.28],color:"#615094"});
    for (let i=-3;i<=3;i++) p.push({shape:ball,at:[x,.25*i,.296],size:[.065,.082,.04],
      color:i===3?"#55ffd5":"#ffdc77",glow:.7});
    for (const end of [-1,1]) for (let i=-1;i<=1;i++) {
      p.push({shape:ball,at:[side*(1.59+.18*i),end*(1.13+(i?0:.08)),.31],
        size:i?[.18,.115,.1]:[.17,.19,.14],color:end>0?"#ffddd3":"#cecffa"});
    }
    for (let i=-2;i<=2;i++) p.push({shape:rail,at:[i*.45,y,.295],size:[.24,.055,.028],color:"#fff1d8"});
  }
  return frameOf(p);
}
