/** The Swing King as a hero, in meters: a small monkey of rope. Head and belly are wound like a coil, his ears are small tires, his face is painted wood. The crown stays, and the cape is new. */
import type { Model } from "../../cast/pack.ts";
import { type How, type Maker, model, type P3, skeleton, smooth } from "../shared/maker.ts";

/** Kinds for look.ts. The strands of a rope run around the middle of the body, of an arm or of a leg. */
export const STUFF = { plain: 0, paint: 1, rubber: 2, coil: 3, arm: 4, leg: 5, tail: 6, metal: 7, cloth: 8, maple: 9, shell: 10 };
export const ARM = [0.31, 0.62, 0.23, 0.22] as const, LEG = [0.15, 0.3] as const;
const bones = skeleton({ belly: 0.32, head: [0, 0.68, 0], arm: ARM, leg: LEG, cape: [0.66, -0.2, 0.44], more: [["jaw", [0, 0.9, 0.2], "head"], ["hat", [0, 1.36, -0.02], "head"], ["tail1", [0, 0.34, -0.18], "body"], ["tail2", [0.2, 0.4, -0.5], "tail1"]] });
const bow = (v: number, e: number) => Math.sign(v) * Math.abs(v) ** e;
const cape = (u: number, v: number, up = 0): P3 => { const a = u * (1.2 - 0.22 * v), w = Math.cos(u * Math.PI * 3) * 0.03 * v; return [bow(Math.sin(a), 0.85) * (0.29 + 0.16 * v + w + up), 0.67 - 0.46 * v + 0.03 * u * u * v, -bow(Math.cos(a), 0.85) * (0.23 + 0.15 * v + w + up)]; };
const HEAD: P3 = [0, 1.03, 0], HALF: P3 = [0.41, 0.36, 0.38];
const behind = (x: number, y: number, up: number): P3 => { const s = Math.max(0.02, 1 - ((y - HEAD[1]) / HALF[1]) ** 2 - (x / HALF[0]) ** 2); return [x, y, HEAD[2] - Math.sqrt(s) * HALF[2] - up - 0.012]; };
type P2 = readonly [number, number];

export const swingerModel = (): Model => model("hero-swinger", bones, (m: Maker, fine: boolean) => {
  const n = (low: number, high: number) => (fine ? high : low), h = (slot: How["slot"], bone: string, kind: number, more: Partial<How> = {}): How => ({ slot, bone, kind, gloss: 0.2, ...more });
  /** Coils of rope on top of each other. `line`: how wide it is from the bottom (0) to the top (1). */
  const coils = (c: P3, y0: number, y1: number, wide: (k: number) => P2, turns: number, look: (i: number) => How) => { const fineness = n(3, 4), tall = (y1 - y0) / turns; for (let t = 0; t < turns; t++) m.sheet(Array.from({ length: fineness + 1 }, (_, j) => { const a = (j / fineness) * Math.PI, y = y0 + t * tall + (tall / 2) * (1 - Math.cos(a)), [rx, rz] = wide((y - y0) / (y1 - y0)), in_ = tall * 0.36 * (1 - Math.sin(a)); return Array.from({ length: n(13, 24) }, (_, i): P3 => { const q = (i / n(13, 24)) * Math.PI * 2; return [c[0] + Math.sin(q) * Math.max(0.004, rx - in_), y, c[2] + Math.cos(q) * Math.max(0.004, rz - in_)]; }); }), look(t), { round: true, out: [c[0], (y0 + y1) / 2, c[2]] }); };
  coils(HEAD, HEAD[1] - HALF[1], HEAD[1] + HALF[1], (k) => { const s = Math.sqrt(Math.max(0.0004, 1 - (2 * k - 1) ** 2)); return [HALF[0] * s * 1.03, HALF[2] * s * .87]; }, n(6, 8), (i) => h(i % 4 === 1 ? "third" : "main", "head", STUFF.coil));
  coils([0, 0, 0], 0.24, 0.7, (k) => { const s = Math.sin(0.5 + k * 2.1); return [0.27 * s + 0.02, 0.23 * s + 0.02]; }, n(4, 6), (i) => h(i === n(1, 2) ? "accent" : "main", "body", STUFF.coil));
  // The face: two round boards for the eyes, one for the mouth, and a jaw with a grin.
  const face = h("second", "head", STUFF.paint, { gloss: 0.4 }); for (const s of [1, -1]) { m.egg([s * 0.15, 1.13, 0.23], [0.2, 0.2, 0.155], face, n(9, 16), n(6, 10)); m.eye([s * 0.15, 1.13, 0.315], [0.135, 0.15, 0.115], "head", s * 0.12, n(12, 20)); }
  m.egg([0, 0.935, 0.25], [0.3, 0.115, 0.2], face, n(12, 20), n(6, 9)); m.egg([0, 0.835, 0.235], [0.265, 0.085, 0.18], h("second", "jaw", STUFF.paint, { gloss: 0.4 }), n(12, 20), n(5, 8)); m.egg([0, 0.88, 0.27], [0.235, 0.05, 0.16], h("mouth", "head", STUFF.plain), n(10, 18), n(4, 6)); m.egg([0, 0.865, 0.33], [0.1, 0.035, 0.1], h("tongue", "jaw", STUFF.plain, { gloss: 0.6 }), 9, 5);
  for (let i = 0; i < 4; i++) { const a = (i - 1.5) * 0.36; m.egg([Math.sin(a) * 0.225, 0.888, 0.262 + Math.cos(a) * 0.158], [0.042, 0.036, 0.02], h("white", "head", STUFF.plain, { gloss: 0.6 }), n(5, 8), n(3, 5), 3.4); } for (const s of [1, -1]) m.egg([s * 0.035, 1.0, 0.425], [0.016, 0.012, 0.012], h("third", "head", STUFF.plain), 5, 4);
  // Ears: two small tires.
  const ring = (c: P3, r: number, k: number, turn: number, side: number): P3[] => Array.from({ length: k }, (_, i) => { const a = (i / k) * Math.PI * 2, x = Math.cos(a) * r; return [c[0] + side * x * Math.cos(turn), c[1] + Math.sin(a) * r, c[2] - x * Math.sin(turn)]; });
  for (const s of [1, -1]) { const c: P3 = [s * 0.47, 1.12, -0.02]; m.tube(ring(c, 0.125, n(9, 18), 0.45, s), () => 0.062, h("dark", "head", STUFF.rubber), n(5, 8), true); m.egg([c[0] - s * 0.012, c[1], c[2] + 0.0], [.108,.11,.105], h("lining", "head", STUFF.shell), n(7, 12), 5); }
  // Each specimen retains its own UVs after the hat tips.
  function specimen(x:number,y:number,z:number,w:number,t:number,a:number, slot:How["slot"], bone="hat") {
    const points:P3[] = [[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[
      x+u*w*Math.cos(a)-v*t*Math.sin(a), y+u*w*Math.sin(a)+v*t*Math.cos(a),z]);
    for (const flip of [false,true]) m.soft(points,[[0,1,2,3]],h(slot,bone,STUFF.maple),{flip, uv:(_,i)=>[+(i===1||i===2),+(i>1)]});
  }
  for (const s of [-1,1]) {
    specimen(.34*s,1.26,-.075,.15,.195,-s*.88,"trim","head");
    specimen(.212*s,1.41,.036,.173,.19,-s*1.17,"trim");
    specimen(.13*s,1.48,.127,.16,.187,-s*.73,"skin");
    const helix:P3[] = Array.from({length:n(14,32)},(_,i)=>{
      const a = i*2*Math.PI/n(14,32), r=.21+.018*s*Math.cos(5*a);
      return [Math.sin(a)*r,1.359+s*.019*Math.sin(5*a),Math.cos(a)*r-.02];
    });
    m.tube(helix,()=>.026,h(s>0?"skin":"main","hat",STUFF.coil),n(4,6),true);
  }
  specimen(0,1.49,.19,.19,.20,.03,"trim");
  m.egg([0,1.38,.22],[.075,.07,.064],h("lining","hat",STUFF.shell),n(7,12),n(5,8));
  for(const s of [-1,1]) m.egg([s*.225,.983,.352],[.049,.025,.022],h("trim","head",STUFF.paint),n(6,9),4);
  // The star, long arms, short legs, boots of rubber.
  m.egg([0, 0.5, 0.17], [0.15, 0.15, 0.08], h("second", "body", STUFF.paint), n(9, 14), n(5, 8)); m.star(0.115, h("skin", "body", STUFF.plain, { gloss: 0.6 }), (x, y, up) => [x, 0.5 + y, 0.25 - 1.5 * (x * x + y * y) + up]);
  for (const s of [1, -1]) {
    const N = s > 0 ? "L" : "R", [ax, ay, up, down] = ARM, steps = n(5, 10); m.tube(Array.from({ length: steps + 1 }, (_, i): P3 => { const q = i / steps; return [s * (ax - 0.09 * (1 - smooth(0, 0.25, q)) + 0.018 * q), ay - (up + down) * q, 0]; }), () => 0.058, h("main", `arm${N}`, STUFF.arm, { to: `fore${N}`, weight: (p) => smooth(ay - up + 0.05, ay - up - 0.05, p[1]) }), n(6, 10));
    const wrist: P3 = [s * (ax + 0.018), ay - up - down, 0]; m.tube(Array.from({ length: n(7, 12) }, (_, i): P3 => { const a = (i / n(7, 12)) * Math.PI * 2; return [wrist[0] + Math.cos(a) * 0.055, wrist[1], Math.sin(a) * 0.055]; }), () => 0.03, h("accent", `hand${N}`, STUFF.coil), 5, true); m.egg([wrist[0], wrist[1] - 0.085, 0.01], [0.082, 0.09, 0.072], h("second", `hand${N}`, STUFF.paint), n(8, 14), n(5, 8)); m.egg([wrist[0] - s * 0.065, wrist[1] - 0.06, 0.05], [0.032, 0.05, 0.032], h("second", `hand${N}`, STUFF.paint), n(5, 8), n(4, 6));
    const x = s * LEG[0]; m.tube([[x, 0.32, 0], [x, 0.2, 0], [x, 0.09, 0]], () => 0.068, h("main", `leg${N}`, STUFF.leg, { to: `foot${N}`, weight: (p) => smooth(0.17, 0.1, p[1]) }), n(6, 10)); m.egg([x, 0.075, 0.045], [0.105, 0.08, 0.16], h("dark", `foot${N}`, STUFF.rubber), n(9, 14), n(5, 8)); m.egg([x, 0.025, 0.045], [0.115, 0.03, 0.172], h("white", `foot${N}`, STUFF.rubber), n(9, 14), 4);
  }
  const tail = (q: number): P3 => { const a = q * 4.6; return [0.5 * smooth(0, 0.7, q) + Math.sin(a) * 0.1 * q, 0.34 + 0.42 * q ** 1.4 + Math.cos(a) * 0.05 * q, -0.17 - 0.32 * Math.sin(q * 1.9)]; }; m.tube(Array.from({ length: n(8, 15) }, (_, i) => tail(i / n(7, 14))), (q) => 0.05 * (1 - q * 0.3), h("main", "tail1", STUFF.tail, { to: "tail2", weight: (p) => smooth(0.05, 0.3, p[0]) }), n(5, 8)); m.egg(tail(1), [0.055, 0.065, 0.055], h("lining", "tail2", STUFF.shell), 7, 5);
  // Cape with the star of the team.
  const cloth: Partial<How> = { to: "cape2", weight: (p) => smooth(0.58, 0.32, p[1]), group: "cape", gloss: 0.1 }, rows = (from: number, to: number, many: number, up: number) => Array.from({ length: many + 1 }, (_, j) => Array.from({ length: n(9, 17) }, (_, i) => cape((i / n(8, 16)) * 2 - 1, from + ((to - from) * j) / many, up)));
  m.sheet(rows(0, 0.88, n(3, 6), 0.006), h("cape", "cape1", STUFF.cloth, cloth), { out: [0, 0.45, 0] }); m.sheet(rows(0.88, 1, 1, 0.006), h("skin", "cape1", STUFF.cloth, cloth), { out: [0, 0.45, 0] }); m.sheet(rows(0, 1, n(3, 5), -0.006), h("cape", "cape1", STUFF.cloth, cloth), { out: [0, 0.45, 0], flip: true });
  m.star(0.125, h("skin", "cape2", STUFF.plain, { group: "cape", gloss: 0.5 }), (x, y, up) => { const v = 0.45 - y / 0.46; return cape(Math.asin(Math.max(-1, Math.min(1, bow(x / (0.29 + 0.16 * v), 1 / 0.85)))) / (1.2 - 0.22 * v), v, 0.02 + up); });
  // Bad days: a mask over the eyes and around his head, and the crack on its back.
  const band = Array.from({ length: n(16, 28) }, (_, i) => (i / n(16, 28)) * Math.PI * 2), round = (y: number) => Math.sqrt(1 - ((y - HEAD[1]) / HALF[1]) ** 2); m.sheet([[1.03, 1.0], [1.03, 1.05], [1.12, 1.07], [1.22, 1.05], [1.22, 1.0]].map(([y, out]) => band.map((a): P3 => { const front = smooth(0.2, 0.9, Math.cos(a)); return [Math.sin(a) * HALF[0] * round(y) * out, y, Math.cos(a) * HALF[2] * round(y) * out + front * 0.035]; })), h("dark", "head", STUFF.cloth, { group: "mask" }), { round: true, out: HEAD });
  m.crack([[0.03, 1.3], [-0.1, 1.21], [0.09, 1.12], [-0.09, 1.0], [0.08, 0.92], [-0.02, 0.8]], "head", behind, 0.042, 0.042);
});
