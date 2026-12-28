/** Biggy is a pair of stitched riding boots. His faces peek out of the tongues. */
import {
  BoxGeometry, BufferAttribute, BufferGeometry, CatmullRomCurve3, CircleGeometry, Euler, ExtrudeGeometry,
  Matrix4, PlaneGeometry, Quaternion, Shape, SphereGeometry, TorusGeometry, TubeGeometry, Vector3,
} from "three";
import type { V3 } from "../../../contract.ts";
import { createFace, FACE, type MoodName } from "../../bricks/face.ts";
import { piecesOf, type Piece } from "../../bricks/pieces.ts";

export const J = { body: 0, head: 1, armL: 2, armR: 3, legL: 4, legR: 5, cape: 6, bridge: 7 } as const;
export const BOOT_CENTERS = [.63, -.63] as const;
export const EYELETS = {
  lower: [[-.235, .93, .58], [.235, .93, .58]],
  upper: [[-.235, 1.13, .52], [.235, 1.13, .52]],
} as const;
export const JOINT = [[0, .18, 0], [0, 1.30, 0], [.63, 1.02, 0], [-.63, 1.02, 0],
  [.63, .16, -.09], [-.63, .16, -.09], [0, 1.57, -.50], [0, 1.64, -.415]] as const;
export const TALL = 2.12;
export const JOINTS = JOINT.length + 2 * FACE;

const SOLE = "#493644", LINING = "#56425a", EDGE = "#6b413d", CUT = "#ad7655";
const GOLD = "#d6a365", BRASS = "#9c7851", SHADE = "#704b46", THREAD = "#f7ce97";
const TAN = "#f0b780", TONGUE = "#dda475", CREAM = "#ffe0a9", INK = "#624353";
const RED = "#b86157", BLUE = "#4a6685", PALE = "#88abb4";
type P2 = readonly [number, number];
type Row = readonly [y: number, width: number, heel: number, toe: number];

function outline([y, width, heel, toe]: Row, a: number): V3 {
  const c = Math.cos(a), s = Math.sin(a);
  return [s * width * (.92 + c * .08), y, (toe + heel) * .5 + (toe - heel) * .5 * c];
}

function shell(rows: readonly Row[], n: number): BufferGeometry {
  const g = new BufferGeometry(), verts: number[] = [], ids: number[] = [];
  for (const row of rows) for (let i = 0; i < n; i++) verts.push(...outline(row, i * Math.PI * 2 / n));
  for (let j = 0; j < rows.length - 1; j++) {
    for (let i = 0; i < n; i++) {
      const a = j * n + i, b = j * n + (i + 1) % n;
      ids.push(a, b, a + n, b, b + n, a + n);
    }
  }
  g.setAttribute("position", new BufferAttribute(new Float32Array(verts), 3));
  g.setIndex(ids);
  g.computeVertexNormals();
  return g;
}

function cut(points: readonly P2[], d: number): BufferGeometry {
  const path = new Shape();
  points.forEach(([x, y], i) => { if (i === 0) path.moveTo(x, y); else path.lineTo(x, y); });
  path.closePath();
  return new ExtrudeGeometry(path, { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2);
}

function seam(points: readonly V3[], radius: number, fine: boolean): BufferGeometry {
  return new TubeGeometry(new CatmullRomCurve3(points.map(p => new Vector3(...p))), fine ? 14 : 8, radius, fine ? 6 : 4, false);
}

const star = (radius: number, inner: number): P2[] => Array.from({ length: 10 }, (_, i) => {
  const a = Math.PI * i / 5, r = i % 2 ? inner : radius;
  return [Math.sin(a) * r, Math.cos(a) * r];
});

function facesOf(fine: boolean, paired: boolean) {
  const make = (index: number, x: number) => createFace({
    first: JOINT.length + index * FACE, at: [x, 1.615, .494], eye: .132, apart: .152,
    long: 1.08, skin: TONGUE, white: "#fff1c8", dark: "#382a3c", brow: SHADE,
    mouth: { down: .217, wide: .176, out: .036, color: "#713c49" }, fine,
  });
  return paired ? [make(0, BOOT_CENTERS[0]), make(1, BOOT_CENTERS[1])] : [make(0, 0)];
}

export function face(fine = true, paired = true) {
  const faces = facesOf(fine, paired);
  return {
    pieces: faces.flatMap(x => x.pieces),
    now: faces[0].now,
    frame(bones: Matrix4[], _head: Matrix4, mood: MoodName, tick: number,
      look: readonly [number, number] = [0, 0], quick = .6) {
      faces.forEach((f, i) => f.frame(bones, bones[i ? J.legR : J.legL], mood, tick + i * .117, look, quick));
    },
  };
}

function bootPieces(fine: boolean, alternate: boolean): Piece[] {
  const n = fine ? 24 : 12;
  const color = alternate ? "#99585e" : "#b46543";
  const upper = alternate ? "#ac6b70" : "#c5774d";
  const vamp = alternate ? "#c27472" : "#d58b57";
  const collar = alternate ? "#663e55" : "#754538";
  const box = new BoxGeometry();
  const tread = new PlaneGeometry().rotateX(Math.PI / 2);
  const eyelet = new TorusGeometry(.060, .016, fine ? 6 : 4, fine ? 14 : 8);
  const innerEyelet = new TorusGeometry(.059, .010, 4, 12);
  const rim = [[.087, .562, -.57, 1.15], [.146, .562, -.57, 1.15], [.191, .531, -.557, 1.125]] as const;
  const tongue = cut([[-.250, 1.264], [-.259, 1.701], [-.244, 1.920], [-.152, 2.028],
    [.160, 2.028], [.266, 1.920], [.277, 1.685], [.255, 1.269], [.171, 1.189], [-.160, 1.189]], .077);
  const brand = cut([[0, -.088], [.071, -.023], [.055, .055], [0, .088], [-.052, .051], [-.073, -.024]], .025);
  const cuff = [
    [1.838, .415, -.445, .449], [1.885, .454, -.479, .470], [1.994, .443, -.463, .469],
    [2.098, .391, -.414, .425], [2.104, .352, -.374, .374], [2.027, .356, -.388, .386],
  ] as const;
  const p: Piece[] = [
    { shape: shell([[0, .522, -.533, 1.101], [.048, .551, -.565, 1.137], ...rim], n), color: SOLE },
    { shape: new CircleGeometry(1, n).rotateX(Math.PI / 2), at: [0, .006, .284], size: [.519, 1, .817], color: LINING },
    { shape: shell([[.121, .563, -.568, 1.148], [.151, .565, -.570, 1.150]], n), color: CUT },
    { shape: shell([[.18, .520, -.531, 1.102], [.30, .530, -.531, 1.117],
      [.441, .504, -.491, 1.054], [.567, .467, -.463, .872], [.708, .430, -.436, .586],
      [.844, .414, -.426, .523], [1.123, .396, -.427, .470], [1.393, .380, -.414, .425],
      [1.837, .412, -.435, .430], [2.003, .380, -.424, .419]], n), color },
    { shape: shell(cuff, n), color: collar },
    { shape: shell([[1.926, .445, -.470, .466], [1.950, .447, -.473, .470]], n), color: CUT },
    { shape: new CircleGeometry(1, n).rotateX(-Math.PI / 2), at: [0, 2.018, -.014],
      size: [.354, 1, .381], color: LINING },
    { shape: tongue, at: [0, 0, .464], color: TONGUE },
    { shape: shell([[.294, .533, -.533, 1.120], [.438, .505, -.492, 1.057], [.511, .490, -.480, .968]], n), color: vamp },
    { shape: seam([[-.504,.264,.292],[-.437,.449,.464],[-.294,.556,.759],
      [0,.581,.835],[.295,.555,.759],[.438,.449,.464],[.505,.264,.292]], .025, fine), color: CUT },
    { shape: seam([[-.518,.255,.244],[-.442,.390,.038],[-.403,.579,-.183],
      [-.388,1.351,-.139],[-.406,1.789,-.100]], .020, fine), color: upper },
    { shape: seam([[.518,.255,.244],[.442,.390,.038],[.403,.579,-.183],
      [.388,1.351,-.139],[.406,1.789,-.100]], .020, fine), color: upper },
    { shape: shell([[.726,.437,-.448,.566],[.807,.424,-.446,.551]], n), color: EDGE },
  ];
  for (const z of [-.34, -.18, .46, .63, .80, .93]) for (const side of [-1, 1]) {
    p.push({ shape: tread, at: [side * .166, .002, z], size: [z > .85 ? .193 : .244, 1, .061],
      turn: [0, side * (z < 0 ? -.254 : .30), 0], color: CUT });
  }
  for (const side of [-1, 1]) {
    p.push(
      { shape: box, at: [side * .426, .765, .100], size: [.049, .171, .260], color: BRASS },
      { shape: box, at: [side * .459, .762, .101], size: [.021, .111, .189], color: SOLE },
      { shape: box, at: [side * .471, .761, .105], size: [.022, .021, .176], color: GOLD },
      { shape: brand, at: [side * .392, 1.41, -.168], size: .62, turn: [0, side * Math.PI / 2, .16 * side], color: GOLD },
      { shape: box, at: [side * .145, 1.352, .507], size: [.087, .029, .020], turn: [0, .15 * side, .12 * side], color: TAN },
    );
  }
  for (const row of [EYELETS.lower, EYELETS.upper]) for (const at of row) {
    p.push({ shape: eyelet, at, color: fine ? BRASS : GOLD });
    if (fine) p.push({ shape: innerEyelet, at: [at[0], at[1] + .008, at[2] + .006], size: .83, color: GOLD });
  }
  // A short fixed cross holds the tongue. The loose gameplay lace uses the exposed eyelets.
  p.push(
    { shape: seam([[-.191, .974, .551], [0, .905, .634], [.186, .852, .594]], .030, fine), color: CREAM },
    { shape: seam([[.187, .968, .551], [0, .921, .641], [-.187, .848, .590]], .028, fine), color: THREAD },
    { shape: brand, at: [0, 1.893, .518], size: .72, color: CREAM },
  );
  for (let i = 0; i < (fine ? 27 : 14); i++) {
    const count = fine ? 27 : 14, a = i * Math.PI * 2 / count;
    const at = outline([.174, .550, -.565, 1.139], a);
    p.push({ shape: box, at, size: [.074, .025, .020], turn: [0, a, -.16], color: THREAD });
  }
  if (fine) for (let i = 0; i < 8; i++) {
    const u = i / 7, x = (u - .5) * .843, r = Math.abs(x) / .43;
    p.push({ shape: box, at: [x, .584 - .26 * r * r, .833 - r * .452],
      size: [.061, .014, .020], turn: [.13, x * 1.89, -x * 1.12], color: THREAD });
  }
  return p;
}

/** One planted boot, centered on X and facing +Z. The static face is included for props and power. */
export function boot(fine: boolean, alternate = false): BufferGeometry {
  const rig = facesOf(fine, false)[0], bones = Array.from({ length: JOINTS }, () => new Matrix4());
  rig.frame(bones, new Matrix4(), "glad", 1.2, [0, 0], 1);
  const pose = new Matrix4(), rotation = new Quaternion();
  const eyes = rig.pieces.map((piece): Piece => {
    const s = piece.size ?? 1, scale = typeof s === "number" ? [s, s, s] as const : s;
    pose.compose(new Vector3(...(piece.at ?? [0, 0, 0])),
      rotation.setFromEuler(new Euler(...(piece.turn ?? [0, 0, 0]))), new Vector3(...scale));
    pose.premultiply(bones[piece.bone ?? 0]);
    return { shape: piece.shape.applyMatrix4(pose), color: piece.color, glow: piece.glow };
  });
  return piecesOf([...bootPieces(fine, alternate), ...eyes]);
}

export function draw(fine: boolean, hero = false, paired = true): BufferGeometry {
  const p: Piece[] = [], centers = paired ? BOOT_CENTERS : [0];
  centers.forEach((x, i) => {
    for (const piece of bootPieces(fine, i === 1)) {
      const at = piece.at ?? [0, 0, 0];
      p.push({ ...piece, at: [x + at[0], at[1], at[2]], bone: i ? J.legR : J.legL });
    }
  });
  if (paired) {
    p.push(
      { shape: seam([[-.472,1.64,-.415],[-.240,1.576,-.482],[0,1.543,-.511],
        [.240,1.576,-.482],[.472,1.64,-.415]], .061, fine), color: SHADE, bone: J.bridge },
      { shape: seam([[-.457,1.647,-.436],[-.219,1.600,-.519],[0,1.561,-.557],
        [.219,1.600,-.519],[.457,1.647,-.436]], .021, fine), color: GOLD, bone: J.bridge },
    );
  }
  if (hero) {
    const pennant = cut([[-.67, .42], [-.78, .69], [-.73, 1.16], [-.43, 1.64],
      [.44, 1.64], [.72, 1.17], [.78, .67], [.66, .39], [0, .51]], .070);
    p.push(
      { shape: pennant, at: [0, 0, -.554], size: paired ? 1 : .63, color: RED, bone: J.cape },
      { shape: pennant, at: [0, .101, -.606], size: paired ? .86 : .54, color: BLUE, bone: J.cape },
      { shape: cut(star(.25, .111), .028), at: [0, 1.03, -.662], color: GOLD, bone: J.cape },
      { shape: cut(star(.145, .072), .014), at: [0, 1.034, -.681], color: CREAM, bone: J.cape },
    );
  }
  p.push(...face(fine, paired).pieces);
  return piecesOf(p);
}
