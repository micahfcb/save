/** Soft mint rails held by four sticking plasters. */
import { BoxGeometry, SphereGeometry, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

export function frame(): BufferGeometry {
  const p: Piece[] = [], box = new BoxGeometry(), button = new SphereGeometry(1, 8, 5);
  for (const f of [-1, 1]) {
    const x = f * (OPEN.w / 2 + .16), y = f * (OPEN.h / 2 + .16);
    p.push({ shape: box, at: [0,y,.14], size: [OPEN.w+.64,.32,.28], color: "#93dfcb" },
      { shape: box, at: [x,0,.14], size: [.32,OPEN.h,.28], color: "#4eadae" });
    for (const g of [-1,1]) {
      const a = f*g*Math.PI/4, color = f===g ? "#ff916f" : "#ffce64";
      const cx = x-f*.06, cy = g*(OPEN.h/2+.10);
      p.push({ shape:box, at:[cx,cy,.32], size:[.48,.21,.07], turn:[0,0,-a], color },
        { shape:box, at:[cx,cy,.375], size:[.17,.16,.05], turn:[0,0,-a], color:"#fff7da" });
      for (const sign of [-1,1]) p.push({shape:button, at:[cx+sign*.164,cy-sign*f*g*.164,.32], size:[.105,.105,.036], color});
    }
  }
  return frameOf(p);
}
