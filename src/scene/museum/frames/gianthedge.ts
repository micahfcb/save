/** Two climbing stems and a pair of sunflowers. */
import { BoxGeometry, SphereGeometry, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

export function frame(): BufferGeometry {
  const p: Piece[] = [], box = new BoxGeometry(), seed = new SphereGeometry(1, 7, 4);
  for (const side of [-1, 1]) {
    const x = side * (OPEN.w / 2 + .16), y = side * (OPEN.h / 2 + .16);
    p.push({ shape:box, at:[0,y,.14], size:[OPEN.w+.64,.32,.28], color:"#59762c" },
      { shape:box, at:[x,0,.14], size:[.32,OPEN.h,.28], color:"#34652d" });
    for (let i=-3;i<=3;i++) {
      const sign = i%2 ? 1 : -1;
      p.push({shape:seed,at:[x+sign*.045,i*.255,.295],size:[.08,.16,.048],
        turn:[0,0,-sign*.62],color:sign>0?"#94d326":"#73b737"});
    }
    for (let i=0; i<10; i++) {
      const a = i * Math.PI / 5;
      p.push({ shape:seed, at:[x+.17*Math.sin(a),y+.17*Math.cos(a),.32],
        size:[.064,.128,.053], turn:[0,0,-a], color:i%2?"#ffca21":"#ffeb54" });
    }
    p.push({shape:seed,at:[x,y,.36],size:[.138,.138,.079],color:"#8c421b"});
  }
  return frameOf(p);
}
