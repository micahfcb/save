/** Everything that stands on the sand, the painted rim of the table, and the toy town behind it. Two meshes. */
import { Matrix4, type BufferGeometry } from "three";
import type { Solid, V3, WorldSpec } from "../../../contract.ts";
import { Sewing, dye, type Style } from "../felt/shape.ts";
import { CREAM, DARKWOOD, INK, LEAF, MUSTARD, PLUM, RAW, RIM, ROSE, SAND, SKY, STEEL, TEAL } from "./light.ts";
import { card, mound, patch } from "./board.ts";
import { EDGE, STRIPE, UP, DRY, STICKER, TAPE, BRICK, GUM, HEAP, LAMP, METAL, PAINT, PLANK } from "./stuff.ts";

const KRAFT = dye("#ca925e"), SEAL = dye("#ffe3a0"), SUN = dye("#ffce2f"), CLAY = dye("#cc955b"), CONCRETE = dye("#b9b3c2"), GLOW = dye("#ffcf7a"), WHITE = dye("#fbf4e4");
export const of = (is: number, color: readonly number[], extra = 0): Style => ({ is, dye: color, extra });
export const put = (x: number, y: number, z: number, turn = 0, lean = 0, roll = 0) => new Matrix4().makeRotationY(turn).multiply(new Matrix4().makeRotationX(lean)).multiply(new Matrix4().makeRotationZ(roll)).setPosition(x, y, z);
const then = (at: Matrix4, more: Matrix4) => at.clone().multiply(more);
/** A solid's turn is a heading. Its front looks along +z here. */
const placeOf = (s: Solid) => put(s.pos[0], 0, s.pos[2], -s.turn);
/** Sides of round things. On a weak device they have fewer. From the camera of the game nobody sees it. */
let few = false;
const sides = (n: number) => (few ? Math.max(6, Math.round(n * 0.55)) : n);
/** Small blocks have plain faces on a weak device: their round edges are below one pixel. */
function box(on: Sewing, w: number, h: number, d: number, edge: number, style: Style): void {
  if (!few || edge > 0.06) { on.block(w, h, d, edge, style); return; }
  const half = [w / 2, h / 2, d / 2]; for (const a of [0, 1, 2]) for (const side of [-1, 1]) on.surface(1, 1, (u, v) => { const p: V3 = [0, 0, 0]; p[a] = side * half[a]; p[(a + 1) % 3] = (2 * u - 1) * half[(a + 1) % 3]; p[(a + 2) % 3] = (2 * v - 1) * half[(a + 2) % 3]; return { p, m: a === 0 ? [p[2], p[1]] : [p[0], a === 1 ? p[2] : p[1]] }; }, style);
}
function heap(on:Sewing,at:Matrix4,r:number,h:number,seed:number):void {
  on.place(at);
  mound(on,r*1.1,h,seed,of(HEAP,SAND),of(EDGE,RAW),few);
}
function shovel(on: Sewing, at: Matrix4, color: readonly number[]): void { on.place(at, false).tube([[0, 0, 0], [0, 1.3, 0]], 0.05, sides(8), of(PLANK, RAW)); on.tube([[-0.18, 1.32, 0], [0.18, 1.32, 0]], 0.055, 6, of(PAINT, color)); on.place(then(at, put(0, -0.18, 0)), false); box(on, 0.42, 0.55, 0.05, 0.02, of(PAINT, color)); }
function flag(on: Sewing, at: Matrix4, color: readonly number[]): void { on.place(at, false).tube([[0, 0, 0], [0, 1.2, 0]], 0.03, 5, of(PLANK, RAW)); on.surface(4, 1, (u, v) => ({ p: [0.02 + u * 0.62, 1.18 - (v * (1 - u) + u * 0.5) * 0.42, 0.06 * Math.sin(u * 5)], m: [u, v] }), of(PAINT, color), [0, 0, -9]); }
function pipes(on: Sewing, at: Matrix4): void {
  for (const [z, y] of [[-0.62, 0.52], [0.62, 0.52], [0, 1.42]]) on.place(then(at, put(0, y, z, 0, 0, Math.PI / 2))).lathe([[0.38, 1.75], [0.52, 1.75], [0.52, -1.75], [0.38, -1.75], [0.38, 1.75]], sides(18), of(METAL, y > 1 ? SKY : CONCRETE));
  for (const x of [-1.1, 1.1]) for (const z of [-1.15, 1.15]) { on.place(then(at, put(x, 0.16, z))); box(on, 0.3, 0.32, 0.22, 0.03, of(PLANK, DARKWOOD)); }
}
/** A rubber mat in a frame on two fat springs: what is teal is bouncy. */
function mat(on: Sewing, at: Matrix4, n: number, to: number): void {
  for (const x of [-1.6, 1.6]) { on.place(then(at, put(x, 0.08, 0))); box(on, 0.9, 0.16, 0.9, 0.04, of(PLANK, DARKWOOD, n)); const coil: V3[] = Array.from({ length: few ? 18 : 34 }, (_, i, all = few ? 17 : 33) => { const a = i / all * Math.PI * (few ? 5 : 7); return [x + Math.cos(a) * 0.3, 0.16 + i / all * 0.72, Math.sin(a) * 0.3]; }); on.place(at).tube(coil, 0.07, few ? 4 : 6, of(GUM, STEEL, n)); }
  on.place(then(at, put(0, 1.75, 0))).block(5.1, 1.75, 0.34, 0.12, of(GUM, TEAL, n)); for (const y of [0.92, 2.58]) { on.place(then(at, put(0, y, 0))); box(on, 5.3, 0.16, 0.5, 0.05, of(PAINT, CREAM, n)); }
  for (const y of [.91,2.61]) {
    on.place(then(at, put(0,y,0)),false);
    card(on,5.44,.21,.554,of(STRIPE,SUN,n),of(EDGE,RAW,n),.046,.32);
  }
  // Three arrows on both faces, to the jail.
  for (const s of [1, -1]) for (const x of [-1.4, 0, 1.4]) for (const y of [1, -1]) { on.place(then(at, put(x, 1.75 + y * 0.22, s * 0.19, 0, 0, y * to * 0.75)), false); box(on, 0.72, 0.15, 0.05, 0.02, of(PAINT, WHITE, n)); }
}
function house(on: Sewing, at: Matrix4): void {
  const wall = (x: number, y: number, z: number, w: number, h: number, d: number) => { on.place(then(at, put(x, y, z))); box(on, w, h, d, 0.05, of(BRICK, CLAY)); };
  on.place(then(at, put(0, 0.12, 0))).block(6.3, 0.24, 4.7, 0.06, of(METAL, CONCRETE));
  // The front with a door and a window, the sides as high as they have come.
  wall(-2.35, 1.8, 2, 1.3, 3.2, 0.4); wall(0.4, 0.75, 2, 2.4, 1.05, 0.4); wall(2.4, 1.8, 2, 1.2, 3.2, 0.4); wall(0.45, 3, 2, 5.1, 0.8, 0.4); wall(-2.8, 2.2, 0, 0.4, 4, 3.7); wall(2.8, 1.5, 0.3, 0.4, 2.6, 3.1); wall(-0.9, 2, -2, 4.2, 3.6, 0.4); wall(1.8, 1.1, -2, 1.6, 1.8, 0.4);
  on.place(then(at, put(0.4, 1.9, 1.95)), false); box(on, 2.3, 0.1, 0.5, 0.02, of(PAINT, CREAM)); on.place(then(at, put(0.4, 1.95, 1.7)), false); box(on, 2.2, 1.35, 0.06, 0.01, of(LAMP, GLOW));
  // Two large offcuts meet on the roof ridge. A torn strip holds the top.
  for (const k of [1,-1]) {
    on.place(then(at,put(0,4.32,k*1.32,0,Math.PI/2+.565*k)),false);
    card(on,6.85,3.35,.32,of(PAINT,k===1?TEAL:SKY),of(EDGE,RAW),.05,.43);
  }
  on.place(then(at,put(0,5.26,0,0,Math.PI/2)),false);
  card(on,6.97,.58,.17,of(TAPE,SEAL),of(EDGE,RAW));
  on.place(then(at,put(-2.36,1.52,2.235,0,0,-.07)),false);
  patch(on,1.04,1.04,of(UP,RAW));
  on.place(then(at,put(1.68,2.98,2.24,0,0,.023)),false);
  patch(on,1.83,.56,of(STICKER,WHITE));
  on.place(then(at,put(2.4,.9,2.23,0,0,.15)),false);
  patch(on,.43,1.65,of(TAPE,SEAL),true);
}
function mixer(on: Sewing, at: Matrix4): void {
  for (const s of [-0.7, 0.7]) { on.place(at).tube([[s, 0.05, 0.75], [s * 0.9, 1.35, 0], [s, 0.05, -0.75]], 0.08, sides(8), of(PAINT, INK)); on.place(then(at, put(s * 1.25, 0.42, -0.65, 0, 0, Math.PI / 2))).lathe([[0.001, 0.12], [0.2, 0.12], [0.42, 0.1], [0.42, -0.1], [0.2, -0.12], [0.001, -0.12]], sides(16), of(GUM, INK)); }
  on.place(then(at, put(0, 1.75, 0.05, 0, 0.62))).lathe([[0.001, -0.75], [0.55, -0.72], [0.95, -0.2], [0.98, 0.15], [0.62, 0.95], [0.72, 1.05], [0.6, 1.08], [0.5, 0.95], [0.001, 0.5]], sides(24), (i) => of(PAINT, i === 2 ? CREAM : i > 6 ? INK : SKY));
}
function scaffold(on: Sewing, at: Matrix4): void {
  for (const x of [-1.4, 1.4]) for (const z of [-1, 1]) on.place(at).tube([[x, 0, z], [x, 5.4, z]], 0.07, sides(8), of(METAL, STEEL)); for (const [y, w] of [[1.6, 3.4], [3.5, 3.4]]) { on.place(then(at, put(0, y, 0))); box(on, w, 0.14, 2.3, 0.03, of(PLANK, RAW)); on.place(at).tube([[-1.4, y + 0.9, 1], [1.4, y + 0.9, 1]], 0.045, 5, of(METAL, STEEL)); } on.tube([[-1.4, 0.2, 1], [1.4, 1.5, 1]], 0.045, 5, of(METAL, STEEL)); on.tube([[1.4, 1.8, 1], [-1.4, 3.4, 1]], 0.045, 5, of(METAL, STEEL));
  for (const x of [1.72, 2.12]) on.tube([[x, 0, 0.7], [x - 0.25, 3.9, 0.2]], 0.05, 5, of(PAINT, MUSTARD)); for (let i = 0; i < 8; i++) on.tube([[1.72 - i * 0.028, 0.4 + i * 0.44, 0.65 - i * 0.056], [2.12 - i * 0.028, 0.4 + i * 0.44, 0.65 - i * 0.056]], 0.035, 5, of(PAINT, MUSTARD));
  pot(on, then(at, put(-0.8, 1.67, 0.3)), TEAL, 0.8); pot(on, then(at, put(0.5, 3.57, -0.2)), ROSE, 0.8); on.place(then(at, put(-0.5, 3.85, 0.3, 0.4))); box(on, 0.9, 0.55, 0.6, 0.04, of(BRICK, CLAY));
}
function pot(on: Sewing, at: Matrix4, color: readonly number[], s: number): void { on.place(at).lathe([[0.27 * s, 0], [0.36 * s, 0.55 * s], [0.4 * s, 0.57 * s], [0.38 * s, 0.62 * s], [0.3 * s, 0.5 * s], [0.001, 0.48 * s]], sides(14), (i) => of(PAINT, i > 3 ? CREAM : color)); }
function barrel(on: Sewing, at: Matrix4, color: readonly number[]): void { on.place(at).lathe([[0.42, 0], [0.5, 0.3], [0.5, 0.85], [0.42, 1.15], [0.36, 1.15], [0.36, 1.08], [0.001, 1.08]], sides(16), (i) => of(PLANK, i === 1 ? DARKWOOD : RAW)); for (const y of [0.28, 0.86]) on.lathe([[0.515, y - 0.05], [0.53, y], [0.515, y + 0.05]], sides(16), of(PAINT, color)); }
function cone(on: Sewing, at: Matrix4, color: readonly number[]): void { on.place(then(at, put(0, 0.04, 0))); box(on, 0.7, 0.08, 0.7, 0.02, of(PAINT, color)); on.place(at).lathe([[0.27, 0.08], [0.2, 0.36], [0.13, 0.62], [0.06, 0.9], [0.001, 0.92]], sides(14), (i) => of(PAINT, i === 1 ? WHITE : color)); }
function planks(on: Sewing, at: Matrix4): void { for (let i = 0; i < 5; i++) { on.place(then(at, put(0, 0.12 + Math.floor(i / 2) * 0.2, (i % 2) * 0.62 - 0.3, i * 0.05))); box(on, 3.2, 0.16, 0.5, 0.03, of(PLANK, i % 2 ? RAW : DARKWOOD)); } }
function crane(on: Sewing, at: Matrix4, h: number): void {
  on.place(then(at, put(0, 0.35, 0))).block(3, 0.7, 3, 0.1, of(METAL, CONCRETE)); for (const x of [-0.85, 0.85]) for (const z of [-0.85, 0.85]) { on.place(then(at, put(x, h / 2 + 0.3, z))); box(on, 0.24, h - 0.6, 0.24, 0.04, of(PAINT, MUSTARD)); }
  for (const k of [-1,1]) {
    on.place(then(at,put(0,.53,k*1.52)),false);
    card(on,3.44,.85,.17,of(STRIPE,SUN),of(EDGE,RAW));
    on.place(then(at,put(k*1.52,.53,0,Math.PI/2)),false);
    card(on,3.11,.85,.17,of(STRIPE,SUN),of(EDGE,RAW));
  }
  for (let y = 0.9, i = 0; y < h - 1.3; y += 1.7, i++) for (const [x, z] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = i % 2 ? 1 : -1, a: V3 = x ? [x * 0.85, y, k * 0.85] : [k * 0.85, y, z * 0.85], b: V3 = x ? [x * 0.85, y + 1.7, -k * 0.85] : [-k * 0.85, y + 1.7, z * 0.85]; on.place(at).tube([a, b], 0.07, few ? 4 : 6, of(PAINT, MUSTARD)); }
}
/** Which things a solid is made of. */
export function buildThings(spec: WorldSpec, low: boolean): BufferGeometry {
  few = low; const on = new Sewing(); let bounce = 0;
  for (const s of spec.solids) {
    const at = placeOf(s), r = s.shape.kind === "round" ? s.shape.r : 0;
    if (s.look === "pile") { heap(on, at, r, s.h * 1.15, s.pos[0]); if (s.pos[0] < 0) shovel(on, then(at, put(0.35, s.h * 1.15 + 0.1, 0.2, 0.4, 0.25)), TEAL); else flag(on, then(at, put(0, s.h * 1.08, 0)), ROSE); }
    else if (s.look === "pipes") pipes(on, at); else if (s.look === "mat") mat(on, at, ++bounce, s.pos[0] < 0 ? 1 : -1); else if (s.look === "house") house(on, at); else if (s.look === "mixer") mixer(on, at); else if (s.look === "scaffold") scaffold(on, at); else if (s.look === "crane") crane(on, at, s.h - 1);
  }
  // The sandbox has a thick corrugated rim with folded safety strips.
  const n=30;
  for(let i=0;i<n;i++) {
    const a=(i+.5)*6.283/n;
    on.place(put(Math.sin(a)*RIM,.5,-Math.cos(a)*RIM,-a));
    card(on,RIM*6.283/n-.06,1.04,.44,of(i%3===0?STRIPE:PAINT,i%3===0?SUN:RAW),of(EDGE,KRAFT),.048,.35);
  }
  const rim = (a: number, r = RIM - 1.7): [number, number] => [Math.sin(a) * r, -Math.cos(a) * r];
  for (const [a, k] of [[0.95, 0], [1.02, 0], [-1.42, 0], [2.5, 0], [-2.7, 0]] as const) { const [x, z] = rim(a); barrel(on, put(x, 0, z), [TEAL, PLUM, SKY][Math.round(Math.abs(a) * 3 + k) % 3]); }
  for (const [a, h] of [[-0.62, 1.7], [0.5, 1.4], [1.3, 1.6], [2.15, 1.5], [-2, 1.8], [3, 1.5], [-1.1, 1.2]] as const) { const [x, z] = rim(a, RIM - 2.4); heap(on, put(x, 0, z), h * 1.35, h, a * 7); }
  for (const a of [-0.35, 0.33, 1.62, -1.7, 2.8]) { const [x, z] = rim(a, RIM - 2); planks(on, put(x, 0, z, -a + 0.2)); } for (const a of [-0.44, 0.42, 1.52, -1.58, -2.3, 2.3]) { const [x, z] = rim(a, RIM - 3); cone(on, put(x, 0, z, a), a > 0 ? LEAF : SKY); }
  for (const a of [0.72, -0.8, -2.45]) { const [x, z] = rim(a, RIM - 1.6); pot(on, put(x, 0, z), a > 0 ? ROSE : TEAL, 1.6); }
  return on.done();
}
/** The toy town behind the rim: houses that are not finished, painted blocks, trees like lollipops. */
export function buildTown(low: boolean): BufferGeometry {
  few = low; const on = new Sewing(); let seed = 23; const roll = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, paints = [TEAL, SKY, PLUM, ROSE, MUSTARD, LEAF];
  // Undulating backing board.
  on.place(put(0, 0, 0), false).surface(sides(64), 4, (u, v) => { const a = u * 6.2832, r = RIM + 0.6 + v * 34; return { p: [Math.sin(a) * r, -0.5 + v * 3.4 + Math.sin(a * 5 + v * 3) * 1.1 * v + Math.sin(a * 11) * 0.4 * v, -Math.cos(a) * r], m: [a * 9, v * 9] }; }, of(HEAP, dye("#d9b184")), [0, -90, 0]);
  // The skyline is a jumble of shipping boxes. Some flaps are left open.
  const many=25;
  for(let i=0;i<many;i++){
    const a=(i-.31+roll()*.32)*6.283/many, radius=33+roll()*5;
    const base=put(Math.sin(a)*radius,.31,-Math.cos(a)*radius,-a+(roll()-.48)*.37);
    const w=6.5+roll()*2.45, h=5.9+roll()*4.72;
    const layers=Math.cos(a)>.932?1:(i%3===0?2:1);
    const shade=paints[(i+1)%paints.length];
    for(let j=0;j<layers;j++) {
      const at=then(base,put(.076*w*j,h*j,0,.13*j));
      parcel(on,at,w-j*.84,j?h*.73:h,i+j,shade,j===layers-1 && i%3!==2);
    }
    if(i%3===2) tree(on,then(base,put(-w*.53,0,4.3,.2)));
  }
  return on.done();
}

/** A carton inside and out. The cut faces are separate from the skins,
 * so their ribs run parallel to each fold even on a tipped flap. */
function parcel(on:Sewing, at:Matrix4, w:number, h:number, i:number, color:readonly number[], open:boolean) {
  const d=w*.66, kraft=[RAW,KRAFT,dye("#ddb07c")][i%3], face=of(PLANK,kraft), edge=of(EDGE,RAW);
  const panel=(m:Matrix4,b:number,t:number,c=face)=>{
    on.place(then(at,m),false);
    card(on,b,t,.27,c,edge,few?0:.017,.39);
  };
  for(const s of [-1,1]) {
    panel(put(0,h*.5,s*d/2),w,h,face);
    panel(put(s*w*.5,h*.5,0,Math.PI/2),d,h,of(PLANK,i%2===0?color:KRAFT));
  }
  if(open){
    // Front and back tabs, folding out at different angles.
    for(const s of [-1,1]){
      const a=s===1?.91:-.53;
      const tab=then(put(0,h,d*s*.5,0,a),put(0,w*.133,0));
      panel(tab,w-.07,w*.273,of(PAINT,s===1?color:kraft));
      if(s===1) {
        on.place(then(at,then(tab,put(-w*.27,0,.16,0,0,.08))),false);
        patch(on,w*.13,w*.187,of(TAPE,SEAL),true);
      }
      const flap=then(put(w*s*.5,h,0,Math.PI/2,.32*s),put(0,d*.286,0));
      panel(flap,d-.04,d*.58);
    }
  } else panel(put(0,h,0,0,Math.PI*.5),w+.2,d+.31,of(PAINT,color));
  const label=(x:number,y:number,tilt:number,b:number,t:number,st:Style,torn=false,z=.166)=>{
    on.place(then(at,put(x*w,y*h,d*.5+z,0,0,tilt)),false);
    patch(on,b,t,st,torn);
  };
  if (i===2) {
    // Leave the panel behind the swinging magnet clean.
    label(.382,.52,-.012,w*.112,h*.93,of(TAPE,SEAL),true);
  } else if (i%3===0) {
    // Some parcels become apartment buildings. The dark crooked frames
    // leave a sliver of the lit window underneath.
    label(-.391,.51,.007,w*.106,h*.9,of(TAPE,SEAL),true);
    for(let row=0;row<3;row++) for(let col=0;col<3;col++) {
      const x=-.176+col*.242, y=.166+row*.32;
      const tilt=.056*Math.sin(row*2+col*8);
      label(x,y,tilt,w*.179,h*.196,of(PAINT,INK));
      if ((i+row*2+col)%4) label(x,y+.01,tilt,w*.134,h*.14,of(LAMP,GLOW),false,.201);
    }
  } else {
    const sign=i%2?-1:1;
    label(sign*.321,.6,.037*sign,w*.136,h*.79,of(TAPE,SEAL),true);
    label(-sign*.199,.60,-.039*sign,w*.406,w*.406,of(i%2?UP:DRY,kraft));
    if(i%4!==1) label(sign*.082,.235,-.084,w*.362,w*.208,of(STICKER,WHITE),false,.212);
    label(-sign*.303,.213,.02,w*.19,w*.10,of(TAPE,color),true);
  }
  // Cut windows on the smaller side of each box.
  for(const k of [-1,1]) for(let y=1.35;y<h-.65;y+=1.94) for(const z of [-1,1]){
    on.place(then(at,put(k*(w*.5+.19),y,z*d*.196,Math.PI/2)),false);
    patch(on,d*.22,1.1,of((i+z+k+Math.floor(y))%3?PAINT:LAMP,(i+z+k+Math.floor(y))%3?INK:GLOW));
  }
}
function tree(on:Sewing,at:Matrix4) {
  on.place(then(at,put(0,1.8,0)),false);
  card(on,.52,3.65,.28,of(PLANK,DARKWOOD),of(EDGE,RAW));
  for (const [x,y,w,r] of [[-.75,3.24,2.05,.65],[.78,3.32,2.36,-.5],[0,4.92,2.56,.1]]){
    on.place(then(at,put(x,y,y*.1,0,0,r)),false);
    card(on,w,w,.32,of(PAINT,y>4?LEAF:TEAL),of(EDGE,RAW),.315,.48);
  }
}
