/** Cut sandstone beds and the fossil of a paw print in each corner. */
import { BoxGeometry, SphereGeometry, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

export function frame(): BufferGeometry {
  const p: Piece[] = [], stone = new BoxGeometry(), print = new SphereGeometry(1, 7, 4);
  for (const f of [-1,1]) {
    const x = f*(OPEN.w/2+.16), y = f*(OPEN.h/2+.16);
    ["#825139","#ffd08b","#bc7141","#eea450"].forEach((color,i) => {
      p.push({ shape:stone, at:[0,y+f*(i-1.5)*.08,.14],size:[OPEN.w+.64,.08,.26+i*.015],color },
        { shape:stone, at:[x+f*(i-1.5)*.08,0,.14],size:[.08,OPEN.h,.26+i*.015],color });
    });
    for (const g of [-1,1]) {
      const cy = g*(OPEN.h/2+.16);
      p.push({shape:print,at:[x,cy,.3],size:[.22,.21,.075],color:"#ffda98"},
        {shape:print,at:[x,cy-.055,.374],size:[.091,.064,.02],color:"#724035"});
      for (const toe of [-1,0,1]) p.push({shape:print,at:[x+toe*.087,cy+(toe ? .052 : .09),.37],
        size:[.032,.065,.019],turn:[0,0,-toe*.52],color:"#724035"});
    }
  }
  return frameOf(p);
}
