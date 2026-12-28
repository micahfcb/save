/** An uneven gel creature with three optical bubbles and printed flecks. */
import {
  BufferAttribute, BufferGeometry, Color, ExtrudeGeometry,
  IcosahedronGeometry, Shape, SphereGeometry, TorusGeometry,
} from "three";
import { piecesOf, type Piece } from "../../bricks/pieces.ts";
import { GLOOP_EYES, GLOOP_FACE, threeEyes } from "./face.ts";
export { GLOOP_EYES } from "./face.ts";
export { glob, GLOB_RADIUS } from "./glob.ts";

type V = readonly [number, number, number];
type P = readonly [number, number];
type Row = readonly [number, number, number, number, number];
export const J = { body: 0, head: 1, armL: 2, armR: 3, legL: 4, legR: 5, cape: 6, fin: 7, belly: 8, flow: 9 } as const;
export const JOINT = [
  [0, .417, -.032], [.030, 1.229, .089], [.647, .830, .047], [-.671, .707, .070],
  [.535, .179, .126], [-.533, .162, .097], [-.046, 1.398, -.423],
  [.144, 1.986, -.087], [0, .689, .094], [0, 0, 0],
] as const;
export const JOINTS = JOINT.length + GLOOP_FACE;
export const TALL = 2.52;

const TAU = Math.PI * 2;
const DEEP = "#488e89", TEAL = "#589f95", MINT = "#72c5a6", LIME = "#9bd6a2";
const LEAF = "#87beb0", BRIGHT = "#ace6b7", CREAM = "#e7edbf", CORAL = "#d78ea2";
const PEACH = "#eec492", VIOLET = "#7f7eaf", PLUM = "#735076", ROSE = "#af6f92", GOLD = "#ffe2a2";

const ROWS: Row[] = [
  [.012, -.029, -.021, .791, .518], [.045, -.051, -.050, 1.046, .698], [.154, -.063, -.063, 1.099, .701],
  [.319, -.086, -.031, .936, .698], [.533, -.102, -.031, .837, .681], [.793, -.126, -.031, .818, .654],
  [1.070, -.080, -.023, .776, .591], [1.304, -.053, -.025, .740, .536], [1.538, -.061, -.020, .659, .496],
  [1.736, .053, -.033, .551, .457], [1.922, .141, -.044, .387, .370], [2.115, .184, -.062, .321, .308],
  [2.284, .190, -.082, .194, .206], [2.373, .211, -.105, .080, .112],
];

function surface(row: Row, a: number): V {
  const [y, dx, dz, x, z] = row;
  const k = .037 * Math.sin(a * 3 - y * 3.18) + .026 * Math.sin(a * 7 + y * 4.15);
  const extra = Math.sin(a) < 0 ? .071 * Math.exp(-Math.pow((y - 1.18) / .301, 2)) : 0;
  return [dx + Math.sin(a) * (x + k + extra),
    y + (y < .20 ? .008 : .027) * Math.sin(a * 3 - y * 1.99),
    dz + Math.cos(a) * (z + k * .72)];
}
function hull(fine: boolean): BufferGeometry {
  const n = fine ? 38 : 18, position: number[] = [], index: number[] = [];
  for (let i = 0; i < ROWS.length; i++) {
    for (let j = 0; j < n; j++) {
      position.push(...surface(ROWS[i], j * TAU / n));
      if (!i) continue;
      const a = (i - 1) * n + j, b = (i - 1) * n + (j + 1) % n;
      index.push(a, b, b + n, a, b + n, a + n);
    }
  }
  const last = (ROWS.length - 1) * n;
  for (let j = 1; j + 1 < n; j++) {
    index.push(0, j + 1, j, last, last + j, last + j + 1);
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(position), 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

function shape(points: readonly P[]): Shape {
  const s = new Shape();
  s.moveTo(...points[0]);
  for (const point of points.slice(1)) s.lineTo(...point);
  s.closePath();
  return s;
}
function cut(s: Shape, depth: number, fine: boolean, bevel = .013): BufferGeometry {
  return new ExtrudeGeometry(s, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel,
    bevelSegments: 1, curveSegments: fine ? 9 : 4 });
}
export const face = (fine = true) => threeEyes(JOINT.length, fine);

function puddle(p: Piece[], orb: BufferGeometry, small: BufferGeometry) {
  for (const [x, y, z, rx, ry, rz, color] of [
    [1.008, .149, -.034, .304, .134, .245, DEEP], [-1.018, .104, .212, .269, .096, .229, TEAL],
    [-.717, .169, .479, .308, .151, .246, MINT], [.767, .126, .470, .290, .119, .251, LEAF],
    [.563, .085, -.482, .331, .074, .280, MINT], [-.493, .101, -.514, .277, .095, .258, DEEP],
  ] as const) {
    p.push({ shape: orb, at: [x, y, z], size: [rx, ry, rz], color, bone: x > 0 ? J.legL : J.legR });
  }
  for (const [x, y, z, rx, color] of [
    [-1.111, .187, -.196, .113, PEACH], [-.670, .224, .647, .071, BRIGHT],
    [.921, .164, .552, .068, CORAL], [-.921, .127, .494, .083, CREAM], [.981, .179, -.306, .076, CREAM],
  ] as const) {
    p.push({ shape: small, at: [x, y, z], size: [rx, rx * .392, rx * .757], turn: [.22, .44, -.33], color, bone: x > 0 ? J.legL : J.legR });
  }
}

function shoulders(p: Piece[], orb: BufferGeometry, small: BufferGeometry, fine: boolean) {
  const n = new IcosahedronGeometry(1, fine ? 1 : 0);
  p.push({ shape: orb, at: [.776, .777, .035], size: [.316, .389, .346], turn: [.26, -.12, -.25], color: MINT, bone: J.armL });
  p.push({ shape: orb, at: [1.022, .573, .153], size: [.239, .206, .277], turn: [.16, .19, -.49], color: TEAL, bone: J.armL });
  p.push({ shape: orb, at: [-.759, .723, .082], size: [.313, .298, .332], turn: [.17, -.16, .41], color: LEAF, bone: J.armR });
  p.push({ shape: orb, at: [-.990, .512, .199], size: [.267, .172, .239], turn: [.25, -.17, .57], color: DEEP, bone: J.armR });
  for (const [x, y, z, r, b] of [[1.130, .587, .292, .082, J.armL], [.988, .745, .313, .066, J.armL],
    [-1.119, .559, .282, .069, J.armR], [-.987, .700, .315, .062, J.armR]] as const) {
    p.push({ shape: small, at: [x, y, z], size: [r, r * .589, r * .373], turn: [.24, .27, -.24], color: BRIGHT, bone: b, glow: .045 });
    p.push({ shape: n, at: [x * .956, y + r * .111, z + r * .21], size: [r * .440, r * .245, r * .163], color: CREAM, bone: b });
  }
}

function sockets(p: Piece[], orb: BufferGeometry, small: BufferGeometry, fine: boolean) {
  for (const [i, [x, y, z]] of GLOOP_EYES.entries()) {
    const right = i === 1, crest = i === 2;
    const fit = i === 0 ? .354 : right ? .295 : .323;
    const turn: V = [crest ? -.15 : .14, i === 0 ? -.11 : .13, right ? -.22 : .21];
    const bubbleY = y - (right ? .095 : .113);
    p.push({ shape: orb, at: [x * .903, bubbleY, z - .139], size: [fit, fit * (crest ? 1.25 : 1.13), .264],
      turn, color: [LIME, TEAL, MINT][i], bone: J.head });
    p.push({ shape: orb, at: [x * .944, y - .058, z - .068], size: [fit * .857, fit * .922, .156],
      turn, color: ["#83cba7", "#59afab", "#a3d6a6"][i], bone: J.head });
  }
  p.push({ shape: orb, at: [.184, 2.161, -.020], size: [.236, .254, .286], turn: [-.19, .22, -.27], color: BRIGHT, bone: J.fin });
  p.push({ shape: small, at: [.233, 2.384, -.020], size: [.111, .128, .141], turn: [-.35, .30, -.21], color: LIME, bone: J.fin });
  p.push({ shape: small, at: [.265, 2.423, .029], size: [.060, .065, .058], color: CREAM, bone: J.fin, glow: .12 });
  p.push({ shape: orb, at: [-.487, 1.819, -.134], size: [.265, .205, .302], turn: [.22, -.25, -.31], color: LIME, bone: J.head });
  const spec = new TorusGeometry(1, .073, fine ? 5 : 4, fine ? 23 : 14, 2.1);
  p.push({ shape: spec, at: [-.442, 1.985, .132], size: [.202, .125, .085], turn: [.060, -.41, .55], color: CREAM, glow: .09, bone: J.head });
  p.push({ shape: spec, at: [.197, 2.269, .197], size: [.169, .126, .070], turn: [.28, .27, .36], color: "#ddf0ba", glow: .08, bone: J.fin });
}

function stamps(p: Piece[], small: BufferGeometry, fine: boolean) {
  const ring = new TorusGeometry(1, .090, fine ? 6 : 4, fine ? 20 : 11);
  const ink: readonly (readonly [V, number, V, string])[] = [
    [[-.486, .864, .554], .143, [.16, -.531, -.18], BRIGHT],
    [[-.200, .649, .631], .092, [.111, -.189, .13], CORAL],
    [[.222, .693, .569], .161, [.109, .244, -.29], CREAM],
    [[.485, .937, .402], .123, [.042, .589, -.25], PEACH],
    [[-.549, 1.219, .389], .092, [.068, -.773, .219], PEACH],
    [[.105, .326, .641], .124, [-.263, .143, .178], BRIGHT],
    [[-.405, .466, .555], .076, [-.109, -.391, .49], VIOLET],
    [[.669, .481, .418], .110, [-.186, .710, -.11], VIOLET],
    [[.408, 1.019, -.512], .151, [.04, 2.49, -.29], BRIGHT],
    [[-.497, .652, -.553], .131, [-.067, -2.441, -.05], PEACH],
  ];
  for (const [at, r, turn, color] of ink) {
    p.push({ shape: ring, at, turn, size: [r, r * .903, .056], color, glow: .071, bone: J.belly });
    p.push({ shape: small, at: [at[0] * 1.015, at[1] + r * .352, at[2] * 1.026], size: [r * .207, r * .164, .019],
      turn, color: "#e7eecc", glow: .12, bone: J.belly });
  }
  const glint = new TorusGeometry(1, .072, fine ? 5 : 4, fine ? 18 : 10, 1.72);
  p.push({ shape: glint, at: [-.426, 1.096, .465], size: [.253, .155, .099], turn: [.18, -.57, .07], color: BRIGHT, glow: .065, bone: J.body });
  p.push({ shape: glint, at: [.711, .229, .360], size: [.225, .106, .071], turn: [.190, .487, -.25], color: CREAM, glow: .072, bone: J.body });
}

function cape(p: Piece[], fine: boolean) {
  const s = new Shape();
  s.moveTo(-.395, 1.411);
  s.quadraticCurveTo(0, 1.303, .373, 1.419);
  s.quadraticCurveTo(.458, 1.085, .611, .399);
  s.quadraticCurveTo(.319, .339, .009, .421);
  s.quadraticCurveTo(-.302, .333, -.611, .399);
  s.quadraticCurveTo(-.485, .986, -.395, 1.411);
  p.push({ shape: cut(s, .067, fine, .015), at: [-.035, 0, -.700], color: PLUM, bone: J.cape });
  p.push({ shape: cut(s.clone(), .020, fine, .013), at: [-.035, 0, -.730], color: ROSE, bone: J.cape });
  const star = shape(Array.from({ length: 10 }, (_, i): P => {
    const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .141 : .309;
    return [Math.cos(a) * r, Math.sin(a) * r];
  }));
  p.push({ shape: cut(star, .028, fine, .014), at: [-.035, .923, -.776], color: GOLD, bone: J.cape });
}

export function draw(fine: boolean, hero = false): BufferGeometry {
  const gel = hull(fine), number = gel.getAttribute("position").count;
  const p: Piece[] = [{ shape: gel, color: MINT, bone: J.body }];
  const orb = new SphereGeometry(1, fine ? 19 : 10, fine ? 12 : 7), small = new SphereGeometry(1, fine ? 13 : 7, fine ? 8 : 5);
  puddle(p, fine ? orb : small, small);
  shoulders(p, orb, small, fine);
  sockets(p, orb, small, fine);
  stamps(p, small, fine);
  if (hero) cape(p, fine);
  p.push(...face(fine).pieces);

  const g = piecesOf(p), colors = g.getAttribute("color"), pos = g.getAttribute("position");
  const dark = new Color("#43948d"), light = new Color("#a7deb4"), c = new Color();
  for (let i = 0; i < number; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const f = Math.min(1, Math.max(0, .14 + y * .26 + .145 * Math.sin(x * 1.88 + z * .96 + y * .91)));
    c.copy(dark).lerp(light, f);
    colors.setXYZ(i, c.r, c.g, c.b);
  }
  return g;
}
