/** An ebony proscenium with folded brass fans, a silver inset and Copycat's finery. */
import { BoxGeometry, CylinderGeometry, OctahedronGeometry, SphereGeometry, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

const W = OPEN.w / 2, H = OPEN.h / 2;
export function frame(): BufferGeometry {
  const p: Piece[] = [], brass = "#e8ac42", ebony = "#121326", silver = "#d0ecff", red = "#be164e";
  const box = new BoxGeometry(1, 1, 1), ball = new SphereGeometry(1, 8, 6), lamp = new OctahedronGeometry(1);
  const tube = new CylinderGeometry(1, 1, 1, 14), crown = new CylinderGeometry(1.15, 1, 1, 14);
  const bar = (x: number, y: number, z: number, w: number, h: number, d: number, color: string, tilt = 0) =>
    p.push({ shape: box, at: [x, y, z], size: [w, h, d], turn: [0, 0, tilt], color });
  function fan(x: number, y: number, size: number, angle = 0) {
    for (let i = -3; i <= 3; i++) {
      const a = angle + i * .33, r = size * (1 - Math.abs(i) * .086);
      const offset = (v: number): [number, number] => [x - Math.sin(a) * r * v, y + Math.cos(a) * r * v];
      bar(...offset(.5), .31, .27 * r, r, .08, brass, a);
      bar(...offset(.51), .36, .186 * r, .83 * r, .044, i % 2 ? red : ebony, a);
    }
    p.push({ shape: lamp, at: [x, y, .4], size: [.13, .15, .099], color: silver, glow: .29 });
  }
  for (const f of [1, -1]) {
    bar(0, f * (H + .15), .14, OPEN.w + .62, .30, .21, ebony);
    bar(f * (W + .15), 0, .14, .30, OPEN.h, .21, ebony);
    for (const [d, color] of [[.026, silver], [.08, brass], [.27, brass]] as const) {
      bar(0, f * (H + d), .249, OPEN.w + d * 2, .026, .034, color);
      bar(f * (W + d), 0, .249, .026, OPEN.h + d * 2, .034, color);
    }
    for (let i = -6; i <= 6; i++) p.push({ shape: lamp, at: [i * .232, f * (H + .17), .27], color: "#ffcd80", size: .052, glow: .90 });
    for (let i = -3; i <= 3; i++) p.push({ shape: lamp, at: [f * (W + .17), i * .23, .27], color: silver, size: [.057,.089,.044], glow: .36 });
    fan(f * (W + .155), -H - .12, .39, Math.PI + f * .30);
    fan(f * (W + .155), H + .14, .36, -f * .24);
  }
  fan(0, H + .14, .50);
  // A tip of the hat and an upturned moustache.
  for (const [shape, x, y, w, h, d, color] of [
    [tube, W - .29, H + .309, .31, .037, .17, ebony],
    [crown, W - .228, H + .462, .18, .32, .14, ebony],
    [tube, W - .25, H + .391, .19, .075, .153, red],
    [tube, W - .17, H + .602, .21, .026, .155, brass],
  ] as const) p.push({ shape, at: [x, y, .35], turn: [.11, 0, -.39], size: [w, h, d], color });
  for (const f of [1, -1]) {
    for (const [x, y, r] of [[.06, 0, .069], [.13, -.025, .072], [.21, -.03, .064], [.28, -.01, .052], [.335, .03, .043], [.36, .085, .030]]) {
      p.push({ shape: ball, at: [f * x, -H - .295 + y, .36], size: [r * 1.32, r, r], color: "#241328" });
    }
  }
  return frameOf(p);
}
