/** Wobbly Vase is a hand-thrown terracotta vessel with a real open throat. */
import { BufferGeometry, CatmullRomCurve3, Color, ExtrudeGeometry, Float32BufferAttribute, LatheGeometry, Matrix4, Shape, SphereGeometry, TubeGeometry, Vector2, Vector3 } from "three";
import { createFace, FACE } from "../../bricks/face.ts";
import { piecesOf, type Piece } from "../../bricks/pieces.ts";

type P2 = readonly [number, number];
type P3 = readonly [number, number, number];
export const J = { body: 0, head: 1, armL: 2, armR: 3, legL: 4, legR: 5, cape: 6 } as const;
export const JOINT = [[0, .29, 0], [0, 1.69, .19], [.79, 1.43, 0], [-.79, 1.43, 0], [.45, .24, 0], [-.45, .24, 0], [0, 1.39, -.84]] as const;
export const TALL = 2.58;
export const JOINTS = JOINT.length + FACE;
const BASE = .29, BELLY = .94, RIM = .72, HANDLE_X = .79, HANDLE_OUT = 1.43;
const CLAY = "#b8643d", WET = "#369ea5", DARK = "#87452e", CERULEAN = "#226c76", TURQUOISE = "#54b9b4", IVORY = "#ffdfac", INK = "#652b2e";
const up = (a: number, b: number, x: number) => { const q = Math.min(1, Math.max(0, (x - a) / (b - a))); return q * q * (3 - 2 * q); };
const clamp = (x: number) => Math.max(0, Math.min(1, x));

function scales(tall: number, belly: number, handles: number) {
  const h = clamp(tall), w = clamp(belly), grip = clamp(handles);
  return { y: .82 + .47 * h, r: .78 + .46 * w - .13 * h, handle: .48 + .74 * grip };
}

/** Dimensions of the unposed result, for the matching silhouette. */
export function vaseDimensions(tall: number, belly: number, handles: number) {
  const { y, r, handle } = scales(tall, belly, handles);
  return { height: BASE + (TALL - BASE) * y, bellyRadius: BELLY * r, rimRadius: RIM * r,
    halfWidth: r * Math.max(BELLY, HANDLE_X + (HANDLE_OUT - HANDLE_X) * handle), handleScale: handle };
}

const stretch = new Matrix4(), local = new Matrix4();
/** Apply after bend and before face.frame. Call once per new pose. The rim, clay stamps, face and cape follow the clay. */
export function shapeVase(bones: Matrix4[], tall: number, belly: number, handles: number): void {
  const { y, r, handle } = scales(tall, belly, handles);
  stretch.makeScale(r, y, r).setPosition(0, BASE * (1 - y), 0);
  for (const id of [J.body, J.head, J.cape]) bones[id].premultiply(stretch);
  for (const id of [J.armL, J.armR]) {
    const x = JOINT[id][0];
    local.makeScale(handle, 1, .78 + handle * .22).setPosition(x * (1 - handle), 0, 0);
    bones[id].multiply(local).premultiply(stretch);
  }
  for (const id of [J.legL, J.legR]) {
    const e = bones[id].elements;
    e[12] += JOINT[id][0] * (r - 1);
  }
}

export const face = (fine = true) => createFace({
  first: JOINT.length, at: [0, 1.73, .913], eye: .175, apart: .231, long: 1.05, skin: WET, brow: INK,
  white: "#fff2d4", dark: "#1c2731", mouth: { down: .30, wide: .22, out: .071, color: INK }, fine,
});

/** Exterior profile as height and radius. The neck flares into a rolled rim. */
const PROFILE = [[.29, .52], [.34, .59], [.44, .63], [.58, .73], [.83, .89], [1.11, .937], [1.42, .94], [1.73, .895], [1.95, .812], [2.16, .641], [2.29, .587], [2.40, .63], [2.49, .704], [2.55, .72], [2.58, .656]] as const;
function radius(y: number): number {
  const end = PROFILE.length - 1;
  let i = 0;
  while (i < end - 1 && y > PROFILE[i + 1][0]) i++;
  const a = PROFILE[i], b = PROFILE[i + 1], prev = PROFILE[Math.max(0, i - 1)], next = PROFILE[Math.min(end, i + 2)];
  const d = b[0] - a[0], u = clamp((y - a[0]) / d), s = u * u, t = s * u;
  const m0 = d * (b[1] - prev[1]) / (b[0] - prev[0]), m1 = d * (next[1] - a[1]) / (next[0] - a[0]);
  return (2 * t - 3 * s + 1) * a[1] + (t - 2 * s + u) * m0 + (-2 * t + 3 * s) * b[1] + (t - s) * m1;
}
const rib = (y: number) => .0045 * Math.sin(y * 83) * up(.41, .56, y) * (1 - up(2.2, 2.32, y));
const skin = (a: number, y: number, lift = .012): P3 => {
  const d = radius(y) + rib(y) + lift;
  return [Math.sin(a) * d, y, Math.cos(a) * d];
};
const tube = (points: readonly P3[], r: number, steps: number, sides = 5) => new TubeGeometry(new CatmullRomCurve3(points.map(v => new Vector3(...v))), steps, r, sides);

function shell(fine: boolean): { shape: LatheGeometry; innerAt: number } {
  const n = fine ? 48 : 23, sides = fine ? 52 : 28;
  const outside = Array.from(new Set([...PROFILE.map(([y]) => y), ...Array.from({ length: n + 1 }, (_, i) => BASE + (TALL - BASE) * i / n)])).sort((a, b) => a - b);
  const inside = [[.61, 2.56], [.556, 2.51], [.535, 2.43], [.496, 2.31], [.527, 2.14], [.704, 1.95], [.815, 1.72], [.838, 1.42], [.818, 1.12], [.724, .88], [.57, .51], [.39, .43], [.005, .43]];
  const profile = [[.005, BASE], ...outside.map(y => [radius(y) + rib(y), y]), ...inside];
  return { shape: new LatheGeometry(profile.map(([r, y]) => new Vector2(r, y)), sides), innerAt: outside.length + 1 };
}

/** Paint the running glaze in the mesh's own coordinates, so it deforms with the clay. */
function glazeShell(mesh: BufferGeometry, vertices: number, innerAt: number, profileRows: number, trap: boolean): BufferGeometry {
  const pos = mesh.getAttribute("position"), colors = mesh.getAttribute("color");
  const clay = new Color(CLAY), soot = new Color("#8e472f"), teal = new Color(WET), sea = new Color(CERULEAN), lip = new Color(TURQUOISE), dark = new Color("#3c2328"), cream = new Color("#a4d8bf"), tint = new Color();
  for (let i = 0; i < vertices; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), a = Math.atan2(x, z), row = i % profileRows, inner = row >= innerAt;
    const height = trap ? (1.5 - y) / 1.5 : (y - BASE) / (TALL - BASE);
    const run = .63 + .043 * Math.cos(a * 3 + .6) - .195 * (.5 + .5 * Math.sin(a * 7 + .3 + .55 * Math.cos(a * 2))) ** 3.1;
    const coating = up(run - .014, run + .021, height);
    const rings = .50 + .5 * Math.sin(y * (trap ? 71 : 82) + .20 * Math.sin(a * 5));
    const clayTone = .16 + .24 * rings + .13 * Math.sin(a * 3 + y * 7.1) + .06 * Math.sin(x * 45 + z * 59 + y * 69);
    tint.lerpColors(clay, soot, clamp(clayTone));
    if (inner) {
      tint.lerp(dark, .92 - .62 * up(.67, 1, height));
      tint.lerp(sea, .36 * up(.77, 1, height));
    } else {
      tint.lerp(teal, coating);
      tint.lerp(sea, coating * (.18 + .21 * (.5 + .5 * Math.cos(a * 4 + y * 5)) + .08 * rings));
      tint.lerp(lip, coating * up(.85, .99, height) * .72);
      tint.lerp(cream, .44 * (1 - up(.009, .037, Math.abs(height - run - .008))) * coating);
    }
    colors.setXYZ(i, tint.r, tint.g, tint.b);
  }
  colors.needsUpdate = true;
  return mesh;
}

function shellColors(p: Piece[], clay: LatheGeometry, innerAt: number, trap = false): BufferGeometry {
  // Paint just the shell, which is the first piece. The appendages retain their solid colors.
  const vertices = clay.getAttribute("position").count, rows = clay.parameters.points.length;
  return glazeShell(piecesOf(p), vertices, innerAt, rows, trap);
}

/** Inverted capture jar, open underneath, with its lip on the floor at y 0. */
export function pot(fine = true): BufferGeometry {
  const outer = [[.001, .0], [.36, .0], [.42, .07], [.46, .14], [.58, .26], [.71, .38], [.86, .52], [1.00, .69], [1.07, .84], [1.14, 1.03], [1.15, 1.18], [1.153, 1.34], [1.21, 1.40], [1.22, 1.46], [1.18, 1.50]];
  const inner = [[1.09, 1.49], [1.05, 1.40], [1.04, 1.17], [.99, .92], [.86, .68], [.59, .37], [.35, .20], [.001, .19]];
  const shape = new LatheGeometry([...outer, ...inner].map(([r, y]) => new Vector2(r, y)), fine ? 42 : 20).rotateX(Math.PI).translate(0, 1.5, 0);
  return shellColors([{ shape, color: CLAY }], shape, outer.length, true);
}

/** Make a dry slip stamp that follows the contour of the pot. */
function stamp(p: Piece[], a: number, y: number, lines: readonly (readonly P2[])[], color: string, r: number, fine: boolean): void {
  for (const line of lines) {
    const points = line.map(([x, z]) => skin(a + x / radius(y), y + z, .012));
    p.push({ shape: tube(points, r, Math.max(3, Math.ceil(line.length * (fine ? 2 : 1.5))), 4), color, bone: J.body });
  }
}
const DANCER = [ [[-.115, .105], [0, .021], [.115, .107]], [[0, .025], [0, -.064], [-.085, -.147]], [[0, -.064], [.080, -.148]] ] as const;
const BIRD = [ [[-.16, -.005], [-.075, -.03], [.078, -.038], [.118, .04], [.169, .035]], [[-.075, -.03], [-.153, .071], [-.192, .117]], [[0, -.04], [-.011, -.11]], [[.051, -.04], [.057, -.11]] ] as const;

/** A short indigo apron keeps the team star visible from behind. */
function apron(p: Piece[], fine: boolean): void {
  const rows = [[1.43, -.92, .55], [1.21, -1.005, .57], [.99, -1.018, .55], [.76, -.984, .50], [.52, -.91, .43]] as const;
  const at = ([y, z, w]: P3, u: number): P3 => [u * w, y + .075 * u * u, z + .127 * u * u];
  const n = fine ? 8 : 4, pos: number[] = [], normals: number[] = [], indices: number[] = [];
  for (const row of rows) for (let col = 0; col <= n; col++) { pos.push(...at(row, 2 * col / n - 1)); normals.push(0, .06, -1); }
  for (let row = 0; row < rows.length - 1; row++) for (let col = 0; col < n; col++) {
    const a = row * (n + 1) + col, b = a + n + 1;
    indices.push(a, a + 1, b + 1, a, b + 1, b, a, b + 1, a + 1, a, b, b + 1);
  }
  const cloth = new BufferGeometry();
  cloth.setAttribute("position", new Float32BufferAttribute(pos, 3)); cloth.setAttribute("normal", new Float32BufferAttribute(normals, 3)); cloth.setIndex(indices);
  p.push({ shape: cloth, color: "#304668", bone: J.cape });
  for (const u of [-.95, .95]) p.push({ shape: tube(rows.map(row => at(row, u)), .019, 10), color: IVORY, bone: J.cape });
  const star = new Shape();
  for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, r = i % 2 ? .113 : .235; if (i === 0) star.moveTo(0, r); else star.lineTo(Math.sin(a) * r, Math.cos(a) * r); }
  star.closePath();
  p.push({ shape: new ExtrudeGeometry(star, { depth: .025, bevelEnabled: true, bevelSize: .009, bevelThickness: .009, bevelSegments: 1 }), at: [0, .976, -1.037], turn: [0, Math.PI, 0], color: "#f7c744", bone: J.cape });
}

export function draw(fine: boolean, hero = false): BufferGeometry {
  const { shape, innerAt } = shell(fine), p: Piece[] = [{ shape, color: CLAY, bone: J.body }];
  const orb = new SphereGeometry(1, fine ? 13 : hero ? 6 : 8, fine ? 8 : hero ? 4 : 5), bead = new SphereGeometry(1, fine ? 7 : hero ? 5 : 7, 4);
  for (const s of [-1, 1]) {
    const arm = s > 0 ? J.armL : J.armR, leg = s > 0 ? J.legL : J.legR;
    const curve: P3[] = [[s * .737, 1.84, .045], [s * 1.14, 1.91, .035], [s * 1.34, 1.65, .028], [s * 1.28, 1.23, .016], [s * .855, .984, .005]];
    p.push({ shape: tube(curve, .086, fine ? 21 : 12, fine ? 8 : 6), color: CERULEAN, bone: arm });
    p.push({ shape: tube(curve.map(([x, y, z]) => [x, y + .022, z + .058]), .026, fine ? 18 : 9), color: TURQUOISE, bone: arm });
    for (const [x, y, z] of [curve[0], curve[4]]) p.push({ shape: orb, at: [x, y, z], size: [.135, .138, .139], color: WET, bone: arm });
    p.push({ shape: orb, at: [s * .47, .118, .153], size: [.220, .12, .285], color: DARK, bone: leg });
    p.push({ shape: orb, at: [s * .47, .189, .184], size: [.184, .125, .221], color: CERULEAN, bone: leg });
    p.push({ shape: orb, at: [s * .51, 1.53, .844], size: [.108, .046, .044], color: "#df876d", bone: J.head });
  }
  p.push({ shape: orb, at: [0, 1.588, .939], size: [.087, .073, .088], color: TURQUOISE, bone: J.head });
  for (let i = 0; i < 7; i++) {
    const a = i * Math.PI / 3.5;
    stamp(p, a, .885, i % 2 ? BIRD : DANCER, IVORY, .016, fine);
    const [x, y, z] = skin(a, 1.023, .013);
    p.push({ shape: bead, at: [x, y, z], size: [.035, .035, .035], color: IVORY, bone: J.body });
  }
  for (const a of [-.88, 1.03, 2.49]) for (let i = 0; i < (fine ? 4 : 3); i++) {
    const d = .046 + i * .027;
    const print = Array.from({ length: 9 }, (_, j): P2 => { const q = -.5 + j * .42; return [Math.cos(q) * d, Math.sin(q) * d * .64 - Math.cos(q) * d * .27]; });
    stamp(p, a, 1.207, [print], "#a9563f", .0075, fine);
  }
  if (hero) apron(p, fine);
  p.push(...face(fine).pieces);
  return shellColors(p, shape, innerAt);
}
