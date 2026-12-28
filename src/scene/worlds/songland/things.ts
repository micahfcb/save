/** What stands in the arena, and the land around it: turned wooden drums, painted flower posts, great cow bells, two glockenspiels that everybody bounces off, and a string band. */
import type { BufferGeometry } from "three";
import type { Solid, WorldSpec } from "../../../contract.ts";
import { concert } from "./festival.ts";
import { POPPY, PINE, WOOD, HONEY, LEAF, flower } from "./paint.ts";
import { Kiln, KIND, put, scaled } from "./kiln.ts";

const CREAM = "#ffe9b5", TEAL = "#17a39b", AQUA = "#58cdbf", GOLD = "#e0a92e", COBALT = "#28224d", PINK = "#b32a42", BUTTER = "#dc882a", MINT = "#17735f", SKY = "#235c86", LILAC = "#883657";
export const springsOf = (spec: WorldSpec): Solid[] => spec.solids.filter((s) => s.bouncy);
/** Hoop drums, complete with the cord which tensions the hide. */
function drum(on: Kiln, r: number, h: number, color: string, around: number) {
  on.wheel([0,0,0],[[r*.93,0],[r*.94,h*.92],[r*.88,h]],{color,over:PINE,kind:KIND.drip,free:Math.round(h*26)},around);
  on.wheel([0,h-.042,0],[[.935*r,-.077],[r*.88,0],[.001,.02]],{color:CREAM},around);
  for (const y of [.055,h-.38]) {
    on.wheel([0,y,0],[[r*.93,0],[r,.095],[r,.31],[.91*r,.38]],{color:WOOD},around);
    on.wheel([0,y+.165,0],[[r,.001],[r*1.015,.06],[r,.10]],{color:HONEY},around);
  }
  const path = Array.from({length:20},(_,i):[number,number,number]=>{
    const a=i*Math.PI/10;
    return [.972*r*Math.sin(a),i%2===0?.31:h-.16,.972*r*Math.cos(a)];
  });
  on.roll(path,()=>.045,{color:CREAM},around<=16?20:40,4,true);
}

/** Carved sunflowers with spindle stems, swept leaves and dotted centers. */
function sunflower(on: Kiln, h: number, color: string, over: string, fine=1) {
  on.wheel([0,0,0],[[.62,0],[.63,.16],[.49,.28],[.19,.34],[.12,h-1]],{color:WOOD},Math.round(13*fine));
  for(const s of [-1,1]) {
    const y=h*(s===1?.41:.32);
    on.cut([[0,y],[s*.13,y+.44],[s*.52,y+.72],[s*.90,y+.81],[s*.78,y+.42],[s*.48,y+.12]],.14,{color:LEAF},.033);
    on.roll([[0,y,.08],[.44*s,y+.34,.08],[.73*s,y+.65,.08]],k=>.046-.028*k,{color:PINE},3,4);
  }
  on.cut(scaled(flower(1.04,9,.32,3),1,0,h-1),.315,{color},.048);
  on.ball([0,h-1,.091],[.58,.58,.20],{color:over},Math.round(16*fine),6);
  on.ball([0,h-1,.28],[.29,.29,.108],{color:POPPY},9,4);
  if(fine>.6) for(let i=0;i<9;i++) {
    const a=i*Math.PI*2/9;
    on.ball([.425*Math.sin(a),h-1+.425*Math.cos(a),.224],[.072,.072,.043],{color:HONEY},5,3);
  }
}
function bell(on: Kiln, k: number, around: number): void {
  on.wheel([0, 0.05, 0], [[1.36 * k, 0], [1.42 * k, 0.1], [1.36 * k, 0.24], [1.22 * k, 0.34], [1.12 * k, 0.9], [0.98 * k, 1.5], [0.74 * k, 1.86], [0.3, 2.0], [0.001, 2.02]], { color: GOLD, kind: KIND.gold }, around);
  on.wheel([0, 0.05, 0], [[1.25 * k, 0.4], [1.27 * k, 0.4], [1.2 * k, 0.72], [1.18 * k, 0.72]], { color: COBALT }, around); on.roll([[-0.34, 1.98, 0], [-0.32, 2.4, 0], [0, 2.56, 0], [0.32, 2.4, 0], [0.34, 1.98, 0]], () => 0.12, { color: COBALT }, 10, 6);
}
/** Bars of a glockenspiel on two rails: teal, as everything that bounces. They tremble when somebody hits them (`free` is their number). */
function chime(on: Kiln, w: number, d: number, h: number, no: number, low: boolean): void {
  const many = 7; for (const z of [-0.36, 0.36]) on.ball([0, 0.34, z * d], [w * 0.5, 0.3, 0.16], { color: CREAM, free: no }, 14, 6, 5);
  for (let i = 0; i < many; i++) { const x = ((i + 0.5) / many - 0.5) * w, tall = h * (0.98 - 0.055 * i); on.ball([x, 0.5 + tall * 0.42, 0], [w / many * 0.42, tall * 0.5, d * 0.36], { color: i % 2 ? AQUA : TEAL, free: no }, low ? 8 : 12, low ? 5 : 8, 4.5); on.ball([x, 0.5 + tall * 0.72, d * 0.36], [0.055, 0.055, 0.05], { color: GOLD, kind: KIND.gold, free: no }, 8, 5); }
}
export function buildThings(spec: WorldSpec, low: boolean): BufferGeometry {
  const on = new Kiln().simplify(low), springs = springsOf(spec);
  const paint = [PINK,SKY,BUTTER,LILAC,POPPY,HONEY];
  let i=0;
  for (const s of spec.solids) {
    on.place(put(s.pos[0], 0, s.pos[2], s.shape.kind === "round" ? Math.atan2(-s.pos[0], 4 - s.pos[2]) : -s.turn));
    if (s.look === "hill" && s.shape.kind === "round") drum(on,s.shape.r,s.h,paint[i++%4],low?16:26);
    else if (s.look === "lolly") sunflower(on,s.h,paint[i++%6],PINE,low?.55:1);
    else if (s.look === "bell") bell(on,1,low?18:28);
    else if (s.shape.kind === "box") chime(on, s.shape.w, s.shape.d, s.h, springs.indexOf(s) + 1, low);
  }
  return on.done();
}
/** The mountains behind the rim. */
export function buildLand(low: boolean): BufferGeometry {
  const on = new Kiln().simplify(low,true), fine = low ? 0.47 : 1, n = (k: number) => Math.round(k * fine); let seed = 23; const roll = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const at = (a: number, r: number, y = 0, size = 1, more = 0) => on.place(put(Math.sin(a) * r, y, -Math.cos(a) * r, -a + more, size));
  const colors = [MINT, SKY, PINE, "#516239", "#4f8369", "#609f73"];
  // The gilded edge of the stage.
  on.place(); on.wheel([0, 0, 0], [[22.5, 0], [22.7, 0.34], [23, 0.62], [23, 0.62], [23.35, 0.68], [23.6, 0.56], [23.6, 0.56], [23.9, 0.1], [24.2, -0.05]], { color: WOOD, over: COBALT }, low ? 72 : 96); on.wheel([0, 0, 0], [[23.05, 0.63], [23.2, 0.72], [23.5, 0.66]], { color: GOLD, kind: KIND.gold }, low ? 72 : 96); for (let k = 0; k < 48; k++) { const a = k / 48 * Math.PI * 2; on.ball([Math.sin(a) * 22.72, 0.36, Math.cos(a) * 22.72], [0.34, 0.2, 0.34], { color: k % 2 ? COBALT : PINK }, low ? 6 : 8, low ? 3 : 4); }
  on.wheel([0, 0, 0], [[24.1, -0.05], [34, -0.3], [50, -1.2], [70, -3]].reverse() as [number, number][], { color: "#315c4b" }, 48);
  // A scalloped green skyline behind the musicians.
  for(let i=0;i<23;i++) {
    const a=(i+.7*roll())/23*Math.PI*2;
    at(a,48+roll()*7,-1);
    const h=5.6+roll()*8;
    on.wheel([0,0,0],[[8,0],[7,h*.51],[4.9,h*.83],[2.7,h*.94],[.001,h]],
      {color:colors[i%6],over:colors[(i+1)%6],kind:KIND.drip,free:Math.min(255,Math.round(24*h))},n(26));
  }
  concert(on,low);
  // Whitewashed clouds cut out of flat pine.
  if(!low) for (let i = 0; i < 9; i++) { const a = -2.9 + i * 0.68 + 0.2 * roll(); at(a, 62, 17 + 8 * roll(), 2.6 + 1.6 * roll()); for (const [x, y, r] of [[-1.6, 0, 0.6], [-0.75, 0.25, 0.9], [0.35, 0.4, 1.08], [1.35, 0.08, 0.76]]) on.ball([x, y, 0.1 * r], [r, r * 0.82, 0.42], { color: i % 3 ? "#fff6e6" : "#fde4ec" }, n(14), n(8), 2.4); }
  return on.done();
}
