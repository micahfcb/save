/** A lopsided onigiri on two short feet. Its belly faces +z and its soles stand on y 0. */
import { BufferGeometry, CapsuleGeometry, CatmullRomCurve3, ExtrudeGeometry, Float32BufferAttribute, Euler, Quaternion, Shape, SphereGeometry, TubeGeometry, Vector3 } from "three";
import { createFace, FACE } from "../../bricks/face.ts";
import { piecesOf, type Piece } from "../../bricks/pieces.ts";

type P3 = readonly [number, number, number];
export const J = { body: 0, head: 1, armL: 2, armR: 3, legL: 4, legR: 5, cape: 6 } as const;
export const JOINT = [[0, .39, 0], [-.058, 1.52, .16], [.78, 1.16, .035], [-.84, 1.15, .025], [.48, .30, .01], [-.51, .30, 0], [-.055, 1.29, -.53]] as const;
export const TALL = 2.43;
export const JOINTS = JOINT.length + FACE;
const IVORY = "#f4e4c4", RICE = "#fff5dc", NORI = "#2e403c", BRINE = "#537269", UME = "#b6464b", GOLD = "#e9ba63";
const SURFACE = ["#f6e7c8", "#ffefd0", "#fff5df", "#e1d0ab", "#f3ead6", "#efe0bf"];
const TAU = Math.PI * 2;

/** y, centre, and the half widths at the left, right and back. */
const PROFILE = [
  [.27, -.026, .46, .47, .26], [.34, -.025, .76, .80, .43], [.48, -.025, .960, .951, .552],
  [.70, -.030, 1.007, .976, .615], [.95, -.035, .949, .92, .624], [1.20, -.054, .814, .786, .609],
  [1.48, -.079, .665, .632, .563], [1.75, -.111, .514, .464, .483], [2.0, -.137, .352, .322, .392],
  [2.23, -.153, .232, .174, .260], [2.38, -.175, .123, .099, .148], [2.43, -.177, .009, .014, .018],
] as const;

function contour(y: number): [number, number, number, number] {
  let i = 0;
  const last = PROFILE.length - 1;
  while (i < last - 1 && y > PROFILE[i + 1][0]) i++;
  const a = PROFILE[i], b = PROFILE[i + 1], prev = PROFILE[Math.max(0, i - 1)], next = PROFILE[Math.min(last, i + 2)];
  const d = b[0] - a[0], q = Math.max(0, Math.min(1, (y - a[0]) / d)), s = q * q, t = s * q;
  return [1, 2, 3, 4].map(j => {
    const m0 = d * (b[j] - prev[j]) / (b[0] - prev[0]), m1 = d * (next[j] - a[j]) / (next[0] - a[0]);
    return (2 * t - 3 * s + 1) * a[j] + (t - 2 * s + q) * m0 + (-2 * t + 3 * s) * b[j] + (t - s) * m1;
  }) as [number, number, number, number];
}
const signed = (x: number, power: number) => Math.sign(x) * Math.abs(x) ** power;
function skin(a: number, y: number, lift = 0): P3 {
  const [mid, l, r, depth] = contour(y), x = Math.sin(a), z = Math.cos(a);
  return [mid + signed(x, .87) * ((x < 0 ? l : r) + lift), y, signed(z, .72) * (depth + lift)];
}

function sheet(cols: number, rows: number, at: (a: number, v: number) => P3): BufferGeometry {
  const points: number[] = [], tris: number[] = [];
  for (let row = 0; row <= rows; row++) for (let col = 0; col <= cols; col++) points.push(...at(col / cols, row / rows));
  for (let row = 0; row < rows; row++) for (let col = 0; col < cols; col++) {
    const i = row * (cols + 1) + col, above = i + cols + 1;
    tris.push(i, i + 1, above + 1, i, above + 1, above);
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(points, 3));
  g.setIndex(tris); g.computeVertexNormals();
  return g;
}

const tube = (points: P3[], r: number, n: number, sides: number) => new TubeGeometry(new CatmullRomCurve3(points.map(p => new Vector3(...p))), n, r, sides);
const rand = (start: number) => () => { start = start * 16807 % 2147483647; return start / 2147483647; };
export const face = (fine = true) => createFace({
  first: JOINT.length, at: [-.064, 1.63, .589], eye: .171, apart: .225, long: 1.11,
  skin: IVORY, white: "#fffaf2", brow: NORI, dark: "#29262a", mouth: { down: .31, wide: .22, out: .067, color: "#752e39" }, fine,
});

/** Put the seam well below the face and keep a clear vertical patch on his belly. */
function wrap(p: Piece[], fine: boolean): void {
  const edge = (a: number, v: number) => .432 + .535 * v + .042 * Math.cos(a + .65) * (v - .33) + .012 * Math.sin(a * 13 - 2.3) * v;
  const outer = sheet(fine ? 56 : 32, fine ? 7 : 4, (u, v) => skin(u * TAU, edge(u * TAU, v), .013));
  p.push({ shape: outer, color: NORI, bone: J.body });
  const band = sheet(fine ? 42 : 28, 2, (u, v) => skin(u * TAU, edge(u * TAU, .91 + .075 * v), .022));
  p.push({ shape: band, color: BRINE, bone: J.body });
  const overlap = sheet(fine ? 16 : 10, fine ? 6 : 3, (u, v) => {
    const a = -.54 + u * .91 + .087 * v;
    return skin(a, .32 + .735 * v + .035 * Math.sin(u * TAU * 1.25) * v, .028);
  });
  p.push({ shape: overlap, color: "#364843", bone: J.body });
  const seam = Array.from({ length: 8 }, (_, i): P3 => skin(.365 + .086 * i / 7, .347 + .683 * i / 7, .037));
  p.push({ shape: tube(seam, .012, fine ? 12 : 6, 4), color: "#60796a", bone: J.body });
  // Two offset ink passes form the repeating breaking waves. The print stops at the overlap.
  for (const [start, span] of [[-.51, .78], [.53, 1.07], [1.72, 1.11], [2.96, 1.12], [4.21, 1.15]]) {
    for (const row of [0, 1]) {
      const crest = sheet(fine ? 18 : 10, 1, (u, v) => {
        const a = start + span * u;
        const breakAt = .64;
        const swell = u <= breakAt ? Math.sin(Math.PI * .73 * u / breakAt) : .75 * (1 - (u - breakAt) / (1 - breakAt));
        const width = (row ? .038 : .055) * (.32 + .68 * Math.sin(u * Math.PI) ** .55);
        return skin(a, .514 + .113 * row + .116 * swell + width * (v - .5), .038);
      });
      p.push({ shape: crest, color: row ? "#729082" : "#4c6e67", bone: J.body });
    }
  }
  const cuts = fine ? 39 : 21;
  for (let i = 0; i < cuts; i++) {
    const a = .15 + TAU * i / cuts, y = .78 + .032 * Math.sin(i * 13.91), stride = .024 + i % 4 * .012;
    const cut = sheet(2, 1, (u, v) => skin(a + stride * u, y + .083 * u + .009 * v, .044));
    p.push({ shape: cut, color: i % 3 ? "#182e2c" : "#587a6e", bone: J.body });
  }

  // A dyed bow catches the eye on the far side of the open belly.
  for (const side of [-1, 1]) {
    const bow = sheet(7, 2, (u, v) => {
      const a = .60 + side * .18 * (side > 0 ? u : 1 - u);
      const tip = (a - .60) * side / .18;
      const h = .024 + .082 * Math.sin(tip * 2.29);
      return skin(a, .818 + .045 * tip + h * (2 * v - 1), .056 + .018 * Math.sin(tip * Math.PI));
    });
    p.push({ shape: bow, color: side > 0 ? "#a54d49" : "#ce6659", bone: J.body });
    const tail = sheet(5, 2, (u, v) => {
      const a = .60 + .035 * side + (u - .5) * .069 + side * .095 * (1 - v) ** 1.4;
      return skin(a, .625 + .192 * v + .029 * (side > 0 ? u : 1 - u) * (1 - v), .051);
    });
    p.push({ shape: tail, color: side > 0 ? "#9d4543" : "#bb5950", bone: J.body });
  }
  const knot = new SphereGeometry(1, 8, 5);
  p.push({ shape: knot, at: skin(.601, .821, .073), size: [.066, .063, .032], color: UME, bone: J.body, turn: [0, .61, -.25] });
  p.push({ shape: knot, at: skin(.578, .851, .098), size: [.024, .012, .010], color: "#e49876", bone: J.body, turn: [0, .61, -.25] });
}

/** Individual grains lie tangent to the pressed rice. Leave the eyes and nori free of grains. */
function grains(p: Piece[], fine: boolean): void {
  const orb = new SphereGeometry(1, fine ? 7 : 5, fine ? 4 : 3), choose = rand(703);
  const up = new Vector3(0, 0, 1), normal = new Vector3(), along = new Vector3(), rising = new Vector3();
  const orient = new Quaternion(), twist = new Quaternion(), turn = new Euler();
  for (let i = 0, n = fine ? 192 : 100; i < n; i++) {
    const y = .352 + 2.015 * choose(), a = TAU * choose(), id = Math.floor(choose() * SURFACE.length);
    const r = .067 + .055 * choose(), f = .025 + .021 * choose(), spin = (choose() - .5) * Math.PI * .89;
    const at = skin(a, y, -.006), [x, , z] = at;
    if ((y < 1.0 && y > .38) || (z > .33 && Math.abs(x + .055) < .536 && y > 1.20 && y < 1.98)) continue;
    along.set(...skin(a + .013, y)).sub(normal.set(...skin(a, y)));
    rising.set(...skin(a, Math.min(TALL, y + .018))).sub(normal);
    normal.crossVectors(along, rising).normalize();
    if (normal.x * x + normal.z * z < 0) normal.negate();
    orient.setFromUnitVectors(up, normal).multiply(twist.setFromAxisAngle(up, spin));
    turn.setFromQuaternion(orient);
    p.push({ shape: orb, at, size: [r, f, .021 + f * .27], color: SURFACE[id], bone: J.body, turn: [turn.x, turn.y, turn.z] });
  }
}

/** Small rice cluster for loose grains and power, with its bottom at y 0. */
export function clump(fine: boolean): BufferGeometry {
  const p: Piece[] = [];
  const base = new SphereGeometry(1, fine ? 13 : 9, fine ? 8 : 6);
  const rice = new SphereGeometry(1, fine ? 7 : 5, fine ? 4 : 3);
  const choose = rand(2821), normal = new Vector3(), z = new Vector3(0, 0, 1);
  const turn = new Euler(), orient = new Quaternion(), twist = new Quaternion();
  p.push({ shape: base, at: [0, .315, 0], size: [.54, .315, .429], color: "#dfcda9" });
  for (let i = 0, n = fine ? 58 : 29; i < n; i++) {
    const a = TAU * (i * .61803399 % 1);
    const h = -.73 + 1.71 * (i + .5) / n;
    const rim = Math.sqrt(1 - h * h);
    const x = Math.sin(a) * rim, deep = Math.cos(a) * rim;
    const size = .089 + .046 * choose();
    normal.set(x / .54, h / .315, deep / .429).normalize();
    orient.setFromUnitVectors(z, normal).multiply(twist.setFromAxisAngle(z, a + choose() * .9));
    turn.setFromQuaternion(orient);
    p.push({
      shape: rice, at: [x * .537, .315 + h * .317, deep * .43],
      size: [size, size * .53, size * .36], turn: [turn.x, turn.y, turn.z], color: SURFACE[i % SURFACE.length],
    });
  }
  const g = piecesOf(p);
  g.computeBoundingBox();
  const lo = g.boundingBox!.min, hi = g.boundingBox!.max;
  g.translate(-(lo.x + hi.x) / 2, -lo.y, -(lo.z + hi.z) / 2);
  g.scale(1.25 / (hi.x - lo.x), .84 / (hi.y - lo.y), 1.03 / (hi.z - lo.z));
  return g;
}

function cape(p: Piece[], fine: boolean): void {
  // A two-sided indigo pennant sits clear of the nori. The gold star catches the eye from the rear.
  const at = (u: number, v: number): P3 => {
    const x = 2 * u - 1;
    return [x * (.47 + .12 * v), 1.29 - .92 * v + .075 * x * x * v, -.65 - .13 * v + .091 * x * x];
  };
  const cloth = sheet(fine ? 12 : 8, fine ? 8 : 4, at), front = cloth.index!.array;
  cloth.setIndex([...front, ...Array.from({ length: front.length }, (_, j) => front[j % 3 === 1 ? j + 1 : j % 3 === 2 ? j - 1 : j])]);
  p.push({ shape: cloth, color: "#314b75", bone: J.cape });
  for (const x of [0.027, .973]) p.push({ shape: tube(Array.from({ length: 9 }, (_, y) => at(x, y / 8)), .014, 10, 4), color: GOLD, bone: J.cape });
  const star = new Shape();
  for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, r = i % 2 ? .114 : .238; if (i === 0) star.moveTo(0, r); else star.lineTo(Math.sin(a) * r, Math.cos(a) * r); }
  star.closePath();
  p.push({ shape: new ExtrudeGeometry(star, { depth: .024, bevelEnabled: true, bevelSize: .009, bevelThickness: .009, bevelSegments: 1 }), at: [0, .825, -.741], turn: [.14, Math.PI, 0], color: "#ffd257", bone: J.cape });
}

export function draw(fine: boolean, hero = false): BufferGeometry {
  const core = sheet(fine ? 52 : 32, fine ? 28 : 19, (a, v) => skin(a * TAU, .27 + v * (TALL - .27)));
  const p: Piece[] = [{ shape: core, color: IVORY, bone: J.body }];
  const orb = new SphereGeometry(1, fine ? 14 : 9, fine ? 9 : 6), bead = new SphereGeometry(1, 7, 4), limb = new CapsuleGeometry(.15, .30, 2, fine ? 10 : 7);
  wrap(p, fine);
  grains(p, fine);
  for (const s of [-1, 1]) {
    const arm = s > 0 ? J.armL : J.armR, leg = s > 0 ? J.legL : J.legR, [x, y, z] = JOINT[arm];
    p.push({ shape: limb, at: [x + s * .19, y - .20, z + .03], color: IVORY, bone: arm, turn: [-.16, 0, s * .61] });
    p.push({ shape: orb, at: [x + s * .28, y - .39, z + .063], size: [.17, .128, .156], color: BRINE, bone: arm });
    p.push({ shape: orb, at: [x + s * .31, y - .46, z + .14], size: [.178, .168, .143], color: RICE, bone: arm });
    p.push({ shape: orb, at: [x + s * .205, y - .435, z + .223], size: [.077, .104, .069], color: IVORY, bone: arm });
    p.push({ shape: orb, at: [s * .49, .096, .154], size: [.238, .092, .263], color: "#967755", bone: leg });
    p.push({ shape: orb, at: [s * .49, .187, .169], size: [.208, .126, .237], color: IVORY, bone: leg });
    p.push({ shape: tube([[s * .64, .203, .23], [s * .49, .288, .245], [s * .36, .182, .237]], .028, 6, 5), color: NORI, bone: leg });
    p.push({ shape: bead, at: [-.064 + s * .361, 1.46, .603], size: [.076, .033, .020], color: "#d99380", bone: J.head });
  }
  p.push({ shape: orb, at: [-.063, 1.49, .614], size: [.082, .069, .073], color: RICE, bone: J.head });
  if (hero) cape(p, fine);
  p.push(...face(fine).pieces);
  return piecesOf(p);
}
