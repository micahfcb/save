/** A teal porthole rim with pink scallops and air bubbles. */
import { BoxGeometry, SphereGeometry, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

export function frame(): BufferGeometry {
  const p: Piece[] = [], rim = new BoxGeometry(), bead = new SphereGeometry(1, 8, 5);
  for (const side of [-1, 1]) {
    const x = side * (OPEN.w / 2 + .16), y = side * (OPEN.h / 2 + .16);
    p.push({ shape: rim, at: [0,y,.14], size: [OPEN.w+.64,.32,.28], color: "#116483" },
      { shape: rim, at: [x,0,.14], size: [.32,OPEN.h,.28], color: "#21989b" });
    for (const end of [-1,1]) {
      for (let i=-2;i<=2;i++) {
        const a = i * .45;
        p.push({ shape: bead, at: [x+Math.sin(a)*.108, end*(1.08+Math.cos(a)*.11),.31],
          size: [.058,.132,.065], turn:[0,0,-a], color:i%2?"#ff736c":"#ffbe8b" });
      }
      for (let i=0;i<3;i++) p.push({ shape: bead, at:[x+.045*Math.sin(i*4),end*(.82-i*.21),.29],
        size: .09-i*.019, color: i===0?"#fff4bf":"#85fff6", glow:.18 });
    }
  }
  return frameOf(p);
}
