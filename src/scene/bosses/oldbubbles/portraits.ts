/** Four beats of the catch, and the float and woven loop of his hero power. */
import { CatmullRomCurve3, CylinderGeometry, Mesh, SphereGeometry, TorusGeometry, TubeGeometry, Vector3 } from "three";
import { inkMaterial } from "./ink.ts";
import { piecesOf, type Piece } from "../../bricks/pieces.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { PAINT } from "./model.ts";

function powerPortrait() {
  const p: Piece[] = [], { ivory, ink, red, gold, teal } = PAINT;
  const cord = (points: number[][], wide: number, color: string) => p.push({
    shape: new TubeGeometry(new CatmullRomCurve3(points.map(v => new Vector3(...v))), 22, wide, 9),
    color, glow: .05,
  });
  cord([[-.13,.47,0],[-.37,.18,.033],[-.86,.27,.055],[-1,.64,.13],[-.91,.82,.09]], .116, "#d86525");
  cord([[-.13,.47,.06],[-.37,.18,.09],[-.86,.27,.118],[-1,.64,.192],[-.91,.82,.15]], .086, gold);
  const radius = .81, x = .156, y = 1.33, oval = 1.09;
  p.push({ shape: new TorusGeometry(radius,.159,12,64), at:[x,y,-.037], color:"#dc6226", size:[1,oval,1] });
  p.push({ shape: new TorusGeometry(radius,.131,12,64), at:[x,y,.025], color:gold, size:[1,oval,1], glow:.08 });
  for (let i = 0; i < 22; i++) {
    const a = i * Math.PI / 11;
    p.push({ shape: new TorusGeometry(.123,.026,6,12), at:[x+Math.sin(a)*radius,y+Math.cos(a)*radius*oval,.032],
      turn:[a,Math.PI/2,-a], color:"#fff3ae", glow:.1 });
  }
  const centre = new Vector3(-.483,.951,.196), axis = new Vector3(-.342,.94,0);
  const float = (shape: Piece["shape"], at: number, color: string, glow = 0) => {
    const point = centre.clone().addScaledVector(axis,at);
    p.push({ shape, at: [point.x,point.y,point.z], color, turn:[0,0,.349], glow });
  };
  float(new CylinderGeometry(.083,.08,1.47,16),0,teal);
  float(new CylinderGeometry(.09,.093,.26,16),.732,red,.055);
  float(new SphereGeometry(.51,28,14,0,Math.PI*2,0,Math.PI/2),.01,red,.035);
  float(new SphereGeometry(.5,28,14,0,Math.PI*2,Math.PI/2,Math.PI/2),.006,ivory);
  float(new CylinderGeometry(.515,.515,.094,28),-.028,ink);
  float(new CylinderGeometry(.166,.121,.088,16),-.649,gold,.1);
  p.push({ shape:new SphereGeometry(.088,12,8), at:[-.665,1.182,.618], color:"#fff9ea", glow:.32 });
  return new Mesh(piecesOf(p), inkMaterial());
}

export const portraits: Portraits = {
  faces: {
    1: { act:"swim", t:.46, from:[3,2.38,8.34], to:[0,1.23,0], fov:18.9 },
    2: { act:"taut", t:.62, dur:1.91, stage:2, x:{tension:.95}, from:[-3.45,2.06,8.17], to:[0,1.225,0], fov:18.94 },
    3: { act:"leap", t:.91, dur:1.91, stage:3, x:{tension:1}, from:[3.21,2.72,8.22], to:[0,1.42,0], fov:20.7 },
    dizzy: { act:"dizzy", t:.89, dur:11, from:[1,2.12,8.73], to:[0,1.22,0], fov:18.6 },
  },
  hero: { mid:.50, high:1.27, turn:.342 },
  turned: { mid:.50, high:1.27, turn:-.391 },
  things: { "oldbubbles-power": { make:powerPortrait, from:[.3,1.77,8], to:[0,1.17,0], fov:18.9 } },
};
