/**
 * The Scribble. A tangle of crayon lines who draws his own helpers. What he has finished stands up, walks to the heroes and falls on them.
 * So rub it out: run over the lines while he draws. Then he gets tangled in his own line, and one kick breaks a crayon. He has four.
 *
 * SIZE. About 3 m high, `pos` is the middle on the ground. Size 0.72 while he draws, 0.6 while he is carried, as a ball of line.
 *
 * ACTS (boss.act). `dur` is the full length of each of them.
 *   enter 3.2    he slides in (intro). After a loss only 1.6
 *   SHOW, in the intro: `ready`, `draw`, `still` with `x.demo` 1. He draws a small lion, the partner flies over one of its lines and it is gone, and then the rest
 *                stands up, walks a little and falls. Nobody is hurt
 *   still        he looks at the hero, or at his figure
 *   walk         to the first line of the next picture
 *   ready 0.7    he lifts the crayon
 *   draw         6.5 to 11 s, a little longer after a try in vain. He runs along the line, behind the tip as the hero sees it
 *   admire 2     it is finished. For 0.7 s it can still be rubbed out, then it stands up
 *   stare 1.1    it is spoiled
 *   stamp 1.2
 *   tangle 0.8 -> tangled 5    KICK HERE. A bomb counts too
 *   snap 0.9     a kick has broken a crayon. `x.left` counts without it already
 *                All lids hang down as long as that lasts
 *   untangle 0.7 nobody kicked: he draws the same picture again
 *   pack 0.8     no crayon is left: he winds up into a ball
 *   dizzy        he can be lifted. Then carried, flying, jailed. Whoever leaves him there too long: he has found one more crayon
 *
 * PICTURES. By crayon: 1. a lion. 2. a rocket, faster, and two crooks with lids stand before the lines. 3. two at once, in turns: only the butterfly
 * has eyes and will stand up, the flower is a doodle. 4. himself, larger: the partner rubs too.
 * HELP. After some tries in vain the partner rubs again, in each picture, and less is enough (`x.aid`, it grows with each try, and stays). She always leaves the last places to the player.
 * STAGES. 1: the first picture. 2: the second one. 3: the third and the fourth.
 *
 * PARTS (boss.parts). DOTS of them are "dot": a place on a line that can be rubbed out. t: 0 to 1 rubbed, heading: the way the hero ran, act "none" or
 * "dot". The last one is "figure": pos is the middle of its feet, heading where it looks. Acts "none", rise 1.2, walk, flop 0.8, flat 0.9.
 *
 * X
 *   left     crayons, 4 to 0
 *   pic{i}, px{i}, pz{i}, turn{i}, size{i}, drawn{i}, strong{i}    the two places for pictures on the floor, i = 0 and 1. See scribble-lines.ts. pic 0: none
 *   drawing  which of the two he draws now
 *   real     which of the two will stand up
 *   tipx, tipz    the tip of the crayon, only while it is not on a line
 *   tx, tz   where he looks
 *   rub      0 to 1: so much of what is needed is rubbed out
 *   fig      the picture that stands up now + 1, or 0. figsize: its size
 *   vain     tries at this picture so far
 *   m0       id of the warning before the figure, or 0
 *   demo     1 in the show
 *   (own memory of the rules: need, show, own, seen, call, giggle, last, lids, waits, mash: how much the button is hammered, wakes: so often nobody has lifted him)
 *   aid      0 to 2: so much help
 *
 * EVENTS { type: "boss", what }
 *   rise, draw (a picture begins), rub (a place is gone, `pos`), fooled (it was the doodle), done (finished), stand, flop (it falls), spoiled, stamp, tangle, snap, untangle, pack, full (he can be
 *   lifted), pat (a ball in vain), wake, slip is not used, end.
 */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { bossPrey } from "../attack.ts";
import { hitHero } from "../caught.ts";
import { calm } from "../crooks/state.ts";
import { covers, endWarning, findWarning, warnLine } from "../danger.ts";
import { clamp, dirX, dirZ, distToLine, headingOf, hyp, turnTo } from "../math.ts";
import { pushOut } from "../ground.ts";
import { BALL } from "../tuning.ts";
import { win } from "../waves.ts";
import { BOSS, active, addUnit, at, flatDist, isAwake, partnerOf, say, setAct, units, type Body, type World } from "../world.ts";
import { makeBulk, makeSpot, type BossRules, type Bulk, type Spot } from "./boss.ts";
import { PICTURES, along, dotsOf, longOf } from "./scribble-lines.ts";

/** slot: on which of the two pictures. from: it is on the floor as soon as so much is drawn. */
type Part = NonNullable<Boss["parts"]>[number] & { slot: number; from: number };

/** More of them cannot be shown (see worlds/crayon). */
export const DOTS = 24;
const FIGURE = DOTS;
const SMALL = 0.6;
/** He bends down to his picture, so that he hides less of it. */
const BENT = 0.72;
const R = 1.1;
const TIME = { enter: 3.2, brief: 1.6, hello: 0.5, pause: 0.5, ready: 0.7, admire: 2, late: 0.7, rise: 1.2, stare: 1.1, stamp: 1.2, tangle: 0.8, tangled: 5, snap: 0.9, untangle: 0.7, pack: 0.8, flop: 0.8, flat: 0.9 };
const LION = 0, ROCKET = 1, BUTTERFLY = 2, FLOWER = 3, SELF = 4;
/** By crayon. time: seconds to draw. need: this share of the lines has to go, a little less after each try in vain. dots: places to rub on the one that counts, and on the doodle beside it. */
const ROUNDS = [
  { pics: [LION], time: 10, need: 0.5, dots: [24], size: 1, figure: 0.42 },
  { pics: [ROCKET], time: 6.5, need: 0.6, dots: [22], size: 1, figure: 0.42 },
  { pics: [BUTTERFLY, FLOWER], time: 11, need: 0.6, dots: [15, 9], size: 1, figure: 0.42 },
  { pics: [SELF], time: 9.5, need: 0.65, dots: [24], size: 1.08, figure: 0.52 },
];
/** So far from the tip he stands. */
const BEHIND = 2.8;
/** Two pictures: so far from the middle to each side, drawn in so many pieces each, and so long from one to the other. */
const PAIR = { side: 4.7, pieces: 3, hop: 0.45 };
/** The show: a small lion before him. */
const SHOW = { dots: 12, size: 0.45, draw: 2.2, walk: 1.1, speed: 1.6, ahead: 5.5, figure: 0.3, reach: 0.9 };
/** Where the middle of a picture is: before the hero as the camera looks, and near the middle of the sheet. */
const PLACE = { ahead: 8.5, off: 3, pair: 1.4 };
/** reach: so near a hero has to pass. less, least: what a try in vain takes off the need. */
const RUB = { reach: 1.7, speed: 2, time: 0.12, less: 0.08, least: 0.36, /** What the partner does by herself in the last one. */ partner: 7, alone: 0.75, show: 4, demo: 3 };
/**
 * Help: nothing, after the first tries in vain (`from`), and after one more. need: so much less is enough, down to `least`. reach: so much wider the hero rubs. hers: places that the partner takes,
 * and the player has to do `mine` at least. longer: so many seconds more he lies there, tangled and dizzy. size: of the picture. ahead, off: it is so far before the hero, and may be so much farther from the middle, off for one and for two.
 */
const AID = { from: 2, need: [0, 0.2, 0.3], least: [RUB.least, 0.17, 0.17], reach: [0, 0.9, 1.35], hers: [0, 8, 10], mine: [2, 2, 1], longer: [0, 3, 5], size: [1, 0.84, 0.76], ahead: [1, 0.48, 0.22], off: [[0, 3.4, 5.1], [0, 1.8, 2.7]] };
/** Meters in a second. */
const STAGGER = 1.6;
/** Nobody who hammers the button gets it: on the average of so many seconds. */
const HAMMERS = 5;
const CALMER = 15;
const FIGURES = { speed: 3.4, turn: 2.6, near: 2.8, least: 0.7, most: 3.4, from: 1.3, to: 3, w: 3.2, lands: 0.62 };

const boss = (w: World) => w.state.boss!;
const parts = (b: Boss) => b.parts as Part[];
const figure = (b: Boss) => parts(b)[FIGURE];
const round = (b: Boss) => ROUNDS[clamp(4 - b.x.left, 0, 3)];
const STANDS = new Set(["still", "ready", "admire", "stare", "stamp", "tangle", "tangled", "snap", "untangle"]);
const AWAKE = new Set([...STANDS, "walk", "draw"]);
const OPEN = new Set(["tangle", "tangled"]);
/** While a picture is on the floor and can be rubbed out. */
const wet = (b: Boss) => b.act === "draw" || (b.act === "admire" && b.t < TIME.late);

function go(it: { act: string; t: number; dur: number }, act: string, dur = 0): void {
  it.act = act;
  it.t = 0;
  it.dur = dur;
}
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: boss(w).stage });
const now = (b: Boss, t: number) => b.t >= t && b.t - STEP < t;
function look(b: Boss, x: number, z: number, rate: number): void {
  b.x.tx = x;
  b.x.tz = z;
  if (hyp(x - b.pos[0], z - b.pos[2]) > 0.3) b.heading = turnTo(b.heading, headingOf(x - b.pos[0], z - b.pos[2]), rate * STEP);
}
function lookAtHero(w: World, b: Boss): void {
  const p = active(w).pos;
  look(b, p[0], p[2], 6);
}

// --- The pictures on the floor

const spot = { x: 0, z: 0 };
/** A point of a picture on the floor. */
function onFloor(b: Boss, i: number, x: number, z: number): typeof spot {
  const c = Math.cos(b.x[`turn${i}`]);
  const s = Math.sin(b.x[`turn${i}`]);
  const k = b.x[`size${i}`];
  spot.x = b.x[`px${i}`] + (x * c - z * s) * k;
  spot.z = b.x[`pz${i}`] + (x * s + z * c) * k;
  return spot;
}
function tipOf(b: Boss, i: number): typeof spot {
  const p = along(b.x[`pic${i}`] - 1, b.x[`drawn${i}`]);
  return onFloor(b, i, p[0], p[1]);
}
function wipe(b: Boss): void {
  for (const i of [0, 1]) b.x[`pic${i}`] = b.x[`drawn${i}`] = 0;
  for (const p of parts(b)) if (p.id === "dot") {
    p.act = "none";
    p.t = 0;
  }
  b.x.rub = b.x.last = 0;
  delete b.x.tipx;
  delete b.x.tipz;
}
const many = new Map<string, ReturnType<typeof dotsOf>>();
function dots(which: number, n: number): ReturnType<typeof dotsOf> {
  const key = `${which} ${n}`;
  if (!many.has(key)) many.set(key, dotsOf(which, longOf(which) / n));
  return many.get(key)!;
}
/** The places on picture i that can be rubbed out, from part n on. */
function putDots(b: Boss, i: number, which: number, many: number, n: number): number {
  dots(which, many).forEach(([dx, dz], d) => {
    const p = parts(b)[n++];
    const s = onFloor(b, i, dx, dz);
    p.act = "dot";
    p.pos[0] = s.x;
    p.pos[2] = s.z;
    p.slot = i;
    p.from = (d + 0.5) / many;
  });
  return n;
}
/** The next picture gets its place, and its dots. */
function lay(w: World, b: Boss): void {
  const r = round(b);
  const a = active(w);
  const c = w.camera;
  const ahead = PLACE.ahead * AID.ahead[b.x.aid];
  let x = a.pos[0] + dirX(c) * ahead;
  let z = a.pos[2] + dirZ(c) * ahead;
  const two = r.pics.length > 1;
  const k = Math.min(1, ((two ? PLACE.pair : PLACE.off) + AID.off[two ? 1 : 0][b.x.aid]) / (hyp(x, z) || 1));
  x *= k;
  z *= k;
  wipe(b);
  b.x.real = two && w.rnd() < 0.5 ? 1 : 0;
  let n = 0;
  r.pics.forEach((which, j) => {
    const i = two && b.x.real === 1 ? 1 - j : j;
    const size = r.size * AID.size[b.x.aid];
    const side = two ? (i ? 1 : -1) * PAIR.side * AID.size[b.x.aid] : 0;
    b.x[`pic${i}`] = which + 1;
    b.x[`px${i}`] = x + Math.cos(c) * side;
    b.x[`pz${i}`] = z + Math.sin(c) * side;
    b.x[`turn${i}`] = c;
    b.x[`size${i}`] = size;
    b.x[`drawn${i}`] = 0;
    b.x[`strong${i}`] = 1;
    n = putDots(b, i, which, r.dots[j], n);
  });
  const alone = b.x.left === 1 && !partnerOf(w) ? RUB.alone : 1;
  b.x.need = Math.ceil(r.dots[0] * Math.max(AID.least[b.x.aid], r.need - RUB.less * b.x.vain - AID.need[b.x.aid]) * alone);
  b.x.drawing = 0;
  b.x.call = -1;
  b.x.own = 0;
  b.x.giggle = 0;
  b.x.waits = 0;
}
/** The small lion of the show, between him and the middle. Only the partner can rub something out there. */
function layShow(w: World, b: Boss): void {
  const d = hyp(b.pos[0], b.pos[2]) || 1;
  b.x.demo = 1;
  b.x.pic0 = LION + 1;
  b.x.px0 = b.pos[0] - (b.pos[0] / d) * SHOW.ahead;
  b.x.pz0 = b.pos[2] - (b.pos[2] / d) * SHOW.ahead;
  b.x.turn0 = w.camera;
  b.x.size0 = SHOW.size;
  b.x.drawn0 = b.x.real = b.x.own = 0;
  putDots(b, 0, LION, SHOW.dots, 0);
}
const drawTime = (w: World, b: Boss) => round(b).time * (1 + 0.12 * Math.min(3, b.x.vain) + 0.15 * Math.max(0, w.tune.ease));
const isThere = (b: Boss, p: Part) => p.act === "dot" && b.x[`drawn${p.slot}`] >= p.from;
const isOpen = (b: Boss, p: Part) => isThere(b, p) && p.t === 0;

/** Draws on. The two of a pair grow in turns, and in between he hops over. */
function draw(b: Boss): void {
  const k = Math.min(1, b.t / b.dur);
  if (b.x.demo || round(b).pics.length < 2) {
    b.x.drawn0 = k;
    return;
  }
  const n = PAIR.pieces * 2;
  const hop = PAIR.hop / b.dur;
  const piece = (1 - hop * (n - 1)) / n;
  const j = Math.min(n - 1, Math.floor(k / (piece + hop)));
  const inside = (k - j * (piece + hop)) / piece;
  const i = j % 2;
  b.x.drawing = i;
  b.x[`drawn${i}`] = Math.min(1, ((j >> 1) + Math.min(1, inside)) / PAIR.pieces);
  if (inside <= 1 || k >= 1) {
    delete b.x.tipx;
    delete b.x.tipz;
    return;
  }
  const u = ((inside - 1) * piece) / hop;
  const from = tipOf(b, i);
  const x = from.x;
  const z = from.z;
  const to = tipOf(b, 1 - i);
  b.x.tipx = x + (to.x - x) * u;
  b.x.tipz = z + (to.z - z) * u;
}
function tip(b: Boss): typeof spot {
  if (b.x.tipx === undefined) return tipOf(b, b.x.drawing);
  spot.x = b.x.tipx;
  spot.z = b.x.tipz;
  return spot;
}
/** He stands behind the tip, as the camera looks, and away from the hero, so that he hides neither the line nor the hero. His arm is a line too: it is as long as he wants. */
function follow(w: World, b: Boss, speed: number): number {
  const p = tip(b);
  const a = active(w).pos;
  const near = hyp(p.x - a[0], p.z - a[2]) || 1;
  // Never between the picture and the camera: then he stands to the side of the tip.
  const fx = dirX(w.camera);
  const fz = dirZ(w.camera);
  const ahead = ((p.x - a[0]) * fx + (p.z - a[2]) * fz) / near;
  const aside = (-(p.x - a[0]) * fz + (p.z - a[2]) * fx) / near;
  const out = Math.max(0.4, ahead + 0.6);
  const wx = fx * out - fz * aside;
  const wz = fz * out + fx * aside;
  const l = hyp(wx, wz) || 1;
  const x = p.x + (wx / l) * BEHIND;
  const z = p.z + (wz / l) * BEHIND;
  const d = hyp(x - b.pos[0], z - b.pos[2]);
  const s = Math.min(d, speed * STEP);
  if (d > 1e-6) {
    b.pos[0] += ((x - b.pos[0]) / d) * s;
    b.pos[2] += ((z - b.pos[2]) / d) * s;
  }
  look(b, p.x, p.z, 12);
  return d - s;
}

/** Whoever runs over a line takes it with him. */
function rubBy(w: World, b: Boss, u: Body, most = 99, reach = RUB.reach): number {
  let n = 0;
  if (u.act === "squashed" || u.act === "turned" || hyp(u.vel[0], u.vel[2]) < RUB.speed) return n;
  for (const p of parts(b)) {
    if (n >= most || !isOpen(b, p) || hyp(p.pos[0] - u.pos[0], p.pos[2] - u.pos[2]) > reach) continue;
    p.t = 0.001;
    p.heading = headingOf(u.vel[0], u.vel[2]);
    n++;
    if (p.slot === b.x.real) {
      b.x.last = b.t;
      tell(w, "rub", p.pos);
    } else if (!b.x.giggle) {
      b.x.giggle = 1;
      tell(w, "fooled", p.pos);
    }
  }
  return n;
}
/** So many places the partner takes in this picture: in the last one what is near her, in the first one she shows it once, and more after some tries in vain. */
function hers(b: Boss): number {
  const base = b.x.left === 1 ? RUB.partner : b.x.show === 1 ? RUB.show : 0;
  return b.x.aid ? Math.min(Math.max(base, AID.hers[b.x.aid]), b.x.need - AID.mine[b.x.aid]) : base;
}
const gone = (b: Boss) => parts(b).filter((p) => p.act === "dot" && p.slot === b.x.real && p.t > 0).length;
function rubOut(w: World, b: Boss): void {
  for (const p of parts(b)) if (p.act === "dot" && p.t > 0) p.t = Math.min(1, p.t + STEP / RUB.time);
  const u = partnerOf(w);
  if (b.x.demo) {
    if (u && b.act === "draw") b.x.own += rubBy(w, b, u, RUB.demo - b.x.own, SHOW.reach);
    return;
  }
  if (!wet(b)) return;
  rubBy(w, b, active(w), 99, RUB.reach + AID.reach[b.x.aid]);
  if (u) b.x.own += rubBy(w, b, u, hers(b) - b.x.own);
  if (b.x.show === 1 && b.x.own >= RUB.show) b.x.show = 2;
  b.x.rub = Math.min(1, gone(b) / b.x.need);
  if (b.x.rub < 1) return;
  b.x.call = -1;
  go(b, "stare", TIME.stare);
  tell(w, "spoiled");
}
/** The line that is nearest to somebody. The one that he was shown before stays the one until it is gone, or another one is much nearer. */
function nearest(b: Boss, from: V3, keep: number): number {
  let best = Infinity;
  let found = -1;
  parts(b).forEach((p, i) => {
    if (!isOpen(b, p) || p.slot !== b.x.real) return;
    const d = flatDist(p.pos, from) - (i === keep ? 2 : 0);
    if (d >= best) return;
    best = d;
    found = i;
  });
  return found;
}

/** Two crooks hold their lids before the rocket. */
function lids(w: World, b: Boss): void {
  if (b.x.lids || b.x.left !== 3) return;
  b.x.lids = 1;
  const a = active(w);
  const have = units(w).filter((u) => u.side === "crook" && isAwake(u)).length;
  const places = w.spec.crookStarts.filter((p) => flatDist(p, a.pos) > 6).sort((p, q) => hyp(p[0] - b.x.px0, p[2] - b.x.pz0) - hyp(q[0] - b.x.px0, q[2] - b.x.pz0));
  for (let i = 0; i < 2 - have; i++) {
    const u = addUnit(w, "crook", "shield", places[i][0], 0, places[i][2]);
    u.heading = headingOf(a.pos[0] - u.pos[0], a.pos[2] - u.pos[2]);
    w.state.left++;
  }
}

const lidded = (w: World) => units(w).filter((u) => u.side === "crook" && u.kind === "shield" && isAwake(u));
/** It is over: up with the lids. */
function wakeLids(w: World): void {
  for (const u of lidded(w)) if (u.act === "rest") u.dur = u.t;
}

// --- The figure

function stand(w: World, b: Boss): void {
  const f = figure(b);
  const i = b.x.real;
  const which = b.x[`pic${i}`] - 1;
  const feet = Math.max(...PICTURES[which].flatMap((line) => line.map((p) => p[1])));
  const p = onFloor(b, i, 0, feet);
  go(f, "rise", TIME.rise);
  f.pos[0] = p.x;
  f.pos[1] = 0;
  f.pos[2] = p.z;
  f.heading = b.x[`turn${i}`] + Math.PI;
  b.x.fig = which + 1;
  b.x.figsize = b.x.demo ? SHOW.figure : round(b).figure;
  b.x.strong0 = b.x.strong1 = 0;
  tell(w, "stand", f.pos);
}
function aim(w: World, b: Boss): void {
  const f = figure(b);
  const d = findWarning(w, b.x.m0);
  if (d?.shape.kind !== "line") return;
  const k = b.x.figsize / 0.42;
  d.pos[0] = f.pos[0] + dirX(f.heading) * FIGURES.from * k;
  d.pos[2] = f.pos[2] + dirZ(f.heading) * FIGURES.from * k;
  d.shape.to[0] = f.pos[0] + dirX(f.heading) * FIGURES.to * k;
  d.shape.to[2] = f.pos[2] + dirZ(f.heading) * FIGURES.to * k;
}
function drop(w: World, b: Boss): void {
  endWarning(w, b.x.m0);
  b.x.m0 = 0;
}
function stepFigure(w: World, b: Boss): void {
  const f = figure(b);
  if (f.act === "none") return;
  const p = bossPrey(w);
  const dx = p.pos[0] - f.pos[0];
  const dz = p.pos[2] - f.pos[2];
  const d = hyp(dx, dz);
  const line = findWarning(w, b.x.m0);
  if (f.act === "rise") {
    if (f.t >= f.dur) go(f, "walk", 9);
  } else if (f.act === "walk" && b.x.demo) {
    f.pos[0] += dirX(f.heading) * SHOW.speed * STEP;
    f.pos[2] += dirZ(f.heading) * SHOW.speed * STEP;
    if (f.t >= SHOW.walk) go(f, "flop", TIME.flop);
  } else if (f.act === "walk") {
    const free = !line || line.dur - line.t > w.tune.commit;
    if (free && d > 0.3) f.heading = turnTo(f.heading, headingOf(dx, dz), FIGURES.turn * STEP);
    if (!line) {
      if (d > FIGURES.near) {
        const s = Math.min(d - FIGURES.near, FIGURES.speed * STEP);
        f.pos[0] += dirX(f.heading) * s;
        f.pos[2] += dirZ(f.heading) * s;
      }
      if (f.t > FIGURES.least && (d < FIGURES.near + 0.6 || f.t > FIGURES.most)) {
        b.x.m0 = warnLine(w, f.pos, f.pos[0], f.pos[2], FIGURES.w * (b.x.figsize / 0.42), Math.max(1.4, w.tune.bossWarn)).id;
        aim(w, b);
      }
      return;
    }
    if (free) aim(w, b);
    // It lands at the moment at which the warning ends.
    if (line.dur - line.t <= TIME.flop * FIGURES.lands) go(f, "flop", TIME.flop);
  } else if (f.act === "flop") {
    if (line && line.t >= line.dur) {
      for (const u of units(w)) if (u.side === "hero" && covers(line, u.pos[0], u.pos[2])) hitHero(w, u, "flop");
      drop(w, b);
      tell(w, "flop", f.pos);
    }
    if (b.x.demo && f.t >= f.dur * FIGURES.lands && f.t - STEP < f.dur * FIGURES.lands) tell(w, "flop", f.pos);
    if (f.t >= f.dur && !line) go(f, "flat", TIME.flat);
  } else if (f.t >= f.dur) {
    go(f, "none");
    b.x.fig = 0;
  }
}

// --- What he does

/** One more try in vain. */
function failed(b: Boss): void {
  b.x.vain++;
  if (b.x.mash < HAMMERS && (b.x.aid || b.x.vain >= AID.from)) b.x.aid = Math.min(2, b.x.aid + 1);
}
function next(w: World, b: Boss): void {
  lay(w, b);
  go(b, "walk");
}
function free(w: World, b: Boss): void {
  b.x.left--;
  b.x.vain = b.x.lids = 0;
  wipe(b);
  wakeLids(w);
  go(b, "snap", TIME.snap);
  tell(w, "snap");
}
const ACTS: Record<string, (w: World, b: Boss) => void> = {
  enter(w, b) {
    lookAtHero(w, b);
    if (b.t < b.dur || w.state.brief) return;
    layShow(w, b);
    go(b, "ready", TIME.ready);
  },
  still(w, b) {
    const f = figure(b);
    if (f.act === "none") lookAtHero(w, b);
    else {
      look(b, f.pos[0], f.pos[2], 5);
      b.t = 0;
      return;
    }
    if (b.t >= b.dur && w.state.phase === "boss") next(w, b);
  },
  walk(w, b) {
    if (follow(w, b, 9) > 0.05 && b.t < 2.5) return;
    go(b, "ready", TIME.ready);
    lids(w, b);
  },
  ready(w, b) {
    follow(w, b, 9);
    if (b.t < b.dur) return;
    go(b, "draw", b.x.demo ? SHOW.draw : drawTime(w, b));
    tell(w, "draw");
  },
  draw(w, b) {
    draw(b);
    follow(w, b, 26);
    if (b.x.demo) {
      if (b.t < b.dur) return;
      stand(w, b);
      go(b, "still", 9);
      return;
    }
    // Nobody has understood it yet: once she runs over a few lines.
    if (b.x.left === 4 && !b.x.show && b.t > b.dur * 0.45 && gone(b) < 2) b.x.show = 1;
    if (b.t < b.dur) return;
    go(b, "admire", TIME.admire);
    tell(w, "done");
  },
  admire(w, b) {
    lookAtHero(w, b);
    if (now(b, TIME.late)) stand(w, b);
    if (b.t < b.dur) return;
    if (b.x.show === 1) b.x.show = 2;
    failed(b);
    wipe(b);
    go(b, "still", w.tune.bossRest * 0.5);
  },
  stare(w, b) {
    const i = nearest(b, b.pos, -1);
    const p = parts(b).find((q) => q.act === "dot" && q.t > 0) ?? parts(b)[Math.max(0, i)];
    look(b, p.pos[0], p.pos[2], 8);
    if (b.t < b.dur) return;
    go(b, "stamp", TIME.stamp);
    tell(w, "stamp");
  },
  stamp(w, b) {
    lookAtHero(w, b);
    if (b.t < b.dur) return;
    go(b, "tangle", TIME.tangle);
    tell(w, "tangle");
    // The crooks forget their lids and stare at him. So the one kick that counts is never stopped by them.
    for (const u of lidded(w)) {
      calm(w, u);
      setAct(u, "rest", 99);
    }
  },
  tangle(_w, b) {
    // The line comes off the floor, and winds itself around him.
    b.x.strong0 = b.x.strong1 = Math.max(0, 1 - b.t / b.dur);
    if (b.t >= b.dur) go(b, "tangled", TIME.tangled + AID.longer[b.x.aid]);
  },
  tangled(w, b) {
    lookAtHero(w, b);
    // Whoever has his hands full gets the time to empty them.
    if (w.state.grabs === "toss" && b.x.waits < 6) {
      b.x.waits += STEP;
      b.t -= STEP;
    }
    if (b.t < b.dur + w.tune.dizzyMore) return;
    failed(b);
    wipe(b);
    wakeLids(w);
    go(b, "untangle", TIME.untangle);
    tell(w, "untangle");
  },
  snap(w, b) {
    if (b.t < b.dur) return;
    if (b.x.left > 0) {
      b.stage = Math.min(3, 5 - b.x.left);
      go(b, "still", TIME.pause);
      return;
    }
    go(b, "pack", TIME.pack);
    tell(w, "pack");
  },
  untangle(w, b) {
    if (b.t >= b.dur) next(w, b);
  },
  pack(w, b) {
    if (b.t < b.dur) return;
    go(b, "dizzy", 7 + AID.longer[b.x.aid] + w.tune.dizzyMore);
    say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
    tell(w, "full");
  },
  dizzy(w, b) {
    // Whoever was too late to lift him once finds him coming, dizzy as he is.
    const a = active(w).pos;
    const d = flatDist(a, b.pos);
    if (b.x.wakes && b.x.mash < HAMMERS && d > 2.4) {
      b.pos[0] += ((a[0] - b.pos[0]) / d) * STAGGER * STEP;
      b.pos[2] += ((a[2] - b.pos[2]) / d) * STAGGER * STEP;
      pushOut(w.ground, b.pos, R);
    }
    if (b.t < b.dur) return;
    b.x.wakes++;
    // He has found one more crayon.
    b.x.left = 1;
    tell(w, "wake");
    go(b, "untangle", TIME.untangle);
  },
  carried(_w, b) {
    b.size += (SMALL - b.size) * Math.min(1, STEP * 14);
  },
  flying() {},
  jailed(w, b) {
    if (b.t >= b.dur && w.state.phase !== "won") win(w);
  },
};

const bodySpot = makeSpot(BOSS);
const some: Spot[] = [];
const body = makeBulk(0, R);
const paper = makeBulk(1.5, 0.85);
const solid: Bulk[] = [];
const shown: V3[] = [];

export const scribble: BossRules = {
  intro: TIME.enter + TIME.ready + SHOW.draw + TIME.rise + SHOW.walk + TIME.flop + TIME.flat + TIME.hello,
  create(w, stage) {
    const p = w.spec.bossStart;
    const a = active(w);
    const part = (id: string): Part => ({ id, pos: [p[0], 0, p[2]], heading: 0, act: "none", t: 0, dur: 0, slot: 0, from: 0 });
    return {
      id: "scribble", pos: [p[0], 0, p[2]], vel: [0, 0, 0], heading: headingOf(a.pos[0] - p[0], a.pos[2] - p[2]), stage, act: "enter", t: 0, dur: w.state.brief ? TIME.brief : TIME.enter, size: 1, solid: 0,
      parts: [...Array.from({ length: DOTS }, () => part("dot")), part("figure")],
      x: {
        left: 5 - stage, pic0: 0, px0: 0, pz0: 0, turn0: 0, size0: 1, drawn0: 0, strong0: 1, pic1: 0, px1: 0, pz1: 0, turn1: 0, size1: 1, drawn1: 0, strong1: 1, drawing: 0, real: 0,
        tx: a.pos[0], tz: a.pos[2], rub: 0, fig: 0, figsize: 0.42, vain: 0, m0: 0, need: 0, show: 0, own: 0, seen: 0, call: -1, giggle: 0, last: 0, lids: 0, demo: 0, waits: 0, aid: 0, mash: 0, wakes: 0,
      },
    };
  },
  begin(w) {
    const b = boss(w);
    b.x.demo = b.x.fig = 0;
    go(figure(b), "none");
    wipe(b);
    go(b, "still", TIME.pause);
  },
  step(w) {
    const b = boss(w);
    b.t += STEP;
    if (w.state.phase === "boss") b.x.mash += (w.cheek.vain - b.x.mash) * (STEP / CALMER);
    figure(b).t += STEP;
    ACTS[b.act](w, b);
    if (AWAKE.has(b.act)) b.size += clamp((b.act === "draw" && !b.x.demo ? BENT : 1) - b.size, -STEP, STEP);
    stepFigure(w, b);
    rubOut(w, b);
    b.solid = b.act === "tangled" || b.act === "dizzy" ? 1 : 0;
  },
  spots(w) {
    const b = boss(w);
    some.length = 0;
    if (!AWAKE.has(b.act)) return some;
    bodySpot.x = b.pos[0];
    bodySpot.z = b.pos[2];
    bodySpot.r = R;
    bodySpot.sure = OPEN.has(b.act);
    some.push(bodySpot);
    return some;
  },
  bulks(w) {
    const b = boss(w);
    const f = figure(b);
    solid.length = 0;
    // Not while he draws: nobody is pushed off the lines.
    if (STANDS.has(b.act)) {
      body.x = b.pos[0];
      body.z = b.pos[2];
      solid.push(body);
    }
    if (f.act === "walk") {
      paper.x = f.pos[0];
      paper.z = f.pos[2];
      paper.heading = f.heading;
      solid.push(paper);
    }
    return solid;
  },
  ball(w, x, z, tx, tz) {
    const b = boss(w);
    if (!AWAKE.has(b.act) || b.x.seen === w.kick.id || distToLine(b.pos[0], b.pos[2], x, z, tx, tz) > R + BALL.r) return null;
    b.x.seen = w.kick.id;
    if (OPEN.has(b.act)) {
      say(w, { type: "ballHit", unit: BOSS, pos: at(b.pos), row: 0 });
      free(w, b);
      return "hit";
    }
    say(w, { type: "ballBlocked", pos: [tx, 0.45, tz], why: "wall" });
    tell(w, "pat");
    return "blocked";
  },
  bomb(w, x, z, r) {
    const b = boss(w);
    if (!OPEN.has(b.act) || hyp(b.pos[0] - x, b.pos[2] - z) > r + R) return false;
    say(w, { type: "ballHit", unit: BOSS, pos: at(b.pos), row: 0 });
    free(w, b);
    return true;
  },
  grab(x, z, reach, w) {
    const b = boss(w);
    return b.act === "dizzy" && hyp(b.pos[0] - x, b.pos[2] - z) < reach ? BOSS : null;
  },
  posOf: (w) => boss(w).pos,
  turn(w, _id, heading) {
    boss(w).heading = heading;
  },
  show(w) {
    const b = boss(w);
    shown.length = 0;
    // The small lion of the show: the friends go aside.
    if (b.x.demo && b.x.pic0) shown.push([b.x.px0, 0, b.x.pz0]);
    else if (wet(b) && b.x.call >= 0) shown.push(parts(b)[b.x.call].pos);
    return shown;
  },
  /** The partner goes over the lines herself: in the show, in the last picture, once in the first one, and whenever it was in vain for long. */
  across(w, u) {
    const b = boss(w);
    if (b.x.demo) {
      if (b.x.own >= RUB.demo || (b.act !== "ready" && b.act !== "draw")) return null;
      const i = nearest(b, u.pos, -1);
      return i < 0 ? [b.x.px0, 0, b.x.pz0] : parts(b)[i].pos;
    }
    if (!wet(b) || b.x.own >= hers(b)) return null;
    const i = nearest(b, u.pos, -1);
    return i < 0 ? null : parts(b)[i].pos;
  },
  carried(w) {
    go(boss(w), "carried");
  },
  thrown(w) {
    boss(w).size = SMALL;
    go(boss(w), "flying");
  },
  plopped(w) {
    boss(w).size = 1;
    go(boss(w), "dizzy", 2.4 + w.tune.dizzyMore);
  },
  jailed(w) {
    const b = boss(w);
    const d = w.ground.door;
    b.pos[0] = d.x - d.nx * 2;
    b.pos[1] = 0;
    b.pos[2] = d.z - d.nz * 2;
    go(b, "jailed", 2.4);
    tell(w, "end");
  },
  hint(w) {
    const b = boss(w);
    if (b.act === "dizzy") return { hint: "grab", at: b.pos };
    if (OPEN.has(b.act)) return { hint: "kick", at: b.pos, first: true };
    if (!wet(b) || b.x.demo) return null;
    b.x.call = nearest(b, active(w).pos, b.x.call);
    if (b.x.call < 0) return null;
    // Always for the lion. Later when he has tried in vain, or when he only watches. Which of the two is the real one is his to find, the first time.
    const waits = b.x.vain > 0 || (round(b).pics.length < 2 && b.t - b.x.last > 3);
    return b.x.left === 4 || waits ? { hint: "rub", at: parts(b)[b.x.call].pos } : null;
  },
};
