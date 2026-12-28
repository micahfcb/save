import { SphereGeometry, BoxGeometry, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

const W = OPEN.w / 2, H = OPEN.h / 2;
export function frame(): BufferGeometry {
  const p: Piece[] = [], box = new BoxGeometry(1, 1, 1);
  for (const f of [1, -1]) p.push({ shape: box, at: [0, f * (H + 0.16), 0.14], size: [OPEN.w + 0.64, 0.32, 0.28], color: "#272050" }, { shape: box, at: [f * (W + 0.16), 0, 0.14], size: [0.32, OPEN.h, 0.28], color: "#272050" });
  const dot = new SphereGeometry(1, 8, 5);
  for (const f of [-1, 1]) {
    const color = f > 0 ? "#48ecff" : "#ff56be";
    const x = f * (W + .16), y = f * (H + .16);
    p.push({shape: box, at: [0,y,.29], size:[2*W+.32,.045,.04], color, glow:.5},
      {shape:box, at:[x,0,.29], size:[.045,2*H+.32,.04], color, glow:.5});
    for (const i of [-1,0,1]) p.push({shape:dot, at:[i*(W+.16),y,.31], size:.125, color:i===f?"#ffe448":color, glow:.65});
  }
  return frameOf(p);
}
