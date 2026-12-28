/** Turbo is a small, noisy sprint car. The axle centers, hatch and wing mounts are also
 * pivots for the three breakaways. Front is +Z and tire contact is at Y = 0. */
import { shell } from "./panels.ts";
import type { BufferGeometry } from "three";
import type { V3 } from "../../../contract.ts";
import { CHECK, CHROME, EYE, FLAKE, FOAM, Forge, GLASS, LAMP, PLASTIC, RUBBER, spot, type Style } from "../../worlds/racetrack/forge.ts";

export const JAW = 1, WHEEL = 2, WING = 6, LID = 7, HELMET = 8, PUPIL = 9,
  SHUT = 11, TONGUE = 13, ENGINE = 14, BROW = 15, PUFF = 17, EAR = 21, FIRE = 23, PARTS = 25;
export const EYES: readonly V3[] = [[0.44, 1.38, 0.99], [-0.44, 1.38, 0.99]];
export const HINGE: V3 = [0, 0.67, 0.66], TAIL: V3 = [0, 1.08, -1.38],
  HATCH: V3 = [0, 1.26, -0.94], HEAD: V3 = [0, 1.51, 0.38], MOTOR: V3 = [0, 1.06, -0.96];
export const WHEELS: readonly { at: V3; r: number; wide: number }[] = [
  { at: [1.05, 0.44, 1], r: 0.44, wide: 0.39 }, { at: [-1.05, 0.44, 1], r: 0.44, wide: 0.39 },
  { at: [1.12, 0.72, -0.96], r: 0.72, wide: 0.61 }, { at: [-1.12, 0.72, -0.96], r: 0.72, wide: 0.61 },
];
const red: Style = { c: "#ce1426", k: FLAKE }, wine: Style = { c: "#880d26", k: FLAKE },
  dark: Style = { c: "#172139", k: RUBBER }, tire: Style = { c: "#191627", k: RUBBER, o: 0.7 },
  cream: Style = { c: "#fff2ce" }, gold: Style = { c: "#ffb51e" }, orange: Style = { c: "#f25813" },
  teal: Style = { c: "#04babe" }, glass: Style = { c: "#093351", k: GLASS, o: 0.72 },
  alloy: Style = { c: "#d6ecff", k: CHROME }, steel: Style = { c: "#637499", k: CHROME },
  light: Style = { c: "#64ffff", k: LAMP };

/** A deep rim with a gold spinner. The broken stripe shows the speed of each wheel. */
export function wheel(f: Forge, sides: number, b: number, r: number, wide: number, s: number, at = spot(0, 0, 0)) {
  const rubber = { ...tire, b }, blue = { ...teal, b }, edge = { ...alloy, b }, hub = { ...gold, b };
  f.place(at.clone().multiply(spot(0, 0, 0, 0, [r, wide, r], 0, -s * Math.PI / 2)));
  f.lathe([[0, -0.36], [0.57, -0.41], [0.65, -0.49], [0.92, -0.49], [1, -0.36], [1, 0.36],
    [0.92, 0.49], [0.85, 0.51], [0.78, 0.51], [0.67, 0.49], [0.63, 0.5], [0.58, 0.44],
    [0.57, 0.29], [0.21, 0.28], [0.2, 0.52], [0, 0.52]], sides,
    i => i === 7 ? blue : i === 9 || i === 10 ? edge : i === 11 ? { ...steel, b } : i === 13 ? hub : rubber);
  // Broad, swept turbine blades. A second, darker plane makes each blade look folded.
  for (let i = 0; i < 5; i++) {
    const a = i * Math.PI * 0.4;
    f.place(at.clone().multiply(spot(s * wide * 0.39, 0, 0, s * Math.PI / 2, r, 0, a)));
    f.press([[-0.105, 0.09], [0.04, 0.1], [0.31, 0.51], [0.08, 0.59]], 0.053, hub, { ...orange, b }, true);
    f.quad([-0.105, 0.09, 0.055], [0.08, 0.59, 0.055], [-0.04, 0.58, -0.01], [-0.14, 0.13, -0.01], { ...orange, b });
  }
  f.place(at.clone().multiply(spot(s * wide * 0.51, 0, 0, s * Math.PI / 2, r)));
  const nut = Array.from({ length: 6 }, (_, i) => [Math.sin(i * Math.PI / 3), Math.cos(i * Math.PI / 3)] as const);
  f.press(nut.map(([x, y]) => [x * 0.184, y * 0.184]), 0.06, { ...red, b }, edge);
  f.press(nut.map(([x, y]) => [x * 0.092, y * 0.092]), 0.077, { ...cream, b });
  for (const dir of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      const a = j * 0.14, x = dir * Math.sin(a), y = dir * Math.cos(a);
      const point = (d: number, q: number): V3 => [x * d + q * y, y * d - q * x, 0.005];
      f.quad(point(0.73, -0.042), point(0.73, 0.042), point(0.9, 0.072), point(0.9, -0.012), { ...cream, b });
    }
  }
  f.place(at);
  for (let i = 0; i < sides; i += 2) {
    const point = (x: number, u: number): V3 => {
      const a = (i + u) * Math.PI * 2 / sides;
      return [x * wide, Math.cos(a) * r * 1.006, Math.sin(a) * r * 1.006];
    };
    for (const q of [-0.35, 0]) {
      const a = q < 0 ? 0 : 0.38, h = 0.38 - a;
      f.quad(point(q, a), point(q, a + 0.21), point(q + 0.35, h + 0.21), point(q + 0.35, h), { c: "#39384f", k: RUBBER, b });
    }
  }
  f.place();
}

/** Smile runs up into the cheek on one side. Both bumpers follow the same curve. */
function grin(f: Forge, low: boolean) {
  const point = (t: number, y: number, out = 0): V3 =>
    [t * 0.75, y + 0.11 * t * t - 0.039 * t, 1.8 - 0.25 * t ** 2 + out];
  const row = (y: number, out: number) => Array.from({ length: 11 }, (_, i) => point(i / 5 - 1, y, out));
  const plum = { c: "#480d26", k: RUBBER, o: 0.48 };
  f.net([row(0.34, -0.15), row(0.57, -0.105), row(0.8, -0.11)], plum);
  f.net([row(0.345, -0.1), row(0.38, -0.075), row(0.69, -0.21)], { ...plum, b: JAW });
  f.tube(row(0.737, 0), 0.04, low ? 5 : 8, alloy);
  f.tube(row(0.415, 0), 0.047, low ? 5 : 8, { ...wine, b: JAW });
  for (let i = -3; i <= 3; i++) {
    const t = i * 0.278, cap = i === 2, high = 0.225 - 0.048 * t * t;
    f.place(spot(...point(t, 0.737 - high / 2, -0.052), 0.59 * t, 1, 0, (0.18 * t - 0.03) / 0.75))
      .brick([0, 0, 0], [0.206 + 0.036 * t * t, high, 0.126], 0.032, cap ? gold : { c: "#fff7e5", k: EYE });
  }
  f.place();
  shell(f, [[0.56, 0.54, 0.29, 0.46, 0.05], [1.42, 0.79, 0.27, 0.54, 0.065],
    [1.69, 0.6, 0.235, 0.404, 0.06], [1.81, 0.4, 0.26, 0.38, 0.035]], { ...red, b: JAW }, { ...wine, b: JAW });
  // Splitter with upturned tips and a yellow leading edge.
  const splitter = [[-0.96, 1.42], [-1.14, 1.71], [-0.61, 1.86], [0.61, 1.86], [1.14, 1.71], [0.96, 1.42]] as const;
  f.place(spot(0, 0.19, 0, 0, 1, -Math.PI / 2));
  f.press(splitter.map(([x, z]) => [x, -z]), 0.084, { ...dark, b: JAW }, { ...dark, b: JAW }, true);
  f.place();
  for (const s of [-1, 1]) {
    f.place(spot(s * 1.01, 0.23, 1.67, s * 1.12))
      .press([[-0.1, -0.025], [0.185, 0], [0.06, 0.075], [-0.125, 0.21]].map(([x, y]) => [x * s, y]), 0.075, { ...gold, b: JAW }, { ...orange, b: JAW }, true);
  }
  f.place().brick([0, 0.233, 1.857], [0.92, 0.041, 0.023], 0.009, { ...gold, b: JAW });
  f.egg([0, 0, 0.28], [0.28, 0.074, 0.59], { c: "#fe668d", b: TONGUE }, low ? 10 : 16, 6, 0.79);
  f.tube([[0, 0.076, 0.51], [0, 0.062, 0.73]], 0.011, 5, { c: "#db3261", b: TONGUE });
}

/** Two goggled eyes and sprung feather vanes on bronze pivots. */
function goggles(f: Forge, low: boolean) {
  const m = low ? 14 : 22, r = 0.413;
  for (const i of [0, 1]) {
    const [x, y, z] = EYES[i], s = i ? -1 : 1, b = PUPIL + i;
    f.place(spot(x, y, z, 0, 1, Math.PI / 2)).lathe([[0, -0.42], [0.32, -0.4], [0.435, -0.22],
      [0.476, -0.068], [0.47, 0.046], [0.44, 0.073], [0.4, 0.078]], m,
      k => k < 2 ? wine : k === 2 ? red : k === 4 ? gold : dark);
    f.place().egg([x, y, z], [r, r, r], { c: "#fffcf1", k: EYE }, m, low ? 9 : 14);
    const cap = (a0: number, a1: number, radius: number, steps: number, style: Style) =>
      f.net(Array.from({ length: steps + 1 }, (_, j) => Array.from({ length: m }, (_, k): V3 => {
        const q = a0 + (a1 - a0) * j / steps, a = k * Math.PI * 2 / m;
        return [Math.sin(a) * Math.sin(q) * radius, Math.cos(a) * Math.sin(q) * radius, Math.cos(q) * radius];
      })), { ...style, b }, true);
    cap(0.688, 0.762, r + 0.014, 1, dark);
    cap(0.458, 0.692, r + 0.014, 2, { c: "#00b9dd", k: EYE });
    cap(0, 0.466, r + 0.016, 3, { c: "#0b1126", k: EYE });
    f.egg([-0.088, 0.123, 0.401], [0.063, 0.069, 0.04], { c: "#ffffff", k: EYE, b }, 8, 4);
    if (!low) f.egg([0.112, -0.095, 0.411], [0.026, 0.026, 0.015], { c: "#b3fcff", b }, 6, 4);
    f.net(Array.from({ length: 7 }, (_, j) => Array.from({ length: m }, (_, k): V3 => {
      const q = j / 6 * Math.PI * 0.498, a = k / m * Math.PI * 2, radius = r + 0.05;
      return [Math.sin(a) * Math.cos(q) * radius, Math.sin(q) * radius, Math.cos(a) * Math.cos(q) * radius];
    })), { ...red, b: SHUT + i }, true);
    f.press([[-0.36, -0.04], [-0.31, 0.06], [0.01, 0.12], [0.33, 0.048], [0.38, -0.018],
      [-0.02, 0.005]], 0.12, { ...tire, b: BROW + i }, { ...dark, b: BROW + i }, true);
    const ear = EAR + i;
    f.place(spot(0, 0, 0, s * Math.PI / 2)).press([
      [-0.19, -0.08], [0.13, -0.15], [0.84, 0.085], [0.61, 0.11], [1.07, 0.54],
      [0.91, 0.53], [0.23, 0.27], [-0.15, 0.19],
    ].map(([a, h]) => [s * a, h]), 0.093, { ...gold, b: ear }, { ...orange, b: ear }, true);
    f.press([[0.16, 0.03], [0.15, 0.137], [0.744, 0.36], [0.51, 0.168]]
      .map(([a, h]) => [s * a, h]), 0.102, { ...cream, b: ear });
    f.place(spot(0, 0, 0, 0, 1, 0, -s * Math.PI / 2))
      .lathe([[0.02, -0.15], [0.18, -0.12], [0.228, 0.1], [0.2, 0.153], [0.133, 0.153], [0.127, 0.169], [0, 0.17]],
        low ? 10 : 16, k => ({ ...(k < 2 ? dark : k === 2 ? alloy : k === 3 ? dark : teal), b: ear }));
    f.place();
  }
}

function helmet(f: Forge) {
  const paint = { ...teal, b: HELMET }, brim = { ...dark, b: HELMET };
  shell(f, [[-0.71, 0.25, -0.09, 0.15, 0.066], [-0.4, 0.59, -0.19, 0.36, 0.15],
    [0.03, 0.67, -0.13, 0.425, 0.173], [0.41, 0.53, 0.04, 0.263, 0.085]], paint, brim);
  for (const s of [-1, 1]) {
    f.place(spot(s * 0.592, 0.036, -0.215, s * Math.PI / 2))
      .press([[-0.26, -0.077], [0.21, -0.05], [0.07, 0.12], [-0.29, 0.15]], 0.061, { ...glass, b: HELMET }, brim);
  }
  // The raised fin doubles as a handle when Turbo goes upside down.
  f.place(spot(-0.079, 0, 0, Math.PI / 2))
    .press([[-0.48, 0.23], [-0.22, 0.43], [0.52, 0.713], [0.66, 0.677], [0.46, 0.381],
      [0.69, 0.39], [0.4, 0.16]], 0.158, { ...gold, b: HELMET }, { ...orange, b: HELMET }, true);
  f.place();
}

function chassis(f: Forge, low: boolean) {
  shell(f, [[-1.66, 0.52, 0.51, 1.008, 0.095], [-1.34, 0.77, 0.34, 1.14, 0.135],
    [-0.35, 0.749, 0.29, 1.125, 0.14], [0.37, 0.76, 0.29, 1.29, 0.126],
    [0.8, 0.72, 0.36, 1.21, 0.11]], red, dark);
  shell(f, [[-0.39, 0.36, 1.08, 1.32, 0.072], [0.08, 0.632, 1.1, 1.64, 0.111],
    [0.56, 0.78, 1.12, 1.57, 0.15], [0.98, 0.73, 0.85, 1.22, 0.082]], glass, wine);
  shell(f, [[0.59, 0.72, 0.67, 1.29, 0.12], [1.18, 0.868, 0.728, 1.154, 0.117],
    [1.609, 0.79, 0.77, 0.982, 0.081], [1.825, 0.45, 0.726, 0.894, 0.045]], red, wine);
  // Bold inlaid arrows on the nose slope down towards the grille.
  for (const s of [1, -1]) {
    const dash = (off: number, w: number, st: Style) => {
      const pt = (x: number, z: number): V3 => [s * (x + off), 1.164 - 0.4 * (z - 1.18), z];
      const a = pt(0.36, 1.19), b = pt(0.36 + w, 1.19), c = pt(0.105 + w, 1.606), d = pt(0.105, 1.606);
      if (s < 0) f.quad(a, b, c, d, st); else f.quad(d, c, b, a, st);
    };
    f.place();
    dash(0.02, 0.129, gold); dash(0.181, 0.051, cream);
    // Front mudguards cantilever out over the wheels. Below them, recessed lamps.
    f.place(spot(0.902 * s, 0, 0));
    shell(f, [[0.374, 0.12, 0.74, 1.26, 0.07], [0.86, 0.255, 0.938, 1.23, 0.075],
      [1.316, 0.259, 0.9, 1.138, 0.069], [1.605, 0.186, 0.78, 0.989, 0.036]], red, wine);
    f.place(spot(0.905 * s, 0.897, 1.614, 0, 1, 0, s * 0.123))
      .brick([0, 0, 0], [0.357, 0.162, 0.069], 0.038, dark)
      .brick([0, 0, 0.04], [0.269, 0.069, 0.035], 0.017, { ...light, b: FIRE + (s > 0 ? 0 : 1) });
    f.place(spot(0.958 * s, 1.215, 0.881, 0, 1, 0.2));
    for (let j = 0; j < 3; j++)
      f.brick([0, 0.022, j * 0.132], [0.241, 0.033, 0.069], 0.012, dark);
    // Sill, manifold, three open exhaust trumpets and hot collars.
    f.place(spot(0.728 * s, 0.54, 0.127, s * Math.PI / 2))
      .press([[-0.47, -0.18], [0.3, -0.18], [0.43, 0.04], [-0.28, 0.15]], 0.243, dark, steel, true);
    f.place(spot(0.951 * s, 0.49, 0.115, s * Math.PI / 2))
      .brick([0, 0, 0], [0.703, 0.103, 0.092], 0.026, teal);
    for (let j = 0; j < 3; j++) {
      const x = s * (0.916 + 0.097 * j), y = 0.802 + 0.061 * j, z = 0.425 - 0.193 * j;
      f.place().tube([[x * 0.63, 0.608, z + 0.057], [x, 0.671, z + 0.057], [x, y, z]], 0.079, low ? 6 : 9, steel);
      f.place(spot(x, y, z, 0, 1, -0.55, -s * 0.14))
        .lathe([[0.081, -0.043], [0.081, 0.22], [0.106, 0.26], [0.106, 0.317], [0.079, 0.328],
          [0.077, 0.23], [0, 0.221]], low ? 7 : 10,
          k => k < 2 || k === 3 ? alloy : k === 2 ? orange : tire);
    }
  }
  f.place();
  f.place(spot(0, 0, 1.762)).press([[-0.129, 0.879], [0, 0.815], [0.129, 0.879], [0, 0.951]], 0.08, gold, orange);
  // The floor can be seen for a full beat after both tricks. Give the axles real joints.
  f.place().brick([0, 0.346, -0.18], [1.208, 0.133, 2.188], 0.051, tire);
  for (const j of [0, 2]) {
    const [x, y, z] = WHEELS[j].at;
    f.tube([[-x, y, z], [x, y, z]], 0.078, 8, alloy);
    for (const s of [1, -1]) {
      f.tube([[s * 0.333, 0.301, z * 0.4], [s * 0.852, y - 0.017, z]], 0.043, 6, steel);
      f.egg([s * 0.85, y, z], [0.112, 0.143, 0.139], orange, 8, 5, 0.61);
    }
  }
  f.tube([[0, 0.281, 0.856], [0, 0.252, -0.986]], 0.066, 7, alloy);
  f.egg([0, 0.287, -0.916], [0.21, 0.15, 0.217], steel, 9, 5, 0.68);
  for (const s of [-1, 1]) {
    f.brick([s * 0.349, 0.267, -0.117], [0.238, 0.112, 1.242], 0.038, red);
    for (let j = 0; j < 3; j++)
      f.brick([s * 0.349, 0.217, -0.3 + j * 0.168], [0.241, 0.058, 0.068], 0.016, gold);
  }
  // Twin rear thrusters.
  f.place(spot(0, 0.702, -1.653, Math.PI)).brick([0, 0, 0], [1.228, 0.454, 0.172], 0.072, dark);
  for (const i of [0, 1]) {
    const x = i ? -0.327 : 0.327;
    f.place(spot(x, 0.698, -1.659, 0, 1, -Math.PI / 2))
      .lathe([[0.175, 0], [0.214, 0.138], [0.17, 0.163], [0.137, 0.118], [0.075, 0.118], [0, 0.118]],
        low ? 9 : 16, j => j === 3 ? { ...light, b: FIRE + i } : j === 0 ? steel : j === 1 ? alloy : tire);
  }
  f.place();
}

function breakaways(f: Forge, low: boolean) {
  const wing = { ...teal, b: WING }, post = { ...dark, b: WING }, tip = { ...gold, b: WING };
  for (const s of [1, -1]) {
    f.place(spot(s * 0.53, 0, 0, s * Math.PI / 2));
    f.press([[-0.089, -0.133], [0.16, -0.15], [0.3, 0.733], [0.083, 0.754]]
      .map(([u, y]) => [s * u, y]), 0.083, post, post, true);
    f.place(spot(s * 1.24, 0.71, -0.078, s * Math.PI / 2));
    f.press([[-0.42, -0.085], [0.125, -0.151], [0.652, 0.46], [0.134, 0.364], [-0.42, 0.052]]
      .map(([u, y]) => [s * u, y]), 0.092, tip, { ...orange, b: WING }, true);
    f.press([[-0.25, 0.065], [0.18, 0.14], [0.043, 0.11], [0.464, 0.389], [0.257, 0.147], [0.325, 0.175], [0.102, -0.004]]
      .map(([u, y]) => [s * u, y]), 0.103, post);
  }
  f.place(spot(0, 0.748, -0.079, 0, 1, 0.237))
    .brick([0, 0, 0], [2.54, 0.118, 0.605], 0.044, wing)
    .brick([0, 0.057, 0], [2.431, 0.035, 0.387], 0.013, { ...cream, k: CHECK, m: 0.347, b: WING })
    .brick([0, -0.13, 0.139], [2.518, 0.059, 0.26], 0.022, post);
  // The oversized scoop lifts away to reveal a shaking six-cylinder engine.
  f.place();
  shell(f, [[-0.514, 0.49, -0.111, 0.247, 0.079], [-0.18, 0.585, -0.131, 0.398, 0.11],
    [0.521, 0.519, -0.13, 0.399, 0.115]], { ...red, b: LID }, { ...wine, b: LID });
  for (let j = 0; j < 4; j++)
    f.place(spot(0, 0.398, 0.396 - j * 0.161, 0, 1, -0.323))
      .brick([0, 0, 0], [0.668, 0.063, 0.103], 0.027, { ...dark, b: LID });
  f.place().brick([0, 0.128, -0.526], [0.807, 0.135, 0.074], 0.021, { ...gold, k: LAMP, b: LID });
  f.brick([0, 0.134, 0], [0.793, 0.248, 0.892], 0.071, { ...steel, b: ENGINE });
  for (const s of [-1, 1]) for (const z of [-0.289, 0, 0.289])
    f.place(spot(s * 0.203, 0.193, z, 0, 1, 0, -s * 0.281)).lathe([[0.118, 0], [0.092, 0.111],
      [0.127, 0.157], [0.127, 0.201], [0, 0.206]], low ? 6 : 10, j => ({ ...(j === 3 ? teal : j === 2 ? gold : alloy), b: ENGINE }));
  f.place();
}

export function buildTurbo(low: boolean): BufferGeometry {
  const f = new Forge(0, low);
  chassis(f, low); grin(f, low); goggles(f, low); helmet(f); breakaways(f, low);
  WHEELS.forEach((w, i) => wheel(f, low ? 14 : 26, WHEEL + i, w.r, w.wide, Math.sign(w.at[0])));
  for (let i = 0; i < 4; i++) {
    const puff = (at: V3, r: V3) => f.egg(at, r, { c: "#fce8f2", k: FOAM, b: PUFF + i }, low ? 6 : 8, 5);
    puff([0, 0, 0], [0.3, 0.26, 0.3]); puff([0.2, 0.12, 0.05], [0.2, 0.18, 0.2]);
    if (!low) puff([-0.17, 0.05, -0.1], [0.19, 0.17, 0.19]);
  }
  const g = f.done();
  shadePanels(g);
  return g;
}

/** Bake shadows under the goggles and fairings into the toy material's light channel.
 * Each vertex stays in the local coordinates of the moving part that carries it. */
function shadePanels(g: BufferGeometry) {
  const pos = g.getAttribute("position"), normal = g.getAttribute("normal"), stuff = g.getAttribute("aStuff");
  const unit = (t: number) => Math.max(0, Math.min(1, t));
  for (let i = 0; i < pos.count; i++) {
    const part = stuff.getZ(i), material = stuff.getX(i);
    if (material === EYE || material === LAMP || material === FOAM) continue;
    const x = Math.abs(pos.getX(i)), y = pos.getY(i), z = pos.getZ(i);
    let light = 1;
    if (part === 0) {
      const goggles = unit((1.64 - z) / 0.476) * unit((1.28 - y) / 0.172) * unit((0.99 - x) / 0.3);
      light = 0.66 + 0.34 * unit((y - 0.48) / 0.639);
      light *= 1 - 0.45 * goggles * unit((z - 0.54) / 0.412);
      if (z < -0.25 && y > 0.82) light *= 0.78;
    } else if (part === EAR || part === EAR + 1) {
      light = 0.64 + 0.49 * unit(-z * 1.53);
    } else if (part === HELMET) {
      light = 0.54 + 0.59 * unit(y * 2.32);
    } else if (part === JAW) {
      light = 0.69 + 0.27 * unit((z - 1.12) / 0.67);
    } else if (part >= WHEEL && part < WING) {
      light = 0.59 + 0.41 * unit((x - 0.072) / 0.063);
    }
    stuff.setY(i, stuff.getY(i) * light);
    // A shallow crown gives the flat paint a moving reflection across the folds.
    if ((part === 0 || part === HELMET || part === JAW) && (material === FLAKE || material === PLASTIC)) {
      const nx = normal.getX(i), ny = normal.getY(i), nz = normal.getZ(i);
      const curve = Math.max(0, ny) * 0.19;
      normal.setXYZ(i, nx + pos.getX(i) * curve, ny, nz + curve * z);
    }
  }
}
