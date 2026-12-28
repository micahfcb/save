/**
 * Lacabaca as a hero, in meters: a small bus that stands on its hind wheels, with the head of a cow, one flower horn left on the roof, and a cape.
 * From behind he is the back of a bus: a window, two pink lamps, a turquoise belt, ears and a horn above it.
 */
import type { Model } from "../../cast/pack.ts";
import { type How, type Maker, model, type P3, skeleton, smooth } from "../shared/maker.ts";

/** Kinds for the paint in heroes/lacabaca.ts. */
export const STUFF = { plain: 0, cow: 1, solid: 2, border: 3 };
const ARM = [0.42, 0.74, 0.23, 0.22] as const, BUS = { y: 0.6, r: [0.37, 0.33, 0.29] as P3 }, SQUARE = 3.6;
const bones = skeleton({ belly: 0.42, head: [0, 0.88, 0], arm: ARM, leg: [0.2, 0.3], foot: 0.13, cape: [0.86, -0.3, 0.52], more: [["jaw", [0, 0.99, 0.16], "head"], ["earL", [0.3, 1.24, 0], "head"], ["earR", [-0.3, 1.24, 0], "head"], ["horn", [0, 1.38, -0.05], "head"]] });
const bow = (v: number, e: number) => Math.sign(v) * Math.abs(v) ** e;
/** The back of the bus and the back of the head, for what lies on them. */
const behind = (x: number, y: number, up: number): P3 => { const s = Math.max(0.02, 1 - Math.abs((y - BUS.y) / BUS.r[1]) ** SQUARE - Math.abs(x / BUS.r[0]) ** SQUARE); return [x, y, -(s ** (1 / SQUARE) * BUS.r[2] + up)]; };
const cape = (u: number, v: number, up = 0): P3 => { const a = u * (1.15 - 0.15 * v), w = Math.cos(u * Math.PI * 3) * 0.03 * v; return [bow(Math.sin(a), 0.75) * (0.34 + 0.12 * v + w + up), 0.86 - 0.52 * v + 0.04 * u * u * v + .021 * v * Math.cos(4*Math.PI*u), -bow(Math.cos(a), 0.75) * (0.325 + 0.13 * v + w + up)]; };

export const lacabacaModel = (): Model => model("hero-lacabaca", bones, (m: Maker, fine: boolean) => {
  const n = (low: number, high: number) => (fine ? high : low), h = (slot: How["slot"], bone: string, kind = STUFF.solid, more: Partial<How> = {}): How => ({ slot, bone, kind, gloss: 0.26, ...more });
  // The bus.
  m.egg([0, BUS.y, 0], BUS.r, h("main", "body", STUFF.cow), n(12, 28), n(6, 14), SQUARE); m.egg([0, 0.47, 0], [0.39, 0.06, 0.31], h("third", "body"), n(12, 28), n(3, 6), SQUARE); m.egg([0, 0.70, -0.265], [0.23, 0.11, 0.045], h("white", "body"), n(10, 16), n(4, 7), 4); m.egg([0, 0.70, -0.285], [0.2, 0.085, 0.045], h("lining", "body"), n(10, 16), n(4, 7), 4);
  for (const s of [1, -1]) { m.egg([s * 0.27, 0.36, -0.28], [0.05, 0.04, 0.03], h("accent", "body"), n(6, 10), n(3, 5)); m.egg([s * 0.22, 0.36, 0.28], [0.06, 0.06, 0.035], h("skin", "body"), n(7, 12), n(3, 6)); for (const z of [0.1, -0.11]) m.egg([s * 0.365, 0.70, z], [0.02, 0.09, 0.08], h("lining", "body"), n(6, 10), n(4, 6), 4); }
  m.tube([[0.3, 0.3, 0.26], [0, 0.285, 0.33], [-0.3, 0.3, 0.26]], () => 0.03, h("skin", "body"), n(5, 7)); m.tube([[0, 0.84, 0.2], [0, 0.78, 0.31]], () => 0.02, h("third", "body"), 5); m.egg([0, 0.74, 0.33], [0.06, 0.07, 0.05], h("skin", "body"), n(7, 12), n(4, 7), 2.6);
  // The head of a cow.
  m.egg([0, 1.15, 0.0], [0.35, 0.29, 0.27], h("main", "head", STUFF.cow), n(12, 26), n(6, 13), 2.4); m.egg([0, 1.05, 0.225], [0.28, 0.125, 0.17], h("accent", "head"), n(12, 24), n(6, 10), 2.5); for (const s of [1, -1]) m.egg([s * 0.1, 1.09, 0.375], [0.036, 0.046, 0.03], h("tongue", "head"), n(6, 10), n(3, 5));
  m.egg([0, 0.985, 0.2], [0.21, 0.05, 0.13], h("mouth", "head"), n(8, 14), n(2, 4), 2.6); m.egg([0, 0.935, 0.2], [0.23, 0.055, 0.15], h("accent", "jaw"), n(10, 20), n(4, 7), 2.5); for (const s of [1, -1]) m.egg([s * 0.045, 0.99, 0.32], [0.042, 0.038, 0.02], h("white", "jaw"), n(5, 8), n(3, 5), 3);
  for (const s of [1, -1]) {
    m.eye([s * 0.128, 1.265, 0.2], [0.125, 0.145, 0.085], "head", s * 0.12, n(10, 18)); const N = s > 0 ? "L" : "R", ear = (p: P3): P3 => [p[0], p[1] - 0.9 * (Math.abs(p[0]) - 0.3) ** 2, p[2]];
    m.egg([s * 0.45, 1.24, 0], [0.18, 0.075, 0.05], h("main", `ear${N}`, STUFF.cow), n(8, 14), n(5, 8), 2, ear); m.egg([s * 0.46, 1.238, 0.034], [0.12, 0.045, 0.028], h("accent", `ear${N}`), n(6, 12), n(3, 5), 2, ear);
    m.tube([[s * 0.2, 1.38, 0], [s * 0.3, 1.47, 0], [s * 0.33, 1.59, 0.02]], (k) => 0.06 * (1 - 0.7 * k), h("metal", "head"), n(6, 9));
    // Rosy cheeks and swinging diamond earrings match the big bus.
    m.egg([s*.55,1.151,.024],[.038,.056,.021],h("skin",`ear${N}`),4,3,1.24);
    m.egg([s*.55,1.151,.04],[.018,.031,.009],h("third",`ear${N}`),4,3,1.24);
    for(let i=0;i<5;i++) {
      const a=i*2*Math.PI/5;
      m.egg([s*(.265+.037*Math.sin(a)),1.158+.034*Math.cos(a),.201-.019*Math.sin(a)],
        [.026,.024,.016],h("cape","head"),n(4,5),n(2,3));
    }
    m.egg([s*.265,1.158,.217],[.023,.023,.014],h("skin","head"),6,4);
    // Legs of a cow, wheels of a bus: they turn when he runs.
    const wheel = (r: number, x0: number, x1: number, slot: How["slot"]) => m.sheet([[r * 0.02, x1], [r * 0.8, x1], [r, (x0 + x1) / 2], [r * 0.8, x0], [r * 0.02, x0]].map(([q, x]) => Array.from({ length: n(9, 16) }, (_, i): P3 => { const a = (i / n(9, 16)) * Math.PI * 2; return [s * x, 0.13 + Math.cos(a) * q, Math.sin(a) * q]; })), h(slot, `foot${N}`), { round: true, out: [s * (x0 + x1) / 2, 0.13, 0] });
    m.tube([[s * 0.2, 0.36, 0], [s * 0.21, 0.13, 0]], () => 0.075, h("main", `leg${N}`, STUFF.cow, { to: `foot${N}`, weight: (p) => smooth(0.22, 0.14, p[1]) }), n(6, 9)); wheel(0.13, 0.13, 0.29, "shoe"); m.egg([s * 0.285, 0.13, 0], [0.025, 0.07, 0.07], h("skin", `foot${N}`), n(6, 12), n(3, 6)); for (const q of [-0.045, 0.045]) m.egg([s * 0.305, 0.13 + q, 0], [0.012, 0.02, 0.02], h("tongue", `foot${N}`), 4, 3);
    // Arms hang straight down and end in hooves.
    const [ax, ay, up, down] = ARM, steps = n(6, 10); m.tube(Array.from({ length: steps + 1 }, (_, i): P3 => { const k = i / steps; return [s * (ax - 0.07 * (1 - smooth(0, 0.14, k)) + 0.018 * k), ay - (up + down) * k, 0]; }), (k) => 0.062 - 0.008 * k, h("main", `arm${N}`, STUFF.cow, { to: `fore${N}`, weight: (p) => smooth(ay - up + 0.05, ay - up - 0.05, p[1]) }), n(7, 10));
    m.egg([s * (ax + 0.018), ay - up - down - 0.045, 0], [0.082, 0.08, 0.078], h("shoe", `hand${N}`), n(8, 14), n(5, 8), 2.8);
  }
  // A little flower trumpet. The bell and its leaves swell with the beep.
  const turn = n(8,24);
  const ring = (y:number,r:number):P3[]=>Array.from({length:turn},(_,i)=>{
    const a=i/turn*Math.PI*2, flare = Math.max(0,(y-1.54)/.19);
    const q = r*(1+flare*.091*Math.cos(8*a));
    return [Math.sin(a)*q,y-.56*Math.cos(a)*q*flare,-.05+Math.cos(a)*q+.103*flare*flare];
  });
  m.sheet([[1.37,.059],[1.42,.043],[1.55,.036],[1.63,.074],[1.71,.15],[1.73,.16]].map(([y,r])=>ring(y,r)),
    h("third","horn"),{round:true,out:[0,1.55,-.06]});
  m.sheet([[1.73,.16],[1.736,.13],[1.69,.087],[1.621,.005]].map(([y,r])=>ring(y,r)),
    h("cape","horn"),{round:true,out:[0,1.84,.02],flip:true});
  m.tube(ring(1.722,.133),()=>.028,h("cape","horn"),n(3,5),true);
  for(let i=0;i<8;i++) m.egg(ring(1.73,.142)[i*turn/8],[.037,.023,.033],h("skin","horn"),n(4,5),n(2,4));
  for(const s of [-1,1]) m.tube([[0,1.456,-.05],[s*.103,1.498,-.059],[s*.19,1.575,-.05]],
    k=>.008+.046*Math.sin(k*Math.PI),h(s===1?"trim":"third","horn"),n(5,7));
  // The tail, short and to the side, so that the cape does not hide it.
  m.tube([[0.2, 0.42, -0.28], [0.34, 0.4, -0.4], [0.44, 0.52, -0.44]], () => 0.018, h("main", "body"), n(4, 6)); m.egg([0.46, 0.57, -0.44], [0.045, 0.07, 0.045], h("second", "body"), n(6, 10), n(4, 6));
  // Cape with the star of the team.
  const cloth: Partial<How> = { to: "cape2", weight: (p) => smooth(0.72, 0.42, p[1]), group: "cape", gloss: 0.17 }, rows = (up: number) => Array.from({ length: n(4, 6) }, (_, j) => Array.from({ length: n(9, 17) }, (_, i) => cape((i / n(8, 16)) * 2 - 1, j / n(3, 5), up)));
  m.sheet(rows(0.006), h("cape", "cape1", STUFF.border, cloth), { out: [0, 0.6, 0] }); m.sheet(rows(-0.006), h("cape", "cape1", STUFF.border, cloth), { out: [0, 0.6, 0], flip: true }); m.tube(Array.from({ length: n(9, 17) }, (_, i) => cape((i / n(8, 16)) * 2 - 1, 1, 0.004)), () => 0.016, h("skin", "cape2", STUFF.solid, { group: "cape" }), 4); m.tube(Array.from({ length: n(9, 17) }, (_, i) => cape((i / n(8, 16)) * 2.3 - 1.15, 0, 0.012)), () => 0.026, h("skin", "body", STUFF.solid), n(4, 6));
  m.star(0.13, h("skin", "cape2", STUFF.solid, { group: "cape" }), (x, y, up) => { const v = 0.5 - y / 0.52, a = Math.asin(bow(x / (0.34 + 0.12 * v), 1 / 0.75)); return cape(a / (1.15 - 0.15 * v), v, 0.02 + up); }); m.star(0.075, h("skin", "body"), (x, y, up) => [x, 0.6 + y, 0.295 + up]);
  // Bad days: a mask around his eyes, and the crack on the back of his head.
  const band = Array.from({ length: n(16, 28) }, (_, i) => (i / n(16, 28)) * Math.PI * 2); m.sheet([[1.14, 0.99], [1.15, 1.08], [1.26, 1.1], [1.36, 1.1], [1.37, 0.98]].map(([y, out]) => band.map((a): P3 => { const q = (1 - Math.abs((y - 1.15) / 0.29) ** 2.4) ** (1 / 2.4) * out; return [bow(Math.sin(a), 0.84) * 0.35 * q, y, bow(Math.cos(a), 0.84) * 0.27 * q]; })), h("dark", "head", STUFF.solid, { group: "mask" }), { round: true, out: [0, 1.25, 0] });
  m.crack([[0.05, 0.9], [-0.1, 0.8], [0.08, 0.75], [-0.09, 0.64], [0.08, 0.6], [-0.02, 0.5]], "body", (x, y, up) => { const p = behind(x, y, up); return [p[0], p[1], p[2] - 0.05]; }, 0.044, 0.04);
});
