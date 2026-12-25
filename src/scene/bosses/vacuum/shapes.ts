/**
 * The chalk vacuum, as a drawing in space. Two meshes, made by code:
 *  - rub: closed round forms, filled with board color and rubbed with the side of a chalk, so that he covers what is behind him;
 *  - lines: ribbons of chalk that always turn their flat side to the eye. The outline of a form is found again for each view in the shader, so he looks drawn from every side.
 * Everything hangs on bones. Front +z, the ground is y 0, meters.
 */
import { BufferAttribute, BufferGeometry, CatmullRomCurve3, Vector3 } from "three";

export const BONE = { bag: 0, top: 1, low: 2, throat: 3, eyeL: 4, eyeR: 5, browL: 6, browR: 7, nose: 8, wheelL: 9, wheelR: 10, collar: 11, tongue: 12, plug: 13, socket: 14, body: 15, nozzle: 16 } as const;
export const BONES = 17;
/** What a form is rubbed with. */
export const STUFF = { bag: 0, jaw: 1, wheel: 2, eye: 3, dark: 4, pink: 5, pale: 6 } as const;
export const INK = { white: 0, blue: 1, pink: 2, gray: 3, gold: 4 } as const;
/** How a ribbon finds its place: outline of a form, a line that is fixed to a bone, a pipe with two edges, a ribbed pipe, the cord, a streak of the suction, the line on the floor, a puff of dust. */
export const LINE = { outline: 0, fixed: 1, pipe: 2, ribs: 3, cord: 4, suck: 5, trail: 6, puff: 7 } as const;
/** Points of the cord, of the line on the floor, and of the hose. */
export const CORD = 64, TRAIL = 24, HOSE = 5;
/** Boxiness of each form: 2 is an egg, more is boxier. */
const POWER: Partial<Record<number, number>> = { [BONE.bag]: 2.35, [BONE.top]: 3.4, [BONE.low]: 3.2, [BONE.wheelL]: 2.6, [BONE.wheelR]: 2.6, [BONE.plug]: 3.4, [BONE.socket]: 4, [BONE.throat]: 2.8, [BONE.nozzle]: 4 };
export const powerOf = (bone: number) => POWER[bone] ?? 2;

export function rubShape(low: boolean): BufferGeometry {
  const p: number[] = [], part: number[] = [], index: number[] = [], B = BONE, S = STUFF;
  const form = (bone: number, stuff: number, cols: number, rows: number) => {
    const c = Math.round(cols * (low ? 1 : 1.6)), r = Math.round(rows * (low ? 1 : 1.6)), first = p.length / 3;
    for (let j = 0; j <= r; j++) for (let i = 0; i <= c; i++) { const a = (i / c) * Math.PI * 2, b = (j / r - 0.5) * Math.PI; p.push(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)); part.push(bone, stuff, powerOf(bone)); }
    for (let j = 0; j < r; j++) for (let i = 0; i < c; i++) { const a = first + j * (c + 1) + i, b = a + 1, d = a + c + 1; if (j) index.push(a, b, d + 1); if (j < r - 1) index.push(a, d + 1, d); }
  };
  form(B.bag, S.bag, 22, 14); form(B.top, S.jaw, 24, 10); form(B.low, S.jaw, 20, 8); form(B.throat, S.dark, 12, 6); form(B.eyeL, S.eye, 14, 10); form(B.eyeR, S.eye, 14, 10); form(B.nose, S.pink, 10, 6);
  form(B.wheelL, S.wheel, 14, 6); form(B.wheelR, S.wheel, 14, 6); form(B.collar, S.pale, 12, 6); form(B.tongue, S.pink, 10, 6); form(B.plug, S.pale, 10, 6); form(B.socket, S.pale, 10, 6); form(B.nozzle, S.jaw, 14, 8);
  const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(p), 3)); g.setAttribute("aPart", new BufferAttribute(new Float32Array(part), 3)); g.setIndex(index); return g;
}

/** Ribbons of `steps` pieces. aB: direction of the line. aS: bone, kind, place along it, side. aW: width, seed, boxiness, ink. */
class Ribbons {
  a: number[] = []; b: number[] = []; s: number[] = []; w: number[] = []; index: number[] = []; private seed = 0;
  add(bone: number, kind: number, steps: number, width: number, ink: number, power: number, at: (u: number) => [Vector3, Vector3]): void {
    const first = this.a.length / 3, seed = (this.seed = (this.seed + 0.6180339) % 1);
    for (let i = 0; i <= steps; i++) {
      const u = i / steps, [a, b] = at(u);
      for (const side of [-1, 1]) { this.a.push(a.x, a.y, a.z); this.b.push(b.x, b.y, b.z); this.s.push(bone, kind, u, side); this.w.push(width, seed, power, ink); }
      if (i < steps) { const k = first + i * 2; this.index.push(k, k + 1, k + 3, k, k + 3, k + 2); }
    }
  }
  /** The outline: three strokes that overshoot each other a little, and one thin quick one beside them. */
  outline(bone: number, width: number, ink: number, steps: number, quick = true): void {
    const third = (Math.PI * 2) / 3;
    for (let i = 0; i < 3; i++) { const from = 0.5 + i * third + (bone % 5) * 0.3, turn = third + 0.32; this.add(bone, LINE.outline, Math.ceil(steps / 3) + 1, width, ink, powerOf(bone), (u) => [new Vector3(from + turn * u, 0.012 * (i - 1), 0), new Vector3()]); }
    if (quick) this.add(bone, LINE.outline, Math.round(steps * 0.7), width * 0.42, ink, powerOf(bone), (u) => [new Vector3(2.2 + bone + 4.6 * u, 0.045 + 0.05 * u, 0), new Vector3()]);
  }
  curve(bone: number, kind: number, steps: number, width: number, ink: number, points: [number, number, number][], closed = false): void {
    const c = new CatmullRomCurve3(points.map((p) => new Vector3(...p)), closed), size = c.getLength(); this.add(bone, kind, steps, width, ink, 0, (u) => [c.getPoint(u), c.getTangent(u).multiplyScalar(size)]);
  }
  geometry(): BufferGeometry { const g = new BufferGeometry(), put = (n: string, l: number[], k: number) => g.setAttribute(n, new BufferAttribute(new Float32Array(l), k)); put("position", this.a, 3); put("aB", this.b, 3); put("aS", this.s, 4); put("aW", this.w, 4); g.setIndex(this.index); return g; }
}

/** The line on the floor: a broad stroke, and a thin one beside it. */
function trail(r: Ribbons, steps: number): void { for (let i = 0; i < 2; i++) r.add(BONE.body, LINE.trail, steps, i ? 0.15 : 0.4, INK.gold, 0, (u) => [new Vector3(u, i, 0), new Vector3()]); }
/** Only that line, for the waves, while he is not there. */
export function floorShape(low: boolean): BufferGeometry { const r = new Ribbons(); trail(r, low ? 46 : 78); return r.geometry(); }

export function lineShape(low: boolean): BufferGeometry {
  const r = new Ribbons(), B = BONE, K = LINE, I = INK, n = (k: number) => Math.round(k * (low ? 1 : 1.7));
  // The handle rises behind the bag and ends in a loop. The ribbed hose is his arm, and the nozzle is its hand.
  r.curve(B.body, K.pipe, n(12), 0.24, I.white, [[0, 0.75, -0.35], [0, 1.5, -1.05], [0, 2.7, -1.25], [0, 3.55, -1.25]]);
  r.curve(B.body, K.pipe, n(20), 0.21, I.white, [[0, 3.42, -1.25], [-0.5, 3.6, -1.24], [-0.56, 4.05, -1.2], [0, 4.22, -1.18], [0.56, 4.05, -1.2], [0.5, 3.6, -1.24]], true);
  r.add(B.body, K.ribs, n(26), 0.4, I.white, 0, (u) => [new Vector3(u, 0, 0), new Vector3()]); r.outline(B.nozzle, 0.12, I.white, n(28), false);
  // Seams of the bag, from its neck to its top.
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2, w = powerOf(B.bag); r.curve(B.bag, K.fixed, n(9), 0.075, I.white, [-1.35, -0.8, -0.25, 0.3, 0.85, 1.3].map((v): [number, number, number] => { const q = [Math.sin(a) * Math.cos(v), Math.sin(v), Math.cos(a) * Math.cos(v)].map((x) => Math.sign(x) * Math.abs(x) ** (2 / w)); return [q[0], q[1], q[2]]; })); }
  // Outlines, the near and important ones thick.
  r.outline(B.bag, 0.15, I.white, n(34)); r.outline(B.top, 0.14, I.white, n(38)); r.outline(B.low, 0.11, I.white, n(28), false); r.outline(B.eyeL, 0.1, I.white, n(22), false); r.outline(B.eyeR, 0.1, I.white, n(22), false); r.outline(B.nose, 0.07, I.pink, n(12), false);
  r.outline(B.wheelL, 0.1, I.white, n(18)); r.outline(B.wheelR, 0.1, I.white, n(18)); r.outline(B.collar, 0.08, I.white, n(14), false); r.outline(B.tongue, 0.07, I.pink, n(12), false); r.outline(B.plug, 0.08, I.white, n(14), false); r.outline(B.socket, 0.09, I.white, n(16), false);
  // Brows: one fat stroke each.
  for (const b of [B.browL, B.browR]) r.curve(b, K.fixed, n(6), 0.19, I.white, [[-0.36, -0.05, 0], [0, 0.09, 0.05], [0.36, -0.03, 0]]);
  // The brush below the upper jaw is his moustache. In units of the jaw.
  for (let i = 0; i < 15; i++) { const x = (i / 14) * 2 - 1, z = (1 - Math.abs(x * 0.9) ** 3.4) ** (1 / 3.4), lean = x * 0.05 + (((i * 7) % 5) - 2) * 0.012; r.curve(B.top, K.fixed, 2, 0.095, i % 5 === 2 ? I.pink : I.white, [[x * 0.9, -0.55, z], [x * 0.9 + lean, -1.05, z + 0.05], [x * 0.92 + lean * 2, -1.62 - ((i * 3) % 4) * 0.07, z + 0.07]]); }
  // Spokes, prongs of the plug, two holes of the socket.
  for (const b of [B.wheelL, B.wheelR]) for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI, side = b === B.wheelL ? -1.08 : 1.08; r.curve(b, K.fixed, 2, 0.07, I.white, [[side, Math.sin(a) * 0.62, Math.cos(a) * 0.62], [side, 0, 0], [side, -Math.sin(a) * 0.62, -Math.cos(a) * 0.62]]); }
  for (const s of [-0.45, 0.45]) { r.curve(B.plug, K.fixed, 2, 0.08, I.white, [[s, 0, 0.9], [s, 0, 1.4], [s, 0, 1.9]]); r.curve(B.socket, K.fixed, 2, 0.12, I.gray, [[s * 0.8, 0.28, 1.04], [s * 0.8, 0, 1.05], [s * 0.8, -0.28, 1.04]]); }
  // The cord, the wind that he breathes in, and the line on the floor that he follows.
  r.add(B.body, K.cord, low ? 128 : 224, 0.2, I.white, 0, (u) => [new Vector3(u, 0, 0), new Vector3()]);
  for (let i = 0; i < 60; i++) r.add(B.body, K.suck, n(7), 0.07 + (0.05 * ((i * 5) % 4)) / 3, i % 4 === 1 ? I.blue : i % 7 === 3 ? I.pink : I.white, 0, (u) => [new Vector3(u, i / 60, ((i * 23) % 60) / 60), new Vector3()]);
  trail(r, n(46));
  for (let i = 0; i < 18; i++) r.add(B.body, K.puff, n(3), 0.13 + 0.05 * (i % 3), i % 4 === 1 ? I.blue : I.white, 0, (u) => [new Vector3(u, i / 18, ((i * 7) % 18) / 18), new Vector3()]);
  return r.geometry();
}
