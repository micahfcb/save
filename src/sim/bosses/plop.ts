/**
 * King Plop. A proud swirl with a tiny crown and a plunger as sceptre. He waddles after the hero and jumps at him with his whole belly. Kicks only make him wobble.
 * So flush him: be the bait at a drain. He lands in it, sits there and enjoys his bath. Then pull the chain: he spins down until only his crown looks out, and one kick
 * shoots him out like a cork. He has four baths, and after each he is smaller, brighter and smells more of soap.
 *
 * SIZE. About 3 m high, `pos` is the middle on the ground, `pos[1]` how high he jumps. Size 1 down to 0.76, 0.5 while he is carried.
 *
 * ACTS (boss.act). `dur` is the full length of each of them, `x.drain` the drain that it is about, or -1.
 *   SHOW, in the intro: `rise` 0.6 it bubbles, he is below. `burst` 1.1 up out of the drain and back into its bowl. `proud` 1.1. The partner pulls the chain: `whirl`, `corked` 0.7,
 *                `out` 0.9. All with `x.demo` 1. After a loss only `rise`, 1.4 s, and he comes out of the drain in it
 *   still        he looks at the hero
 *   waddle       to him
 *   crouch       the ring is on the ground. Then `leap` 0.55, and `splat` 1.1: he lies there as flat as a pancake. From the second bath on two jumps, the first `splat` lasts 0.55
 *   slip 0.5     he has got into a bowl, on foot or with a jump
 *   bath         6.5 s. PULL THE CHAIN HERE
 *   climb 0.8    nobody pulled, nobody kicked: he jumps out
 *   whirl 1.5    down he goes
 *   clog         last bath: he has stuffed the drain with paper and sticks half way. PULL THE PAPER (part "paper"), then `sink` 0.8
 *   corked       only his crown and his eyes look out. KICK HERE. A bomb counts too
 *   shot 1.1     out he flies. `x.left` counts without this bath already. Then `cross` 1.5: he shakes himself and makes the next one harder
 *   dizzy        he can be lifted. Then carried, flying, jailed. Whoever leaves him there too long: he takes one more bath
 *
 * BATHS (`x.left` 4 to 1). 4: like that. 3: plugs sit in both drains, a kick pops one out. 2: one chain is tied in a knot (`x.knot`), only the other one swings. 1: the paper.
 * STAGES. 1: the first bath. 2: the second one. 3: the third and the fourth.
 *
 * PARTS. "chain-1", "chain-2": see plop-drains.ts. "plug-1", "plug-2": acts "none", "in", "fly" 0.9 (it has been popped). "paper": "none", "out" (its end hangs over the rim, `heading` points from the drain to it), "torn" 0.5.
 *
 * X
 *   left     baths, 4 to 0
 *   drain    see above.  knot: the drain whose chain is tied, or -1
 *   fx, fz, tx, tz    from where to where he jumps or slides
 *   m0       id of the ring, or 0.  again: 1 when a second jump follows
 *   fooled   1: he laughs, somebody has pulled the chain with the knot
 *   demo     1 in the show
 *   vain, mash, shows, due, teach    the help, see aid.ts. at, took: the drain of the lesson and its length so far
 *   (own memory of the rules: seen, wakes, waits)
 *
 * EVENTS { type: "boss", what }
 *   rise, burst, proud, crouch, leap, plop (he lands), slip, bath, pat (a ball in vain), flush, corked, shot, cross, plug (he stuffs both), unplug (`pos`), knot (he ties it, `pos`), fooled,
 *   paper (it sticks out, `pos`), tear, climb, full (he can be lifted), wake, teach, end.
 */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { BOWL, DRAINS } from "../../worlds/bathroom.ts";
import { aidX, beginLesson, gotOn, hammers, stagger, stepAid, teacherOf, waitsForHim, wantsLesson } from "../aid.ts";
import { bossPrey } from "../attack.ts";
import { hitHero } from "../caught.ts";
import { covers, endWarning, findWarning, warnRing } from "../danger.ts";
import { pushOut } from "../ground.ts";
import { clamp, dirX, dirZ, distToLine, headingOf, hyp, turnTo } from "../math.ts";
import { BALL, HERO } from "../tuning.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, say, units, type World } from "../world.ts";
import { makeBulk, makeSpot, type BossRules, type Bulk, type Spot } from "./boss.ts";
import { ahead, glide } from "./move.ts";
import { CHAINS, chainAt, flush, isFull, makeChains, stepDrains } from "./plop-drains.ts";

type Part = NonNullable<Boss["parts"]>[number];

const R = 1.35;
const SMALL = 0.5;
/** Smaller after each bath. */
const sizeOf = (b: Boss) => 1 - 0.08 * (4 - Math.max(1, b.x.left));
const TIME = { rise: 0.6, brief: 1.4, burst: 1.1, proud: 1.1, whirl: 1.5, peek: 0.7, out: 0.9, pause: 0.6, splat: 1.1, quick: 0.55, slip: 0.5, bath: 6.5, climb: 0.8, clog: 8, sink: 0.8, corked: 5.5, shot: 1.1, cross: 1.5, fly: 0.9, torn: 0.5 };
const WALK = { speed: 3.6, patience: 2.6 };
/** far: from so far he jumps. r: the ring. high: how high he gets. */
const JUMP = { far: 6.8, time: 0.55, r: 2.5, high: 2.6 };
/** How near to the middle of a drain he has to come, on foot and with a jump. */
const CATCH = { walk: 2, jump: 3.7 };
const CLIMB = 5;
/** His end of the paper lies so far from the middle of the drain. */
const PAPER = 4.3;
/** The water that runs off pushes the hero so far back, that he sees the whole drain before him. */
const GUSH = { to: 5.8, speed: 5.5, after: 0.25 };
/** Somebody who only hammers the buttons gets a short bath, and after a pull at the knot it is over soon. */
const SHORT = { mash: 1.3, fooled: 1.5 };
/** longest: then he gives up. longer: so much more time for the child, by lesson. pulls: from the second lesson on the partner pulls the chain, and from the third the paper, so long after he sat down. */
const LESSON = { longest: 16, longer: [3, 6, 8], pulls: 4.5, near: 1.3 };
/** He sits in the drain with the knot: so long after that the sign goes to the other one. */
const ELSEWHERE = 2;
const PLUG_R = 1.1;
const NEAR_PLUG = 10;
const PLUG_PART = CHAINS;
const PAPER_PART = CHAINS * 2;

const boss = (w: World) => w.state.boss!;
const parts = (b: Boss) => b.parts as Part[];
const STANDS = new Set(["still", "crouch", "splat", "cross", "bath", "clog"]);
const AWAKE = new Set([...STANDS, "waddle", "slip", "climb", "corked", "sink"]);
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
const faceHero = (w: World, b: Boss) => face(b, active(w).pos[0], active(w).pos[2]);

// --- The drains

const plugOf = (b: Boss, i: number) => parts(b)[PLUG_PART + i];
const isPlugged = (b: Boss, i: number) => plugOf(b, i).act === "in";
/** The drain that is nearest to this place, among those with which he can be flushed. `all`: also a drain with a plug in it. -1: none. */
function nearest(b: Boss, p: V3, all = false): number {
  let best = Infinity;
  let found = -1;
  DRAINS.forEach((d, i) => {
    if (i === b.x.knot || (!all && isPlugged(b, i))) return;
    const far = flatDist(d.pos, p);
    if (far >= best) return;
    best = far;
    found = i;
  });
  return found;
}
function unplug(w: World, b: Boss, i: number): void {
  if (!isPlugged(b, i)) return;
  go(plugOf(b, i), "fly", TIME.fly);
  tell(w, "unplug", plugOf(b, i).pos);
}

// --- Jumps and slides

function send(b: Boss, act: string, dur: number, x: number, z: number): void {
  b.x.fx = b.pos[0];
  b.x.fz = b.pos[2];
  b.x.tx = x;
  b.x.tz = z;
  go(b, act, dur);
}
/** Along the way of `send`. high 0: on the ground. True at its end. */
function travel(b: Boss, high: number): boolean {
  const k = Math.min(1, b.t / b.dur);
  b.pos[0] = b.x.fx + (b.x.tx - b.x.fx) * k;
  b.pos[1] = k < 1 ? Math.sin(k * Math.PI) * high : 0;
  b.pos[2] = b.x.fz + (b.x.tz - b.x.fz) * k;
  return k >= 1;
}
/** Out of the bowl, to the middle of the room or towards the hero. */
function hopOut(w: World, b: Boss, act: string, dur: number): void {
  const a = active(w).pos;
  const d = DRAINS[b.x.drain].pos;
  const far = flatDist(a, d);
  // Never into another bowl, and never into a hero who stands beside this one.
  const h = far > CLIMB + 3 ? headingOf(a[0] - d[0], a[2] - d[2]) : headingOf(-d[0], -d[2] + 2);
  const to: V3 = [d[0] + dirX(h) * CLIMB, 0, d[2] + dirZ(h) * CLIMB];
  pushOut(w.ground, to, R);
  b.x.drain = -1;
  send(b, act, dur, to[0], to[2]);
}
function drop(w: World, b: Boss): void {
  if (b.x.m0) endWarning(w, b.x.m0);
  b.x.m0 = 0;
}
/** Is he at a bowl that is open? Then in he goes. */
function falls(w: World, b: Boss, near: number): boolean {
  const list = DRAINS;
  const i = list.findIndex((d, k) => !isPlugged(b, k) && flatDist(d.pos, b.pos) < near);
  if (i < 0) return false;
  b.x.drain = i;
  b.x.fooled = b.x.waits = 0;
  send(b, "slip", TIME.slip, list[i].pos[0], list[i].pos[2]);
  tell(w, "slip");
  return true;
}

// --- The lesson: the partner is the bait, and later she pulls too

const teaches = (b: Boss) => b.x.teach > 0;
function lesson(w: World, b: Boss): void {
  if (!teaches(b)) {
    if ((b.act !== "still" && b.act !== "waddle") || !wantsLesson(w, b)) return;
    b.x.at = nearest(b, active(w).pos, true);
    b.x.took = 0;
    beginLesson(b);
    tell(w, "teach", DRAINS[b.x.at].pos);
  }
  b.x.took += STEP;
  const u = teacherOf(w);
  if (!u || (b.x.took > LESSON.longest && AWAKE.has(b.act) && b.x.drain < 0)) {
    b.x.teach = 0;
    return;
  }
  const d = DRAINS[b.x.at];
  if (flatDist(u.pos, d.pos) < LESSON.near + 1) unplug(w, b, b.x.at);
  if (b.act === "bath" && b.x.shows > 1 && b.t > LESSON.pulls && flatDist(u.pos, d.chain) < 2 && isFull(w, b.x.at)) pull(w, b, b.x.at);
  if (b.act === "clog" && b.x.shows > 1 && b.t > LESSON.pulls) tear(w, b);
}
/** Whom he jumps at. */
const prey = (w: World, b: Boss) => (teaches(b) ? DRAINS[b.x.at].pos : isBait(w, b) ? active(w).pos : bossPrey(w).pos);
/** The hero hovers over an open drain, and that is right. Then he comes, also when he leaves the hero alone after a hit, and that jump does not hurt. */
const isBait = (w: World, b: Boss) => DRAINS.some((d, i) => !isPlugged(b, i) && flatDist(d.pos, active(w).pos) < BOWL);

// --- What he does

function rest(w: World, b: Boss, seconds: number): void {
  b.x.drain = -1;
  go(b, "still", seconds);
}
function failed(w: World, b: Boss): void {
  b.x.teach = 0;
  hopOut(w, b, "climb", TIME.climb);
  tell(w, "climb");
}
function crouch(w: World, b: Boss): void {
  const p = prey(w, b);
  b.x.m0 = warnRing(w, p[0], p[2], JUMP.r, Math.max(1.6, w.tune.bossWarn)).id;
  go(b, "crouch", Math.max(1.6, w.tune.bossWarn) - JUMP.time);
  tell(w, "crouch");
}
function sink(w: World, b: Boss): void {
  go(b, "corked", b.x.demo ? TIME.peek : TIME.corked + easier(w, b) + w.tune.dizzyMore);
  tell(w, "corked");
}
function tear(w: World, b: Boss): void {
  go(parts(b)[PAPER_PART], "torn", TIME.torn);
  tell(w, "tear", parts(b)[PAPER_PART].pos);
  go(b, "sink", TIME.sink);
}
function gush(w: World, b: Boss): void {
  const a = active(w).pos;
  const d = flatDist(a, b.pos);
  if (b.x.demo || d >= GUSH.to || d < 0.01) return;
  const k = (Math.min(GUSH.speed * STEP, GUSH.to - d)) / d;
  a[0] += (a[0] - b.pos[0]) * k;
  a[2] += (a[2] - b.pos[2]) * k;
  pushOut(w.ground, a, HERO.r);
}
/** One kick at the crown. */
function free(w: World, b: Boss): void {
  b.x.left--;
  gotOn(b);
  b.x.wakes = 0;
  // Before the hero, where he sees him land.
  const to = ahead(w, 5.5, R);
  b.x.drain = -1;
  send(b, "shot", TIME.shot, to[0], to[2]);
  tell(w, "shot");
}
/** He makes the next bath harder. */
/** `quiet`: it was so already when the fight began. */
function prepare(w: World, b: Boss, quiet = false): void {
  const list = DRAINS;
  b.x.knot = -1;
  if (b.x.left === 3) {
    for (const i of [0, 1]) go(plugOf(b, i), "in");
    if (!quiet) tell(w, "plug");
  } else if (b.x.left === 2) {
    // The one that is nearer to the hero, so that he has to look at both.
    b.x.knot = flatDist(list[0].pos, active(w).pos) < flatDist(list[1].pos, active(w).pos) ? 0 : 1;
    if (!quiet) tell(w, "knot", list[b.x.knot].chain);
  }
}

const ACTS: Record<string, (w: World, b: Boss) => void> = {
  rise(w, b) {
    faceHero(w, b);
    if (w.state.brief) {
      const k = clamp((b.t - 0.5) / 0.9, 0, 1);
      if (k > 0 && b.x.drain >= 0) hopStart(w, b);
      if (k > 0) {
        b.pos[0] = b.x.fx + (b.x.tx - b.x.fx) * k;
        b.pos[1] = k < 1 ? Math.sin(k * Math.PI) * JUMP.high : 0;
        b.pos[2] = b.x.fz + (b.x.tz - b.x.fz) * k;
      }
      return;
    }
    if (b.t < b.dur) return;
    go(b, "burst", TIME.burst);
    tell(w, "burst");
  },
  burst(w, b) {
    b.pos[1] = b.t < b.dur ? Math.sin(Math.min(1, b.t / (b.dur * 0.85)) * Math.PI) * 2 : 0;
    faceHero(w, b);
    if (b.t < b.dur) return;
    go(b, "proud", TIME.proud);
    tell(w, "proud");
  },
  proud(w, b) {
    faceHero(w, b);
    if (b.t < b.dur) return;
    flush(w, b.x.drain);
    go(b, "whirl", TIME.whirl);
    tell(w, "flush");
  },
  still(w, b) {
    faceHero(w, b);
    if (b.t < b.dur || w.state.phase !== "boss" || (waitsForHim(w, b) && !teaches(b))) return;
    go(b, "waddle");
  },
  waddle(w, b) {
    const p = prey(w, b);
    const u = teaches(b) ? teacherOf(w) : null;
    glide(w, b, p[0], p[2], WALK.speed, teaches(b) ? 5 : 2.6, R);
    face(b, p[0], p[2]);
    if (falls(w, b, CATCH.walk)) return;
    const d = flatDist(p, b.pos);
    if (u && flatDist(u.pos, p) > LESSON.near) return;
    if (b.t > 0.7 && d < JUMP.far) crouch(w, b);
  },
  crouch(w, b) {
    const d = findWarning(w, b.x.m0)!;
    const p = prey(w, b);
    if (d.dur - d.t > w.tune.commit + JUMP.time) {
      // Whoever runs away is not followed over the whole room.
      const x = p[0] - b.pos[0];
      const z = p[2] - b.pos[2];
      const k = Math.min(1, (JUMP.far + 1.5) / (hyp(x, z) || 1));
      d.pos[0] = b.pos[0] + x * k;
      d.pos[2] = b.pos[2] + z * k;
    }
    face(b, d.pos[0], d.pos[2], 9);
    if (b.t < b.dur) return;
    send(b, "leap", JUMP.time, d.pos[0], d.pos[2]);
    tell(w, "leap");
  },
  leap(w, b) {
    if (!travel(b, JUMP.high)) return;
    const d = findWarning(w, b.x.m0);
    if (d && !teaches(b)) for (const u of units(w)) if (u.side === "hero" && covers(d, u.pos[0], u.pos[2]) && !(u.id === w.state.active && u.mind.spared > 0 && isBait(w, b))) hitHero(w, u, "plop");
    drop(w, b);
    tell(w, "plop");
    if (falls(w, b, CATCH.jump)) return;
    pushOut(w.ground, b.pos, R);
    b.x.again = b.x.left < 4 && !b.x.again && !teaches(b) ? 1 : 0;
    go(b, "splat", b.x.again ? TIME.quick : TIME.splat);
  },
  splat(w, b) {
    if (b.t < b.dur) return;
    if (b.x.again) crouch(w, b);
    else rest(w, b, w.tune.bossRest * 0.6);
  },
  slip(w, b) {
    if (!travel(b, 0)) return;
    b.x.again = 0;
    go(b, "bath", hammers(b) ? SHORT.mash : TIME.bath + easier(w, b));
    tell(w, "bath");
  },
  bath(w, b) {
    b.heading += 0.5 * STEP;
    // Whoever has his hands full gets the time to empty them.
    if (w.state.grabs === "toss" && b.x.waits < 6) {
      b.x.waits += STEP;
      b.t -= STEP;
    }
    if (b.t >= b.dur) failed(w, b);
  },
  climb(w, b) {
    if (travel(b, 1.6)) rest(w, b, w.tune.bossRest * 0.5);
  },
  whirl(w, b) {
    if (b.t > GUSH.after) gush(w, b);
    if (b.t < b.dur) return;
    if (b.x.left > 1 || b.x.demo) {
      sink(w, b);
      return;
    }
    // The end of the paper hangs over the rim on the side of the hero.
    const p = parts(b)[PAPER_PART];
    const a = active(w).pos;
    p.heading = headingOf(a[0] - b.pos[0], a[2] - b.pos[2]);
    p.pos[0] = b.pos[0] + dirX(p.heading) * PAPER;
    p.pos[2] = b.pos[2] + dirZ(p.heading) * PAPER;
    go(p, "out");
    go(b, "clog", TIME.clog + easier(w, b));
    tell(w, "paper", p.pos);
  },
  clog(w, b) {
    faceHero(w, b);
    if (b.t < b.dur) return;
    go(parts(b)[PAPER_PART], "none");
    failed(w, b);
  },
  sink(w, b) {
    gush(w, b);
    faceHero(w, b);
    if (b.t >= b.dur) sink(w, b);
  },
  corked(w, b) {
    faceHero(w, b);
    if (w.state.grabs === "toss" && b.x.waits < 6) {
      b.x.waits += STEP;
      b.t -= STEP;
    }
    if (b.t < b.dur) return;
    if (b.x.demo) hopOut(w, b, "out", TIME.out);
    else failed(w, b);
  },
  out(w, b) {
    if (!travel(b, 2)) return;
    b.x.demo = 0;
    // The child can pull at once.
    for (const c of parts(b).slice(0, CHAINS)) if (c.act !== "full") go(c, "full");
    rest(w, b, 9);
  },
  shot(w, b) {
    if (!travel(b, 3.4)) return;
    pushOut(w.ground, b.pos, R);
    tell(w, "plop");
    if (b.x.left > 0) {
      b.stage = Math.min(3, 5 - b.x.left);
      go(b, "cross", TIME.cross);
      tell(w, "cross");
      return;
    }
    go(b, "dizzy", 8 + easier(w, b) + w.tune.dizzyMore);
    say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
    tell(w, "full");
  },
  cross(w, b) {
    faceHero(w, b);
    if (b.t - STEP < 0.8 && b.t >= 0.8) prepare(w, b);
    if (b.t >= b.dur) rest(w, b, TIME.pause);
  },
  dizzy(w, b) {
    if (b.x.wakes) stagger(w, b, 1.6, R);
    if (b.t < b.dur) return;
    b.x.wakes++;
    b.x.left = 1;
    tell(w, "wake");
    rest(w, b, TIME.pause);
  },
  carried(_w, b) {
    b.size += (SMALL - b.size) * Math.min(1, STEP * 14);
  },
  flying() {},
  jailed(w, b) {
    if (b.t >= b.dur && w.state.phase !== "won") win(w);
  },
};
/** After a loss he only comes out of the drain. */
function hopStart(w: World, b: Boss): void {
  const act = { act: b.act, t: b.t, dur: b.dur };
  hopOut(w, b, "rise", TIME.brief);
  Object.assign(b, act);
}

/** Nobody pulls a chain while he goes down or up again. */
const BUSY = new Set(["whirl", "clog", "sink", "corked", "shot"]);
/** Somebody pulls this chain. The one with the knot in it does not move, and he laughs. */
function pull(w: World, b: Boss, i: number): void {
  const here = b.act === "bath" && b.x.drain === i;
  if (i === b.x.knot) {
    b.x.pulls = (b.x.pulls ?? 0) + 1;
    if (!here || b.x.fooled) return;
    b.x.fooled = 1;
    b.dur = Math.min(b.dur, b.t + SHORT.fooled);
    tell(w, "fooled");
    return;
  }
  flush(w, i);
  if (!here) return;
  b.x.pulls = 0;
  go(b, "whirl", TIME.whirl);
  tell(w, "flush");
}

const him = makeSpot(BOSS);
const plugSpots = [makeSpot(-2 - PLUG_PART), makeSpot(-3 - PLUG_PART)];
const some: Spot[] = [];
const body = makeBulk(0, R);
const solid: Bulk[] = [];
const shown: V3[] = [];

export const plop: BossRules = {
  progress: ["slip", "unplug", "flush", "tear", "shot"],
  intro: TIME.rise + TIME.burst + TIME.proud + TIME.whirl + TIME.peek + TIME.out + 0.1,
  create(w, stage) {
    const d = DRAINS[0].pos;
    const a = active(w);
    const part = (id: string, p: V3): Part => ({ id, pos: at(p), heading: 0, act: "none", t: 0, dur: 0 });
    return {
      id: "plop", pos: at(d), vel: [0, 0, 0], heading: headingOf(a.pos[0] - d[0], a.pos[2] - d[2]), stage, act: "rise", t: 0, dur: w.state.brief ? TIME.brief : TIME.rise, size: 1 - 0.08 * (stage - 1), solid: 0,
      parts: [...makeChains(), ...DRAINS.map((q, i) => part(`plug-${i + 1}`, q.pos)), part("paper", d)],
      x: { left: 5 - stage, drain: 0, knot: -1, fx: d[0], fz: d[2], tx: d[0], tz: d[2], m0: 0, again: 0, fooled: 0, demo: w.state.brief ? 0 : 1, seen: 0, wakes: 0, waits: 0, at: 0, took: 0, ...aidX() },
    };
  },
  begin(w) {
    const b = boss(w);
    b.x.demo = 0;
    if (b.x.drain >= 0) hopStart(w, b);
    b.pos[0] = b.x.tx;
    b.pos[1] = 0;
    b.pos[2] = b.x.tz;
    prepare(w, b, true);
    rest(w, b, TIME.pause);
  },
  step(w) {
    const b = boss(w);
    b.t += STEP;
    stepAid(w, b);
    stepDrains(w);
    for (const p of parts(b).slice(CHAINS)) {
      p.t += STEP;
      if (p.dur && p.t >= p.dur) go(p, "none");
    }
    lesson(w, b);
    ACTS[b.act](w, b);
    if (AWAKE.has(b.act)) b.size += clamp(sizeOf(b) - b.size, -STEP, STEP);
    b.solid = b.act === "corked" || b.act === "dizzy" ? 1 : 0;
  },
  spots(w) {
    const b = boss(w);
    some.length = 0;
    for (const i of [0, 1]) {
      const p = plugOf(b, i);
      if (p.act !== "in") continue;
      const s = plugSpots[i];
      s.x = p.pos[0];
      s.z = p.pos[2];
      s.r = PLUG_R;
      s.pick = true;
      some.push(s);
    }
    // A kick at him is in vain anyway, so while both drains are shut the button goes for a plug that is near.
    if (some.length > 1 && some.some((s) => hyp(s.x - active(w).pos[0], s.z - active(w).pos[2]) < NEAR_PLUG)) return some;
    if (!AWAKE.has(b.act) || b.x.demo) return some;
    him.x = b.pos[0];
    him.z = b.pos[2];
    him.r = R;
    him.sure = b.act === "corked";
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
    if (b.x.seen === w.kick.id || b.x.demo) return null;
    const near = (p: V3, r: number) => distToLine(p[0], p[2], x, z, tx, tz) <= r + BALL.r;
    for (const i of [0, 1]) {
      const p = plugOf(b, i);
      if (p.act !== "in" || !near(p.pos, PLUG_R)) continue;
      b.x.seen = w.kick.id;
      say(w, { type: "ballHit", unit: -2 - PLUG_PART - i, pos: at(p.pos), row: 0 });
      unplug(w, b, i);
      return "hit";
    }
    if (!AWAKE.has(b.act) || b.act === "climb" || !near(b.pos, R)) return null;
    b.x.seen = w.kick.id;
    if (b.act === "corked") {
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
    let hit = false;
    for (const i of [0, 1]) {
      const p = plugOf(b, i);
      if (p.act !== "in" || hyp(p.pos[0] - x, p.pos[2] - z) > r + PLUG_R) continue;
      unplug(w, b, i);
      hit = true;
    }
    if (b.act !== "corked" || b.x.demo || hyp(b.pos[0] - x, b.pos[2] - z) > r + R) return hit;
    say(w, { type: "ballHit", unit: BOSS, pos: at(b.pos), row: 0 });
    free(w, b);
    return true;
  },
  grab(x, z, reach, w) {
    const b = boss(w);
    const p = parts(b)[PAPER_PART];
    if (p.act === "out" && hyp(p.pos[0] - x, p.pos[2] - z) < reach) return -2 - PAPER_PART;
    if (b.act === "dizzy") return hyp(b.pos[0] - x, b.pos[2] - z) < reach ? BOSS : null;
    if (w.state.phase === "bossIntro" || BUSY.has(b.act)) return null;
    return chainAt(w, x, z, reach, (i) => b.act === "bath" && b.x.drain === i && b.x.knot !== i);
  },
  pull(w, id) {
    const b = boss(w);
    const i = -2 - id;
    if (i < 0 || i > PAPER_PART) return false;
    if (i < CHAINS) pull(w, b, i);
    else if (b.act === "clog") tear(w, b);
    return true;
  },
  posOf: (w, id) => (id === BOSS ? boss(w).pos : parts(boss(w))[-2 - id].pos),
  turn(w, _id, heading) {
    boss(w).heading = heading;
  },
  show(w) {
    const b = boss(w);
    shown.length = 0;
    if (b.x.drain >= 0) shown.push(DRAINS[b.x.drain].pos, DRAINS[b.x.drain].chain);
    return shown;
  },
  /** The bait stands in the bowl, so all friends jump aside from what is meant for the hero. */
  bait: (w) => boss(w).act === "crouch",
  /** The partner stands at the chain in the show, and in a lesson first where he shall land. */
  across(w, u) {
    const b = boss(w);
    if (b.x.demo) return b.x.drain >= 0 ? DRAINS[b.x.drain].chain : null;
    if (!teaches(b)) return null;
    const d = DRAINS[b.x.at];
    if (b.act === "crouch" || b.act === "leap") return flatDist(u.pos, d.pos) < JUMP.r + 1 ? d.chain : null;
    return b.x.drain >= 0 ? d.chain : d.pos;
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
    b.size = sizeOf(b);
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
    const list = DRAINS;
    const paper = parts(b)[PAPER_PART];
    if (b.act === "dizzy") return { hint: "grab", at: b.pos };
    if (b.act === "corked") return { hint: "kick", at: b.pos, first: true };
    if (paper.act === "out") return { hint: "paper", at: paper.pos, first: true };
    // He laughs a moment about the knot. Then the other drain is the one that works.
    if (b.act === "bath" && b.x.drain === b.x.knot) return b.t > ELSEWHERE ? { hint: "bath", at: list[1 - b.x.knot].pos, first: true } : null;
    if (b.act === "bath") return { hint: "chain", at: list[b.x.drain].chain, first: true };
    if (!["still", "waddle", "crouch", "splat"].includes(b.act)) return null;
    const a = active(w).pos;
    if (teaches(b)) return { hint: "bath", at: list[b.x.at].pos };
    const i = nearest(b, a);
    if (i < 0) return { hint: "plug", at: list[nearest(b, a, true)].pos };
    // Always at first. Later only when he has not got on for a while.
    return b.x.left === 4 || b.x.vain > 12 ? { hint: "bath", at: list[i].pos } : null;
  },
};
