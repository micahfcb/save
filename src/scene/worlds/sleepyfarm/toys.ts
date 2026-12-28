/** Painted wood farm buildings and hay drums fitted to their existing collision shapes. */
import { BoxGeometry, CylinderGeometry, ExtrudeGeometry, Shape, SphereGeometry, TorusGeometry } from "three";
import type { WorldSpec } from "../../../contract.ts";
import type { Piece } from "../../bricks/pieces.ts";
import { fixtures } from "../arena.ts";

const DARK = "#643f3b", PALE = "#f4d89d", WOOD = "#ae7246", BLUE = "#325768";
const RED = "#b95947", YELLOW = "#eab35d", JADE = "#509171";

function peak(depth: number): ExtrudeGeometry {
  const shape = new Shape();
  shape.moveTo(-.5, 0);
  shape.lineTo(.5, 0);
  shape.lineTo(.5, .66);
  shape.lineTo(0, 1);
  shape.lineTo(-.5, .66);
  return new ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: .02, bevelSize: .02, bevelSegments: 1 }).translate(0, 0, -depth / 2);
}

export function toys(spec: WorldSpec, low: boolean) {
  const box = new BoxGeometry(), house = peak(1), face = peak(.035);
  const n = low ? 12 : 22, round = new CylinderGeometry(1, 1, 1, n);
  const cord = new TorusGeometry(1, .055, low ? 4 : 6, n);
  const bead = new SphereGeometry(1, low ? 7 : 11, low ? 5 : 7);
  const p: Piece[] = [];

  spec.solids.forEach((s, bone) => {
    const h = s.h;
    const put = (piece: Omit<Piece, "bone">) => p.push({ ...piece, bone });
    if (s.shape.kind === "round") {
      const r = s.shape.r;
      put({ shape: round, at: [0, .08, 0], size: [r * .93, .16, r * .93], color: WOOD });
      put({ shape: round, at: [0, h * .50, 0], size: [r, h * .78, r], color: "#c88845" });
      put({ shape: round, at: [0, h * .90, 0], size: [r * .94, .25, r * .94], color: YELLOW });
      for (let i = 0; i < (low ? 4 : 7); i++) {
        const y = .22 + i * (low ? .25 : .15);
        const c = i === 1 || i === (low ? 3 : 5) ? JADE : i % 3 ? PALE : WOOD;
        put({ shape: cord, at: [0, y, 0], turn: [Math.PI / 2, 0, .042 * Math.sin(i)], size: [r * .987, r * .987, r * .58], color: c });
      }
      for (const q of [.27, .49, .69]) {
        put({ shape: cord, at: [0, h + .01, 0], turn: [Math.PI / 2, 0, 0], size: [r * q, r * q, .3], color: q === .49 ? WOOD : PALE });
      }
      return;
    }

    const { w, d } = s.shape;
    const front = d / 2 + .06;
    if (s.look === "wall") {
      const coat = bone % 3 === 0 ? JADE : RED;
      const roof = bone % 3 === 0 ? BLUE : "#823f42";
      put({ shape: house, at: [0, .07, 0], size: [w * .95, h * .965, d * .89], color: WOOD });
      put({ shape: face, at: [0, .04, d * .458], size: [w * .95, h * .95, 1], color: coat });
      put({ shape: face, at: [0, .05, -d * .456], size: [w * .94, h * .94, 1], color: coat });
      for (const side of [-1, 1]) {
        put({ shape: box, at: [side * w * .242, h * .815, 0], turn: [0, 0, -side * .689], size: [w * .642, .17, d], color: roof });
        put({ shape: box, at: [side * w * .242, h * .816, front], turn: [0, 0, -side * .689], size: [w * .642, .11, .08], color: PALE });
        put({ shape: box, at: [side * w * .427, h * .33, front], size: [.135, h * .63, .05], color: PALE });
        put({ shape: box, at: [side * w * .025, h * .221, front + .034], size: [w * .321, h * .37, .039], color: "#754d4a" });
        put({ shape: box, at: [side * w * .022, h * .215, front + .065], turn: [0, 0, -.38 * side], size: [.081, h * .36, .046], color: PALE });
      }
      for (let i = -3; i <= 3; i++) {
        put({ shape: box, at: [i * w * .123, h * .522, front - .011], size: [.032, h * .22, .039], color: "#8f6454" });
      }
      put({ shape: box, at: [0, h * .432, front - .003], size: [w * .86, .088, .06], color: PALE });
      put({ shape: round, at: [0, h * .659, front], turn: [Math.PI / 2, 0, 0], size: [.335, .078, .335], color: YELLOW });
      put({ shape: round, at: [0, h * .659, front + .045], turn: [Math.PI / 2, 0, 0], size: [.241, .064, .241], color: BLUE });
      for (let r = 0; r < 8; r++) {
        const a = r * Math.PI * .25;
        put({ shape: box, at: [.432 * Math.sin(a), h * .659 + .432 * Math.cos(a), front + .049], turn: [0, 0, -a], size: [.061, .143, .027], color: YELLOW });
      }
      return;
    }

    put({ shape: box, at: [0, h * .446, 0], size: [w * .93, h * .87, d * .94], color: WOOD });
    put({ shape: box, at: [0, h * .872, 0], size: [w * .99, .23, d * .98], color: "#c78249" });
    put({ shape: box, at: [0, h * .445, d * .482], size: [w * .88, h * .77, .07], color: "#d99c55" });
    for (let i = 0; i < 5; i++) {
      const y = h * (.18 + i * .143);
      put({ shape: box, at: [0, y, front], size: [w * .82, .041, .036], color: DARK });
    }
    for (const side of [-1, 1]) {
      put({ shape: box, at: [side * w * .391, h * .453, front + .03], size: [.13, h * .69, .075], color: BLUE });
      put({ shape: box, at: [side * w * .21, h * .467, front + .045], turn: [0, 0, side * .27], size: [.105, h * .66, .075], color: PALE });
      for (const q of [h * .175, h * .715]) {
        put({ shape: bead, at: [side * w * .396, q, front + .084], size: [.049, .050, .041], color: YELLOW });
      }
    }
    for (let i = 0; i < 3; i++) {
      put({ shape: round, at: [(i - 1) * w * .27, h * .952, -.11 * Math.sin(i)], size: [w * .12, .295, w * .12], color: i % 2 ? JADE : RED });
    }
  });
  return fixtures(spec, p, .42, .22);
}
