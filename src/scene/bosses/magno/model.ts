/** Magno is a horseshoe magnet in a brass yoke. His faceplate swings on two side pins. */
import {
  BoxGeometry, CatmullRomCurve3, CylinderGeometry, ExtrudeGeometry, IcosahedronGeometry,
  Quaternion, Shape, SphereGeometry, Euler, TorusGeometry, TubeGeometry, Vector3, type BufferGeometry,
} from "three";
import type { V3 } from "../../../contract.ts";
import { createFace, FACE } from "../../bricks/face.ts";
import { piecesOf, type Piece } from "../../bricks/pieces.ts";

export const J = { body: 0, head: 1, armL: 2, armR: 3, legL: 4, legR: 5, cape: 6, arc: 7 } as const;
export const JOINT = [
  [0, .53, 0], [0, 1.16, .21], [.79, 1.03, 0], [-.79, 1.03, 0],
  [.31, .53, 0], [-.31, .53, 0], [0, 1.51, -.30], [0, 1.96, .12],
] as const;
export const TALL = 2.24;
export const JOINTS = JOINT.length + FACE;

const IRON = "#283743", STEEL = "#657884", BLACK = "#172735", PLATE = "#4b6070";
const BRASS = "#cf9d5b", GOLD = "#f2cc84", COPPER = "#ba683e", WIRE = "#e6a06d";
const RED = "#cd503f", BLUE = "#4787ad", WHITE = "#f6e7be", SPARK = "#69d6ff";

export const face = (fine = true) => createFace({
  first: JOINT.length, at: [0, 1.31, .505], eye: .166, apart: .238, long: 1.05,
  white: "#fff5d9", skin: PLATE, dark: "#1a2029", brow: "#263946",
  mouth: { down: .40, wide: .185, out: .035, color: "#301a27" }, fine,
});

function press(line: readonly (readonly [number, number])[], depth: number, bevel: number): ExtrudeGeometry {
  const s = new Shape();
  line.forEach(([x, y], i) => { if (i) s.lineTo(x, y); else s.moveTo(x, y); });
  s.closePath();
  return new ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSegments: 1, bevelSize: bevel, bevelThickness: bevel, curveSegments: 1 }).translate(0, 0, -depth / 2);
}

function shoeProfile(outer: number, inner: number, top: number, steps: number): [number, number][] {
  const y = 1.28;
  const arc = (r: number, reverse: boolean): [number, number][] => Array.from({ length: steps + 1 }, (_, i) => {
    const a = Math.PI * (1 + (reverse ? 1 - i / steps : i / steps));
    return [Math.cos(a) * r, y + Math.sin(a) * r];
  });
  return [
    [-outer, top], ...arc(outer, false), [outer, top], [inner, top],
    ...arc(inner, true), [-inner, top],
  ];
}

function wire(line: readonly V3[], radius: number, steps: number, sides: number): TubeGeometry {
  return new TubeGeometry(new CatmullRomCurve3(line.map((p) => new Vector3(...p))), steps, radius, sides);
}

/** A line made from straight rods gives the arcs and iron filings hard, readable corners. */
function rods(pieces: Piece[], path: readonly V3[], radius: number, color: string, bone: number, glow = 0): void {
  const from = new Vector3(), to = new Vector3(), mid = new Vector3(), up = new Vector3(0, 1, 0);
  for (let i = 1; i < path.length; i++) {
    from.fromArray(path[i - 1]);
    to.fromArray(path[i]);
    const delta = to.clone().sub(from), long = delta.length();
    const rotation = new Euler().setFromQuaternion(new Quaternion().setFromUnitVectors(up, delta.normalize()));
    mid.copy(from).lerp(to, .5);
    pieces.push({
      shape: new CylinderGeometry(radius * .42, radius, long + radius, 4), at: [mid.x, mid.y, mid.z],
      turn: [rotation.x, rotation.y, rotation.z], color, bone, glow,
    });
  }
}

export function draw(fine: boolean, hero = false): BufferGeometry {
  const box = new BoxGeometry(), ball = new SphereGeometry(1, fine ? 16 : 9, fine ? 11 : 6);
  const pin = new CylinderGeometry(1, 1, 1, fine ? 14 : 8);
  const torus = new TorusGeometry(1, .10, fine ? 6 : 4, fine ? 16 : 10);
  const steps = fine ? 18 : 11;
  const p: Piece[] = [
    { shape: press(shoeProfile(.89, .45, 2.12, steps), .52, .043), color: BLACK, bone: J.body },
    { shape: press(shoeProfile(.842, .492, 2.079, steps), .095, .024), at: [0, 0, .265], color: IRON, bone: J.body },
    { shape: press(shoeProfile(.841, .493, 2.081, steps), .09, .024), at: [0, 0, -.265], color: STEEL, bone: J.body },
    { shape: press([[-.38, -.45], [.38, -.45], [.47, -.26], [.48, .21], [.30, .35], [-.30, .35], [-.48, .21], [-.47, -.26]], .14, .047), at: [0, 1.17, .33], color: BRASS, bone: J.head },
    { shape: press([[-.32, -.39], [.32, -.39], [.416, -.23], [.42, .18], [.271, .29], [-.271, .29], [-.42, .18], [-.416, -.23]], .10, .025), at: [0, 1.17, .412], color: PLATE, bone: J.head },
    { shape: ball, at: [0, 1.135, .62], size: [.111, .097, .095], color: BRASS, bone: J.head },
    { shape: ball, at: [-.027, 1.170, .684], size: [.033, .027, .023], color: GOLD, bone: J.head },
  ];

  for (const side of [-1, 1]) {
    const x = side * .667, color = side > 0 ? RED : BLUE;
    const arm = side > 0 ? J.armL : J.armR, leg = side > 0 ? J.legL : J.legR;
    p.push(
      { shape: box, at: [x, 2.013, 0], size: [.443, .282, .714], color: color, bone: J.body },
      { shape: box, at: [x, 2.149, .002], size: [.391, .052, .657], color: WHITE, bone: J.body },
      { shape: box, at: [x, 1.876, .003], size: [.469, .049, .742], color: GOLD, bone: J.body },
      { shape: box, at: [x, 1.306, .002], size: [.468, .054, .738], color: IRON, bone: J.body },
    );
    for (const z of [-.364, .364]) {
      p.push(
        { shape: box, at: [x, 2.016, z], size: [.222, .052, .022], color: "#28313a", bone: J.body },
        { shape: box, at: [x, 2.013, z * 1.01], size: [.19, .027, .021], color: WHITE, bone: J.body },
      );
      if (side > 0) {
        p.push(
          { shape: box, at: [x, 2.014, z], size: [.052, .17, .022], color: "#28313a", bone: J.body },
          { shape: box, at: [x, 2.013, z * 1.02], size: [.029, .145, .021], color: WHITE, bone: J.body },
        );
      }
    }

    const turns = fine ? 7 : 6;
    for (let i = 0; i < turns; i++) {
      p.push({
        shape: torus, at: [x, 1.37 + i * .445 / turns, 0], turn: [Math.PI / 2, 0, side * .085],
        size: [.242, .356, .254], color: i % 3 === 1 ? WIRE : COPPER, bone: J.body,
      });
    }
    p.push(
      { shape: pin, at: [side * .484, 1.143, .27], turn: [0, 0, Math.PI / 2], size: [.116, .125, .116], color: BLACK, bone: J.body },
      { shape: pin, at: [side * .552, 1.143, .27], turn: [0, 0, Math.PI / 2], size: [.080, .045, .080], color: GOLD, bone: J.body },
      { shape: pin, at: [side * .80, 1.043, 0], turn: [0, 0, Math.PI / 2], size: [.148, .198, .148], color: BRASS, bone: arm },
      { shape: wire([[side * .85, 1.01, 0], [side * .96, .87, -.032], [side * 1.063, .66, .04]], .078, 5, fine ? 8 : 5), color: STEEL, bone: arm },
      { shape: ball, at: [side * 1.076, .584, .077], size: [.155, .13, .151], color: IRON, bone: arm },
      { shape: pin, at: [side * 1.131, .639, .178], turn: [Math.PI / 2, 0, 0], size: [.072, .04, .072], color: BRASS, bone: arm },
      { shape: pin, at: [side * .31, .317, .015], size: [.106, .352, .106], color: STEEL, bone: leg },
      { shape: ball, at: [side * .31, .133, .137], size: [.228, .118, .283], color: "#31404b", bone: leg },
      { shape: box, at: [side * .31, .05, .149], size: [.385, .096, .441], color: "#202527", bone: leg },
    );
    for (let i = 0; i < 3; i++) {
      p.push({ shape: torus, at: [side * .31, .21 + i * .052, .015], turn: [Math.PI / 2, 0, 0], size: [.157, .156, .12], color: i === 1 ? "#92805e" : "#f6d7a6", bone: leg });
    }
    for (const [bx, by] of [[.34, .81], [.53, .879], [.73, 1.211]]) {
      p.push({ shape: pin, at: [side * bx, by, .382], turn: [Math.PI / 2, 0, 0], size: [.053, .035, .053], color: GOLD, bone: J.body });
    }

    // Broad dark roots survive the small card. The loose fibres lift off this silhouette.
    const whisker: readonly (readonly [number, number])[] = [
      [.025, 1.081], [.108, 1.121], [.204, 1.091], [.256, 1.124], [.295, 1.093],
      [.376, 1.147], [.472, 1.190], [.433, 1.081], [.385, 1.042], [.330, 1.022],
      [.268, 1.035], [.207, .982], [.143, .988], [.092, 1.009], [.034, 1.031],
    ];
    p.push({ shape: press(whisker.map(([x, y]) => [x * side, y]), .024, .007), at: [0, 0, .604], color: "#10171b", bone: J.head });
    const tufts = fine ? 10 : 7;
    for (let i = 0; i < tufts; i++) {
      const k = i / (tufts - 1), bend = .025 * Math.sin(i * 2.47 + side);
      const a: V3 = [side * (.077 + .26 * k), 1.076 + bend, .596 + .013 * Math.sin(i * 2.)];
      const b: V3 = [side * (.135 + .363 * k), 1.014 + .156 * k + bend, .635 + .049 * Math.cos(i * 2.8)];
      rods(p, [a, b], .024 + .012 * (1 - k), i % 4 === 0 ? "#445667" : BLACK, J.head);
    }
  }

  const flash: V3[] = [[-.54, 2.04, .115], [-.36, 2.155, .125], [-.16, 2.082, .126], [.018, 2.208, .122], [.14, 2.125, .113], [.37, 2.212, .113], [.54, 2.045, .115]];
  rods(p, flash, .022, SPARK, J.arc, .6);
  rods(p, [flash[2], [-.103, 1.993, .16], [.051, 1.962, .16]], .013, "#c3f4ff", J.arc, .46);
  p.push(...face(fine).pieces);

  if (hero) {
    const coat = press([[-.50, .38], [-.66, -.33], [-.55, -.63], [0, -.70], [.55, -.63], [.66, -.33], [.50, .38], [0, .30]], .038, .012);
    const lining = press([[-.44, .36], [-.59, -.30], [-.47, -.57], [0, -.65], [.47, -.57], [.59, -.30], [.44, .36], [0, .26]], .037, .011);
    p.push(
      { shape: coat, at: [0, 1.0, -.48], turn: [-.13, 0, 0], color: BRASS, bone: J.cape },
      { shape: lining, at: [0, 1.0, -.503], turn: [-.13, 0, 0], color: "#325d81", bone: J.cape },
    );
    const badge = new TorusGeometry(.19, .033, 5, fine ? 20 : 13, Math.PI * 1.38);
    p.push(
      { shape: badge, at: [0, .951, -.548], turn: [0, 0, -Math.PI * .179], color: GOLD, bone: J.cape },
      { shape: box, at: [.143, .824, -.547], size: [.115, .105, .034], turn: [0, 0, -.42], color: RED, bone: J.cape },
      { shape: box, at: [-.143, .824, -.547], size: [.115, .105, .034], turn: [0, 0, .42], color: BLUE, bone: J.cape },
    );
  }
  return piecesOf(p);
}

/** A small portable electromagnet, centred on the shot position. */
export function drawPower(fine: boolean): BufferGeometry {
  const core = new IcosahedronGeometry(1, fine ? 2 : 1);
  const ring = new TorusGeometry(.50, .043, fine ? 7 : 5, fine ? 24 : 14, Math.PI * 1.62);
  const rail = new TorusGeometry(.395, .036, fine ? 7 : 5, fine ? 22 : 13);
  const box = new BoxGeometry();
  const p: Piece[] = [
    { shape: core, size: [.292, .297, .29], color: "#477eaa", glow: .3 },
    { shape: core, size: [.212, .226, .18], at: [0, 0, .13], color: "#a4e9f1", glow: .42 },
    { shape: rail, turn: [.61, -.75, -.23], color: COPPER },
    { shape: rail, turn: [-.72, .60, .34], color: GOLD },
    { shape: ring, turn: [0, 0, -.18 * Math.PI], color: IRON },
    { shape: box, at: [.427, -.255, 0], size: [.14, .19, .153], turn: [0, 0, .39], color: RED },
    { shape: box, at: [-.427, -.255, 0], size: [.14, .19, .153], turn: [0, 0, -.39], color: BLUE },
  ];
  rods(p, [[-.40, -.277, .13], [-.19, -.21, .225], [-.08, -.287, .231], [.097, -.169, .214], [.222, -.246, .21], [.41, -.243, .132]], .019, SPARK, 0, .5);
  return piecesOf(p);
}
