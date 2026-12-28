/**
 * The Swing King: a monkey that somebody has tied out of ropes and old tires. Head and belly are wound like a coil, his ears are small tires, his face is a board of painted wood with a grin that is far too wide.
 * Everything that moves has its own number. The front is +z, he sits on y 0, and he is 2.9 m high with his crown. The hero of the same name wears the same things.
 */
import { conker, maple } from "../../worlds/playground/maple.ts";
import { type BufferGeometry } from "three";
import type { V3 } from "../../../contract.ts";
import { Forge, spot, type Style } from "../../worlds/racetrack/forge.ts";
import { CREAM, TWINE, YELLOW, tireOf } from "../../worlds/playground/things.ts";
import { EYE, FRAY, GLOW, PAINT, ROPE, RUBBER } from "../../worlds/playground/yard.ts";

export const BODY = 0, HEAD = 1, CROWN = 2, BOW = 3, PUPIL = 4, LID = 6, BROW = 8, MOUTH = 10, /** Upper and lower half of the arms, then the hands. */ ARM = 11, FORE = 13, HAND = 15, LEG = 17, SHIN = 19, FOOT = 21, TAIL = 23, WRAP = 24, GRIN = 25, PARTS = 26;
export const NECK: V3 = [0, 1.22, 0.26], SHOULDER: V3 = [0.46, 0.98, 0.24], HIP: V3 = [0.3, 0.18, 0.34], RUMP: V3 = [0, 0.16, -0.12];
/** In the head, seen from the neck. */
export const EYES: readonly V3[] = [[0.27, 0.80, 0.66], [-0.27, 0.80, 0.66]], EYE_R = 0.27, LIPS: V3 = [0, 0.34, 0.70], TOP: V3 = [0, 1.30, -0.04];
/** Half an arm, half a leg: the pieces are built 1 m long and pulled to this. */
export const REACH = { arm: 0.86, leg: 0.52 };
export const HAIR = "#b46227", DARK = "#4c1b17", FACE = "#ffda91";
type P2 = readonly [number, number];
/** Coils of a rope on top of each other: `line` says how wide it is at which height. */
export function coils(f: Forge, line: readonly P2[], turns: number, n: number, st: (i: number) => Style, fine = 4): void {
  const out: P2[] = [], own: number[] = [], wide = (y: number) => { for (let i = 1; i < line.length; i++) if (y <= line[i][1]) { const [r0, y0] = line[i - 1], [r1, y1] = line[i], k = (y - y0) / (y1 - y0 || 1), s = k * k * (3 - 2 * k); return r0 + (r1 - r0) * s; } return line[line.length - 1][0]; }, y0 = line[0][1], tall = line[line.length - 1][1] - y0, h = tall / turns;
  for (let t = 0; t < turns; t++) for (let k = t ? 1 : 0; k <= fine; k++) { const a = (k / fine) * Math.PI, y = y0 + t * h + (h / 2) * (1 - Math.cos(a)); out.push([Math.max(0.001, wide(y) - h * 0.42 * (1 - Math.sin(a))), y]); own.push(t); } f.lathe(out, n, (i) => st(own[i + 1]));
}
/** A golden plait around five pressed leaves, tied with a shiny chestnut.
 * The whole wreath tumbles free when he loses the first round. */
export function crownOf(f: Forge, b: number, r: number, n: number): void {
  const low = n <= 12;
  for (const s of [-1,1]) {
    maple(f,spot(s*.48,.19,-.06,s*.75,[.72,.79,1],-.2,-s*1.18),"#ae281d",b);
    maple(f,spot(s*.32,.34,.28,s*.42,[.68,.83,1],-.12,-s*.76),"#ffb716",b);
  }
  maple(f,spot(0,.36,.43,0,[.85,.88,1],-.17,.06),"#e33210",b);
  for (const s of [-1,1]) {
    f.place().tube(Array.from({length:n*2},(_,i):V3=>{
      const a = i*Math.PI/n, q = r+.045*Math.cos(6*a)*s;
      return [Math.sin(a)*q,.086+.046*s*Math.sin(6*a),Math.cos(a)*q];
    }),.057,5,{c:s>0?"#ffd83b":"#e18715", k:ROPE, m:.078,b},true);
  }
  conker(f,spot(0,.135,.504,.15,.143,.24),b,low); f.place();
}
export function buildSwinger(low: boolean): BufferGeometry {
  const f = new Forge(0, low), n = low ? 12 : 22, rope = (b: number, c = HAIR): Style => ({ c, k: ROPE, b, m: 0.11 }), side = low ? 5 : 8;
  // Belly and chest: coils, and two of them are painted.
  f.place(spot(0, 0, 0.24)); coils(f, [[0.40, 0], [0.62, 0.32], [0.58, 0.62], [0.44, 0.98], [0.26, 1.24]], low ? 5 : 7, n, (i) => rope(BODY, i === (low ? 3 : 4) ? "#00776d" : i === (low ? 1 : 2) ? "#e9cf9c" : HAIR), low ? 3 : 4); f.place();
  f.egg([0, 0.44, 0.68], [0.36, 0.38, 0.17], { c: FACE, k: PAINT, b: BODY }, low ? 10 : 14, low ? 6 : 9); f.egg([0, 0.34, 0.72], [0.045, 0.045, 0.02], { c: DARK, b: BODY }, 6, 4);
  // The head is a ball of rope, wound slantwise.
  f.place(spot(0, 0.62, -.077, 0, [1,1,.84], 0, 0.32)); const R = 0.76; coils(f, Array.from({ length: 11 }, (_, i): P2 => { const a = (i / 10 - 0.5) * Math.PI; return [Math.max(0.02, Math.cos(a) * R * 1.06), Math.sin(a) * R * 0.94]; }), low ? 6 : 9, n, (i) => rope(HEAD, i % 4 === 1 ? DARK : HAIR), low ? 3 : 4);
  // Tires threaded with amber string and glossy chestnuts in their centres.
  for (const s of [1,-1]) {
    f.place(spot(s*.9,.75,.025,Math.PI/2-s*.27));
    tireOf(f,[0,0,0],.39,.23,true,"#8d4420",HEAD,low?12:22);
    conker(f,spot(s*.9,.75,.08,s*.23,.232,.27),HEAD,low);
    maple(f,spot(s*.70,1.07,-.02,s*.15,[.63,.92,1],0,-s*.92),s>0?"#e36014":"#e8501d",HEAD);
    maple(f,spot(s*.71,.55,.14,s*.12,[.42,.64,1],0,-s*2.28),"#e19a1b",HEAD);
  }
  // The face: two round boards for the eyes, and the muzzle.
  f.place(); for (const s of [1, -1]) f.egg([s * 0.27, 0.80, 0.50], [0.39, 0.38, 0.22], { c: FACE, k: PAINT, b: HEAD }, low ? 10 : 16, low ? 7 : 10); f.egg([0, 0.70, 0.56], [0.22, 0.26, 0.20], { c: FACE, k: PAINT, b: HEAD }, 10, 7).egg([0, 0.36, 0.52], [0.62, 0.38, 0.34], { c: FACE, k: PAINT, b: HEAD }, low ? 12 : 20, low ? 8 : 12); for (const s of [1, -1]) f.egg([s * 0.075, 0.585, 0.80], [0.035, 0.026, 0.03], { c: DARK, b: HEAD }, 6, 4);
  // Frayed ends break the hairline even after the wreath tumbles off.
  for (const i of [-1,0,1]) {
    f.tube([[i*.10,1.19,.14],[i*.22,1.38,.25],[i*.28+.1,1.46,.38]], k=>.09*(1.-k*.7),5,{c:HAIR,k:FRAY,b:HEAD,m:.14});
  }
  for (const s of [-1,1]) {
    f.egg([s*.445,.467,.727],[.125,.067,.04],{c:"#ed682f",k:PAINT,b:HEAD},8,5);
    for(let j=0;j<3;j++) f.egg([s*(.39+.043*j),.48-.018*(j%2),.766-.009*j],[.014,.016,.012],{c:"#8b3018",b:HEAD},5,3);
  }
  for (const i of [0, 1]) {
    const [x, y, z] = EYES[i]; f.place().egg([x, y, z - 0.06], [EYE_R, EYE_R * 1.08, EYE_R * 0.72], { c: "#ffffff", k: EYE, b: HEAD }, low ? 10 : 16, low ? 7 : 10);
    // Pupil and lid turn around the middle of the eye.
    f.egg([0, 0, EYE_R * 0.70], [0.13, 0.145, 0.062], { c: "#301022", k: EYE, b: PUPIL + i }, 10, 6).egg([0.035, 0.045, EYE_R * 0.70 + 0.055], [0.041, 0.046, 0.023], { c: "#ffffff", k: GLOW, b: PUPIL + i }, 6, 4);
    const half = low ? 8 : 12; f.net(Array.from({ length: 5 }, (_, j) => { const p = (j / 4) * Math.PI * 0.52; return Array.from({ length: half }, (_, k): V3 => { const a = (k / half) * Math.PI * 2, r = EYE_R * 1.07; return [Math.sin(a) * Math.cos(p) * r, Math.sin(p) * r * 1.05, Math.cos(a) * Math.cos(p) * r * 0.76]; }); }), { c: "#d9ac6d", k: PAINT, b: LID + i }, true);
    f.tube([[-0.24, 0, 0], [-0.08, 0.05, 0.03], [0.1, 0.05, 0.03], [0.25, -0.01, 0]], (k) => 0.07 - 0.02 * Math.abs(k - 0.5), side, { c: DARK, k: FRAY, b: BROW + i, m: 0.16 });
    // Limbs: 1 m of rope along y. Then hand and foot, each a thick knot with fingers.
    f.place(); for (const b of [ARM, FORE]) f.tube([[0, 0, 0], [0, 0.5, 0], [0, 1, 0]], 0.125, side, rope(b + i)); for (const b of [LEG, SHIN]) f.tube([[0, 0, 0], [0, 0.5, 0], [0, 1, 0]], 0.14, side, rope(b + i)); f.egg([0, 0, 0], [0.16, 0.16, 0.16], rope(FORE + i), 8, 6).egg([0, 0, 0], [0.17, 0.17, 0.17], rope(SHIN + i), 8, 6);
    const s = i ? -1 : 1; f.egg([0, 0.05, 0], [0.19, 0.2, 0.15], { c: FACE, k: PAINT, b: HAND + i }, 10, 7); f.tube(Array.from({ length: 8 }, (_, k): V3 => { const a = (k / 8) * Math.PI * 2; return [Math.cos(a) * 0.15, -0.10, Math.sin(a) * 0.14]; }), 0.055, 5, rope(HAND + i, "#00776d"), true); for (let k = 0; k < 3; k++) f.tube([[(k - 1) * 0.11, 0.14, 0.03], [(k - 1) * 0.14, 0.28, 0.07], [(k - 1) * 0.13, 0.35, 0.15]], 0.062, 5, { c: FACE, k: PAINT, b: HAND + i }); f.tube([[-s * 0.13, 0.02, 0.05], [-s * 0.25, 0.08, 0.12]], 0.06, 5, { c: FACE, k: PAINT, b: HAND + i });
    f.egg([0, -0.02, 0.12], [0.18, 0.14, 0.30], { c: "#3a3b42", k: RUBBER, b: FOOT + i }, 10, 7).egg([0, -0.11, 0.13], [0.20, 0.06, 0.33], { c: CREAM, k: RUBBER, b: FOOT + i }, 10, 5).egg([0, 0.04, 0.33], [0.13, 0.09, 0.1], { c: YELLOW, k: PAINT, b: FOOT + i }, 8, 5);
  }
  // The mouth: a dark board that is pulled open, with block teeth above and a tongue. When it is shut there is only the grin.
  f.place().egg([0, -0.5, 0], [0.42, 0.5, 0.09], { c: "#4a1520", b: MOUTH }, low ? 12 : 18, 8).egg([0, -0.74, 0.035], [0.25, 0.22, 0.08], { c: "#e2647a", k: EYE, b: MOUTH }, 10, 6); for (let i = 0; i < 4; i++) f.brick([(i - 1.5) * 0.15, -0.15 - 0.05 * Math.abs(i - 1.5), 0.055], [0.135, 0.22, 0.08], 0.03, { c: "#fff6e2", k: PAINT, b: MOUTH });
  f.tube(Array.from({ length: 11 }, (_, i): V3 => { const a = -1.1 + i * 0.22; return [Math.sin(a) * 0.50, 0.16 - Math.cos(a) * 0.18 + (Math.abs(a) > 1 ? 0.03 : 0), 0.17 - Math.abs(a) * 0.14]; }), 0.026, 5, { c: DARK, b: GRIN });
  crownOf(f, CROWN, 0.42, low ? 12 : 20); f.place();
  // The second trophy is a leaf cravat pinned to the bib.
  for(const s of [-1,1]) {
    maple(f,spot(s*.28,-.01,.05,s*.16,[.60,.76,1],-.14,-1.45*s),"#07736f",BOW);
    maple(f,spot(s*.21,-.20,.03,0,[.36,.58,1],0,-2.35*s),"#ac3018",BOW);
  }
  conker(f,spot(0,0,.11,.12,.155,.35),BOW,low);
  conker(f,spot(0,.43,.70,0,[.375,.43,.267],.28),BODY,low);
  maple(f,spot(0,.42,.978,0,.44,.06,.1),"#ffb722",BODY);
  f.place();
  f.tube(Array.from({ length: low ? 9 : 15 }, (_, i): V3 => { const k = i / (low ? 8 : 14), a = k * 5.2; return [Math.sin(a) * 0.20 * k * 1.6, 0.1 + k * 0.72 + Math.cos(a) * 0.12 * k, -0.15 - Math.sin(k * 1.9) * 0.78]; }), (k) => 0.105 * (1 - k * 0.35), side, rope(TAIL)); f.egg([Math.sin(5.2) * 0.32, 0.88, -0.90], [0.13, 0.15, 0.13], { c: "#dba55c", k: FRAY, b: TAIL, m: 0.2 }, 8, 6);
  f.place(spot(0, 0.02, 0.24, 0, 1, 0.06)); coils(f, [[0.66, 0], [0.80, 0.35], [0.76, 0.7], [0.60, 1.05]], 5, low ? 14 : 24, () => rope(WRAP, TWINE), 3); f.place().tube([[0.55, 1.0, 0.5], [0.9, 1.15, 0.5], [0.8, 0.8, 0.75], [1.05, 0.62, 0.7]], 0.09, side, rope(WRAP, TWINE));

  return f.done();
}
