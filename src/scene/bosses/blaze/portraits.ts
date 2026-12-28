import { CatmullRomCurve3, CylinderGeometry, Mesh, SphereGeometry, TorusGeometry, TubeGeometry, Vector3 } from "three";
import type { V3 } from "../../../contract.ts";
import { matte, piecesOf, type Piece } from "../../bricks/pieces.ts";
import type { Portraits } from "../../cast/dev/faces.ts";

const from: V3 = [1.6, 2.4, 9], to: V3 = [0, 1.35, 0];
const ball = new SphereGeometry(1, 24, 16);
const icon = (pieces: Piece[]) => ({make: () => new Mesh(piecesOf(pieces), matte({ gloss: .5 })), from: [2, 3, 8] as V3, to: [0, 1, 0] as V3, fov: 18});
const brass = "#ffc22c", red = "#e3352f", silver = "#c6e8fb";
const knot = new CatmullRomCurve3(Array.from({ length: 48 }, (_, i) => {
  const a = i / 48 * 2 * Math.PI;
  return new Vector3((Math.sin(a) + 2 * Math.sin(2 * a)) * .28, 1 + (Math.cos(a) - 2 * Math.cos(2 * a)) * .28, -Math.sin(3 * a) * .27);
}), true);
const drum = (y:number,r:number,h:number,color:string):Piece => ({shape:new CylinderGeometry(r,r,h,28),at:[0,y,0],color});
export const portraits: Portraits = {
  faces: {
    1: { act: "still", t: .5, dur: 1, from, to, fov: 21 },
    2: { act: "strike", t: .5, dur: 2, stage: 2, from, to, fov: 22 },
    3: { act: "tease", t: .6, dur: 2, stage: 3, from, to, fov: 23 },
    dizzy: { act: "dizzy", t: .75, dur: 9, from, to, fov: 21 },
  },
  hero: { mid: .62, high: 1.24, turn: .42 }, turned: { mid: .62, high: 1.3, turn: .42 },
  things: {
    "blaze-power":icon([0,1,-1].flatMap(i => [
      {shape:ball,at:[i*.62,i===0?1.25:.68,0],size:[.38,i===0?.85:.54,.35],turn:[0,0,-i*.56],color:"#14c5ff"},
      {shape:ball,at:[i*.62+.02,i===0?1.46:.78,.30],size:[.09,.18,.06],color:"#f0feff"}
    ] as Piece[])),
    "blaze-tap":icon([drum(.88,.55,1.55,"#2f86ee"),drum(.23,.7,.24,brass),drum(1.63,.65,.18,brass),
      {shape:ball,at:[0,1.59,0],size:[.54,.46,.54],color:"#2f86ee"},
      {shape:new TorusGeometry(.31,.09,12,24),at:[0,.96,.59],color:silver},
      {shape:ball,at:[0,.96,.51],size:[.31,.31,.10],color:"#283550"}]),
    "blaze-hose":icon([drum(.52,.26,.88,red),drum(1.07,.36,.32,brass),drum(1.34,.43,.21,brass),
      {shape:new TorusGeometry(.35,.09,12,24),at:[0,1.49,0],turn:[Math.PI / 2,0,0],color:brass},
      {shape:ball,at:[0,1.48,0],size:[.26,.04,.26],color:"#162035"}]),
    "blaze-knot":icon([{shape:new TubeGeometry(knot, 64, .14, 10, true),at:[0,0,0],color:"#e9b472"}]),
  },
};
