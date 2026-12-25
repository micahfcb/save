/** The folding of the dragon: where each corner lies for a pose. Units are meters, he looks along +z, his feet stand at y 0. */
import { Euler, Matrix4, Quaternion, Vector3 } from "three";
import { CREASE, CUT, type Fold, NONE } from "./fold.ts";
import { PAPER as P } from "./paper.ts";

/** All 0 to 1 when nothing else is said.
 * tall: 1 the body stands, 0 pressed flat. neck: length in meters. nod, turn, tilt: the head, radians. bend: the neck forward, meters. open: the jaw. lid: how far the lids are folded down, slant: above 0 angry. gx, gy: where he looks. pupil: its size. dizzy: spirals.
 * brow, browTurn: height and slant of the brows, above 0 angry. swingL, swingR: a wing beats forward. flutL, flutR, flutF, flutT: the edge of a flap trembles. beat: number of the picture. whip: the tail lies stretched out behind him. grow: size of all of him. thin: 1 flat like a sheet, seen from the front. arms: 1 the hands hold two bars before him.
 * sheet: 0 no sheet. 0 to 1 the big sheet of the entrance: it lies open, then it is folded three times.
 * collar: how far the fan behind the head is open. lay: it lies back. wingL, wingR: open. wrapL, wrapR: folded in, around the body. raise: wings up. tail: 1 up, 0 on the ground, tailIn: rolled around the feet. arm: up. horn: hanging. tongue: how much of the paper roll is unrolled, 0 to 1, limp: it hangs down. crush: crumpled. */
export type Pose = { tall: number; sway: number; neck: number; nod: number; turn: number; tilt: number; bend: number; open: number; lid: number; slant: number; gx: number; gy: number; pupil: number; dizzy: number; spin: number; collar: number; lay: number; wingL: number; wingR: number; wrapL: number; wrapR: number; raise: number; tail: number; tailIn: number; arm: number; horn: number; tongue: number; limp: number; crush: number; reach: number; brow: number; browTurn: number; swingL: number; swingR: number; flutL: number; flutR: number; flutF: number; flutT: number; beat: number; whip: number; grow: number; thin: number; arms: number; sheet: number };
export const CALM: Pose = { tall: 1, sway: 0, neck: 0.5, nod: 0.04, turn: 0, tilt: 0, bend: 0.1, open: 0.08, lid: 0.16, slant: -0.12, gx: 0, gy: -0.1, pupil: 1, dizzy: 0, spin: 0, collar: 0.02, lay: 0.95, wingL: 0, wingR: 0, wrapL: 0, wrapR: 0, raise: 0, tail: 0, tailIn: 0, arm: 0.2, horn: 0, tongue: 0, limp: 0, crush: 0, reach: 9, brow: 0, browTurn: -0.12, swingL: 0, swingR: 0, flutL: 0, flutR: 0, flutF: 0, flutT: 0, beat: 0, whip: 0, grow: 1, thin: 0, arms: 0, sheet: 0 };

const { sin, cos, sqrt, PI, max, min } = Math, mix = (a: number, b: number, k: number) => a + (b - a) * k, noise = (i: number) => { const x = sin(i * 127.1 + 3.3) * 43758.5; return x - Math.floor(x) - 0.5; };
const e = new Euler(), q = new Quaternion(), s1 = new Vector3(1, 1, 1), v = new Vector3(), m1 = new Matrix4();
const local = (x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) => new Matrix4().compose(new Vector3(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), s1);
const HEAD = new Matrix4(), KEEP = new Matrix4();
/** The place of the mouth in the last pose, for the tongue. */
export const mouth = new Vector3();
/** A point inside the skull. */
const MIDDLE = new Vector3(0, 0.45, 0.3);

/** Paper bellows along a way: wide and narrow rings by turns. The panels keep their length, so pulled out they get flat, and pushed together deep. */
function bellows(f: Fold, way: (k: number) => [number, number, number], folds: number, radius: (k: number) => number, panel: number, belly: number, side = 6, twist = 0): number[] {
  const n = folds * 2 + 1, rings: number[][] = [], up = new Vector3(), t = new Vector3(), x = new Vector3(), y = new Vector3(), a = new Vector3(), b = new Vector3(), was = new Vector3(1, 0, 0);
  for (let i = 0; i < n; i++) {
    const k = i / (n - 1); a.set(...way(max(0, k - 0.02))); b.set(...way(min(1, k + 0.02))); t.copy(b).sub(a).normalize(); a.set(...way(max(0, k - 0.5 / (n - 1)))); b.set(...way(min(1, k + 0.5 / (n - 1)))); const step = b.distanceTo(a) || 0.01, r = radius(k), l = panel * r, deep = sqrt(max(0.0004, l * l - step * step)), c = way(k), wide = r - (i % 2 ? deep : 0);
    y.copy(t).cross(was).normalize(); x.copy(y).cross(t).normalize(); was.copy(x); up.copy(y); const ring: number[] = [];
    for (let j = 0; j < side; j++) { const g = ((j + 0.5) / side) * PI * 2 + twist; ring.push(f.p(c[0] + (x.x * cos(g) + y.x * sin(g)) * wide, c[1] + (x.y * cos(g) + y.y * sin(g)) * wide, c[2] + (x.z * cos(g) + y.z * sin(g)) * wide)); }
    rings.push(ring);
  }
  for (let i = 0; i + 1 < n; i++) for (let j = 0; j < side; j++) { const o = (j + 1) % side, light = i % 2 ? [0.45, 0.45, 1, 1] : [1, 1, 0.45, 0.45]; f.quad(rings[i][j], rings[i][o], rings[i + 1][o], rings[i + 1][j], { out: j === belly || (belly >= 0 && j === (belly + side - 1) % side) ? P.cream : P.leaf, in: P.cream, layers: 2, ao: light as [number, number, number, number], e: [CREASE, CREASE, CREASE, CREASE] }); }
  return rings[n - 1];
}

/** A flat many-sided disc. Its front looks along +z of the frame. */
function disc(f: Fold, x: number, y: number, z: number, r: number, n: number, out: number, cut = CUT, squash = 1): void { const c = f.p(x, y, z), ring = Array.from({ length: n }, (_, i) => f.p(x + sin((i / n) * PI * 2 + 0.2) * r, y + cos((i / n) * PI * 2 + 0.2) * r * squash, z)); for (let i = 0; i < n; i++) f.tri(c, ring[(i + 1) % n], ring[i], { out, in: P.deep, e: [NONE, cut, NONE] }); }

export function dragon(f: Fold, o: Pose): void {
  f.begin();
  // Body: rings of ten corners, turned by half a step each, so that every facet is a folded diamond. They are his scales.
  const N = 10, h = mix(0.42, 1, o.tall), fat = mix(1.34, 1, o.tall), RING = [[0.1, 0.72, 0.62, 0], [0.42, 1.12, 0.98, 0], [0.92, 1.24, 1.08, -0.02], [1.4, 1.06, 0.92, -0.05], [1.8, 0.76, 0.66, -0.04], [2.08, 0.44, 0.42, 0]], sx = o.sway;
  const rings = RING.map(([y, rx, rz, z], k) => Array.from({ length: N }, (_, i) => { const a = ((i + (k % 2) / 2) / N) * PI * 2, c = o.crush * 0.13, id = k * 17 + i; return f.p(sin(a) * rx * fat * (1 + c * noise(id)) + sx * y * y * 0.1, max(0.04, y * h * (1 + c * noise(id + 50))), z + cos(a) * rz * fat * (1 + c * noise(id + 90))); }));
  for (let k = 0; k + 1 < rings.length; k++) for (let i = 0; i < N; i++) {
    const j = (i + 1) % N, odd = k % 2, a = rings[k][i], b = rings[k][j], c = rings[k + 1][i], d = rings[k + 1][j], low = [0.45, 0.72, 0.92, 1, 0.9, 0.55][k], high = [0.72, 0.92, 1, 0.9, 0.55, 0.4][k];
    // Two of the ten columns in front are the cream belly.
    const mid = (x: number) => { const g = (x + N) % N; return g < 1.3 || g > N - 1.3 ? P.cream : (i * 7 + k * 3) % 4 === 0 ? P.deep : P.leaf; };
    if (!odd) { f.tri(a, b, c, { out: mid(i + 0.5), in: P.cream, ao: [low, low, high] }); f.tri(b, d, c, { out: mid(i + 1), in: P.cream, ao: [low, high, high] }); } else { f.tri(a, d, c, { out: mid(i + 0.5), in: P.cream, ao: [low, high, high] }); f.tri(a, b, d, { out: mid(i + 1), in: P.cream, ao: [low, low, high] }); }
  }
  // Belly plates: four strips of cream paper that lie over each other. Their lower edges stand off.
  { const size = (y: number): [number, number, number] => { let k = 0; while (k < RING.length - 2 && RING[k + 1][0] < y) k++; const a = RING[k], b = RING[k + 1], g = (y - a[0]) / (b[0] - a[0]); return [mix(a[1], b[1], g), mix(a[2], b[2], g), mix(a[3], b[3], g)]; }, row = (y: number, off: number, wide: number) => [-1, -0.5, 0, 0.5, 1].map((s) => { const [rx, rz, z] = size(y), a = s * wide; return f.p(sin(a) * (rx + off) * fat + sx * y * y * 0.1, max(0.05, y * h), z + cos(a) * (rz + off) * fat); });
    for (let n = 0; n < 5; n++) { const y = 0.3 + n * 0.32, wide = [0.5, 0.6, 0.62, 0.62, 0.7][n], top = row(y + 0.36, 0.05, wide * 0.92), low = row(y, 0.13, wide); for (let i = 0; i < 4; i++) f.quad(low[i], low[i + 1], top[i + 1], top[i], { out: P.cream, in: P.cream, layers: 2, e: [CUT, i === 3 ? CUT : CREASE, NONE, i === 0 ? CUT : CREASE], ao: [1, 1, 0.55, 0.55] }); } }
  // Spikes on the back, and what hangs on both sides.
  for (const y of [0.95, 1.35, 1.72]) { const z = -(y < 1 ? 1.08 : y < 1.4 ? 0.95 : 0.72) * fat, a = f.p(0, (y + 0.2) * h, z + 0.06), b = f.p(0, (y - 0.2) * h, z), c = f.p(0, (y + 0.16) * h, z - 0.36); f.tri(a, b, c, { out: P.deep, in: P.deep, e: [NONE, CUT, CUT], layers: 2 }); }
  for (const k of [1, -1]) {
    f.flip = k < 0; const X = (x: number) => x * k;
    // Thigh: a folded pyramid. Foot: a wedge with three claws.
    const g = fat, t = [f.p(X(0.92 * g), 0.05, 0.62), f.p(X(1.12 * g), 0.08, -0.35), f.p(X(1.0 * g), 0.95 * h, -0.3), f.p(X(0.86 * g), 1.0 * h, 0.4)], top = f.p(X(1.42 * g), 0.5 * h, 0.12); for (let i = 0; i < 4; i++) f.tri(t[i], t[(i + 1) % 4], top, { out: i === 3 ? P.leaf : i === 2 ? P.leaf : P.deep, in: P.cream, e: [CREASE, CREASE, CREASE], ao: [0.6, 0.6, 1] });
    const fx = 0.76 * g, fz = 0.55, heel = f.p(X(fx), 0.46, fz - 0.1), bl = f.p(X(fx - 0.3), 0.03, fz), br = f.p(X(fx + 0.34), 0.03, fz), fl = f.p(X(fx - 0.36), 0.1, fz + 0.82), fr = f.p(X(fx + 0.44), 0.1, fz + 0.76), fm = f.p(X(fx + 0.04), 0.2, fz + 0.9);
    f.tri(heel, bl, fl, { out: P.deep, in: P.cream }); f.tri(heel, fl, fm, { out: P.leaf, in: P.cream }); f.tri(heel, fm, fr, { out: P.leaf, in: P.cream }); f.tri(heel, fr, br, { out: P.deep, in: P.cream });
    for (const [a, b, at] of [[0, 0.34, 0.12], [0.34, 0.68, 0.0], [0.68, 1, -0.1]]) { const L = (w: number): [number, number, number] => [mix(fx - 0.36, fx + 0.44, w), 0.1 + 0.1 * (1 - Math.abs(w - 0.5) * 2), fz + mix(0.82, 0.76, w) + 0.08 * (1 - Math.abs(w - 0.5) * 2)], p0 = L(a), p1 = L(b); f.tri(f.p(X(p0[0]), p0[1], p0[2]), f.p(X((p0[0] + p1[0]) / 2 + at * 0.1), 0.03, (p0[2] + p1[2]) / 2 + 0.24), f.p(X(p1[0]), p1[1], p1[2]), { out: P.cream, in: P.cream, e: [CUT, CUT, CREASE] }); }
    // Arm: two narrow folded strips and three claws.
    const up = o.arm, S = [0.74, 1.62 * h, 0.42], E = [1.12 + 0.1 * up, mix(1.16, 1.42, up) * h, 0.78], H = [mix(mix(0.78, 1.2, up), 0.78, o.arms), mix(mix(1.1, 1.86, up), 3.25, o.arms) * h, mix(mix(1.12, 1.2, up), 1.68, o.arms) - 0.5 * (k > 0 ? o.wrapL : o.wrapR)], w = 0.17, limb = (A: number[], B: number[], wa: number, wb: number) => { const a = [f.p(X(A[0]), A[1] + wa, A[2]), f.p(X(A[0] + wa), A[1] - wa * 0.5, A[2] + wa * 0.5), f.p(X(A[0] - wa * 0.8), A[1] - wa * 0.6, A[2] + wa * 0.3)], b = [f.p(X(B[0]), B[1] + wb, B[2]), f.p(X(B[0] + wb), B[1] - wb * 0.5, B[2] + wb * 0.4), f.p(X(B[0] - wb * 0.8), B[1] - wb * 0.6, B[2] + wb * 0.3)]; for (let i = 0; i < 3; i++) { const j = (i + 1) % 3; f.quad(a[i], b[i], b[j], a[j], { out: P.leaf, in: P.cream, ao: [0.75, 1, 1, 0.75] }); } return b; };
    limb(S, E, w * 1.25, w); const hand = limb(E, H, w, w * 1.1); for (let i = 0; i < 3; i++) { const a = f.at, b0 = hand[i] * 3, x = H[0] + (i - 1) * 0.13; void b0; void a; f.tri(f.p(X(x - 0.08), H[1] - 0.04, H[2] + 0.02), f.p(X(x + 0.08), H[1] - 0.04, H[2] + 0.02), f.p(X(x + 0.02), H[1] + mix(-0.2, 0.2, up), H[2] + 0.2), { out: P.cream, in: P.cream, e: [CREASE, CUT, CUT] }); }
    f.flap = k > 0 ? 1 : 2; wing(f, o, k, h); f.flap = 0;
  }
  f.flip = false; f.flap = 4;
  // Tail: bellows from his back, around to one side, with a folded arrow at its end.
  const UP: [number, number, number][] = [[0, 0.42, -0.95], [1.25, 0.34, -1.75], [2.35, 0.75, -1.25], [2.95, 1.95, -0.75], [2.75, 3.1, -0.35], [2.05, 3.75, 0.05]], spline = (k: number): [number, number, number] => { const n = UP.length - 1, u = min(0.9999, max(0, k)) * n, i = Math.floor(u), g = u - i, q = (j: number) => UP[max(0, min(n, j))], [a, b, c, d] = [q(i - 1), q(i), q(i + 1), q(i + 2)]; return [0, 1, 2].map((m) => 0.5 * (2 * b[m] + (c[m] - a[m]) * g + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * g * g + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * g * g * g)) as [number, number, number]; };
  const T = (k: number): [number, number, number] => {
    // On the ground around him. Raised it stands beside him, with its arrow over his shoulder. Whipped it lies straight behind him.
    const a = -PI / 2 + k * mix(2.5, 3.5, o.tailIn), r = mix(1.05, mix(2.75, 1.75, o.tailIn), min(1, k * 1.5)), low = [cos(a) * r * 1.08, 0.36 * (1 - k) + 0.1 + 0.25 * (1 - o.tailIn) * k * k, sin(a) * r * mix(0.85, 1, o.tailIn)], g = spline(k), t = o.tail, w = o.whip, sway = o.flutT * 0.16 * k * k * sin(o.beat * 2.1); return [mix(mix(low[0], g[0], t), 0, w) + sway, mix(mix(low[1], g[1], t), 0.42, w), mix(mix(low[2], g[2], t), -0.95 - 3.0 * k, w)];
  };
  const end = bellows(f, T, 13, (k) => mix(0.44, 0.12, k), 0.78, -1, 5); void end;
  for (let i = 1; i < 9; i++) { const k = i / 9.6, c = T(k), d = T(k + 0.045), r = mix(0.44, 0.12, k), hgt = mix(0.34, 0.2, k); f.tri(f.p(c[0], c[1] + r * 0.7, c[2]), f.p(d[0], d[1] + r * 0.7, d[2]), f.p((c[0] + d[0]) / 2, c[1] + r * 0.8 + hgt, (c[2] + d[2]) / 2), { out: P.deep, in: P.deep, e: [NONE, CUT, CUT], layers: 2 }); }
  { const big = 1 + 0.95 * max(o.tail, o.whip * 0.6), a = T(1), b = T(0.96); v.set(a[0] - b[0], a[1] - b[1], a[2] - b[2]).normalize(); const u = new Vector3(0, 1, 0), z = new Vector3(0.12, 0, 1).normalize(), x = z.clone().cross(v).normalize(); void u; const at = (l: number, w: number, d: number) => f.p(a[0] + v.x * l + x.x * w + z.x * d, a[1] + v.y * l + x.y * w + z.y * d, a[2] + v.z * l + x.z * w + z.z * d), r0 = at(-0.05, 0, 0.1), L = at(-0.1, -0.42 * big, 0), R = at(-0.1, 0.42 * big, 0), tip = at(0.85 * big, 0, 0), top = at(0.3 * big, 0, 0.16), back = at(0.3 * big, 0, -0.1); f.tri(r0, R, top, { in: P.deep, out: P.cream, e: [CUT, CREASE, CREASE] }); f.tri(L, r0, top, { in: P.leaf, out: P.cream, e: [CUT, CREASE, CREASE] }); f.tri(R, tip, top, { in: P.leaf, out: P.cream, e: [CUT, CREASE, CREASE] }); f.tri(tip, L, top, { in: P.deep, out: P.cream, e: [CUT, CREASE, CREASE] }); f.tri(R, L, back, { out: P.deep, in: P.deep }); f.tri(L, tip, back, { out: P.leaf, in: P.leaf, e: [CUT, CREASE, CREASE] }); f.tri(tip, R, back, { out: P.deep, in: P.deep, e: [CUT, CREASE, CREASE] }); }
  f.flap = 0;
  // Neck.
  const base = 1.98 * h, far = o.neck; bellows(f, (k) => [sx * 0.42 * (1 + k * far) + o.tilt * -0.25 * k, base + far * k, 0.02 + o.bend * k * k + 0.06 * sin(k * PI)], 6, (k) => mix(0.5, 0.42, k), 0.62, 5, 6, PI / 2 - PI / 6);
  HEAD.copy(local(sx * 0.42 * (1 + far) + o.tilt * -0.25, base + far, 0.02 + o.bend, o.nod, o.turn, o.tilt)); f.frame.copy(HEAD); head(f, o); f.frame.identity(); tongue(f, o);
  if (o.grow !== 1 || o.thin) { const w = o.grow * (1 - 0.94 * o.thin), a = f.at; for (let i = 0; i < f.n; i++) { a[i * 3] *= w; a[i * 3 + 1] *= o.grow; a[i * 3 + 2] *= o.grow * (1 - 0.5 * o.thin); } }
  sheet(f, o);
}

/** The sheet that he is folded from: eight by eight fields. It is folded in the middle, across, and in the middle again. */
function sheet(f: Fold, o: Pose): void {
  const N = 8, S = 3.1, g: number[][] = [], on = o.sheet > 0, part = (a: number, b: number) => { const k = max(0, min(1, (o.sheet - a) / (b - a))); return k * k * (3 - 2 * k); }, f1 = part(0.25, 0.5) * PI * 0.985, f2 = part(0.5, 0.75) * PI * 0.975, f3 = part(0.75, 1) * PI * 0.96, flat = f.recording ? 1 : 0;
  for (let i = 0; i <= N; i++) { g.push([]); for (let j = 0; j <= N; j++) {
    let x = (i / N - 0.5) * 2 * S, z = (j / N - 0.5) * 2 * S, y = 0.05 + (1 - part(0.05, 0.3)) * 0.16 * (1 + sin(i * 1.3 + o.beat * 0.9) * cos(j * 1.1 + o.beat * 0.7)); const turn = (d: number, a: number) => [d * cos(a), Math.abs(d) * sin(a)];
    if (x > 0) { const [p, q] = turn(x, f1); x = p; y += q; } if (z < 0) { const [p, q] = turn(z, f2); z = p; y = y * cos(f2) + q + 0.06 * (f2 / PI); } if (x < -S / 2) { const d = x + S / 2, [p, q] = turn(d, f3); x = -S / 2 + p; y = y * cos(f3) + q + 0.12 * (f3 / PI); }
    g[i].push(on || flat ? f.p(x, max(0.03, y), z) : f.p(0, -9, 0));
  } }
  // Its middle stays where he will stand.
  if (on) { const a = f.at, from = g[0][0], last = g[N][N], lo = [9, 0, 9], hi = [-9, 0, -9]; for (let i = from; i <= last; i++) for (const c of [0, 2]) { lo[c] = min(lo[c], a[i * 3 + c]); hi[c] = max(hi[c], a[i * 3 + c]); } for (let i = from; i <= last; i++) for (const c of [0, 2]) a[i * 3 + c] -= (lo[c] + hi[c]) / 2; }
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const fold = (k: number, at: number[]) => (at.includes(k) ? CREASE : k === 0 || k === N ? CUT : NONE), C = [2, 4, 6]; f.quad(g[i][j], g[i][j + 1], g[i + 1][j + 1], g[i + 1][j], { out: P.leaf, in: P.cream, layers: 1, e: [fold(i, C), fold(j + 1, C), fold(i + 1, C), fold(j, C)], mid: i === j || i + j === N - 1 ? NONE : NONE }); }
}

/** A wing is one sheet, folded to and fro like a fan. */
function wing(f: Fold, o: Pose, k: number, h: number): void {
  const grow = 1 + 0.16 * (k > 0 ? o.wingL : o.wingR), L = [1.7, 2.5, 3.0, 3.0, 2.8, 2.5, 2.25, 1.95, 1.65, 1.4].map((x) => x * grow), n = L.length, open = k > 0 ? o.wingL : o.wingR, wrap = k > 0 ? o.wrapL : o.wrapR, STEP = 0.24, beats = k > 0 ? o.swingL : o.swingR, flut = k > 0 ? o.flutL : o.flutR, step = STEP * mix(0.13, 1, open), deep = sqrt(max(0.0009, STEP * STEP - step * step)) * 0.62 + 0.03;
  KEEP.copy(f.frame); f.frame.multiply(local(mix(0.56, 1.3, wrap) * k, mix(1.66, 1.28, wrap) * h, mix(-0.42, 0.88 + (k > 0 ? 0.08 : 0), wrap), 0, k * mix(mix(1.02, 0.02, min(1, open * 1.6)) - 1.45 * beats, -2.72, wrap), 0)); const from = mix(1.0, 1.27, min(1, open * 1.6)) + 0.3 * o.raise * open - wrap * mix(0.8, 0.45, open) - 0.35 * Math.abs(beats), near: number[] = [], hem: number[] = [], out: number[] = [];
  for (let i = 0; i < n; i++) { const a = from - i * step, z = (i % 2 ? 1 : -1), l = L[i] * mix(mix(0.72, 1, min(1, open * 2 + wrap)), 0.6, wrap), dent = (i % 2 ? 1 : 0.92) , wave = flut * 0.13 * l * sin(o.beat * 2.4 + i * 1.7), x = cos(a) * k, y = sin(a), arch = 0.12 * open; near.push(f.p(x * 0.24, y * 0.24, z * deep * 0.24)); hem.push(f.p(x * l * 0.8 * dent, y * l * 0.8 * dent, z * deep * l * 0.8 - arch * l)); out.push(f.p(x * l * dent, y * l * dent, z * deep * l - arch * l * 1.5 + wave)); }
  for (let i = 0; i + 1 < n; i++) { const j = i + 1, side: [number, number] = i ? [CREASE, CREASE] : [CUT, CREASE], last = j === n - 1 ? CUT : CREASE, w = i % 2 ? 0.86 : 1; f.quad(near[i], near[j], hem[j], hem[i], { out: P.lime, in: P.leaf, layers: 1, e: [CUT, last, CREASE, side[0]], ao: [0.55, 0.55, w, w] }); f.quad(hem[i], hem[j], out[j], out[i], { out: P.leaf, in: P.deep, layers: 2, e: [CREASE, last, CUT, side[0]], ao: [w, w, 1, 1] }); }
  // The front edge is folded double and thick, with a claw.
  const a = from + 0.03, l = L[0] * mix(mix(0.72, 1, min(1, open * 2 + wrap)), 0.6, wrap), l2 = L[2] * mix(mix(0.72, 1, min(1, open * 2 + wrap)), 0.6, wrap), a2 = from - step * 2; const c0 = f.p(cos(a) * 0.1 * k, sin(a) * 0.1, 0.1), c1 = f.p(cos(a) * l * k, sin(a) * l, 0.02), c2 = f.p(cos(a + 0.12) * l * 0.55 * k, sin(a + 0.12) * l * 0.55, 0.1), tip = f.p(cos(a2) * l2 * 1.0 * k, sin(a2) * l2, -0.1 * l2 * open), mid = f.p(cos(a2 + 0.1) * l2 * 0.5 * k, sin(a2 + 0.1) * l2 * 0.5, 0.12); f.tri(c0, c1, c2, { out: P.deep, in: P.deep, e: [CREASE, CUT, CUT] }); f.tri(c0, mid, c1, { out: P.leaf, in: P.deep, e: [CUT, CUT, CREASE] }); void tip;
  f.frame.copy(KEEP);
}

function head(f: Fold, o: Pose): void {
  // The fan behind the head. Outside green, inside cream: open, he shows his pale side.
  f.flap = 3; { const n = 22, STEP = 0.21, wide = mix(0.9, 4.3, o.collar), step = wide / (n - 1), deep = sqrt(max(0.0006, STEP * STEP - step * step)) * 0.6 + 0.03; KEEP.copy(f.frame); f.frame.multiply(local(0, 0.5, -0.42, -o.lay * 1.05, 0, 0)); const R = mix(1.25, 1.62, o.collar), a: number[] = [], b: number[] = [], c: number[] = []; for (let i = 0; i < n; i++) { const g = -wide / 2 + i * step, z = i % 2 ? 1 : -1, r = R * (i % 2 ? 1 : 0.93), x = sin(g), y = cos(g); a.push(f.p(x * 0.34, y * 0.34, z * deep * 0.34)); b.push(f.p(x * r * 0.78, y * r * 0.78, z * deep * r * 0.78 + 0.1)); c.push(f.p(x * r, y * r, z * deep * r + 0.2 + o.flutF * 0.14 * sin(o.beat * 2.4 + i * 1.3))); }
    for (let i = 0; i + 1 < n; i++) { const w = i % 2 ? 0.8 : 1, s0 = i ? CREASE : CUT, s1 = i === n - 2 ? CUT : CREASE; f.quad(a[i], b[i], b[i + 1], a[i + 1], { out: P.leaf, in: P.cream, layers: 1, e: [s0, CREASE, s1, CUT], ao: [0.4, w, w, 0.4] }); f.quad(b[i], c[i], c[i + 1], b[i + 1], { out: P.deep, in: P.leaf, layers: 2, e: [s0, CUT, s1, CREASE] }); } f.frame.copy(KEEP); } f.flap = 0;
  for (const k of [1, -1]) {
    f.flip = k < 0; const p = (x: number, y: number, z: number) => f.p(x * k, y, z), leaf = { out: P.leaf, in: P.cream }, deep = { out: P.deep, in: P.cream }; f.center = MIDDLE;
    const T0 = p(0, 0.96, -0.52), T1 = p(0.56, 0.86, -0.46), B0 = p(0, 0.02, -0.5), B1 = p(0.6, 0.06, -0.42), R0 = p(0, 1.04, 0.1), R1 = p(0.62, 0.94, 0.06), C = p(0.98, 0.46, 0.02), J = p(0.8, 0.2, 0.08), G0 = p(0, 0.74, 0.5), G1 = p(0.5, 0.7, 0.44), N0 = p(0, 0.62, 1.1), N1 = p(0.46, 0.64, 1.02), S = p(0.72, 0.34, 0.98), U0 = p(0, 0.16, 1.3), U1 = p(0.44, 0.13, 1.22), M = p(0.9, 0.24, 0.52);
    f.tri(T0, R1, R0, { ...leaf, e: [NONE, CREASE, NONE] }); f.tri(T0, T1, R1, leaf); f.tri(T1, C, R1, deep); f.tri(T1, B1, C, { ...deep, ao: [1, 0.6, 1] }); f.tri(T0, B0, B1, { ...deep, e: [NONE, CREASE, CREASE] }); f.tri(T0, B1, T1, { ...deep, e: [NONE, CREASE, CREASE] }); f.tri(B1, J, C, { ...deep, ao: [0.6, 0.6, 1] });
    f.quad(R0, G0, G1, R1, { ...deep, e: [NONE, CREASE, CREASE, CREASE], ao: [0.7, 0.8, 0.8, 0.7] }); f.tri(R1, C, G1, { ...leaf, ao: [0.8, 1, 0.9] }); f.quad(G0, N0, N1, G1, leaf); f.tri(G1, C, S, leaf); f.tri(G1, S, N1, leaf); f.tri(C, M, S, deep); f.tri(C, J, M, { ...deep, ao: [1, 0.6, 0.8] });
    f.quad(N0, U0, U1, N1, { ...leaf, e: [CREASE, CUT, CREASE, CREASE] }); f.tri(N1, S, U1, { ...leaf }); f.tri(S, M, U1, { ...deep, e: [CREASE, CUT, CREASE] });
    // Roof of the mouth.
    f.center = null;
    const W = p(0, 0.24, 0.2); f.tri(U0, U1, W, { out: P.blush, in: P.blush, e: [CUT, NONE, NONE], ao: [0.7, 0.7, 0.3] }); f.tri(U1, M, W, { out: P.blush, in: P.blush, e: [CUT, NONE, NONE], ao: [0.7, 0.7, 0.3] }); f.tri(M, J, W, { out: P.blush, in: P.blush, e: [NONE, NONE, NONE], ao: [0.5, 0.4, 0.3] });
    // Nostril: a small raised fold with a dark hole.
    const n0 = p(0.12, 0.65, 1.0), n1 = p(0.42, 0.67, 0.94), n2 = p(0.4, 0.62, 1.1), n3 = p(0.14, 0.6, 1.14), n4 = p(0.28, 0.84, 1.0); f.tri(n0, n4, n1, deep); f.tri(n1, n4, n2, leaf); f.tri(n3, n2, n4, { out: P.leaf, in: P.cream }); f.tri(n0, n3, n4, deep); f.tri(p(0.2, 0.655, 1.125), p(0.35, 0.665, 1.1), p(0.28, 0.77, 1.065), { out: P.ink, in: P.ink, e: [NONE, NONE, NONE] });
    // A tooth.
    f.tri(p(0.3, 0.15, 1.27), p(0.42, -0.14, 1.27), p(0.54, 0.14, 1.2), { out: P.white, in: P.white, e: [CUT, CUT, CREASE], layers: 2 });
    // Cheek: a pink folded diamond.
    { const a = p(0.93, 0.52, 0.42), b = p(0.99, 0.32, 0.44), c = p(0.84, 0.26, 0.78), d = p(0.8, 0.46, 0.76); f.quad(d, c, b, a, { out: P.pink, in: P.cream, layers: 2, e: [CUT, CUT, CUT, CUT], mid: CREASE }); }
    // Horn: a folded cone that bends when he is dizzy.
    { const hang = o.horn, a = [p(0.3, 0.88, -0.2), p(0.56, 0.86, -0.14), p(0.46, 0.84, -0.44)], b = [p(0.42, 1.3, -0.36), p(0.6, 1.28, -0.34), p(0.52, 1.24, -0.52)].map((x) => x), tip = p(mix(0.72, 1.1, hang), mix(1.78, 1.02, hang), mix(-0.72, -0.4, hang)); for (let i = 0; i < 3; i++) { const j = (i + 1) % 3; f.quad(a[i], a[j], b[j], b[i], { out: P.cream, in: P.cream, layers: 2, ao: [0.6, 0.6, 1, 1] }); f.tri(b[i], b[j], tip, { out: P.cream, in: P.cream, layers: 2 }); } }
    eye(f, o, k);
    // Jaw.
    { KEEP.copy(f.frame); f.frame.multiply(m1.copy(local(0, 0.04, 0.08, o.open * 0.75, 0, 0))); const j0 = p(0.78, 0.16, 0), j1 = p(0.84, 0.18, 0.44), j2 = p(0.42, 0.0, 1.06), j3 = p(0, 0.0, 1.12), k0 = p(0.46, -0.26, 0.02), k1 = p(0.46, -0.3, 0.5), k2 = p(0.24, -0.24, 0.9), k3 = p(0, -0.24, 0.94), b0 = p(0, -0.3, 0), c = p(0, -0.1, 0.4), cream = { out: P.cream, in: P.blush }; f.quad(j0, k0, k1, j1, { ...cream, e: [CREASE, CREASE, CREASE, CUT], ao: [0.7, 0.6, 0.7, 0.9] }); f.quad(j1, k1, k2, j2, { ...cream, e: [CREASE, CREASE, CREASE, CUT], ao: [0.9, 0.7, 0.8, 1] }); f.quad(j2, k2, k3, j3, { ...cream, e: [CREASE, CREASE, CREASE, CUT], ao: [1, 0.8, 0.8, 1] }); f.tri(k0, b0, k1, { ...cream, ao: [0.5, 0.5, 0.6] }); f.tri(b0, k3, k1, { ...cream, e: [NONE, CREASE, CREASE], ao: [0.5, 0.7, 0.6] }); f.tri(k1, k3, k2, { ...cream, ao: [0.6, 0.7, 0.7] }); f.tri(j0, j1, c, { out: P.blush, in: P.blush, e: [NONE, NONE, NONE], ao: [0.4, 0.7, 0.4] }); f.tri(j1, j2, c, { out: P.pink, in: P.blush, e: [NONE, NONE, NONE], ao: [0.7, 0.9, 0.4] }); f.tri(j2, j3, c, { out: P.pink, in: P.blush, e: [NONE, NONE, NONE], ao: [0.9, 0.9, 0.4] }); f.frame.copy(KEEP); }
  }
  f.flip = false; for (const [y, z] of [[1.0, -0.1], [0.98, -0.42]]) { f.tri(f.p(0, y, z + 0.2), f.p(0, y - 0.04, z - 0.18), f.p(0, y + 0.4, z - 0.14), { out: P.deep, in: P.deep, e: [NONE, CUT, CUT], layers: 2 }); }
  mouth.set(0, -0.07, 1.28).applyMatrix4(f.frame);
}

/** A paper disc, a black disc on it, a white dot, and a green lid that folds down. */
function eye(f: Fold, o: Pose, k: number): void {
  const R = 0.43, n = 12; KEEP.copy(f.frame); f.frame.multiply(local(0.43 * k, 1.06, 0.3, -0.12, k * 0.2, 0)); const was = f.flip; f.flip = false;
  disc(f, 0, 0.02, -0.07, R * 1.17, n, P.deep); disc(f, 0, 0, 0, R, n, P.white);
  const r = 0.225 * o.pupil * (1 - o.dizzy), gx = o.gx * 0.15 - k * 0.05, gy = o.gy * 0.15; disc(f, gx, gy, 0.02, r, 8, P.ink, NONE, 1.12); disc(f, gx - r * 0.32, gy + r * 0.4, 0.035, r * 0.34, 5, P.white, NONE); disc(f, gx + r * 0.36, gy - r * 0.42, 0.035, r * 0.16, 4, P.white, NONE);
  // The spiral of a dizzy eye is a narrow strip of paper.
  { const M = 26, a: number[] = [], b: number[] = []; for (let i = 0; i <= M; i++) { const u = i / M, g = k * (u * PI * 4.4 + o.spin), q0 = R * 0.86 * u * o.dizzy, w = 0.03 * o.dizzy * min(1, u * 5); a.push(f.p(cos(g) * max(0, q0 - w), sin(g) * max(0, q0 - w), 0.025)); b.push(f.p(cos(g) * (q0 + w), sin(g) * (q0 + w), 0.025)); } for (let i = 0; i < M; i++) f.quad(a[i], b[i], b[i + 1], a[i + 1], { out: P.ink, in: P.ink, e: [NONE, NONE, NONE, NONE] }); }
  // Lid: the part of a disc above a line. The line is a fold.
  { const y = R * 1.1 * (1 - 2 * o.lid), tip = o.slant * k, Q = R * 1.09, g0 = Math.acos(max(-0.99, min(0.99, y / Q))), M = 8, c = f.p(0, y + 0.0, 0.075), arc = Array.from({ length: M + 1 }, (_, i) => { const g = mix(-g0, g0, i / M), x = sin(g) * Q, z = 0.05; return f.p(x, max(cos(g) * Q, y) + (i === 0 || i === M ? 1 : 0.0) * x * tip, z); }); for (let i = 0; i < M; i++) f.tri(c, arc[i + 1], arc[i], { out: P.leaf, in: P.cream, e: [i === M - 1 ? CUT : NONE, CUT, i === 0 ? CUT : NONE] }); }
  // Brow: a folded strip of dark paper. It stands off the eye, so it is seen from far.
  { const y = R * 1.12 + 0.1 + o.brow * 0.22, t = k * o.browTurn, w = 0.42, row = (x: number, d: number, z: number) => f.p(x * cos(t) - d * sin(t), y + x * sin(t) + d * cos(t) - 0.35 * x * x, z), a = [-w, 0, w].map((x) => row(x, 0.09, 0.1)), b = [-w, 0, w].map((x) => row(x, -0.02, 0.2)), c = [-w, 0, w].map((x) => row(x, -0.10, 0.1)); for (let i = 0; i < 2; i++) { f.quad(b[i], b[i + 1], a[i + 1], a[i], { out: P.deep, in: P.deep, layers: 2, e: [CREASE, CUT, CUT, CUT] }); f.quad(c[i], c[i + 1], b[i + 1], b[i], { out: P.deep, in: P.deep, layers: 2, e: [CUT, CUT, CREASE, CUT] }); } }
  f.flip = was; f.frame.copy(KEEP);
}

/** The tongue is the paper roll of a party blower: he blows, and it shoots out over the ground. */
function tongue(f: Fold, o: Pose): void {
  const A = 16, B = 34, u = o.tongue, x0 = mouth.x, y0 = mouth.y, z0 = mouth.z, w = 0.22, a: number[] = [], b: number[] = [], far = max(0.02, u * o.reach);
  // The way: down from the mouth to the ground in a curve, then flat. Limp, it only hangs down.
  const way = (s: number): [number, number] => { if (o.limp > 0.5) { const k = s; return [z0 + 0.86 * (1 - Math.exp(-k * 5)), y0 - k * k * 1.3 / (k + 0.4)]; } const land = 2.6, k = min(1, s / land), y = mix(y0, 0.17, k * k * (3 - 2 * k)); return [z0 + s, y + 0.04 * sin(s * 5) * min(1, s)]; };
  const hx = Math.sin(o.turn), side = (s: number) => x0 + hx * s * 0.0;
  for (let i = 0; i <= A; i++) { const s = far * (i / A), [z, y] = way(s), k = w * min(1, 0.7 + s); a.push(f.p(side(s) - k, y, z)); b.push(f.p(side(s) + k, y, z)); }
  const [ez, ey] = way(far), [pz, py] = way(max(0, far - 0.05)), dir = Math.atan2(ey - py, ez - pz), big = mix(0.2, 0.14, u); for (let i = 1; i <= B; i++) { const k = i / B, g = k * PI * 2 * 2.6, r = big * (1 - 0.8 * k), cx = ez - sin(dir) * big, cy = ey + cos(dir) * big, t = dir - PI / 2 + g; a.push(f.p(side(far) - w, cy + sin(t) * r, cx + cos(t) * r)); b.push(f.p(side(far) + w, cy + sin(t) * r, cx + cos(t) * r)); }
  for (let i = 0; i + 1 < a.length; i++) { const c = i < A ? (i % 2 ? P.cream : P.pink) : (i >> 1) % 2 ? P.cream : P.pink; f.quad(a[i], b[i], b[i + 1], a[i + 1], { out: c, in: c, layers: i < A ? 1 : 2, e: [i < A ? CREASE : NONE, CUT, i < A ? CREASE : NONE, CUT], ao: i < A ? [1, 1, 1, 1] : [0.85, 0.85, 0.85, 0.85] }); }
}
