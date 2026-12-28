/** The leather-bound Bookworm stands on y 0 and looks toward +z. */
import { BoxGeometry, BufferGeometry, CatmullRomCurve3, ExtrudeGeometry, Float32BufferAttribute, LatheGeometry, Shape, SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3 } from "three";
import { createFace, FACE } from "../../bricks/face.ts";
import { piecesOf, type Piece } from "../../bricks/pieces.ts";

type P2 = readonly [number, number];
type P3 = readonly [number, number, number];
export const J = { body: 0, head: 1, armL: 2, armR: 3, legL: 4, legR: 5, cape: 6, root: 7, waist: 8, arch: 9, neck: 10, tail: 11 } as const;
export const JOINT = [
  [0, 0.24, 0], [0.28, 1.84, 0.23], [0.15, 1.23, 0.035], [-0.59, 1.22, -0.021],
  [0.49, 0.16, 0.09], [-0.49, 0.16, 0.09], [-0.09, 1.24, -0.24],
  [-0.05, 0.36, -0.025], [-0.36, 0.76, -0.14], [-0.29, 1.13, -0.085], [0.04, 1.54, 0.05], [0.09, 0.26, -0.52],
] as const;
export const TALL = 2.61;
export const JOINTS = JOINT.length + FACE;

const PAPER = "#f5e6bb", PAGE_EDGE = "#c5ab76", INK = "#142e30", DEEP = "#164940";
const JADE = "#286950", MINT = "#92bd8e", RUBY = "#a32d48", WINE = "#48182c", EMBOSS = "#6c253b";
const BRASS = "#c69243", GOLD = "#ebbd60", PEARL = "#fff2d3";
const EYE_AT: P3 = [0.28, 2.09, 0.678], EYE_APART = 0.195;
export const face = (fine = true) => createFace({
  first: JOINT.length, at: EYE_AT, eye: 0.151, apart: EYE_APART, long: 1.11,
  skin: JADE, white: PEARL, dark: "#24192d", brow: INK, mouth: { down: 0.265, wide: 0.215, out: -0.053 }, fine,
});

const poly = (points: readonly P2[]) => {
  const line = new Shape();
  points.forEach(([x, y], i) => i === 0 ? line.moveTo(x, y) : line.lineTo(x, y));
  line.closePath();
  return line;
};
const bevel = (points: readonly P2[], depth: number, round: number) => new ExtrudeGeometry(poly(points), {
  depth, bevelEnabled: true, bevelSegments: 1, bevelSize: round, bevelThickness: round, curveSegments: 4,
});
const plate = () => bevel([[-0.43, -0.40], [0.43, -0.40], [0.47, -0.34], [0.47, 0.34], [0.43, 0.40], [-0.43, 0.40], [-0.47, 0.34], [-0.47, -0.34]], 0.84, 0.035).translate(0, 0, -0.42);
const tube = (points: readonly P3[], radius: number, steps: number, sides = 5) => new TubeGeometry(new CatmullRomCurve3(points.map(p => new Vector3(...p))), steps, radius, sides);
const star = (r: number): P2[] => Array.from({ length: 10 }, (_, i) => {
  const a = i * Math.PI / 5, n = i % 2 ? 0.48 : 1;
  return [Math.sin(a) * r * n, Math.cos(a) * r * n];
});
const DIAMOND = [[0, 0.9], [0.65, 0], [0, -0.9], [-0.65, 0]] as const;
const LEAF = [[0, -0.8], [-0.2, -0.26], [-0.49, 0.18], [-0.31, 0.59], [0.30, 0.82], [0.43, 0.34], [0.24, -0.12]] as const;
const BOOKMARK = [[-0.17, 0.4], [0.17, 0.4], [0.18, -0.39], [0, -0.23], [-0.18, -0.39]] as const;

/** Cover, rounded spine and gilt pages. The finished book can also be tumbled as the hero's projectile. */
function binding(p: Piece[], fine: boolean, open: boolean): void {
  const slab = plate(), bar = new BoxGeometry(1, 1, 1), lo = open ? 0.12 : -0.16, leaf = open ? 0.235 : -0.015;
  const put = (shape: BufferGeometry, at: P3, size: number | P3, color: string, turn?: P3, glow?: number) => p.push({ shape, at, size, color, bone: J.body, turn, glow });
  put(slab, [0, lo, 0], [1.50, 0.13, 1.28], WINE);
  put(slab, [0, leaf, 0], [1.39, 0.20, 1.19], PAPER);
  put(slab, [-0.69, leaf - 0.005, 0], [0.19, 0.37, 1.23], EMBOSS);
  for (const z of [-0.38, 0, 0.38]) {
    put(slab, [-0.73, leaf, z], [0.15, 0.34, 0.13], WINE);
    put(bar, [-0.806, leaf, z + 0.041], [0.013, 0.26, 0.023], BRASS);
  }
  // The brass ornaments are visible when the book turns edge on.
  for (const z of [-0.34, 0.34]) put(slab, [0.638, lo + 0.035, z], [0.18, 0.09, 0.16], BRASS);
  const lines = fine ? 5 : 3;
  for (let i = 0; i < lines; i++) {
    const y = leaf - 0.057 + 0.114 * i / (lines - 1);
    put(bar, [0.01, y, 0.543], [1.25, 0.007, 0.021], PAGE_EDGE);
    put(bar, [0.694, y, 0], [0.016, 0.007, 0.99], PAGE_EDGE);
  }
  if (open) {
    // Two sprung leaves open across the gutter where the worm comes out.
    for (const s of [1, -1]) {
      const turn: P3 = [0, 0, 0.17 * s];
      put(slab, [s * 0.394, 0.315, 0], [0.87, 0.085, 1.25], WINE, turn);
      put(slab, [s * 0.382, 0.365, 0.014], [0.825, 0.054, 1.13], PAPER, turn);
      put(bar, [s * 0.68, 0.43, 0.07], [0.014, 0.007, 0.72], BRASS, turn);
      for (const [i, z] of [0.10, 0.19, 0.28, 0.37].entries()) {
        put(bar, [s * (0.54 - i * 0.012), 0.411, z], [0.24 - i * 0.023, 0.009, 0.017], i === 0 ? EMBOSS : PAGE_EDGE, turn);
      }
      put(bevel(DIAMOND, 0.013, 0.003), [s * 0.54, 0.425, -0.22], 0.181, BRASS, [-Math.PI / 2, 0, 0.17 * s]);
      put(bevel(LEAF, 0.011, 0.003), [s * 0.54, 0.442, -0.22], 0.125, s > 0 ? RUBY : JADE, [-Math.PI / 2, 0, 0.17 * s]);
      put(slab, [s * 0.74, 0.41, 0.49], [0.17, 0.07, 0.16], BRASS, turn);
    }
    put(slab, [0, 0.332, -0.05], [0.31, 0.084, 1.0], INK);
    return;
  }
  put(slab, [0, 0.136, 0], [1.50, 0.13, 1.28], WINE);
  put(slab, [0.045, 0.202, 0], [1.26, 0.036, 1.06], EMBOSS);
  for (const s of [1, -1]) {
    put(bar, [0.04, 0.226, s * 0.46], [1.11, 0.014, 0.025], GOLD);
    put(bar, [0.04 + s * 0.545, 0.226, 0], [0.025, 0.014, 0.90], GOLD);
    for (const z of [-0.42, 0.42]) put(bevel(DIAMOND, 0.014, 0.004), [0.04 + s * 0.49, 0.227, z], 0.125, GOLD, [-Math.PI / 2, 0, 0]);
  }
  for (const s of [-1, 1]) for (const z of [-1, 1]) {
    put(bevel(LEAF, 0.012, 0.004), [0.045 + s * 0.33, 0.226, z * 0.265], 0.13, BRASS, [-Math.PI / 2, 0, Math.PI * 0.28 * s * z + (z > 0 ? Math.PI : 0)]);
  }
  put(bevel(DIAMOND, 0.028, 0.009), [0.045, 0.227, 0], [0.43, 0.39, 0.4], BRASS, [-Math.PI / 2, 0, 0]);
  put(bevel(star(0.16), 0.023, 0.008), [0.045, 0.251, 0], 1, PEARL, [-Math.PI / 2, 0, 0], 0.05);
  put(bevel(BOOKMARK, 0.014, 0.011), [0.36, 0.083, 0.59], [0.45, 0.67, 1], RUBY, [Math.PI * 0.48, 0, 0.09]);
}

export function giltBook(fine = true): BufferGeometry {
  const p: Piece[] = [];
  binding(p, fine, false);
  return piecesOf(p).center();
}

/** Broad overlapping collars read as folded paper at a distance. */
function spine(p: Piece[], fine: boolean): void {
  const profile = [[0.83, -0.55], [0.94, -0.43], [1, -0.18], [1.05, 0.15], [0.92, 0.42], [0.76, 0.57]];
  const folds = new LatheGeometry(profile.map(([x, y]) => new Vector2(x, y)), fine ? 18 : 12);
  const belly = new LatheGeometry(profile.map(([x, y]) => new Vector2(x + 0.015, y)), fine ? 8 : 5, -0.72, 1.4);
  const trim = new TorusGeometry(1, 0.044, fine ? 5 : 4, fine ? 18 : 10);
  const segment: [P3, P3, number, number][] = [
    [[-0.18, 0.56, -0.075], [0.39, 0.46, 0.28], 0.50, J.root],
    [[-0.36, 0.86, -0.104], [0.38, 0.44, 0.28], 0.09, J.waist],
    [[-0.22, 1.16, -0.03], [0.356, 0.45, 0.27], -0.49, J.arch],
    [[0.08, 1.43, 0.075], [0.34, 0.46, 0.27], -0.66, J.arch],
    [[0.29, 1.69, 0.183], [0.32, 0.44, 0.26], -0.42, J.neck],
  ];
  segment.forEach(([at, size, roll, bone], i) => {
    p.push({ shape: folds, at, size, turn: [0, 0, roll], color: i % 2 ? JADE : DEEP, bone });
    p.push({ shape: belly, at, size, turn: [0, 0, roll], color: i % 2 ? "#7caa83" : "#699a76", bone });
    p.push({ shape: trim, at: [at[0] + 0.025, at[1] - 0.065, at[2]], size: [size[0] * 0.96, size[2] * 0.96, 0.31], turn: [Math.PI / 2, roll, 0], color: i % 2 ? MINT : "#518f6b", bone });
  });
}

/** The ruby cape is a big fork-tip bookmark on the player version. */
function cape(p: Piece[]): void {
  const center = [[1.27, -0.34, 0.28], [1.06, -0.48, 0.36], [0.78, -0.59, 0.43], [0.48, -0.745, 0.46], [0.27, -0.81, 0.40]] as const;
  const at = (row: number, x: number): P3 => {
    const [y, z, r] = center[row];
    return [-0.12 + x * r, y + (row === 4 ? 0.18 * (1 - Math.abs(x)) : 0), z + 0.10 * x * x];
  };
  const strip = new BufferGeometry(), cols = [-1, -0.77, 0, 0.77, 1], points = center.flatMap((_, i) => cols.flatMap(x => at(i, x))), faces: number[] = [];
  for (let i = 0; i < center.length - 1; i++) for (let j = 0; j < cols.length - 1; j++) {
    const a = i * cols.length + j, b = a + cols.length;
    faces.push(a, a + 1, b + 1, a, b + 1, b, a, b + 1, a + 1, a, b, b + 1);
  }
  strip.setAttribute("position", new Float32BufferAttribute(points, 3));
  strip.setIndex(faces);
  // Paired sides need authored normals, since averaging the two sides would cancel them.
  strip.setAttribute("normal", new Float32BufferAttribute(center.flatMap(() => cols.flatMap(() => [0, 0.25, -0.96])), 3));
  p.push({ shape: strip, color: RUBY, bone: J.cape });
  for (const x of [-0.92, 0.92]) p.push({ shape: tube(center.map((_, i) => at(i, x)), 0.018, 10), color: GOLD, bone: J.cape });
  p.push({ shape: bevel(star(0.235), 0.019, 0.014), at: [-0.12, 0.818, -0.618], turn: [0.35, Math.PI, 0], color: GOLD, glow: 0.06, bone: J.cape });
}

export function draw(fine: boolean, hero = false): BufferGeometry {
  const p: Piece[] = [], orb = new SphereGeometry(1, fine ? 16 : 10, fine ? 11 : 7), sides = fine ? 6 : 5;
  binding(p, fine, true);
  spine(p, fine);
  const egg = (at: P3, size: P3, color: string, bone: number, turn?: P3) => p.push({ shape: orb, at, size, color, bone, turn });
  egg([0.28, 2.034, 0.252], [0.525, 0.448, 0.408], JADE, J.head);
  egg([0.28, 1.879, 0.478], [0.405, 0.237, 0.156], MINT, J.head);
  egg([0.28, 2.025, 0.635], [0.105, 0.092, 0.111], "#3d886c", J.head);
  // Rolled page tabs accent the silhouette above the eyebrows.
  p.push({ shape: tube([[0.02, 2.35, 0.16], [-0.08, 2.49, 0.14], [-0.05, 2.59, 0.17], [0.055, 2.61, 0.23]], 0.047, fine ? 10 : 7, sides), color: JADE, bone: J.head });
  p.push({ shape: tube([[0.46, 2.38, 0.16], [0.57, 2.50, 0.16], [0.66, 2.51, 0.21]], 0.045, fine ? 9 : 6, sides), color: JADE, bone: J.head });
  egg([0.055, 2.61, 0.236], [0.064, 0.048, 0.055], MINT, J.head);
  egg([0.662, 2.51, 0.212], [0.07, 0.059, 0.06], PAPER, J.head);

  const rims = new TorusGeometry(1, 0.103, sides, fine ? 24 : 14), tie = [[0, 0.03], [0.39, 0.26], [0.47, 0.20], [0.47, -0.18], [0.39, -0.24], [0, -0.06]] as const;
  for (const s of [1, -1]) {
    const x = EYE_AT[0] + s * EYE_APART;
    egg([0.28 + s * 0.31, 1.93, 0.602], [0.092, 0.047, 0.039], "#d68c7b", J.head);
    p.push({ shape: rims, at: [x, EYE_AT[1] - 0.003, 0.785], size: [0.182, 0.197, 0.218], turn: [0, s * 0.07, s * 0.07], color: GOLD, glow: 0.10, bone: J.head });
    p.push({ shape: bevel(tie.map(([u, v]): P2 => [s * u, v]), 0.062, 0.027), at: [0.227, 1.594, 0.428], turn: [0, s * -0.13, s * -0.10], color: RUBY, bone: J.neck });
    p.push({ shape: tube([[0.227 + s * 0.15, 1.61, 0.522], [0.227 + s * 0.28, 1.66, 0.53], [0.227 + s * 0.38, 1.71, 0.532]], 0.012, 5, 4), color: "#e1837c", bone: J.neck });
  }
  p.push({ shape: tube([[0.23, 2.13, 0.791], [0.28, 2.18, 0.789], [0.33, 2.13, 0.791]], 0.022, 7, 5), color: BRASS, bone: J.head });
  egg([0.20, 1.59, 0.494], [0.123, 0.129, 0.083], WINE, J.neck);
  p.push({ shape: bevel(DIAMOND, 0.029, 0.010), at: [0.20, 1.594, 0.559], size: 0.069, color: GOLD, bone: J.neck });

  for (const s of [1, -1]) {
    const arm = s > 0 ? J.armL : J.armR, leg = s > 0 ? J.legL : J.legR, [x, y, z] = JOINT[arm], hx = x + s * 0.17;
    p.push({ shape: tube([[x, y, z], [x + s * 0.09, y - 0.21, z + 0.04], [hx, y - 0.39, z + 0.155]], 0.085, fine ? 9 : 6, sides), color: DEEP, bone: arm });
    egg([hx, y - 0.383, z + 0.16], [0.118, 0.077, 0.099], BRASS, arm);
    egg([hx, y - 0.48, z + 0.185], [0.138, 0.134, 0.11], PAPER, arm, [0, 0, s * 0.16]);
    egg([hx - s * 0.082, y - 0.43, z + 0.243], [0.068, 0.09, 0.069], PEARL, arm);
    egg([s * 0.52, 0.098, 0.25], [0.182, 0.096, 0.228], INK, leg);
    egg([s * 0.55, 0.11, 0.369], [0.14, 0.075, 0.124], JADE, leg);
  }
  p.push({ shape: bevel(BOOKMARK, 0.03, 0.018), at: [0.095, 0.252, -0.756], size: [0.67, 0.72, 0.8], turn: [0.98, Math.PI, -0.10], color: RUBY, bone: J.tail });
  if (hero) cape(p);
  p.push(...face(fine).pieces);
  return piecesOf(p);
}
