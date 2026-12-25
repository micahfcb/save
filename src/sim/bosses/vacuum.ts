/**
 * The chalk vacuum. He does not chase heroes. The played hero leaves a line of yellow chalk on the floor, and he follows it and eats it.
 * Lead him round a peg: his cord winds up, gets tight, and the plug pops out of the wall.
 *
 * SIZE. 1 in the arena, 0.42 when he is carried. `pos` is his middle on the ground, 1.7 m from there to the front of his mouth.
 *
 * ACTS (boss.act)
 *   enter 3 (1.8 after a loss)      he draws himself and plugs himself in. Then the show: he follows a line that draws itself round a peg, and the plug pops out (intro, nobody can be hurt).
 *                When he wakes up he does it from PLUG on: only the plug
 *   follow       along the line, or to a peg that he wants to wipe away
 *   still        he has caught up, or there is no line
 *   swell        the hero is near: a warned lane, `far` long and `wide` wide
 *   suck 1.2     whoever is in the lane in its first half second is hit. The lane stays that long
 *   gulp 0.8, spit 0.6    a ball or sprinkles went in, and come out again, harmless
 *   wipe 2       stage 3: he rubs out the peg at tx, tz. One at a time, never one with the cord round it, and it comes back later
 *   tight 1.2, pop 1.1    the cord is at its end. Then dizzy, carried, flying, jailed, slip 1.5
 *
 * THE CORD. cord.ts has the sums, for the picture too. What counts is how far it lies round the pegs (`wound`), and not its length:
 * otherwise running away in a straight line would pull the plug. A second peg counts like almost half a round. After a long time in vain less is enough (`patience`).
 *
 * THE LESSON. Whoever has found no plug for a while sees it once more: the partner flies round the peg, the yellow line is hers as long as that lasts (`teach` 1: thick), and he follows it.
 * He never pops by that, and attacks nobody meanwhile. What is missing then is for the player, and after each lesson less is enough. The event `teach` is its beginning, `turn` is when the line is the player's again.
 *
 * PARTS: the line, oldest dot first, the last one is the hero: id "line", pos, t, dur. At most 24.
 *
 * X: sx, sz (socket), n (0 to 4), p0, d0, w0 to p3, d3, w3 (where the cord lies round a peg: its number, side, radians; the same peg can come twice), long, tight (0 to 1), tx, tz (where he looks), far, wide (the lane from his middle),
 *    gone0 to gone2 (0 to 1), turns (how far round, 1 = enough), m0 (his warning), ball (1: he holds it), teach (1: the line is the partner's).
 *    Own memory: rest (seconds until he may attack), vain (seconds without a plug), aim (the peg of the arrow), way (its direction), wipe (seconds until he wants a peg), goal (that peg), seen (the last kick), told, wakes (each one makes him dizzy for longer), show, full,
 *    lessons (so many so far: so much gentler it is), had (1: one of them in this stage), due (at which `vain` the next one is), stay (seconds that he still waits at the peg), took, round, was (seconds of it, radians that she has flown, where she was), mash (how much the button is hammered).
 */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { hitHero } from "../caught.ts";
import { cordLength, cordPath, wind, type Peg, type Wrap } from "../cord.ts";
import { covers, endWarning, findWarning, warnLine } from "../danger.ts";
import { cast, isFree, pushOut } from "../ground.ts";
import { TAU, clamp, dirX, dirZ, distToLine, headingOf, hyp, turnTo, wrap } from "../math.ts";
import { MOST, draw } from "../trail.ts";
import { sendHunter, win } from "../waves.ts";
import { BOSS, active, at, flatDist, isFit, partnerOf, say, units, type World } from "../world.ts";
import { makeBulk, makeSpot, type BossRules, type Bulk, type Spot } from "./boss.ts";
import { keepOpen } from "./move.ts";

const SMALL = 0.42;
const SOCKET = { x: 6.5, z: -12 };
const TIME = { enter: 3, brief: 1.8, suck: 1.2, hits: 0.5, gulp: 0.8, spit: 0.6, wipe: 2, tight: 1.2, pop: 1.1, slip: 1.5 };
/** In `enter` the plug flies from here on. */
const PLUG = 1.65;
/** Faster while the line before him is long, so a quick hero does not lose him, and a slow one is not chased. */
export const PACE = { slow: 3.6, more: 0.27, fast: 7.3 };
/** Dots so near to him are eaten. He begins to suck when the rest of the line is so short. */
const EAT = 2;
const NEAR = { line: 5, hero: 7.5, stop: 3.6 };
const LANE = { far: 9.4, wide: 3.2, from: 1.4 };
/** He keeps this far from the middle of a peg. */
const ROUND = 2.4;
const BODY = 1.9;
/** So near to the peg the hero has to fly, and he himself to roll, that the cord lies tight round it. */
const SNUG = { hero: 6, own: 5 };
/** At so many places the cord can lie round a peg. The same peg may be there twice, with another one between. */
const WRAPS = 4;
/** Somebody has put the tablet down: he waits so long. And whoever hammers the button gets no help with the cord. */
const BREAK = { from: 2, to: 18 };
const HAMMERS = 5;
/** For each stage: rounds of cord that pull the plug, how long the line lives, and its dots. */
const NEED = [0.8, 1.35, 1.35];
const LIFE = [9, 9, 5.5];
const DOTS = [MOST, MOST, 17];
/** A second peg counts so much more, from so many rounds on. */
const SECOND = { more: 0.4, from: 0.2 };
/** After so many seconds in vain less is enough, down to a share. */
const EASY = { from: 20, to: 70, least: 0.75 };
/**
 * The lesson. first, soon, next: after so many seconds in vain, after a lesson in the stage before, and again. r: how far from the peg she flies, turns: how far round. lead: so far ahead of him she waits, in radians. most: so much of what is needed is wound by it at most, after 1, 2 and more lessons.
 * least: what is enough then, instead of EASY.least. wide: so much farther from the peg the hero may fly then, for each lesson. near, waits: the hero has to be so near the peg to see it, or he had so many seconds for that. longest: seconds.
 * stay: so long he waits at the peg afterwards while the hero is somewhere else, so what she has wound is not lost. stagger: whoever was too late to lift him once finds him coming, dizzy as he is, so fast.
 */
const TEACH = { first: 45, soon: 20, next: [28, 24, 18], r: 3.3, ahead: 0.9, turns: 1.1 * TAU, lead: 2.2, most: [0.6, 0.72, 0.8, 0.88], least: [0.62, 0.45, 0.33, 0.25], wide: 1.5, near: 10, waits: 12, longest: 13, stay: 12, stagger: 1.6 };
/** How much he hammers, on the average of so many seconds. */
const CALMER = 15;
/** Seconds until he wants to wipe a peg away, how long it stays away, and how long it grows again. */
const WIPE = { first: 1, next: 24, away: 18, grow: 1.5 };
/** The arrow leads round the peg at this distance, and so far ahead. */
const ARROW = { r: 3.3, ahead: 0.9 };
const SHOW = { peg: 1, r: 3.4, speed: 8, pace: 7.4, look: 1 };

/** What does not fit into numbers. One for each boss, by his object. */
type Memo = { wraps: Wrap[]; /** Of each wrap: how far it was laid while the hero was close, in radians. */ snug: number[]; pegs: Peg[]; real: Peg[]; pen: V3 };
const memos = new WeakMap<Boss, Memo>();
const boss = (w: World) => w.state.boss!;
const memo = (b: Boss) => memos.get(b)!;
const AWAKE = new Set(["follow", "still", "swell", "suck", "gulp", "spit", "wipe", "tight"]);
const CALM = new Set(["follow", "still"]);
const GONE_AWAY = new Set(["carried", "flying", "jailed", "slip"]);
const FAR_OFF = 999;

function go(b: Boss, act: string, dur = 0): void {
  b.act = act;
  b.t = 0;
  b.dur = dur;
}
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: boss(w).stage });
const line = (b: Boss) => b.parts!;

// --- The cord

/** 0 to 1: how much help he gets, because it was in vain for long. */
const patience = (b: Boss) => clamp((b.x.vain - EASY.from) / (EASY.to - EASY.from), 0, 1);
/** So much cord is enough now, in rounds. */
const after = (list: readonly number[], b: Boss) => list[Math.min(b.x.lessons, list.length) - 1];
const least = (b: Boss) => (b.x.lessons ? after(TEACH.least, b) : EASY.least);
const need = (b: Boss) => NEED[b.stage - 1] * (1 - (1 - least(b)) * patience(b));
/** How far the cord lies round the pegs, in rounds. */
function wound(snug: readonly number[]): number {
  let all = 0;
  for (const r of snug) all += r / TAU;
  if (snug.filter((r) => r / TAU >= SECOND.from).length > 1) all += SECOND.more;
  return all;
}
/** A wide loop lies loose: only what he winds while the hero flies close round the peg counts. What comes off always comes off. */
function pull(w: World, b: Boss, before: number, turn: number): void {
  const { wraps, snug, real } = memo(b);
  const last = wraps.length - 1;
  while (snug.length > wraps.length) snug.pop();
  while (snug.length < wraps.length) snug.push(0);
  if (last < 0) return;
  const p = real[wraps[last].peg];
  const more = wraps[last].turn - (before === last ? turn : 0);
  const a = b.x.show ? b.pos : drawer(w, b).pos;
  const near = hyp(a[0] - p.x, a[2] - p.z) < SNUG.hero + TEACH.wide * b.x.lessons && hyp(b.pos[0] - p.x, b.pos[2] - p.z) < SNUG.own + b.x.lessons * 0.5;
  // The partner only shows it: the rest is for the player.
  const full = b.x.teach > 0 && wound(snug) >= after(TEACH.most, b) * need(b);
  snug[last] = clamp(snug[last] + ((near && !full) || more < 0 ? more : 0), 0, wraps[last].turn);
  // On the way to the next peg the one before may come off a little.
  for (let i = 0; i < last; i++) snug[i] = Math.min(snug[i], wraps[i].turn);
}
function cord(w: World, b: Boss): void {
  const m = memo(b);
  if (!AWAKE.has(b.act)) return;
  const before = m.wraps.length - 1;
  const turn = m.wraps[before]?.turn ?? 0;
  wind(SOCKET.x, SOCKET.z, m.wraps, m.pegs, b.pos[0], b.pos[2], WRAPS);
  pull(w, b, before, turn);
  const used = cordLength(cordPath(SOCKET.x, SOCKET.z, m.wraps, m.pegs, b.pos[0], b.pos[2]));
  write(b, m.wraps);
  if (b.act === "tight") return;
  b.x.turns = Math.min(1, wound(m.snug) / need(b));
  b.x.tight = clamp((b.x.turns - 0.5) / 0.5, 0, 1);
  b.x.long = used + 4 * (1 - b.x.tight);
  if (b.x.turns >= 0.75 && !b.x.told) {
    b.x.told = 1;
    tell(w, "nearly");
  } else if (b.x.turns < 0.5) b.x.told = 0;
  if (b.x.turns < 1 || !CALM.has(b.act)) return;
  line(b).length = 0;
  b.x.goal = -1;
  go(b, "tight", TIME.tight);
  tell(w, "tight");
}
function write(b: Boss, wraps: readonly Wrap[]): void {
  b.x.n = wraps.length;
  for (let i = 0; i < WRAPS; i++) {
    b.x[`p${i}`] = wraps[i]?.peg ?? 0;
    b.x[`d${i}`] = wraps[i]?.side ?? 0;
    b.x[`w${i}`] = wraps[i]?.turn ?? 0;
  }
}
/** The plug is out, or goes in again. */
function loose(b: Boss): void {
  memo(b).wraps.length = memo(b).snug.length = 0;
  write(b, []);
  b.x.turns = b.x.tight = b.x.told = 0;
}

// --- The pegs

const stands = (b: Boss, i: number) => b.x[`gone${i}`] < 1;
/** A peg that is wiped away is no wall and catches no cord. */
function setPeg(w: World, b: Boss, i: number, there: boolean): void {
  const m = memo(b);
  m.pegs[i] = there ? m.real[i] : { x: FAR_OFF, z: FAR_OFF, r: m.real[i].r };
  const blocks = w.ground.blocks.filter((k) => k.id.startsWith("peg"));
  if (blocks[i].off === !there) return;
  blocks[i].off = !there;
  w.field.changed();
  if (there) for (const u of units(w)) if (u.act !== "carried" && u.act !== "flying" && u.act !== "jailed") pushOut(w.ground, u.pos, 0.5);
}
/** A peg comes back when neither he nor his cord is in its place. */
function growPegs(w: World, b: Boss): void {
  const m = memo(b);
  m.real.forEach((p, i) => {
    const k = `gone${i}`;
    if (b.x[k] <= 0 || (b.act === "wipe" && b.x.goal === i)) return;
    if (b.x[k] >= 1) {
      b.x.back -= STEP;
      if (b.x.back > 0 || hyp(p.x - b.pos[0], p.z - b.pos[2]) < ROUND + 0.2) return;
      const crossed = !GONE_AWAY.has(b.act) && cordPath(SOCKET.x, SOCKET.z, m.wraps, m.pegs, b.pos[0], b.pos[2]).some((c) => distToLine(p.x, p.z, c.from[0], c.from[1], c.to[0], c.to[1]) < p.r + 0.3);
      if (crossed) return;
      setPeg(w, b, i, true);
      tell(w, "back", [p.x, 0, p.z]);
    }
    b.x[k] = Math.max(0, Math.min(b.x[k], 1 - 1e-6) - STEP / WIPE.grow);
  });
}
/** The next peg that he wants to wipe away, or -1. Only while his cord is round none, and only one at a time. */
function wanted(w: World, b: Boss): number {
  if (b.stage < 3 || b.x.teach || b.x.wipe > 0 || b.x.turns > 0.15 || memo(b).real.some((_, i) => b.x[`gone${i}`] > 0)) return -1;
  const free = memo(b).real.map((_, i) => i).filter((i) => !memo(b).wraps.some((r) => r.peg === i));
  return free.length ? w.rnd.pick(free) : -1;
}

// --- The way of the arrow

const spot: V3 = [0, 0, 0];
/** Round which peg, and in which direction: on with the one that has cord, and then to the next. */
function choose(w: World, b: Boss): number {
  const m = memo(b);
  const a = active(w).pos;
  const last = m.wraps[m.wraps.length - 1];
  const more = b.stage > 1 && m.snug[m.snug.length - 1] / TAU >= 0.7 && m.snug.filter((r) => r / TAU >= SECOND.from).length < 2;
  if (last && !more && last.turn > 0.5) {
    b.x.aim = last.peg;
    b.x.way = -last.side;
    return last.peg;
  }
  let best = -1;
  let value = Infinity;
  m.real.forEach((p, i) => {
    if (!stands(b, i) || b.x.goal === i || (more && last.peg === i)) return;
    const v = hyp(p.x - a[0], p.z - a[2]) + 0.5 * hyp(p.x - b.pos[0], p.z - b.pos[2]) - (b.x.aim === i ? 4 : 0);
    if (v >= value) return;
    value = v;
    best = i;
  });
  if (best >= 0 && best !== b.x.aim) {
    b.x.aim = best;
    // Away from him: on from where he comes.
    const p = m.real[best];
    const off = wrap(Math.atan2(a[2] - p.z, a[0] - p.x) - Math.atan2(b.pos[2] - p.z, b.pos[0] - p.x));
    b.x.way = off >= 0 ? 1 : -1;
  }
  return best;
}
/** The next place on the way round that peg. */
export function arrow(w: World): V3 | null {
  const b = boss(w);
  const i = choose(w, b);
  if (i < 0) return null;
  const p = memo(b).real[i];
  const a = active(w).pos;
  const d = hyp(a[0] - p.x, a[2] - p.z);
  const now = Math.atan2(a[2] - p.z, a[0] - p.x);
  // From far away along the edge of the circle, and then round it.
  const to = now + b.x.way * (d > ARROW.r * 1.4 ? Math.acos(ARROW.r / d) : ARROW.ahead);
  spot[0] = p.x + Math.cos(to) * ARROW.r;
  spot[2] = p.z + Math.sin(to) * ARROW.r;
  if (!isFree(w.ground, spot[0], spot[2], 0.6)) pushOut(w.ground, spot, 0.6);
  return spot;
}

// --- The lesson of the partner

/** Whose line it is. */
const drawer = (w: World, b: Boss) => (b.x.teach && partnerOf(w)) || active(w);
const canTeach = (w: World) => {
  const u = partnerOf(w);
  return !!u && isFit(u) && u.act !== "squashed" && w.state.phase === "boss" && active(w).carries === undefined;
};
function endLesson(w: World, b: Boss): void {
  b.x.teach = 0;
  b.x.rest = Math.max(b.x.rest, 3);
  b.x.stay = b.x.turns > 0.3 ? TEACH.stay : 0;
  tell(w, "turn", active(w).pos);
}
/** Not for somebody who hammers the button, and not while nobody holds the tablet. */
function teach(w: World, b: Boss): void {
  if (b.x.teach) {
    const p = memo(b).real[b.x.aim];
    const u = canTeach(w) ? partnerOf(w)! : null;
    b.x.took += STEP;
    if (!u || b.x.took > TEACH.longest || !AWAKE.has(b.act)) return endLesson(w, b);
    const now = Math.atan2(u.pos[2] - p.z, u.pos[0] - p.x);
    if (hyp(u.pos[0] - p.x, u.pos[2] - p.z) < TEACH.r * 1.5) b.x.round += Math.abs(wrap(now - b.x.was));
    b.x.was = now;
    if (b.x.round > TEACH.turns && b.x.turns > after(TEACH.most, b) - 0.03) endLesson(w, b);
    return;
  }
  if (b.x.vain < b.x.due || !CALM.has(b.act) || b.x.goal >= 0 || b.x.mash >= HAMMERS || w.cheek.idle > BREAK.from || !canTeach(w)) return;
  const i = choose(w, b);
  if (i < 0) return;
  const p = memo(b).real[i];
  const u = partnerOf(w)!.pos;
  if (b.x.vain < b.x.due + TEACH.waits && hyp(active(w).pos[0] - p.x, active(w).pos[2] - p.z) > TEACH.near) return;
  b.x.lessons++;
  b.x.had = 1;
  b.x.due = b.x.vain + after(TEACH.next, b);
  b.x.teach = 1;
  b.x.took = b.x.round = 0;
  b.x.was = Math.atan2(u[2] - p.z, u[0] - p.x);
  line(b).length = 0;
  // Less is enough now. That alone never pulls the plug: what was wound before counts for no more than her part.
  const { snug } = memo(b);
  const over = wound(snug) / (after(TEACH.most, b) * need(b));
  if (over > 1) snug.forEach((v, k) => (snug[k] = v / over));
  tell(w, "teach", [p.x, 0, p.z]);
}

// --- Moving

const goal: V3 = [0, 0, 0];
/** Rolls towards a place, round pegs and what else stands there. */
function roll(w: World, b: Boss, x: number, z: number, speed: number): void {
  const dx = x - b.pos[0];
  const dz = z - b.pos[2];
  const d = hyp(dx, dz);
  if (d < 1e-3) return;
  let ux = dx / d;
  let uz = dz / d;
  // A peg before him: along the circle round it, on the side of the line.
  for (const p of memo(b).pegs) {
    const ox = b.pos[0] - p.x;
    const oz = b.pos[2] - p.z;
    const l = hyp(ox, oz);
    const into = (ux * ox + uz * oz) / l;
    if (l > ROUND + 0.05 || into >= 0) continue;
    const s = ox * uz - oz * ux >= 0 ? 1 : -1;
    ux = (-oz / l) * s;
    uz = (ox / l) * s;
  }
  b.heading = turnTo(b.heading, headingOf(ux, uz), 5 * STEP);
  const step = Math.min(d, speed * STEP);
  b.pos[0] += ux * step;
  b.pos[2] += uz * step;
  keepOff(w, b, b.pos);
}
/** Out of walls and pegs. */
function keepOff(w: World, b: Boss, p: V3): void {
  pushOut(w.ground, p, BODY);
  for (const o of memo(b).pegs) {
    const l = hyp(p[0] - o.x, p[2] - o.z);
    if (l >= ROUND || l < 1e-6) continue;
    p[0] = o.x + ((p[0] - o.x) / l) * ROUND;
    p[2] = o.z + ((p[2] - o.z) / l) * ROUND;
  }
}
/** Somebody has dropped him beside a peg or a wall: he slides to free ground. */
function slide(w: World, b: Boss): void {
  goal[0] = b.pos[0];
  goal[2] = b.pos[2];
  keepOpen(w, goal);
  keepOff(w, b, goal);
  const d = hyp(goal[0] - b.pos[0], goal[2] - b.pos[2]);
  if (d < 1e-4) return;
  const k = Math.min(1, (8 * STEP) / d);
  b.pos[0] += (goal[0] - b.pos[0]) * k;
  b.pos[2] += (goal[2] - b.pos[2]) * k;
}
/** What is left of the line before him, in metres. */
function rest(b: Boss): number {
  const l = line(b);
  return l.length ? hyp(l[0].pos[0] - b.pos[0], l[0].pos[2] - b.pos[2]) + (l.length - 1) * 0.8 : 0;
}
/** He eats what is near him. Where the line crosses itself he takes the freshest one. */
function eat(w: World, b: Boss): void {
  const l = line(b);
  for (let i = l.length - 2; i >= 0; i--) {
    // What lies behind the wall cannot be reached: it counts from farther away there.
    goal[0] = l[i].pos[0];
    goal[1] = 0;
    goal[2] = l[i].pos[2];
    keepOpen(w, goal);
    pushOut(w.ground, goal, BODY);
    if (hyp(goal[0] - b.pos[0], goal[2] - b.pos[2]) > EAT && hyp(l[i].pos[0] - b.pos[0], l[i].pos[2] - b.pos[2]) > EAT) continue;
    l.splice(0, i + 1);
    return;
  }
}

// --- What he does

function calm(w: World, b: Boss): void {
  endWarning(w, b.x.m0);
  b.x.m0 = 0;
}
/** The lane from him towards the hero, as far as something stands in it. */
function point(w: World, b: Boss): void {
  const a = active(w).pos;
  b.heading = turnTo(b.heading, headingOf(a[0] - b.pos[0], a[2] - b.pos[2]), 6 * STEP);
  const x = dirX(b.heading);
  const z = dirZ(b.heading);
  b.x.far = Math.max(4, cast(w.ground, b.pos[0], b.pos[2], x, z, LANE.far, 0.4, "ball"));
  const mark = findWarning(w, b.x.m0);
  if (mark?.shape.kind !== "line") return;
  mark.pos[0] = b.pos[0] + x * LANE.from;
  mark.pos[2] = b.pos[2] + z * LANE.from;
  mark.shape.to[0] = b.pos[0] + x * b.x.far;
  mark.shape.to[2] = b.pos[2] + z * b.x.far;
}
function swell(w: World, b: Boss): void {
  const a = active(w).pos;
  go(b, "swell", Math.max(1.4, w.tune.bossWarn));
  b.x.m0 = warnLine(w, b.pos, a[0], a[2], LANE.wide, b.dur).id;
  point(w, b);
}
/** So long he only follows after an attack. A hero with a crack has twice the time, and whoever has had lessons has more. */
const pause = (w: World, b: Boss) => (2.6 + w.tune.bossRest) * (active(w).cracked ? 2 : 1) + 2 * Math.min(3, b.x.lessons);
const may = (w: World, b: Boss) => !b.x.teach && !(w.cheek.idle > BREAK.from && w.cheek.idle < BREAK.to) && w.state.phase === "boss" && b.x.rest <= 0 && w.state.warnings.length === 0 && active(w).act !== "squashed" && flatDist(active(w).pos, b.pos) < NEAR.hero;

/** After a lesson he waits at the peg for the hero. */
function stays(w: World, b: Boss): boolean {
  if (b.x.show || b.x.teach || b.x.stay <= 0) return false;
  const p = memo(b).real[b.x.aim];
  const a = active(w).pos;
  return hyp(a[0] - p.x, a[2] - p.z) > SNUG.hero + 1;
}
const ACTS: Record<string, (w: World, b: Boss) => void> = {
  enter(w, b) {
    if (b.t >= b.dur) go(b, b.x.show ? "still" : "follow");
  },
  follow(w, b) {
    if (b.x.goal >= 0) return toPeg(w, b);
    if (stays(w, b)) return go(b, "still");
    eat(w, b);
    const l = line(b);
    const left = rest(b);
    if (!b.x.show && left < NEAR.line) {
      if (may(w, b)) return swell(w, b);
      if (left < NEAR.stop || l.length === 0) return go(b, "still");
    }
    if (l.length < 2 && b.x.show) return;
    if (!l.length) return;
    b.x.tx = l[0].pos[0];
    b.x.tz = l[0].pos[2];
    goal[0] = b.x.tx;
    goal[2] = b.x.tz;
    keepOpen(w, goal);
    roll(w, b, goal[0], goal[2], b.x.show ? SHOW.pace : clamp(PACE.slow + PACE.more * (left - 3), PACE.slow, PACE.fast));
  },
  still(w, b) {
    if (b.x.show) {
      // He looks at the line that draws itself, and then he cannot help it.
      const end = line(b).at(-1);
      if (end) {
        b.x.tx = end.pos[0];
        b.x.tz = end.pos[2];
      }
      if (b.t >= SHOW.look) go(b, "follow");
      return;
    }
    b.x.goal = wanted(w, b);
    if (b.x.goal >= 0) {
      go(b, "follow");
      return;
    }
    const a = active(w).pos;
    b.x.tx = a[0];
    b.x.tz = a[2];
    b.heading = turnTo(b.heading, headingOf(a[0] - b.pos[0], a[2] - b.pos[2]), 3 * STEP);
    if (may(w, b)) swell(w, b);
    else if (rest(b) > NEAR.stop + 0.8 && b.t > 0.2 && !stays(w, b)) go(b, "follow");
  },
  swell(w, b) {
    if (b.dur - b.t > w.tune.commit) point(w, b);
    if (b.t < b.dur) return;
    go(b, "suck", TIME.suck);
    tell(w, "suck");
  },
  suck(w, b) {
    const mark = findWarning(w, b.x.m0);
    if (mark) for (const u of units(w)) if (u.side === "hero" && covers(mark, u.pos[0], u.pos[2])) hitHero(w, u, "suck");
    if (mark && b.t >= TIME.hits) calm(w, b);
    if (b.t < b.dur) return;
    b.x.rest = pause(w, b);
    go(b, "still");
  },
  gulp(w, b) {
    if (b.t < b.dur) return;
    go(b, "spit", TIME.spit);
    tell(w, "spit");
    giveBack(w, b);
  },
  spit(_w, b) {
    if (b.t >= b.dur) go(b, "follow");
  },
  wipe(w, b) {
    const k = `gone${b.x.goal}`;
    b.x[k] = Math.min(1, b.t / b.dur);
    if (b.t < b.dur) return;
    b.x[k] = 1;
    setPeg(w, b, b.x.goal, false);
    b.x.back = WIPE.away;
    b.x.wipe = WIPE.next;
    b.x.goal = -1;
    tell(w, "gone", [b.x.tx, 0, b.x.tz]);
    go(b, "follow");
  },
  tight(w, b) {
    if (b.t < b.dur) return;
    loose(b);
    go(b, "pop", TIME.pop);
    tell(w, b.x.show ? "demo" : "plug");
  },
  pop(w, b) {
    toHero(w, b);
    if (b.t < b.dur) return;
    if (b.x.show) return go(b, "dizzy", 1);
    go(b, "dizzy", 6.5 + Math.min(3, 1.5 * b.x.wakes) + Math.min(6, 2 * b.x.lessons) + w.tune.dizzyMore);
    say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
    tell(w, "full");
  },
  dizzy(w, b) {
    slide(w, b);
    const a = active(w).pos;
    const d = flatDist(a, b.pos);
    if (b.x.wakes && b.x.lessons && d > 2.4) {
      b.pos[0] += ((a[0] - b.pos[0]) / d) * TEACH.stagger * STEP;
      b.pos[2] += ((a[2] - b.pos[2]) / d) * TEACH.stagger * STEP;
    }
    if (b.t < b.dur) return;
    if (!b.x.show) {
      b.x.wakes++;
      // He knows the trick, and was too late: so the next lesson is soon.
      if (b.x.lessons) b.x.due = Math.min(b.x.due, b.x.vain + TEACH.soon / 2);
      tell(w, "wake");
    }
    plugIn(w, b);
  },
  carried(_w, b) {
    b.size += (SMALL - b.size) * Math.min(1, STEP * 14);
  },
  flying() {},
  jailed(w, b) {
    if (b.t < b.dur) return;
    if (b.stage >= 3) {
      if (w.state.phase !== "won") win(w);
      return;
    }
    b.stage++;
    // Who has got it by himself needs less help again.
    if (!b.x.had) b.x.lessons = Math.max(0, b.x.lessons - 1);
    b.x.had = 0;
    b.x.vain = 0;
    b.x.due = b.x.lessons ? TEACH.soon : TEACH.first;
    go(b, "slip", TIME.slip);
    tell(w, "slip");
  },
  slip(w, b) {
    if (b.t < b.dur) return;
    b.pos[0] = w.spec.bossStart[0];
    b.pos[1] = 0;
    b.pos[2] = w.spec.bossStart[2];
    b.size = 1;
    toHero(w, b, 9);
    ready(w, b);
    go(b, "enter", TIME.enter);
    tell(w, "enter");
    if (b.stage === 3) sendHunter(w, 1);
  },
};
function toHero(w: World, b: Boss, speed = 5): void {
  const a = active(w).pos;
  b.heading = turnTo(b.heading, headingOf(a[0] - b.pos[0], a[2] - b.pos[2]), speed * STEP);
}
/** Everything as before a new try. */
function ready(w: World, b: Boss): void {
  loose(b);
  line(b).length = 0;
  b.size = 1;
  b.x.rest = 3;
  b.x.goal = -1;
  b.x.stay = 0;
  b.x.aim = -1;
  b.x.wipe = WIPE.first;
}
/** He is still there, so only the plug flies back into the wall. */
function plugIn(w: World, b: Boss): void {
  ready(w, b);
  b.pos[1] = 0;
  go(b, "enter", TIME.enter);
  b.t = PLUG;
}
/** To the peg that he wants to wipe away. */
function toPeg(w: World, b: Boss): void {
  const p = memo(b).real[b.x.goal];
  b.x.tx = p.x;
  b.x.tz = p.z;
  if (b.t > 9) {
    b.x.goal = -1;
    b.x.wipe = WIPE.next / 2;
    return;
  }
  if (hyp(p.x - b.pos[0], p.z - b.pos[2]) > ROUND + 0.5) return roll(w, b, p.x, p.z, 5.5);
  // Somebody has led the cord round it on the way.
  if (memo(b).wraps.some((r) => r.peg === b.x.goal)) {
    b.x.goal = -1;
    b.x.wipe = WIPE.next / 2;
    return;
  }
  go(b, "wipe", TIME.wipe);
  tell(w, "wipe", [p.x, 0, p.z]);
}

// --- The ball that he has swallowed

const bag: V3 = [0, 0, 0];
function hold(w: World, p: V3): void {
  const ball = w.state.ball;
  w.kick.t = 0;
  ball.state = "returning";
  ball.back = 0;
  for (let i = 0; i < 3; i++) {
    ball.vel[i] = (p[i] - ball.pos[i]) / STEP;
    ball.pos[i] = p[i];
  }
}
function giveBack(w: World, b: Boss): void {
  if (!b.x.ball) return;
  b.x.ball = 0;
  w.kick.t = 0;
  w.kick.dur = 1;
}
function swallow(w: World, b: Boss): void {
  go(b, "gulp", TIME.gulp);
  b.x.full = 5 + 3 * b.x.lessons;
  tell(w, "gulp");
}

// --- The show: a line draws itself round a peg

function pen(b: Boss): void {
  const m = memo(b);
  const p = m.real[SHOW.peg];
  if (b.act !== "still" && b.act !== "follow") return;
  if (!line(b).length) {
    m.pen[0] = b.pos[0] + 2.5;
    m.pen[2] = b.pos[2] + 1.5;
  }
  const d = hyp(m.pen[0] - p.x, m.pen[2] - p.z);
  const now = Math.atan2(m.pen[2] - p.z, m.pen[0] - p.x);
  const to = now + (d > SHOW.r * 1.05 ? Math.acos(SHOW.r / d) : 0.3);
  const x = p.x + Math.cos(to) * SHOW.r - m.pen[0];
  const z = p.z + Math.sin(to) * SHOW.r - m.pen[2];
  const l = hyp(x, z) || 1;
  m.pen[0] += (x / l) * SHOW.speed * STEP;
  m.pen[2] += (z / l) * SHOW.speed * STEP;
  draw(line(b), m.pen, LIFE[0]);
}

const some: Spot[] = [];
const mouth = makeSpot(BOSS);
const solid: Bulk[] = [];
const body = makeBulk(0, BODY);

export const vacuum: BossRules = {
  intro: 12.5,
  create(w, stage) {
    const p = w.spec.bossStart;
    const real = w.spec.solids.filter((s) => s.look === "peg").map((s) => ({ x: s.pos[0], z: s.pos[2], r: s.shape.kind === "round" ? s.shape.r : 0.5 }));
    const b: Boss = {
      id: "vacuum", pos: [p[0], 0, p[2]], vel: [0, 0, 0], heading: Math.PI, stage, act: "enter", t: 0, dur: w.state.brief ? TIME.brief : TIME.enter, size: 1, solid: 0, parts: [],
      x: {
        sx: SOCKET.x, sz: SOCKET.z, n: 0, long: 20, tight: 0, tx: 0, tz: 0, far: LANE.far, wide: LANE.wide, gone0: 0, gone1: 0, gone2: 0, turns: 0, m0: 0, ball: 0,
        rest: 0, vain: 0, aim: -1, way: 1, wipe: WIPE.first, goal: -1, back: 0, seen: 0, told: 0, wakes: 0, show: 1, full: 0,
        teach: 0, lessons: 0, had: 0, stay: 0, due: TEACH.first, took: 0, round: 0, was: 0, mash: 0,
      },
    };
    write(b, []);
    memos.set(b, { wraps: [], snug: [], pegs: [...real], real, pen: [0, 0, 0] });
    return b;
  },
  begin(w) {
    const b = boss(w);
    b.x.show = 0;
    const done = b.act === "enter" && b.t > PLUG;
    ready(w, b);
    b.x.vain = 0;
    if (done || b.act === "follow" || b.act === "still") go(b, "follow");
    else plugIn(w, b);
  },
  step(w) {
    const b = boss(w);
    b.t += STEP;
    const phase = w.state.phase;
    if (b.x.show) pen(b);
    else if (phase === "boss" && (CALM.has(b.act) || ["enter", "swell", "suck", "gulp", "spit", "wipe"].includes(b.act))) draw(line(b), drawer(w, b).pos, b.x.teach ? LIFE[0] : LIFE[b.stage - 1], b.x.teach ? MOST : DOTS[b.stage - 1]);
    if (!b.x.show) teach(w, b);
    if (phase === "boss") b.x.mash += (w.cheek.vain - b.x.mash) * (STEP / CALMER);
    if (phase === "boss" && CALM.has(b.act)) {
      if (b.x.mash < HAMMERS) b.x.vain += STEP;
      b.x.rest = Math.max(0, b.x.rest - STEP);
      b.x.wipe = Math.max(0, b.x.wipe - STEP);
      b.x.stay = Math.max(0, b.x.stay - STEP);
    }
    b.x.full = Math.max(0, b.x.full - STEP);
    growPegs(w, b);
    ACTS[b.act](w, b);
    cord(w, b);
    if (b.x.ball) {
      bag[0] = b.pos[0] + dirX(b.heading) * 0.6;
      bag[1] = 1.4;
      bag[2] = b.pos[2] + dirZ(b.heading) * 0.6;
      hold(w, bag);
    }
    b.solid = b.act === "dizzy" ? 1 : 0;
  },
  spots(w) {
    const b = boss(w);
    some.length = 0;
    if (!AWAKE.has(b.act) || b.x.show) return some;
    // He only swallows it, so there is no mark.
    mouth.x = b.pos[0];
    mouth.z = b.pos[2];
    mouth.r = 1.6;
    mouth.sure = false;
    some.push(mouth);
    return some;
  },
  bulks(w) {
    const b = boss(w);
    solid.length = 0;
    if (GONE_AWAY.has(b.act)) return solid;
    body.x = b.pos[0];
    body.z = b.pos[2];
    solid.push(body);
    return solid;
  },
  ball(w, x, z, tx, tz) {
    const b = boss(w);
    if (!AWAKE.has(b.act) || b.x.seen === w.kick.id || distToLine(b.pos[0], b.pos[2], x, z, tx, tz) > 1.7) return null;
    b.x.seen = w.kick.id;
    if (b.x.show || b.x.full > 0 || !CALM.has(b.act)) {
      say(w, { type: "ballBlocked", pos: [tx, 0.45, tz], why: "wall" });
      return "blocked";
    }
    b.x.ball = 1;
    swallow(w, b);
    return "swallowed";
  },
  bomb(w, x, z, r) {
    const b = boss(w);
    if (b.x.show || b.x.full > 0 || !CALM.has(b.act) || hyp(b.pos[0] - x, b.pos[2] - z) > r + 1) return false;
    swallow(w, b);
    return false;
  },
  grab(x, z, reach, w) {
    const b = boss(w);
    return b.act === "dizzy" && !b.x.show && hyp(b.pos[0] - x, b.pos[2] - z) < reach ? BOSS : null;
  },
  posOf: (w) => boss(w).pos,
  /** In the lesson: round the peg. */
  across(w, u) {
    const b = boss(w);
    if (!b.x.teach) return null;
    const p = memo(b).real[b.x.aim];
    const d = hyp(u.pos[0] - p.x, u.pos[2] - p.z);
    const now = Math.atan2(u.pos[2] - p.z, u.pos[0] - p.x);
    // Not too far ahead of him: she looks back, and he comes.
    const ahead = (b.x.way * (now - Math.atan2(b.pos[2] - p.z, b.pos[0] - p.x)) + 2 * TAU) % TAU;
    if (d < TEACH.r * 1.4 && ahead > TEACH.lead && ahead < TAU - 0.8) return at(u.pos);
    const to = now + b.x.way * (d > TEACH.r * 1.4 ? Math.acos(TEACH.r / d) : TEACH.ahead);
    spot[0] = p.x + Math.cos(to) * TEACH.r;
    spot[2] = p.z + Math.sin(to) * TEACH.r;
    return spot;
  },
  turn(w, _id, heading) {
    boss(w).heading = heading;
  },
  carried(w) {
    go(boss(w), "carried");
  },
  thrown(w) {
    boss(w).size = SMALL;
    go(boss(w), "flying");
  },
  plopped(w) {
    go(boss(w), "dizzy", 2.4 + w.tune.dizzyMore);
  },
  jailed(w) {
    const b = boss(w);
    const d = w.ground.door;
    b.pos[0] = d.x - d.nx * 2;
    b.pos[1] = 0;
    b.pos[2] = d.z - d.nz * 2;
    // All pegs come back for the next stage.
    memo(b).real.forEach((_, i) => {
      if (!stands(b, i)) setPeg(w, b, i, true);
      b.x[`gone${i}`] = 0;
    });
    go(b, "jailed", b.stage >= 3 ? 2.4 : 1.3);
    tell(w, b.stage >= 3 ? "end" : "shut");
  },
  hint(w) {
    const b = boss(w);
    if (b.x.show) return null;
    if (b.act === "dizzy") return { hint: "grab", at: b.pos };
    if (!AWAKE.has(b.act) && b.act !== "enter") return null;
    if (b.act === "tight") return null;
    const to = arrow(w);
    return to ? { hint: "round", at: to } : null;
  },
};
