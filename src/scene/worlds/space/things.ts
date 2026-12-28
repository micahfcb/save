/** Everything that stands in the hall: telescopes, globes of the sky, benches, sprung drums, the cups of the planets, a gallery of glass lenses, the star projector, and the great planets that go round the hall on arms of brass. */
import { BufferAttribute, Matrix4, type BufferGeometry } from "three";
import type { Solid, V3, WorldSpec } from "../../../contract.ts";
import { Sewing, dye, type P2, type Style } from "../felt/shape.ts";
import { SEATS, WALL } from "./light.ts";
import { BRASS, GLASS, GLOW, PAINT, CUT, VELVET, WOOD } from "./stuff.ts";

const GOLD = dye("#f3c069"), OLD = dye("#c98a45"), PLUM = dye("#211439"), WINE = dye("#391c58"), BLUE = dye("#131f61"), TEAL = dye("#1fa79f"), WALNUT = dye("#241437"), MINT = dye("#b8ffcf"), LAMP = dye("#ffc46a"), CREAM = dye("#efe2c4"), DARK = dye("#1b1330");
const of = (is: number, color: readonly number[], extra = 0): Style => ({ is, dye: color, extra });
const put = (x: number, y: number, z: number, turn = 0, lean = 0, roll = 0) => new Matrix4().makeRotationY(turn).multiply(new Matrix4().makeRotationX(lean)).multiply(new Matrix4().makeRotationZ(roll)).setPosition(x, y, z), of2 = (at: Matrix4, more: Matrix4) => at.clone().multiply(more);
const ball = (on: Sewing, r: number, sides: number, rows: number, style: Style, y = 0): Sewing => on.surface(sides, rows, (u, v) => { const a = u * Math.PI * 2, b = (v - 0.5) * Math.PI, c = Math.cos(b); return { p: [Math.sin(a) * c * r, y + Math.sin(b) * r, Math.cos(a) * c * r], m: [u * r * 6, v * r * 3] }; }, style, [0, y, 0]);
const hoop = (on: Sewing, r: number, thick: number, sides: number, style: Style, wide = 1): Sewing => on.surface(sides, 6, (u, v) => { const a = u * Math.PI * 2, b = v * Math.PI * 2, q = r + Math.cos(b) * thick; return { p: [Math.sin(a) * q, Math.sin(b) * thick * wide, Math.cos(a) * q], m: [a * r, b * thick] }; }, style, [0, 0, 0], true);
/** A soft star that hangs on a thread and glows. */
function glowStar(on: Sewing, r: number, style: Style): void { on.surface(20, 4, (u, v) => { const a = u * Math.PI * 2, k = r * (0.72 + 0.28 * Math.cos(a * 5)), b = (v - 0.5) * Math.PI; return { p: [Math.sin(a) * k * Math.cos(b), Math.cos(a) * k * Math.cos(b), Math.sin(b) * r * 0.24], m: [0, 0] }; }, style, [0, 0, 0]); }

export const drumsOf = (spec: WorldSpec): Solid[] => spec.solids.filter((s) => s.bouncy);
/** `round`: how many sides round things get, 1 is all of them. */
export function buildThings(spec: WorldSpec, round: number): BufferGeometry {
  const n = (k: number) => Math.max(5, Math.round(k * round)), on = new Sewing(), drums = drumsOf(spec); let k = 0;
  for (const s of spec.solids) {
    const [x, , z] = s.pos, at = put(x, 0, z, -s.turn); k++;
    if (s.look === "scope") {
      // Three legs of wood, a head of brass, and a long tube that looks up at the dome.
      for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2 + 0.5, foot: V3 = [Math.sin(a) * 1.2, 0, Math.cos(a) * 1.2]; on.place(at).tube([foot, [Math.sin(a) * 0.72, 1.05, Math.cos(a) * 0.72], [Math.sin(a) * 0.2, 2.2, Math.cos(a) * 0.2]], (q) => 0.13 - 0.03 * q, n(8), of(WOOD, WALNUT)); on.place(of2(at, put(...foot))); ball(on, 0.17, n(8), n(5), of(BRASS, GOLD), 0.12); }
      on.place(at).lathe([[0.02, 2.0], [0.3, 2.05], [0.34, 2.25], [0.2, 2.45], [0.24, 2.75], [0.02, 2.8]], n(14), of(BRASS, GOLD));
      const tube = of2(at, put(0, 3.0, 0, 0, -Math.PI / 2 + 0.62)); // Its axis is y here: it points forward and up.
      const line: P2[] = [[0.02, -1.62], [0.17, -1.6], [0.19, -1.3], [0.13, -1.26], [0.15, -0.9], [0.27, -0.86], [0.29, -0.76], [0.27, -0.66], [0.29, 0.5], [0.38, 0.54], [0.4, 0.66], [0.38, 0.76], [0.40, 1.62], [0.50, 1.66], [0.52, 1.82], [0.46, 1.86]];
      on.place(tube, false).lathe(line, n(18), (i) => (i === 7 || i === 11 ? of(VELVET, BLUE) : of(BRASS, i % 4 === 1 ? OLD : GOLD))).lathe([[0.45, 1.8], [0.3, 1.86], [0.02, 1.9]], n(16), of(GLASS, dye("#7fb6ff"))); on.place(of2(tube, put(0.36, -0.3, 0)), false).lathe([[0.02, -0.7], [0.08, -0.68], [0.07, 0.3], [0.11, 0.6], [0.02, 0.62]], n(8), of(BRASS, OLD));
    } else if (s.look === "globe") {
      // The sky as a ball of painted night in a frame of brass.
      on.place(at).lathe([[1.0, 0], [1.02, 0.1], [0.86, 0.18], [0.3, 0.3], [0.2, 0.5], [0.3, 0.62], [0.16, 0.7]], n(20), (i) => of(i < 2 ? WOOD : BRASS, i < 2 ? WALNUT : GOLD));
      on.place(of2(at, put(0, 1.72, 0, 0.6, 0, 0.41)), false); ball(on, 0.98, n(22), n(13), of(PAINT, CREAM, k % 2 ? 3 : 0)); hoop(on, 1.04, 0.045, n(30), of(BRASS, GOLD)); on.place(of2(at, put(0, 1.72, 0, 0.6, Math.PI / 2, 0)), false); hoop(on, 1.13, 0.075, n(32), of(BRASS, OLD), 0.7); on.place(of2(at, put(0, 1.72, 0, 0.3)), false); hoop(on, 1.32, 0.10, n(34), of(BRASS, GOLD), 0.4);
      for (const q of [0, 1, 2, 3]) { const a = q * Math.PI / 2 + 0.3; on.place(at).tube([[Math.sin(a) * 0.85, 0.12, Math.cos(a) * 0.85], [Math.sin(a) * 1.28, 0.8, Math.cos(a) * 1.28], [Math.sin(a) * 1.32, 1.68, Math.cos(a) * 1.32]], 0.075, n(6), of(BRASS, OLD)); }
    } else if (s.shape.kind === "box") {
      const { w, d } = s.shape; on.place(of2(at, put(0, 0.5, 0))).block(w, 0.55, d, 0.2, of(VELVET, PLUM)); on.place(of2(at, put(0, 0.86, 0))).block(w * 0.98, 0.34, d * 0.96, 0.15, of(VELVET, PLUM.map((c) => c * 1.25)));
      for (const a of [-1, 1]) { on.place(of2(at, put(a * w * 0.5, 0.86, 0, 0, Math.PI / 2))).lathe([[0.02, -d * 0.48], [0.24, -d * 0.47], [0.27, 0], [0.24, d * 0.47], [0.02, d * 0.48]], n(12), of(VELVET, WINE)); for (const b of [-1, 1]) on.place(of2(at, put(a * w * 0.42, 0, b * d * 0.36))).lathe([[0.07, 0], [0.12, 0.1], [0.06, 0.2], [0.1, 0.3]], n(8), of(BRASS, GOLD)); }
      for (let i = 0; i < 5; i++) { on.place(of2(at, put((i - 2) * w * 0.19, 1.03, 0))); ball(on, 0.055, 6, 4, of(BRASS, GOLD)); }
    } else {
      // Teal means bouncy, as in every world: a sprung cushion on a drum of brass.
      const r = s.shape.r, i = drums.indexOf(s) + 1, skin = of(VELVET, TEAL, i); on.place(at).lathe([[r * 0.86, 0], [r * 0.95, 0.06], [r * 0.95, 0.2], [r * 0.84, 0.26]], n(28), of(BRASS, GOLD)).lathe([[r * 0.84, 0.24], [r * 0.98, 0.5], [r * 0.84, 0.74], [r * 1.0, 1.0], [r * 0.86, 1.24], [r * 1.02, 1.44], [r * 0.95, 1.64], [r * 0.6, 1.76], [0, 1.8]], n(30), (q) => (q === 1 || q === 3 ? of(VELVET, TEAL.map((c) => c * 0.62), i) : skin)); on.place(of2(at, put(0, 1.80, 0))); glowTop(on, i);
    }
  }
  // A crown of cut glass raises each planet on a foot of brass.
  for (const p of spec.props) {
    on.place(put(p.pos[0], 0, p.pos[2])).lathe(
      [[.58,0],[.57,.07],[.45,.13],[.15,.16],[.10,.27],[.16,.41],[.43,.49],[.50,.57],[.46,.57],[.02,.40]],
      n(20), (i) => i === 1 || i === 4 || i === 6 ? of(CUT, dye("#70eaff")) : of(BRASS,GOLD));
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI/4;
      on.place(put(p.pos[0]+.45*Math.sin(a),.53,p.pos[2]+.45*Math.cos(a),a),false);
      on.lathe([[.13,0],[.07,.10],[.01,.18]],5,of(BRASS,GOLD));
    }
  }
  return on.done();
}
/** A star of thread on the drum. */
function glowTop(on: Sewing, i: number): void { on.surface(20, 1, (u, v) => { const a = u * Math.PI * 2, k = (0.42 + 0.2 * Math.cos(a * 5)) * v; return { p: [Math.sin(a) * k, 0.03 - v * 0.035, Math.cos(a) * k], m: [a, v] }; }, of(VELVET, dye("#ffe9a8"), i), [0, -1, 0]); }

/**
 * A crown of eighteen doublets. The blue-green bows have a rhomboid
 * cross-section: the three faces looking into the room reflect the dome,
 * catch the light from the horizon, then go dark in a single wide band.
 */
function lensGallery(on: Sewing, low: boolean) {
  const count = 18, half = Math.PI/count, span = WALL * Math.sin(half);
  const base = WALL * Math.cos(half);
  const tones = ["#1753b8","#8234e8","#0a9b9b","#c72c74","#2c58c9","#1dbba9"].map(dye);
  const brass = of(BRASS,GOLD), pale = of(BRASS,dye("#ffe8b4")), lamp = of(GLOW,dye("#91deff").map(c=>c*.38));
  const n = low ? 14 : 28;
  on.place(put(0,0,0),false).lathe([[WALL,0],[WALL,1.7],[WALL-.35,1.96],[WALL-.30,2.04],[WALL,2.16]],90,
    (i)=>i===0 ? of(WOOD,WALNUT) : i===2 ? lamp : brass);
  for (let i = 0; i<count; i++) {
    const a = i*half*2;
    const at = put(Math.sin(a)*base,0,Math.cos(a)*base,a+Math.PI);
    const post = of2(at,put(span,0,0));
    const glass = of(CUT,tones[i%tones.length],1);
    const h = i%2 ? 10.1 : 8.6;
    // Broad section on the inside of each arch, set between brass fillets.
    const rim = (t:number, dr:number, z:number): V3 => {
      const b = Math.PI * t;
      return [(span + dr)*Math.cos(b), 2.09+(h-2+dr)*Math.sin(b), z];
    };
    on.place(at,false);
    const section = [[-.73,.0],[-.54,.35],[-.27,.47],[-.06,.20],[.025,.0]];
    for (let j=0;j<4;j++) {
      const [x,y]=section[j], [dx,dy]=section[j+1];
      on.surface(n,1,(u,v)=>({p:rim(u,x+(dx-x)*v,y+(dy-y)*v),m:[u*16,v]}),glass,[0,0,0],true);
    }
    for (const [w,z,thick] of [[-.73,.01,.082],[-.27,.47,.043],[.025,0,.11]]) {
      on.tube(Array.from({length:n+1},(_,j)=>rim(j/n,w,z)),thick,5,brass);
    }
    // The finial is cut from one hexagonal rod and clamped by collars.
    on.place(post,false);
    on.lathe([[.64,1.84],[.82,2.18],[.56,2.54],[.33,2.72],[.38,4.18],[.48,4.36],[.24,4.55]],8,
      (j)=> j===1 || j===3 ? glass : brass);
    on.lathe([[.12,4.06],[.84,5.36],[.68,6.72],[.01,9.52]],6,of(CUT,tones[(i+2)%tones.length],2));
    on.place(of2(post,put(0,5.36,0)),false);
    hoop(on,.84,.058,12,pale);
    // Suspended magnifiers alternate with clear bays for the orrery.
    if (i%2 === 1) {
      const top = h-.29;
      on.place(at,false).tube([[0,top,.47],[0,top-1.27,.47]],.05,5,pale);
      on.place(of2(at,put(0,top-2.33,.47,0,Math.PI*.5)),false);
      hoop(on,1.12,.093,low ? 18 : 32,brass);
      hoop(on,.98,.027,low ? 18 : 32,lamp);
      on.lathe([[1.05,0],[.92,.18],[.62,.32],[.25,.41],[.001,.43]],low ? 18 : 32,of(GLASS,tones[(i+1)%tones.length]));
      on.place(of2(at,put(0,top-2.33,.96)),false);
      glowStar(on,.63,pale);
    }
  }
}

export function buildRoom(round: number): BufferGeometry {
  const n = (k: number) => Math.max(5, Math.round(k * round)), on = new Sewing(), low = round < 0.8; let seed = 7; const roll = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  // A rail of brass around the carpet, on short posts with lamps.
  on.place(put(0, 0.62, 0), false); hoop(on, 22.75, 0.09, low ? 80 : 120, of(BRASS, GOLD)); for (let i = 0; i < 40; i++) { const a = (i + 0.5) / 40 * Math.PI * 2; if (Math.abs(a - Math.PI) < 0.24) continue; on.place(put(Math.sin(a) * 22.75, 0, Math.cos(a) * 22.75)).lathe([[0.15, 0], [0.16, 0.05], [0.06, 0.1], [0.06, 0.56], [0.13, 0.62], [0.06, 0.74]], 6, of(BRASS, OLD)); if (i % 2) { on.place(put(Math.sin(a) * 22.75, 0.86, Math.cos(a) * 22.75), false); ball(on, 0.15, n(8), n(5), of(GLOW, LAMP, (i % 5) * 0.3)); } }
  // A single low row of seats on the step inside the lens gallery.
  for (const [r, up, many] of [[SEATS + 0.75, 0.25, 64]] as const) {
    on.place(put(0, 0, 0), false).surface(96, 2, (u, v) => { const a = u * Math.PI * 2, q = v < 0.5 ? r - 1.12 : r + 1.4; return { p: [Math.sin(a) * q, v < 0.25 ? 0 : up, Math.cos(a) * q], m: [a * r, v] }; }, of(WOOD, WALNUT.map((c) => c * 0.7)), [0, -9, 0]);
    for (let i = 0; i < many; i++) {
      const a = (i + 0.5) / many * Math.PI * 2; if (Math.abs(a - Math.PI) < 0.21) continue; const at = put(Math.sin(a) * r, up, Math.cos(a) * r, a + Math.PI), color = i % 9 === 4 ? BLUE : i % 2 ? WINE : PLUM, soft = of(VELVET, color.map((c) => c * (0.88 + roll() * 0.28)));
      const back = of2(at, put(0, 1.02, -0.42, 0, -0.14));
      on.place(back, false).surface(low ? 6 : 10, low ? 4 : 7, (u, v) => { const b = (u - 0.5) * Math.PI, c = (v - 0.5) * 2, e = Math.sign(Math.sin(b)) * Math.abs(Math.sin(b)) ** 0.55, w = 0.74 * (1 - 0.10 * Math.max(0, c)), h = Math.sign(c) * Math.abs(c) ** 0.75; return { p: [e * w, h * 0.88, Math.cos(b) ** 0.55 * 0.27 * Math.max(0, 1 - Math.abs(c) ** 5) ** 0.5], m: [e * w, h] }; }, soft, [0, 0, -0.4]);
      // On weak devices a seat is only what one sees of it from the carpet: a bent cushion and a bent arm.
      if (low) {
        const bend = [[0.59, -0.32], [0.59, 0.44], [0.50, 0.58], [0.25, 0.60]], over = [[-0.085, 0.5], [-0.085, 0.72], [0.085, 0.72], [0.085, 0.5]];
        const on1 = (line: number[][], k: number) => { const i = Math.max(0, Math.min(2, Math.floor(k * 3))), f = k * 3 - i; return [0, 1].map((q) => line[i][q] + (line[i + 1][q] - line[i][q]) * f); };
        on.place(at, false).surface(1, 3, (u, v) => { const [y, z] = on1(bend, v); return { p: [(u - 0.5) * 1.36, y, z], m: [u, v] }; }, soft, [0, 0, -0.3]).surface(3, 1, (u, v) => { const [x, y] = on1(over, u); return { p: [0.86 + x, y, -0.44 + v * 0.98], m: [u, v] }; }, of(WOOD, WALNUT), [0.86, 0, 0]);
        continue;
      }
      on.place(of2(at, put(0, 0.42, 0.14)), false).block(1.36, 0.34, 0.92, 0.13, soft); for (const q of [1]) { on.place(of2(at, put(q * 0.86, 0.66, 0.05)), false).block(0.17, 0.13, 0.98, 0.05, of(WOOD, WALNUT)); if (!low) { on.place(of2(at, put(q * 0.86, 0.34, 0.1)), false).block(0.12, 0.6, 0.5, 0.04, of(BRASS, OLD)); on.place(of2(at, put(q * 0.86, 0.66, 0.55)), false); ball(on, 0.1, 6, 4, of(BRASS, GOLD)); } }
    }
  }
  lensGallery(on, low);
  // The star projector: two balls full of lenses on a waist of brass struts, in a fork. One left of the jail, and a smaller one at the back.
  for (const [x, z, k, turn] of [[-17.5, -29, 1.25, 0.55], [22, 30, 0.95, 3.7]] as const) {
    const at = put(x, 0, z, turn).multiply(new Matrix4().makeScale(k, k, k)), head = of2(at, put(0, 6.6, 0, 0, 0, 0.62));
    on.place(at, false).lathe([[2.6, 0], [2.6, 0.5], [2.0, 0.8], [1.2, 1.2], [1.0, 2.6], [1.3, 3.0], [0.02, 3.1]], n(24), (i) => of(i < 2 ? WOOD : BRASS, i < 2 ? WALNUT : i === 3 ? OLD : GOLD)); for (const s of [-1, 1]) on.tube([[0, 2.9, s * 0.4], [0, 3.6, s * 1.7], [0, 5.2, s * 2.0], [0, 6.6, s * 1.75]], 0.27, n(8), of(BRASS, OLD));
    for (const s of [-1, 1]) { on.place(of2(head, put(0, s * 2.35, 0)), false); ball(on, 1.55, n(22), n(13), of(PAINT, CREAM, s > 0 ? 0 : 4)); hoop(on, 1.58, 0.13, n(26), of(BRASS, GOLD)); for (let i = 0; i < 16; i++) { const y = 0.82 - (i + 0.5) / 16 * 1.64, a = i * 2.4, c = Math.sqrt(1 - y * y), d: V3 = [Math.sin(a) * c * 1.55, y * 1.55, Math.cos(a) * c * 1.55]; on.place(of2(head, put(d[0], s * 2.35 + d[1], d[2])), false); ball(on, 0.24, low ? 5 : 7, low ? 3 : 5, of(BRASS, OLD)); on.place(of2(head, put(d[0] * 1.09, s * 2.35 + d[1] * 1.09, d[2] * 1.09)), false); ball(on, 0.17, low ? 5 : 7, low ? 3 : 4, of(GLOW, dye(i % 3 ? "#bfe6ff" : "#ffe2a0"), (i % 4) * 0.4)); } }
    on.place(head, false).lathe([[0.55, -1.1], [0.75, -0.5], [1.15, -0.2], [1.15, 0.2], [0.75, 0.5], [0.55, 1.1]], n(18), (i) => of(BRASS, i === 2 ? OLD : GOLD)); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; on.tube([[Math.sin(a) * 1.25, -1.6, Math.cos(a) * 1.25], [Math.sin(a) * 0.85, 0, Math.cos(a) * 0.85], [Math.sin(a) * 1.25, 1.6, Math.cos(a) * 1.25]], 0.08, 5, of(BRASS, GOLD)); }
  }
  // A great telescope right of the jail looks over it.
  { const at = put(18, 0, -28, -0.75), tube = of2(at, put(0, 6.2, 0, 0, -Math.PI / 2 + 0.5)); on.place(at, false).lathe([[2.8, 0], [2.8, 0.6], [1.3, 1.0], [0.8, 3.4], [1.1, 4.4], [0.5, 5.4]], n(20), (i) => of(i < 2 ? WOOD : BRASS, i < 2 ? WALNUT : GOLD)); on.place(tube, false).lathe([[0.02, -5], [0.5, -4.95], [0.55, -4], [0.8, -3.8], [0.8, -3.4], [1.0, -3.3], [1.05, 0], [1.25, 0.1], [1.25, 0.6], [1.15, 0.7], [1.3, 4.4], [1.6, 4.5], [1.62, 5.1], [1.4, 5.1]], n(26), (i) => of(i === 6 || i === 9 ? VELVET : BRASS, i === 6 || i === 9 ? BLUE : i % 3 ? GOLD : OLD)); on.lathe([[1.42, 5.0], [0.8, 5.2], [0.02, 5.28]], n(20), of(GLASS, dye("#7fb6ff"))); }
  // Stars that glow in the dark hang from the dome on threads.
  for (let i = 0; i < (low ? 26 : 44); i++) { const a = i * 2.39996 + 0.3, r = 25 + roll() * 9, y = 5.2 + roll() * 6.5, size = 0.34 + roll() * 0.4, x = Math.sin(a) * r, z = Math.cos(a) * r; on.place(put(x, y, z, a + Math.PI + (roll() - 0.5) * 0.8, 0, (roll() - 0.5) * 0.5), false); glowStar(on, size, of(GLOW, (i % 4 ? MINT : dye("#fff0b0")).map((c) => c * 0.55), 0.2 + (i % 5) * 0.4)); if (!low) on.place(put(x, y + size * 0.9, z), false).tube([[0, 0, 0], [0, 7, 0]], 0.010, 3, of(WOOD, dye("#3a3560"))); }
  return on.done();
}

/** The great planets: each goes round the hall behind the seats on an arm of brass, and turns around itself. */
const GREAT = [
  { r: 33, y: 10.9, size: 3.1, look: 0, at: 0.392, go: 0.010, spin: 0.10, ring: false }, { r: 34, y: 11.3, size: 2.3, look: 1, at: 0.571, go: 0.010, spin: 0.16, ring: true }, { r: 32, y: 6.2, size: 1.7, look: 2, at: 0.70, go: 0.010, spin: 0.22, ring: false },
  { r: 33, y: 7.0, size: 2.1, look: 5, at: 0.87, go: 0.010, spin: 0.14, ring: false }, { r: 34, y: 7.4, size: 2.7, look: 3, at: 0.04, go: 0.010, spin: 0.12, ring: false }, { r: 32, y: 6.4, size: 1.8, look: 4, at: 0.20, go: 0.010, spin: 0.2, ring: true },
];
export function buildGreat(round: number): BufferGeometry {
  const n = (k: number) => Math.max(6, Math.round(k * round)), on = new Sewing(), turns: number[] = [], starts: number[] = []; let count = 0;
  const end = (at: number, go: number, spin: number, r: number, y: number) => { const now = pointsOf(on); for (let i = count; i < now; i++) { turns.push(go, spin, r, y); starts.push(at); } count = now; };
  for (const g of GREAT) {
    on.place(put(0, g.y, g.r, 0, 0, 0.2), false); ball(on, g.size, n(34), n(20), of(PAINT, CREAM, g.look)); end(g.at, g.go, g.spin, g.r, g.y);
    if (g.ring) { on.place(put(0, g.y, g.r, 0, 0.32, 0.2), false).surface(n(52), 3, (u, v) => { const a = u * Math.PI * 2, q = g.size * (1.32 + 0.75 * v); return { p: [Math.sin(a) * q, 0, Math.cos(a) * q], m: [a * q, v] }; }, of(GLOW, dye("#c08a5c").map((c) => c * 0.34)), [0, -1, 0], true); }
    // The arm: from a rail behind the wall up to the ball.
    on.place(put(0, 0, g.r), false).tube([[0, 0.4, 1.5], [0, 2.4, 1.6], [0, g.y - g.size - 1, 0.9], [0, g.y - g.size - 0.1, 0.05]], 0.16, 6, of(BRASS, GOLD)).lathe([[0.5, g.y - g.size - 0.12], [0.6, g.y - g.size + 0.12], [0.3, g.y - g.size + 0.2]], n(12), of(BRASS, GOLD)); on.place(put(0, 0.6, g.r + 1.5), false); ball(on, 0.7, n(12), n(7), of(BRASS, OLD)); end(g.at, g.go, 0, g.r, g.y);
  }
  const geo = on.done(), tint = geo.getAttribute("aTint"); for (let i = 0; i < starts.length; i++) tint.setW(i, starts[i]); geo.setAttribute("aTurn", new BufferAttribute(new Float32Array(turns), 4)); return geo;
}
const pointsOf = (on: Sewing): number => (on as unknown as { p: number[] }).p.length / 3;
