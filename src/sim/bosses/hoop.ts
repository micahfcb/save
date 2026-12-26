/**
 * Hoopzilla. A basketball hoop on two big sneakers: the board is his face, the ring his mouth, the net his beard. He dribbles an orange ball as high as a child.
 * So dunk him: grab one of the blue balls, and it bounces along beside the hero. The boss throws his own ball, it hops over the court and rolls back, and he bends down for it,
 * but his arms are too short. Now the ring hangs low: throw, and the partner flies up, catches the ball and dunks it.
 *
 * SIZE. About 5 m high, `pos` is the middle between his shoes, `pos[1]` how high he jumps. Bent, his ring is `RING.out` before him and 2 m high. Size 0.5 while he is carried.
 *
 * ACTS (boss.act). `dur` is the full length of each of them.
 *   SHOW, in the intro: `rise` 0.9 an old hoop stands there and sleeps. `burst` 1 he pulls his pole out of the ground and jumps. `proud` 1. `bow` 0.8 his ball rolls away, he bends down.
 *                `dunk` 1.5 and `burp` 0.8: the hero throws and the partner dunks. All with `x.demo` 1. After a loss only `rise`, 1.4 s
 *   still        he looks at the hero and dribbles
 *   walk         to him, bomp bomp
 *   wind         three rings lie in a row on the ground, through the hero. Then `throw` 0.5 + 2 * GAP: his ball bounces from ring to ring
 *   bow 0.7      the ball has rolled back to his side, and he bends down
 *   bend 5.6     he reaches for it and cannot get it. DUNK HERE. x.block 1: his hand is before the ring on one side (`x.hand`, a heading as seen from him, `BLOCK` to each side of it), so it has to be done from another one
 *   up 0.9       nobody dunked: he has it, and laughs
 *   dunk 1.5     the ball flies up 0.5 s, the partner meets it above the ring, slams it in at `SLAM`, hangs on the ring and jumps down. `x.left` counts at the slam
 *   burp 1.1     the ball slides through his beard and falls out below
 *   cross 1.5    he shakes himself and makes the next one harder
 *   laugh 1.2    whoever only hammers the buttons: he picks up his ball at once
 *   dizzy        he can be lifted. Then carried, flying, jailed. Whoever leaves him there too long: he plays on, and one more dunk is needed
 *
 * DUNKS (`x.left` 4 to 1). 4: like that. 3: he throws twice (`x.again`). 2: the hand, and one of the balls is golden: it counts double. 1: both.
 * STAGES. 1: the first dunk. 2: the second one. 3: the rest.
 *
 * PARTS. "ball-1" to "ball-3": acts "lies", "held" (it bounces beside the played hero), "fly" 0.5, "slam" (in the hands of the partner), "mouth" (it is stuck in his ring), "drop" 1.1 (through the beard), "none", "pop" 0.5 (a new one hops up on its dot), "brought" (the partner
 *   brings it). "big": his own, "held" (he dribbles it), "fly", "roll" 0.8 (back to him), "lies" (beside him, a little too far for his arm).
 *
 * X
 *   left     dunks, 4 to 0.   gold: 1 to 3, the golden ball, or 0
 *   block, hand   see `bend`.   again: 1 when a second throw follows
 *   m1, m2, m3    ids of the rings, or 0
 *   demo     1 in the show
 *   dunker   id of who dunks
 *   vain, mash, shows, due, teach    the help, see aid.ts. took: how long the lesson takes already
 *   (own memory of the rules: held, since, seen, wakes, fx, fz, tx, tz, bx, bz, aim)
 *
 * EVENTS { type: "boss", what }
 *   rise, burst, proud, wind, throw, bounce (his ball lands in a ring), roll (it rolls back), bend, take (the hero has a ball), dribble (it touches the ground), lost (he drops it), pass (he throws), dunk (the partner slams it in),
 *   hurt (the same moment, for the count), burp, cross, gold (one of the balls turns golden, `pos`), up, laugh, pat (a kick in vain), pop (a new ball), full (he can be lifted), wake, teach, end.
 */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { BALLS } from "../../worlds/court.ts";
import { aidX, beginLesson, gotOn, hammers, stagger, stepAid, teacherOf, waitsForHim, wantsLesson } from "../aid.ts";
import { bossPrey } from "../attack.ts";
import { hitHero } from "../caught.ts";
import { covers, endWarning, findWarning, warnRing } from "../danger.ts";
import { pushOut } from "../ground.ts";
import { clamp, dirX, dirZ, distToLine, headingOf, hyp, turnTo, wrap } from "../math.ts";
import { BALL, HERO } from "../tuning.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, partnerOf, say, setAct, units, type Body, type World } from "../world.ts";
import { makeBulk, makeSpot, type BossRules, type Bulk, type Spot } from "./boss.ts";
import { glide } from "./move.ts";

type Part = NonNullable<Boss["parts"]>[number];

const R = 1.35;
const SMALL = 0.5;
/** Seconds from ring to ring. */
const GAP = 0.45;
const TIME = { rise: 0.9, brief: 1.4, burst: 1, proud: 1, bow: 0.7, show: 0.8, bend: 5.6, up: 0.9, dunk: 1.5, burp: 1.1, quick: 0.7, cross: 1.5, laugh: 1.2, pause: 0.5, fly: 0.5, drop: 1.1, pop: 0.5, away: 2.2, roll: 0.8 };
const WALK = { speed: 3.8, patience: 2.4, near: 7.5 };
/** The three rings: how large, how far apart, and how near and far the middle one may be. */
export const RINGS = { r: 1.75, apart: 3.5, near: 6.2, far: 11 };
/** Bent: so far before him hangs the ring, and from so far a throw arrives. The partner slams at `slam`. */
export const RING = { out: 1.7, far: 12 };
export const SLAM = 0.72;
/** The ball lies in his ring at this height. After so much of its way it is out of the beard, at `end`. */
const MOUTH = 1.75;
const NET = { k: 0.55, end: 0.7 };
/** His own ball rolls back to his side, a little farther than his arm. So the ring is free. */
const REST = { side: 1.0, far: 2.85 };
/** His hand covers so much to each side of `x.hand`. */
export const BLOCK = 1.15;
/** Where the arrow stands when the hero has to go round him. */
const FREE = { more: 0.45, far: 5 };
const LESSON = { longest: 14, longer: [2.5, 5, 7], near: 1.6 };
const BIG = 3;

const boss = (w: World) => w.state.boss!;
const parts = (b: Boss) => b.parts as Part[];
const UP = new Set(["still", "walk", "wind", "throw", "bow", "bend", "up", "cross", "laugh"]);
const STANDS = new Set([...UP, "dunk", "burp"]);
const easier = (w: World, b: Boss) => (w.tune.aid && b.x.shows && !hammers(b) ? LESSON.longer[Math.min(LESSON.longer.length, b.x.shows) - 1] : 0);

function go(it: { act: string; t: number; dur: number }, act: string, dur = 0): void {
  it.act = act;
  it.t = 0;
  it.dur = dur;
}
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: boss(w).stage });
function face(b: Boss, x: number, z: number, rate = 6): void {
  if (hyp(x - b.pos[0], z - b.pos[2]) > 0.3) b.heading = turnTo(b.heading, headingOf(x - b.pos[0], z - b.pos[2]), rate * STEP);
}
const faceHero = (w: World, b: Boss, rate = 6) => face(b, active(w).pos[0], active(w).pos[2], rate);
const ringX = (b: Boss) => b.pos[0] + dirX(b.heading) * RING.out;
const ringZ = (b: Boss) => b.pos[2] + dirZ(b.heading) * RING.out;

// --- The blue balls

const heldBall = (b: Boss) => (b.x.held ? parts(b)[b.x.held - 1] : null);
/** The nearest one that lies there, or -1. `gold`: the golden one, when it lies there. */
function nearest(b: Boss, p: V3, gold = false): number {
  if (gold && b.x.gold && parts(b)[b.x.gold - 1].act === "lies") return b.x.gold - 1;
  let best = Infinity;
  let found = -1;
  for (let i = 0; i < BIG; i++) {
    const q = parts(b)[i];
    const d = flatDist(q.pos, p);
    if (q.act !== "lies" || d >= best) continue;
    best = d;
    found = i;
  }
  return found;
}
function take(w: World, b: Boss, i: number): void {
  b.x.held = i + 1;
  b.x.since = 0;
  go(parts(b)[i], "held");
  if (!b.x.demo) tell(w, "take", parts(b)[i].pos);
}
function lose(w: World, b: Boss): void {
  const p = heldBall(b)!;
  b.x.held = 0;
  p.pos[1] = 0;
  pushOut(w.ground, p.pos, 0.6);
  go(p, "lies");
  tell(w, "lost", p.pos);
}
/** Beside the hero, to the right of him as he looks. */
const BESIDE = { side: 0.85, front: 0.35, high: 1.15, beat: 0.46 };
function dribble(w: World, b: Boss): void {
  const p = heldBall(b);
  if (!p) return;
  const u = active(w);
  if (u.act === "squashed" || u.act === "turned") {
    lose(w, b);
    return;
  }
  const k = Math.min(1, STEP * 14);
  const x = u.pos[0] + Math.cos(u.heading) * BESIDE.side + dirX(u.heading) * BESIDE.front;
  const z = u.pos[2] + Math.sin(u.heading) * BESIDE.side + dirZ(u.heading) * BESIDE.front;
  p.pos[0] += (x - p.pos[0]) * k + u.vel[0] * STEP * (1 - k);
  p.pos[2] += (z - p.pos[2]) * k + u.vel[2] * STEP * (1 - k);
  const was = Math.floor((p.t - STEP) / BESIDE.beat);
  p.pos[1] = Math.abs(Math.sin((p.t / BESIDE.beat) * Math.PI)) * BESIDE.high;
  if (Math.floor(p.t / BESIDE.beat) > was && p.t > STEP && !b.x.demo) tell(w, "dribble", p.pos);
}
function stepBalls(w: World, b: Boss): void {
  for (let i = 0; i < BIG; i++) {
    const p = parts(b)[i];
    p.t += STEP;
    if (p.act === "drop") {
      // Slowly through the beard, and then down.
      const k = Math.min(1, p.t / p.dur);
      p.pos[1] = k < NET.k ? MOUTH - (MOUTH - NET.end) * (k / NET.k) : NET.end * Math.max(0, 1 - ((k - NET.k) / 0.25) ** 2);
      if (k >= 1) go(p, "none", TIME.away);
    } else if (p.act === "none" && p.t >= p.dur) {
      p.pos = at(BALLS[i]);
      go(p, "pop", TIME.pop);
      tell(w, "pop", p.pos);
    } else if (p.act === "pop") {
      p.pos[1] = Math.max(0, Math.sin(Math.min(1, p.t / p.dur) * Math.PI)) * 1.4;
      if (p.t >= p.dur) {
        p.pos[1] = 0;
        go(p, "lies");
      }
    }
  }
}

// --- His own ball

const LIFT = 3.3;
const big = (b: Boss) => parts(b)[BIG];
/** The place of ring i, 0 to 2, on the line from him through whom he means. */
function ringAt(b: Boss, i: number): [number, number] {
  const far = b.x.far + (i - 1) * RINGS.apart;
  return [b.pos[0] + dirX(b.x.aim) * far, b.pos[2] + dirZ(b.x.aim) * far];
}
const prey = (w: World) => (w.state.boss!.x.teach ? active(w) : bossPrey(w));
function aimAt(w: World, b: Boss): void {
  const p = prey(w).pos;
  b.x.aim = headingOf(p[0] - b.pos[0], p[2] - b.pos[2]);
  b.x.far = clamp(flatDist(p, b.pos), RINGS.near, RINGS.far);
}
function wind(w: World, b: Boss): void {
  aimAt(w, b);
  b.x.again = b.x.left % 2 && !b.x.second ? 1 : 0;
  const dur = Math.max(1.5, w.tune.bossWarn);
  [0, 1, 2].forEach((i) => {
    const [x, z] = ringAt(b, i);
    b.x[`m${i + 1}`] = warnRing(w, x, z, RINGS.r, dur + i * GAP).id;
  });
  go(b, "wind", dur - 0.25);
  tell(w, "wind");
}
/** His ball on its way from ring to ring, and back. */
function stepBig(w: World, b: Boss): void {
  const p = big(b);
  p.t += STEP;
  if (p.act === "held") {
    // In his right hand, up and down.
    const h = b.heading;
    p.pos[0] = b.pos[0] + Math.cos(h) * 1.75 + dirX(h) * 0.7;
    p.pos[2] = b.pos[2] + Math.sin(h) * 1.75 + dirZ(h) * 0.7;
    // Before the throw he lifts it up high.
    p.pos[1] = b.act === "wind" ? p.pos[1] + (LIFT - p.pos[1]) * Math.min(1, STEP * 9) : b.pos[1] + Math.abs(Math.sin((p.t / 0.62) * Math.PI)) * 1.7;
  } else if (p.act === "fly") {
    const t = p.t - 0.25;
    const i = clamp(Math.floor(t / GAP) + 1, 0, 3);
    const k = i === 0 ? clamp(p.t / 0.25, 0, 1) : (t - (i - 1) * GAP) / GAP;
    const from = i === 0 ? [b.x.fx, b.x.fz] : ringAt(b, i - 1);
    const to = ringAt(b, i);
    p.pos[0] = from[0] + (to[0] - from[0]) * k;
    p.pos[2] = from[1] + (to[1] - from[1]) * k;
    p.pos[1] = i === 0 ? LIFT * (1 - k * k) : Math.sin(k * Math.PI) * 2.6;
  } else if (p.act === "roll") {
    const k = Math.min(1, p.t / p.dur);
    const e = k * k * (3 - 2 * k);
    p.pos[0] = b.x.fx + (b.pos[0] + dirX(b.heading + REST.side) * REST.far - b.x.fx) * e;
    p.pos[1] = 0;
    p.pos[2] = b.x.fz + (b.pos[2] + dirZ(b.heading + REST.side) * REST.far - b.x.fz) * e;
    if (k >= 1) go(p, "lies");
  }
}
function rollBack(w: World, b: Boss): void {
  const p = big(b);
  b.x.fx = p.pos[0];
  b.x.fz = p.pos[2];
  go(p, "roll", TIME.roll);
  tell(w, "roll", p.pos);
}

// --- The dunk

/** Is the ring free for a throw from here? */
const isFree = (b: Boss, p: V3) => !b.x.block || Math.abs(wrap(headingOf(p[0] - b.pos[0], p[2] - b.pos[2]) - b.x.hand)) > BLOCK;
const counts = (w: World, b: Boss) => b.act === "bend" && isFree(b, active(w).pos) && flatDist(active(w).pos, b.pos) < RING.far;
/** The nearest place from which the hand is not in the way. */
function side(w: World, b: Boss): V3 {
  const a = active(w).pos;
  let best = Infinity;
  const found: V3 = [0, 0, 0];
  for (const s of [-1, 1]) {
    const h = b.x.hand + s * (BLOCK + FREE.more);
    const p: V3 = [b.pos[0] + dirX(h) * FREE.far, 0, b.pos[2] + dirZ(h) * FREE.far];
    const wasX = p[0];
    const wasZ = p[2];
    pushOut(w.ground, p, HERO.r + 0.2);
    // Where a wall stands there is no way round.
    const d = flatDist(p, a) + hyp(p[0] - wasX, p[2] - wasZ) * 4;
    if (d >= best || !isFree(b, p)) continue;
    best = d;
    found[0] = p[0];
    found[2] = p[2];
  }
  return found;
}
function pass(w: World, b: Boss): void {
  const p = heldBall(b)!;
  const u = active(w);
  b.x.ball = b.x.held;
  b.x.held = 0;
  b.x.bx = p.pos[0];
  b.x.by = Math.max(1, p.pos[1]);
  b.x.bz = p.pos[2];
  const mate = partnerOf(w);
  b.x.dunker = mate && mate.act !== "squashed" && mate.act !== "turned" ? mate.id : 0;
  if (b.x.dunker) {
    b.x.px = mate!.pos[0];
    b.x.pz = mate!.pos[2];
  }
  u.heading = headingOf(b.pos[0] - u.pos[0], b.pos[2] - u.pos[2]);
  setAct(u, "toss", 0.3);
  go(p, "fly", TIME.fly);
  go(b, "dunk", TIME.dunk);
  tell(w, "pass", p.pos);
}
/** Where the partner is in this moment of the dunk: up, slam, hang on the ring, down on the side where nobody stands. */
function dunker(w: World, b: Boss, t: number): void {
  const u = w.byId.get(b.x.dunker);
  if (!u || u.act === "turned") return;
  const x = ringX(b);
  const z = ringZ(b);
  const k = clamp(t / TIME.fly, 0, 1);
  const e = k * (2 - k);
  const put = (act: Body["act"]) => {
    if (u.act !== act) setAct(u, act);
  };
  u.mind.safe = Math.max(u.mind.safe, 0.6);
  if (t < SLAM) {
    u.pos[0] = b.x.px + (x + dirX(b.heading) * 0.5 - b.x.px) * e;
    u.pos[2] = b.x.pz + (z + dirZ(b.heading) * 0.5 - b.x.pz) * e;
    const down = clamp((t - TIME.fly) / (SLAM - TIME.fly), 0, 1);
    u.pos[1] = 0.9 + 3 * e - 1.5 * down * down;
    put("carry");
  } else if (t < TIME.dunk - 0.3) {
    u.pos[0] = x + dirX(b.heading) * 0.5;
    u.pos[1] = 2.2;
    u.pos[2] = z + dirZ(b.heading) * 0.5;
    put("carry");
  } else {
    const q = clamp((t - TIME.dunk + 0.3) / 0.3, 0, 1);
    u.pos[0] = x + dirX(b.heading) * (0.5 + 1.8 * q);
    u.pos[1] = 2.2 + Math.sin(q * Math.PI) * 0.8 - 1.3 * q;
    u.pos[2] = z + dirZ(b.heading) * (0.5 + 1.8 * q);
    if (u.act !== "cheer") setAct(u, "cheer", 0.8);
  }
  u.heading = b.heading + Math.PI;
}
function inHands(b: Boss, t: number): void {
  const p = parts(b)[b.x.ball - 1];
  const x = ringX(b);
  const z = ringZ(b);
  if (t < TIME.fly) {
    const k = t / TIME.fly;
    p.pos[0] = b.x.bx + (x - b.x.bx) * k;
    p.pos[1] = b.x.by + (4.8 - b.x.by) * k + Math.sin(k * Math.PI) * 1.2;
    p.pos[2] = b.x.bz + (z - b.x.bz) * k;
    return;
  }
  if (p.act === "fly") go(p, "slam");
  p.pos[0] = x;
  p.pos[2] = z;
  p.pos[1] = 4.8 - 2.4 * clamp((t - TIME.fly) / (SLAM - TIME.fly), 0, 1) ** 2;
}
function dunked(w: World, b: Boss): void {
  tell(w, "dunk", [ringX(b), 2, ringZ(b)]);
  if (b.x.demo) return;
  b.x.left = Math.max(0, b.x.left - (b.x.ball === b.x.gold ? 2 : 1));
  b.x.gold = b.x.ball === b.x.gold ? 0 : b.x.gold;
  gotOn(b);
  b.x.wakes = 0;
  tell(w, "hurt");
}
/** He makes the next one harder. `quiet`: it was so already when the fight began. */
function prepare(w: World, b: Boss, quiet = false): void {
  if (b.x.left > 2 || b.x.gold) return;
  // Not the one that is nearest to the hero, so that it is a choice.
  const near = nearest(b, active(w).pos);
  const p = parts(b)[near === 2 ? 0 : 2];
  b.x.gold = near === 2 ? 1 : 3;
  if (p.act !== "lies") p.pos = at(BALLS[b.x.gold - 1]);
  p.pos[1] = 0;
  go(p, "lies");
  if (!quiet) tell(w, "gold", p.pos);
}

// --- The lesson: the partner brings a ball, and he stays bent for longer

function lesson(w: World, b: Boss): void {
  if (!b.x.teach) {
    if ((b.act !== "still" && b.act !== "walk") || !wantsLesson(w, b)) return;
    b.x.took = 0;
    b.x.brings = b.x.held ? 0 : nearest(b, teacherOf(w)!.pos, true) + 1;
    beginLesson(b);
    tell(w, "teach");
  }
  b.x.took += STEP;
  const u = teacherOf(w);
  const p = b.x.brings ? parts(b)[b.x.brings - 1] : null;
  if (!u || b.x.took > LESSON.longest || (p && b.x.held)) {
    if (p?.act === "brought") {
      p.pos[1] = 0;
      go(p, "lies");
    }
    b.x.brings = 0;
    if (!u || b.x.took > LESSON.longest) b.x.teach = 0;
    return;
  }
  if (!p) return;
  if (p.act === "lies" && flatDist(u.pos, p.pos) < LESSON.near) go(p, "brought");
  if (p.act !== "brought") return;
  p.pos[0] = u.pos[0];
  p.pos[1] = 2.5;
  p.pos[2] = u.pos[2];
  const a = active(w);
  if (flatDist(a.pos, u.pos) > 3.2 || a.act === "squashed" || a.act === "turned") return;
  b.x.brings = 0;
  take(w, b, parts(b).indexOf(p));
}

// --- What he does

const rest = (b: Boss, seconds: number) => go(b, "still", seconds);
function bow(w: World, b: Boss): void {
  if (hammers(b) && !b.x.demo) {
    go(b, "laugh", TIME.laugh);
    go(big(b), "held");
    tell(w, "laugh");
    return;
  }
  b.x.block = b.x.left <= 2 && !b.x.demo ? 1 : 0;
  go(b, "bow", b.x.demo ? TIME.show : TIME.bow);
}

const ACTS: Record<string, (w: World, b: Boss) => void> = {
  rise(w, b) {
    faceHero(w, b);
    if (w.state.brief) {
      const k = clamp((b.t - 0.5) / 0.7, 0, 1);
      b.pos[1] = k < 1 ? Math.sin(k * Math.PI) * 1.6 : 0;
      return;
    }
    if (b.t < b.dur) return;
    go(b, "burst", TIME.burst);
    tell(w, "burst");
  },
  burst(w, b) {
    b.pos[1] = b.t < b.dur ? Math.sin(Math.min(1, b.t / (b.dur * 0.8)) * Math.PI) * 1.5 : 0;
    if (b.pos[1] < 0) b.pos[1] = 0;
    faceHero(w, b);
    if (b.t < b.dur) return;
    go(b, "proud", TIME.proud);
    tell(w, "proud");
    take(w, b, 0);
  },
  proud(w, b) {
    faceHero(w, b);
    if (b.t < b.dur) return;
    rollBack(w, b);
    bow(w, b);
    tell(w, "bend");
  },
  still(w, b) {
    faceHero(w, b);
    if (b.t < b.dur || w.state.phase !== "boss" || (waitsForHim(w, b) && !b.x.teach)) return;
    go(b, "walk");
  },
  walk(w, b) {
    const p = prey(w).pos;
    glide(w, b, p[0], p[2], WALK.speed, WALK.near, R);
    face(b, p[0], p[2]);
    // In a lesson the ball comes first.
    if (b.x.teach && b.x.brings) return;
    if (b.t > 0.5 && (flatDist(p, b.pos) < RINGS.far - 1 || b.t > WALK.patience)) wind(w, b);
  },
  wind(w, b) {
    const first = findWarning(w, b.x.m1);
    if (first && first.dur - first.t > w.tune.commit) {
      aimAt(w, b);
      [0, 1, 2].forEach((i) => {
        const d = findWarning(w, b.x[`m${i + 1}`]);
        if (d) [d.pos[0], d.pos[2]] = ringAt(b, i);
      });
    }
    b.heading = turnTo(b.heading, b.x.aim, 8 * STEP);
    if (b.t < b.dur) return;
    b.x.fx = big(b).pos[0];
    b.x.fz = big(b).pos[2];
    go(big(b), "fly");
    go(b, "throw", 0.25 + 2 * GAP + 0.05);
    tell(w, "throw");
  },
  throw(w, b) {
    [1, 2, 3].forEach((i) => {
      const m = `m${i}`;
      const d = findWarning(w, b.x[m]);
      if (!d || d.t < d.dur) return;
      for (const u of units(w)) if (u.side === "hero" && covers(d, u.pos[0], u.pos[2])) hitHero(w, u, "hoop");
      tell(w, "bounce", d.pos);
      endWarning(w, d.id);
      b.x[m] = 0;
    });
    if (b.x.m3) return;
    if (b.t < b.dur) return;
    rollBack(w, b);
    if (b.x.again) {
      b.x.again = 0;
      go(b, "still", TIME.roll);
      b.x.second = 1;
      return;
    }
    b.x.second = 0;
    bow(w, b);
  },
  bow(w, b) {
    if (!b.x.block) faceHero(w, b);
    if (b.t < b.dur) return;
    if (b.x.demo) {
      if (b.x.held) pass(w, b);
      return;
    }
    const a = active(w).pos;
    b.x.hand = headingOf(a[0] - b.pos[0], a[2] - b.pos[2]);
    if (b.x.block) b.heading = b.x.hand;
    go(b, "bend", TIME.bend + (b.x.block ? 1.2 : 0) + easier(w, b) + w.tune.dizzyMore);
    tell(w, "bend");
  },
  bend(w, b) {
    // Whoever has come round once with a ball may go anywhere: the arrow over the ring would lead him back behind the hand.
    if (b.x.block && b.x.held && counts(w, b)) b.x.block = 0;
    if (!b.x.block) face(b, active(w).pos[0], active(w).pos[2], 1.5);
    if (b.t < b.dur) return;
    b.x.teach = 0;
    go(b, "up", TIME.up);
    go(big(b), "held");
    tell(w, "up");
  },
  up(_w, b) {
    if (b.t < b.dur) return;
    b.x.block = 0;
    rest(b, TIME.pause);
  },
  laugh(w, b) {
    faceHero(w, b);
    if (b.t >= b.dur) rest(b, w.tune.bossRest * 0.5);
  },
  dunk(w, b) {
    // Whoever threw from the side or from behind sees his face in the moment of the dunk.
    if (b.t < TIME.fly - 0.05) face(b, active(w).pos[0], active(w).pos[2], 7);
    dunker(w, b, b.t);
    const p = parts(b)[b.x.ball - 1];
    if (p.act === "fly" || p.act === "slam") inHands(b, b.t);
    if (b.t >= SLAM && b.t - STEP < SLAM) {
      go(p, "mouth");
      p.pos[1] = MOUTH;
      dunked(w, b);
    }
    if (b.t < b.dur) return;
    go(p, "drop", b.x.demo ? TIME.quick : TIME.drop);
    b.x.dunker = 0;
    go(b, "burp", b.x.demo ? TIME.quick : TIME.burp);
    tell(w, "burp");
  },
  burp(w, b) {
    // He wants the hero to see it. The ball turns with his beard as long as it is in there.
    faceHero(w, b, 3);
    const p = parts(b)[b.x.ball - 1];
    if (p?.act === "drop" && p.t < p.dur * NET.k) [p.pos[0], p.pos[2]] = [ringX(b), ringZ(b)];
    if (b.t < b.dur) return;
    b.x.block = 0;
    if (b.x.demo) {
      go(big(b), "held");
      b.x.demo = 0;
      rest(b, 9);
      return;
    }
    if (b.x.left <= 0) {
      go(b, "dizzy", 8 + easier(w, b) + w.tune.dizzyMore);
      if (b.x.held) lose(w, b);
      say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
      tell(w, "full");
      return;
    }
    b.stage = Math.min(3, 5 - b.x.left);
    go(big(b), "held");
    go(b, "cross", TIME.cross);
    tell(w, "cross");
  },
  cross(w, b) {
    faceHero(w, b);
    if (b.t - STEP < 0.8 && b.t >= 0.8) prepare(w, b);
    if (b.t >= b.dur) rest(b, TIME.pause);
  },
  dizzy(w, b) {
    if (b.x.wakes) stagger(w, b, 1.6, R);
    else if (b.t < 1.2) faceHero(w, b);
    if (b.t < b.dur) return;
    b.x.wakes++;
    b.x.left = 1;
    go(big(b), "held");
    prepare(w, b);
    tell(w, "wake");
    rest(b, TIME.pause);
  },
  carried(_w, b) {
    b.size += (SMALL - b.size) * Math.min(1, STEP * 14);
  },
  flying() {},
  jailed(w, b) {
    if (b.t >= b.dur && w.state.phase !== "won") win(w);
  },
};

const him = makeSpot(BOSS);
const some: Spot[] = [];
const body = makeBulk(0, R);
const solid: Bulk[] = [];
const shown: V3[] = [];
const beside: V3 = [0, 0, 0];

export const hoop: BossRules = {
  progress: ["take", "dunk"],
  intro: TIME.rise + TIME.burst + TIME.proud + TIME.show + TIME.dunk + TIME.quick + 0.1,
  create(w, stage) {
    const p = w.spec.bossStart;
    const a = active(w);
    const part = (id: string, q: V3, act: string): Part => ({ id, pos: at(q), heading: 0, act, t: 0, dur: 0 });
    return {
      id: "hoop", pos: at(p), vel: [0, 0, 0], heading: headingOf(a.pos[0] - p[0], a.pos[2] - p[2]), stage, act: "rise", t: 0, dur: w.state.brief ? TIME.brief : TIME.rise, size: 1, solid: 0,
      parts: [...BALLS.map((q, i) => part(`ball-${i + 1}`, q, "lies")), part("big", p, "held")],
      x: {
        left: 5 - stage, gold: 0, block: 0, hand: 0, again: 0, second: 0, m1: 0, m2: 0, m3: 0, demo: w.state.brief ? 0 : 1, dunker: 0, held: 0, since: 0, seen: 0, wakes: 0, ball: 0, brings: 0, took: 0,
        fx: 0, fz: 0, bx: 0, by: 0, bz: 0, px: 0, pz: 0, aim: 0, far: 0, ...aidX(),
      },
    };
  },
  begin(w) {
    const b = boss(w);
    b.x.demo = b.x.held = b.x.dunker = 0;
    b.pos[1] = 0;
    go(big(b), "held");
    BALLS.forEach((p, i) => {
      parts(b)[i].pos = at(p);
      go(parts(b)[i], "lies");
    });
    prepare(w, b, true);
    rest(b, TIME.pause);
  },
  step(w) {
    const b = boss(w);
    b.t += STEP;
    b.x.since += STEP;
    stepAid(w, b);
    stepBalls(w, b);
    lesson(w, b);
    ACTS[b.act](w, b);
    stepBig(w, b);
    dribble(w, b);
    b.solid = b.act === "dizzy" ? 1 : 0;
  },
  spots(w) {
    const b = boss(w);
    some.length = 0;
    if (!UP.has(b.act) || b.x.demo) return some;
    him.x = b.pos[0];
    him.z = b.pos[2];
    him.r = R;
    him.sure = false;
    some.push(him);
    return some;
  },
  bulks(w) {
    const b = boss(w);
    solid.length = 0;
    if (!STANDS.has(b.act)) return solid;
    body.x = b.pos[0];
    body.z = b.pos[2];
    solid.push(body);
    return solid;
  },
  ball(w, x, z, tx, tz) {
    const b = boss(w);
    if (b.x.seen === w.kick.id || b.x.demo || !UP.has(b.act) || distToLine(b.pos[0], b.pos[2], x, z, tx, tz) > R + BALL.r) return null;
    b.x.seen = w.kick.id;
    say(w, { type: "ballBlocked", pos: [tx, 0.45, tz], why: "wall" });
    tell(w, "pat");
    return "blocked";
  },
  bomb: () => false,
  grab(x, z, reach, w) {
    const b = boss(w);
    if (b.act === "dizzy") return hyp(b.pos[0] - x, b.pos[2] - z) < reach ? BOSS : null;
    if (w.state.phase !== "boss" || b.act === "dunk") return null;
    // The button lights up only while a throw counts.
    if (b.x.held) return b.x.since > 0.3 && counts(w, b) ? -1 - b.x.held : null;
    let best = reach;
    let found: number | null = null;
    for (let i = 0; i < BIG; i++) {
      const p = parts(b)[i];
      // The golden one is a little nearer.
      const d = hyp(p.pos[0] - x, p.pos[2] - z) - (i === b.x.gold - 1 ? 1 : 0);
      if (p.act !== "lies" || d >= best) continue;
      best = d;
      found = -2 - i;
    }
    return found;
  },
  pull(w, id) {
    const b = boss(w);
    const i = -2 - id;
    if (i < 0 || i >= BIG) return false;
    if (b.x.held) {
      if (counts(w, b)) pass(w, b);
    } else if (parts(b)[i].act === "lies") take(w, b, i);
    return true;
  },
  posOf: (w, id) => (id === BOSS ? boss(w).pos : parts(boss(w))[-2 - id].pos),
  turn(w, _id, heading) {
    boss(w).heading = heading;
  },
  show(w) {
    const b = boss(w);
    shown.length = 0;
    if (b.act === "bend" || b.act === "dunk") shown.push(b.pos);
    return shown;
  },
  /** With a ball in play the partner waits beside the boss, ready to fly up. In a lesson the partner fetches a ball first. */
  across(w, u) {
    const b = boss(w);
    if (b.x.brings) return parts(b)[b.x.brings - 1].act === "brought" ? active(w).pos : parts(b)[b.x.brings - 1].pos;
    if (!b.x.held && !b.x.demo) return null;
    const a = active(w).pos;
    const h = headingOf(a[0] - b.pos[0], a[2] - b.pos[2]);
    // On the side where the partner already is.
    const s = (u.pos[0] - b.pos[0]) * Math.cos(h) + (u.pos[2] - b.pos[2]) * Math.sin(h) >= 0 ? 1 : -1;
    beside[0] = b.pos[0] + Math.cos(h) * s * 4.2 + dirX(h) * 1.5;
    beside[2] = b.pos[2] + Math.sin(h) * s * 4.2 + dirZ(h) * 1.5;
    pushOut(w.ground, beside, HERO.r + 0.1);
    return beside;
  },
  carried(w) {
    go(boss(w), "carried");
  },
  thrown(w) {
    boss(w).size = SMALL;
    go(boss(w), "flying");
  },
  plopped(w) {
    const b = boss(w);
    b.size = 1;
    go(b, "dizzy", 2.4 + w.tune.dizzyMore);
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
    if (!UP.has(b.act)) return null;
    const first = w.state.warnings.length === 0;
    if (!b.x.held) {
      const i = nearest(b, active(w).pos, true);
      return i < 0 ? null : { hint: i === b.x.gold - 1 ? "goldball" : "ball", at: parts(b)[i].pos, first };
    }
    if (b.act !== "bend") return b.x.left === 4 || b.x.vain > 14 ? { hint: "bend", at: b.pos } : null;
    if (counts(w, b)) return { hint: "dunk", at: [ringX(b), 0, ringZ(b)], first: true };
    return b.x.block && !isFree(b, active(w).pos) ? { hint: "round", at: side(w, b), first: true } : { hint: "move", at: b.pos, first: true };
  },
};
