/**
 * The shape of Digger Dan: a box-built toy digger with two eyes as large as headlights, a grin over his bumper, rubber tracks, one long arm with a shovel, and a steel hard hat.
 * One draw call. The boss and the hero share it; the hero has a cape too. What it is made of: paint.ts here, how it moves: rig.ts here.
 * aKind.x says to which bone a point belongs. aKind.y: what it is made of. Everything of the body is seen from its middle.
 */
import { type BufferGeometry, Matrix4 } from "three";
import type { V3 } from "../../contract.ts";
import { card, mound, patch } from "../worlds/building/board.ts";
import { Sewing, dye, type P2 } from "../worlds/felt/shape.ts";

export const BONE = { trackL: 0, trackR: 1, body: 2, browL: 3, browR: 4, boom: 5, stick: 6, bucket: 7, hatA: 8, hatB: 9, hatOff: 10, cape: 11, /** Hero only, for his power: a hump of sand that runs, and the big shovel. They use the places of the hats, which he does not wear. */ hump: 8, scoop: 9, count: 12 };
/** PAINT: thick paint with worn edges. On the front of the BODY lies the mouth. */
export const STUFF = { body: 0, paint: 1, tread: 2, metal: 3, eyeL: 4, eyeR: 5, wood: 6, cape: 7, sand: 8, stripe: 9, edge: 10, tape: 11, stamp: 12, label: 13, glass: 14, brad: 15 };
/** The middle of the body stands so high. Half its size. */
export const MIDDLE = 1.17, HALF: V3 = [0.72, 0.56, 0.68];
/** Seen from the middle of the body. */
export const EYE: { at: V3; r: V3 } = { at: [0.29, 0.18, 0.736], r: [0.222, 0.242, 0.132] };
/** Where the arm begins, and how long its three pieces are. */
export const ARM = { at: [0.80, 0.02, 0.05] as V3, boom: 0.98, stick: 0.80 };
/** The hard hat ends so high over the ground. The wooden hats stand on it. */
export const HAT = 0.50;
const BUCKET = dye("#536690"), RAW = dye("#dda766"), INK = dye("#412b2b"), TAPE = dye("#ffe1a7"), YELLOW = dye("#ffcb23"), CREAM = dye("#f7ecd2"), RUBBER = dye("#3b3648"), STEEL = dye("#c4cde0"), TEAL = dye("#2fae9f"), PLUM = dye("#5a4390"), WOOD = dye("#d3a066"), ROPE = dye("#7a5a9c"), SAND = dye("#e0b878"), NONE = [1, 1, 1], WHITE = dye("#fbf8f0");

export function drawDigger(fine: boolean, hero: boolean): BufferGeometry {
  const on = new Sewing(), n = (many: number) => (fine ? many : Math.max(6, Math.round(many * 0.6))), at = (x = 0, y = 0, z = 0) => on.place(new Matrix4().makeTranslation(x, y, z), false), st = (is: number, color: readonly number[], extra: number) => ({ is, dye: color, extra });
  /** A box that is nearly a ball. e: 1 a ball, small a box. */
  const pillow = (r: V3, e: number, nu: number, nv: number, bone: number, stuff: number, color: readonly number[], c: V3 = [0, 0, 0]) => { const p = (v: number) => Math.sign(v) * Math.abs(v) ** e; on.surface(n(nu), n(nv), (u, v) => { const a = u * Math.PI * 2, b = v * Math.PI, s = p(Math.sin(b)); return { p: [c[0] + p(Math.sin(a)) * s * r[0], c[1] + p(Math.cos(b)) * r[1], c[2] + p(Math.cos(a)) * s * r[2]], m: [Math.sin(a) * r[0] + Math.cos(a) * r[2], Math.cos(b) * r[1]] }; }, st(bone, color, stuff), c); };
  const raw = (bone:number) => st(bone,RAW,STUFF.edge);
  const turn = (x:number,y:number,z:number,angle:number,tilt=0) =>
    on.place(new Matrix4().makeRotationY(angle).multiply(new Matrix4().makeRotationZ(tilt)).setPosition(x,y,z),false);
  const belly=BONE.body, gold=st(belly,YELLOW,STUFF.paint);
  // The tracks: a long loop of rubber with cleats, and painted wheels in it.
  for (const s of [1, -1]) {
    const bone = s > 0 ? BONE.trackL : BONE.trackR, half = 0.58, r = 0.30, wide = 0.21, round = Math.PI * r, all = half * 4 + round * 2; at();
    const loop = (u: number): P2 => { let d = u * all; if (d < half * 2) return [-half + d, r * 2]; d -= half * 2; if (d < round) { const a = d / r; return [half + Math.sin(a) * r, r + Math.cos(a) * r]; } d -= round; if (d < half * 2) return [half - d, 0]; d -= half * 2; const a = d / r; return [-half - Math.sin(a) * r, r - Math.cos(a) * r]; };
    on.surface(n(40), 3, (u, v) => { const [z, y] = loop((u + 1) % 1), k = Math.abs(v * 2 - 1), in_ = 1 - 0.14 * k ** 4; return { p: [(v * 2 - 1) * wide, r + (y - r) * in_, z * (1 - 0.03 * k ** 4)], m: [u * all, v] }; }, st(bone, RUBBER, STUFF.tread), [0, r, 0]);
    for (const side of [1, -1]) on.surface(n(28), 1, (u, v) => { const [z, y] = loop((u + 1) % 1), k = 0.02 + 0.84 * v; return { p: [side * (wide - 0.01), r + (y - r) * k, z * (0.55 + 0.41 * v)], m: [z, y] }; }, st(bone, RUBBER, STUFF.paint), [0, r, 0]);
    // A strip of corrugated board is curled around the outside tread.
    on.surface(n(38),1,(u,v)=>{
      const [z,y]=loop((u+1)%1), k=.67+.177*v;
      return {p:[s*.211,r+(y-r)*k,z*(.865+.093*v)],m:[u*43,v]};
    },raw(bone),[0,r,0]);
    for (const [z, q] of [[-0.55, 0.2], [0, 0.15], [0.55, 0.2]]) { on.place(new Matrix4().makeRotationZ(-s * Math.PI / 2).setPosition(s * (wide - 0.02), r, z), false).lathe([[q, 0], [q, 0.07], [q * 0.7, 0.10], [q * 0.35, 0.08], [0.001, 0.12]], n(14), (i) => st(bone, i < 2 ? CREAM : TEAL, i===0?STUFF.edge:STUFF.paint),(u,y)=>[u*12,y/.07]); }
  }
  at(); on.lathe([[0.001, -0.66], [0.45, -0.66], [0.45, -0.5], [0.001, -0.48]], n(18), st(BONE.body, PLUM, STUFF.metal));
  // Kraft carton, folded out of one piece with a second yellow face sheet.
  card(on,1.37,1.045,1.218,gold,st(belly,RAW,STUFF.paint),.123);
  at(0,0,.647);
  card(on,1.452,1.08,.126,st(belly,YELLOW,STUFF.body),raw(belly),.141,.147);
  for(const k of [-1,1]) {
    turn(.694*k,.009,0,k*Math.PI/2);
    card(on,1.208,.971,.073,gold,raw(belly),.079);
    turn(.746*k,.183,-.028,k*Math.PI/2);
    card(on,.924,.514,.059,st(belly,ROPE,STUFF.paint),raw(belly),.165);
    turn(.78*k,.183,-.028,k*Math.PI/2);
    card(on,.824,.433,.018,st(belly,TEAL,STUFF.glass),st(belly,INK,STUFF.paint),.115);
    turn(.752*k,-.268,-.113,k*Math.PI/2,-.115);
    patch(on,.512,.212,st(belly,WHITE,STUFF.label));
    turn(.751*k,-.226,.419*k,k*Math.PI/2,.08*k);
    patch(on,.15,.419,st(belly,TAPE,STUFF.tape),true);
  }
  // The bumper is folded down the middle, with a striped safety print.
  at(0,-.46,.728);
  card(on,1.48,.218,.206,st(belly,YELLOW,STUFF.stripe),raw(belly),.22,.138);
  for(const k of [-1,1]){
    at(.609*k,-.468,.839);
    pillow([.064,.065,.032],.72,8,6,belly,STUFF.brad,CREAM);
  }
  at(0,-.083,-.675);
  card(on,1.238,.831,.298,st(belly,TEAL,STUFF.paint),raw(belly),.12,.143);
  at(0,-.119,-.836);
  patch(on,.772,.401,st(belly,WHITE,STUFF.label));
  at(-.425,.244,-.643);
  on.lathe([[.086,0],[.086,.47],[.108,.482],[.108,.585],[.064,.585],[.064,.43]],n(10),
    i=>i===3?raw(belly):st(belly,i===4?INK:RAW,STUFF.paint),(u,y)=>[u*10,(y-.598)/.044]);
  // Googly eyes in two cut cardboard tubes. The dark border makes his
  // blinking lids visible against the safety yellow at phone size.
  for(const k of [-1,1]){
    const cx=EYE.at[0]*k;
    on.place(new Matrix4().makeRotationX(Math.PI/2).setPosition(cx,EYE.at[1],.685),false);
    on.lathe([[.281,0],[.281,.079],[.272,.097],[.209,.097],[.179,.044],[.004,.023]],n(21),
      i=>i===0?raw(belly):st(belly,i===1?TAPE:INK,STUFF.paint),(u,y)=>[u*16,y/.08]);
    at();
    pillow(EYE.r,1,22,15,belly,k>0?STUFF.eyeL:STUFF.eyeR,WHITE,[cx,EYE.at[1],EYE.at[2]]);
  }
  for(const b of [BONE.browL,BONE.browR]){
    at();
    card(on,.466,.101,.081,st(b,PLUM,STUFF.paint),raw(b),.295,.085);
  }
  // A silver hard hat with a rib of turquoise tape, and a projecting bill.
  const helmet = st(belly,hero?WHITE:STEEL,hero?STUFF.paint:STUFF.metal);
  on.place(new Matrix4().makeRotationX(Math.PI/2).setPosition(0,.538,0),false);
  card(on,1.579,1.436,.093,helmet,raw(belly),.175,.137);
  at(0,.577,-.027);
  on.lathe([[.603,-.01],[.625,.061],[.588,.178],[.466,.298],[.279,.378],[.03,.391],[0,.391]],n(18),helmet);
  on.lathe([[.613,.021],[.641,.03],[.641,.096],[.609,.104]],n(18),st(belly,TEAL,STUFF.paint));
  on.surface(2,12,(u,v)=>{
    const a=v*3.06+.031;
    return {p:[(u-.5)*.168,Math.sin(a)*.391+.057,Math.cos(a)*.642],m:[u,v]};
  },st(belly,hero?TEAL:STEEL,hero?STUFF.paint:STUFF.metal));
  at();
  // The arm. Each piece begins at its own hinge and points up.
  at(ARM.at[0] - 0.08, ARM.at[1], ARM.at[2]); on.place(new Matrix4().makeRotationZ(-Math.PI / 2).setPosition(ARM.at[0] - 0.16, ARM.at[1], ARM.at[2]), false).lathe([[0.001, 0], [0.24, 0], [0.24, 0.12], [0.16, 0.18], [0.001, 0.18]], n(14), st(BONE.body, PLUM, STUFF.metal)); at();
  // Three plies of card with brass paper fasteners at both pivots.
  const beam=(bone:number,long:number,width:number)=>{
    turn(0,long/2,0,Math.PI/2);
    card(on,width,long+.132,.213,st(bone,YELLOW,STUFF.paint),raw(bone),.22,.111);
    for(const k of [-1,1]){
      turn(k*.119,long/2,0,Math.PI/2);
      card(on,width-.036,long+.057,.04,st(bone,YELLOW,bone===BONE.boom?STUFF.stripe:STUFF.paint),raw(bone),.215,.081);
    }
    for(const y of [0,long]) {
      on.place(new Matrix4().makeRotationZ(Math.PI/2).setPosition(.173,y,0),false);
      on.lathe([[.001,-.016],[.086,-.016],[.093,.003],[.147,.003],[.147,.343],[.088,.346],[.079,.37],[.001,.37]],n(12),
        i=>st(bone,i<2||i>4?CREAM:PLUM,i===0||i===6?STUFF.brad:STUFF.paint));
    }
    at();
  };
  beam(BONE.boom,ARM.boom,.357);
  beam(BONE.stick,ARM.stick,.306);
  on.tube([[0,.104,-.206],[0,.821,-.206]],.047,6,st(BONE.boom,STEEL,STUFF.metal));
  // The scoop curls around two thick cheek plates. A crease in the fold
  // runs from one cheek to the other, above the row of four taped teeth.
  const arc=(v:number)=>-.55+v*3.35;
  on.surface(2,9,(u,v)=>{
    const a=arc(v), x=(u-.5)*.852;
    return { p:[x,.3-Math.cos(a)*.31,.1-Math.sin(a)*.321],m:[x,v] };
  },st(BONE.bucket,BUCKET,STUFF.paint),[0,.3,.1]);
  // A wide tape stripe follows the bent front edge, right above the teeth.
  on.surface(2,3,(u,v)=>{
    const a=arc(.692+v*.194), x=(u-.5)*.852;
    return {p:[x,.3-Math.cos(a)*.326,.1-Math.sin(a)*.337],m:[v*.196,x]};
  },st(BONE.bucket,YELLOW,STUFF.stripe),[0,.3,.1]);
  for(const k of [-1,1]){
    on.surface(n(12),1,(u,v)=>{
      const a=arc(u);
      return {p:[k*.415,.30-Math.cos(a)*.32*v,.1-Math.sin(a)*.33*v],m:[u,v]};
    },st(BONE.bucket,BUCKET,STUFF.paint),[0,.3,.1]);
    on.surface(n(12),1,(u,v)=>{
      const a=arc(u),r=.264+.067*v;
      return {p:[k*.423,.30-Math.cos(a)*r,.1-Math.sin(a)*r],m:[u*13,v]};
    },raw(BONE.bucket),[0,.3,.1]);
  }
  at(0,.542,.026);
  card(on,.915,.164,.217,st(BONE.bucket,YELLOW,STUFF.stripe),raw(BONE.bucket),.105,.096);
  for(const x of [-.323,-.111,.11,.323]) {
    at(x,.65,.079);
    card(on,.132,.211,.097,st(BONE.bucket,TAPE,STUFF.paint),raw(BONE.bucket),.168,.078);
  }
  at();
  on.surface(n(12), 4, (u, v) => { const a = u * 6.2832, q = 1 - v; return { p: [Math.sin(a) * 0.34 * q, 0.32 + Math.cos(a) * 0.24 * q, 0.10 + 0.16 * (1 - q * q)], m: [u, v] }; }, st(BONE.bucket, SAND, STUFF.sand), [0, 0.3, -0.5]);
  if (!hero) for (const [bone, s] of [[BONE.hatA, 1], [BONE.hatB, 0.86], [BONE.hatOff, 1]] as const) {
    // The removable covers are stamped brown cartons. Purple pull bands
    // distinguish them from the exposed silver magnet target underneath.
    at();
    const ring=st(bone,WOOD,STUFF.wood);
    on.lathe(([[0,0],[.82,0],[.82,.112],[.623,.116],[.598,.198],[.55,.395],[.449,.513],[.34,.535],[0,.54]] as P2[])
      .map(([x,y]):P2=>[x*s,y*s]),n(20),i=>i===1?raw(bone):ring,(u,y)=>[u*32,(y/s-.82)/.112]);
    on.lathe([[.606*s,.137*s],[.631*s,.154*s],[.609*s,.284*s],[.574*s,.308*s]],n(20),st(bone,PLUM,STUFF.paint));
    at(0,.337*s,.588*s);
    card(on,.351*s,.348*s,.131*s,st(bone,TAPE,STUFF.paint),raw(bone),.096);
    at(0,.341*s,.666*s);
    patch(on,.317*s,.31*s,st(bone,TAPE,STUFF.stamp));
    at();
  }
  if (hero) {
    // The hump, with a crest that breaks forward. The big shovel: a round dish with teeth all around its front, on a striped arm out of the ground.
    mound(on,.984,.62,.54,st(BONE.hump,SAND,STUFF.sand),raw(BONE.hump),!fine,.31);
    on.lathe([[0.001, 0.34], [0.75, 0.40], [1.12, 0.62], [1.28, 0.98], [1.36, 0.98], [1.22, 0.52], [0.80, 0.24], [0.001, 0.18]], n(26), st(BONE.scoop, BUCKET, STUFF.paint)); on.lathe([[0.001, 0.60], [0.85, 0.56], [1.18, 0.66]], n(18), st(BONE.scoop, SAND, STUFF.sand));
    on.lathe([[1.326,.829],[1.39,1.012]],n(26),raw(BONE.scoop),(u,y)=>[u*36,y/.195]);
    on.lathe([[1.237,.533],[1.302,.776]],n(26),st(BONE.scoop,YELLOW,STUFF.stripe),(u,y)=>[u*6.4,y]);
    for (let i = -3; i <= 3; i++) { const a = i * 0.36; pillow([0.15, 0.17, 0.15], 0.7, 8, 6, BONE.scoop, STUFF.paint, CREAM, [Math.sin(a) * 1.40, 1.02, Math.cos(a) * 1.40]); } on.tube([[0, 0.3, 0], [0, -0.5, -0.12], [0, -1.6, -0.5]], 0.26, n(12), st(BONE.scoop, PLUM, STUFF.metal));
  }
  if (hero) { on.surface(n(14), n(12), (u, v) => { const x = u - 0.5, wide = 0.95 + 0.55 * v; return { p: [x * wide, -v * 1.12, 0.12 * Math.cos(x * 3.1) - 0.355], m: [x * wide, v * 1.12] }; }, { is: BONE.cape, dye: dye("#3f7fd0"), extra: STUFF.cape }, [0, -0.5, 2]); for (const s of [1, -1]) pillow([0.09, 0.09, 0.08], 1, 8, 6, BONE.body, STUFF.paint, NONE, [0.46 * s, 0.36, -0.52]); }
  return on.done();
}
