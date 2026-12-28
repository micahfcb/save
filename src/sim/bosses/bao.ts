/**
 * Bun Bao. A round steamed bun, taller than two heroes, with a bamboo basket as his hat. Kicks sink into the dough and do nothing. But he loves to sit in a warm steamer.
 * So steam him: put the basket with the same picture on each steaming vent. Then he hops into one of them. The lid goes on last: he puffs up, floats and squeaks. Kick him, and he flies round the room like a balloon.
 *
 * SIZE. About 2.7 m high and wide, `pos` is the middle of him on the ground, `pos[1]` how high he is. In a basket he sits at `SEAT`. Puffed up he is half as large again. Size 0.5 while he is carried.
 *
 * ACTS (boss.act). `dur` is the full length of each of them.
 *   SHOW, in the intro, `x.demo` 1: `rise` 1 he rolls in and bounces upright. `shy` 0.7. `hop` 0.7 into the first basket. `sit` 0.7, the partner puts the lid on. `steam` 0.9, `float` 1.1, `sag` 0.7. After a loss only `rise`, 1.4 s
 *   still        he looks at the hero and breathes
 *   walk         to him, boing boing
 *   wind         he curls up, and a lane lies on the ground through the hero. Then `roll`: he rolls along it to its end
 *   pant 1.6     he sits there with his tongue out
 *   smell 0.7    all vents are covered: mmmh, it is warm there
 *   hop 0.8      into a basket (`x.seat`, 1 to 3)
 *   sit 13       he hums. BRING THE LID. In the last round he hops into another basket twice when somebody comes with it (`x.hops`)
 *   out 0.8      nobody came with the lid, he hops down and plays on. Soon he comes back
 *   steam 1.4    the lid is on. It rattles, and he grows
 *   float 7      he floats, round as a balloon, and squeaks. KICK HERE. A bomb counts too
 *   sag 1.1      nobody kicked: the air goes out, and he sits there again
 *   zoom 2       kicked: he flies round the room, pffft
 *   splat 1      he lies there as a pancake, and pops up again. Then the next round
 *   dizzy        he can be lifted. Then carried, flying, jailed. Whoever leaves him there too long: he hops into the basket again, and only the lid is needed
 *
 * ROUNDS (`x.left` 3 to 1). 3: one vent. 2: two vents, and the baskets lie on the wrong side. 1: three vents, and he hops away from the lid. Stage 1 to 3 is the same.
 *
 * PARTS. "fish", "flower", "leaf": the baskets. "lid". Acts: "lies", "held" (above the played hero), "brought" (above the partner, in a lesson), "puff" 0.7 (held over the wrong vent, the steam lifts it), "on" (a basket on its vent, the lid on him), "off" 0.8 (it flies off), "none", "pop" 0.5 (it hops up at its place)
 *
 * X
 *   left     rounds, 3 to 0
 *   v1, v2, v3    a vent: 0 closed, 1 it steams, 2 its basket is on it
 *   seat     the basket in which he sits, or 0
 *   held     1 to 4: the thing that the hero has, 4 is the lid
 *   m0       id of the warning, or 0.   hops: how often he may hop away.   demo: 1 in the show
 *   vain, mash, shows, due, teach    the help, see aid.ts. brings: 1 to 4, what the partner fetches. took: how long the lesson takes
 *   (own memory of the rules: seen, wakes, side, fx, fz, tx, tz, aim, wrong, waits)
 *
 * EVENTS { type: "boss", what }
 *   rise, land (he bounces upright), shy, wind, roll, bump (the end of the lane), pant, take (the hero has a thing), lost (he drops it), wrong (the steam lifts a wrong one), cover (a basket is on its vent), smell, hop, seat (he sits),
 *   away (he hops away from the lid), out, lid (it is on), squeak (each 0.8 s in the air), hurt (the kick), zoom, splat, vent (a vent begins to steam, `pos`), pop (a thing hops up), sag, pat (a kick in vain), full (he can be lifted), teach, end.
 */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { HOMES, LID, VENTS } from "../../worlds/dimsum.ts";
import { AID, aidX, beginLesson, gotOn, stagger, stepAid, teacherOf, waitsForHim, wantsLesson } from "../aid.ts";
import { bossPrey } from "../attack.ts";
import { hitHero } from "../caught.ts";
import { covers, endWarning, findWarning, warnLine } from "../danger.ts";
import { cast, pushOut } from "../ground.ts";
import { clamp, dirX, dirZ, distToLine, headingOf, hyp, turnTo } from "../math.ts";
import { BALL } from "../tuning.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, say, units, type World } from "../world.ts";
import { makeBulk, makeSpot, type BossRules, type Bulk, type Spot } from "./boss.ts";
import { ahead, glide, keepOpen } from "./move.ts";

type Part = NonNullable<Boss["parts"]>[number];

export const R = 1.3;
const SMALL = 0.5;
/** He sits so high in a basket on its vent. */
export const SEAT = 0.55;
/** Over the head of whoever carries a thing. */
export const OVER = 2.55;
const TIME = { rise: 1, brief: 1.4, shy: 0.7, pause: 0.5, pant: 1.6, smell: 0.7, hop: 0.8, sit: 13, out: 0.8, steam: 1.4, float: 7, sag: 1.1, zoom: 2, splat: 1, puff: 0.7, off: 0.8, pop: 0.5, tail: 0.5 };
const SHOW = { hop: 0.7, sit: 0.7, steam: 0.9, float: 1.1, sag: 0.7 };
const WALK = { speed: [2.6, 2.9, 3.2], near: 5, patience: 3 };
/** The lane: how wide, how long, and how fast he rolls on it. */
export const LANE = { wide: 2.7, far: 13, speed: 13, warn: 1.6 };
/** So near to its vent a basket goes down by itself, and so near to him the lid. */
const NEAR = { vent: 1.8, lid: 2.6, wrong: 1.5, away: 4.2 };
const LONGEST = 14;
const LIDS = 3;
/** How high he floats. */
export const FLOAT = 1.9;

const boss = (w: World) => w.state.boss!;
const parts = (b: Boss) => b.parts as Part[];
const PLAYS = new Set(["still", "walk", "wind", "roll", "pant", "smell"]);
const SOFT = new Set([...PLAYS, "hop", "sit", "out", "steam", "sag"]);
const SEATS = new Set(["hop", "sit", "out", "sag"]);
const vent = (b: Boss, i: number) => b.x[`v${i + 1}`];
const round = (b: Boss) => clamp(4 - b.x.left, 1, 3);
const allCovered = (b: Boss) => ![0, 1, 2].some((i) => vent(b, i) === 1);

function go(it: { act: string; t: number; dur: number }, act: string, dur = 0): void {
  it.act = act;
  it.t = 0;
  it.dur = dur;
}
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: boss(w).stage });
function face(b: Boss, p: V3, rate = 6): void {
  if (hyp(p[0] - b.pos[0], p[2] - b.pos[2]) > 0.3) b.heading = turnTo(b.heading, headingOf(p[0] - b.pos[0], p[2] - b.pos[2]), rate * STEP);
}
const faceHero = (w: World, b: Boss, rate = 6) => face(b, active(w).pos, rate);

// --- The things

/** Where thing i lies in this round. */
const homeOf = (b: Boss, i: number): V3 => (i === LIDS ? LID : HOMES[(i + round(b) - 1) % 3]);
/** Each vent of this round steams, its basket lies there, and the lid. `quiet`: it was so already when the fight began. */
function lay(w: World, b: Boss, quiet: boolean): void {
  for (let i = 0; i < 3; i++) {
    const on = i < round(b);
    if (on && !quiet) tell(w, "vent", VENTS[i]);
    b.x[`v${i + 1}`] = on ? 1 : 0;
  }
  b.x.seat = b.x.held = b.x.brings = 0;
  b.x.hops = b.x.left === 1 ? 2 : 0;
  parts(b).forEach((p, i) => {
    p.pos = at(homeOf(b, i));
    go(p, i < LIDS && !vent(b, i) ? "none" : quiet ? "lies" : "pop", TIME.pop);
    if (p.act === "pop") tell(w, "pop", p.pos);
  });
}
/** What is needed now: 1 to 3 a basket, 4 the lid. The one that he has already, or the nearest. */
function needs(w: World, b: Boss): number {
  if (allCovered(b)) return LIDS + 1;
  if (b.x.held && b.x.held <= LIDS && vent(b, b.x.held - 1) === 1) return b.x.held;
  const a = active(w).pos;
  let best = Infinity, found = 1;
  for (let i = 0; i < LIDS; i++) {
    const d = flatDist(parts(b)[i].pos, a);
    if (vent(b, i) !== 1 || d >= best) continue;
    best = d;
    found = i + 1;
  }
  return found;
}
function putDown(w: World, p: Part, pos: V3): void {
  p.pos[0] = pos[0];
  p.pos[1] = 0;
  p.pos[2] = pos[2];
  pushOut(w.ground, p.pos, 1);
  keepOpen(w, p.pos);
  go(p, "lies");
}
function take(w: World, b: Boss, i: number): void {
  b.x.held = i + 1;
  b.x.wrong = 0;
  go(parts(b)[i], "held");
  tell(w, "take", parts(b)[i].pos);
}
function lose(w: World, b: Boss): void {
  const p = parts(b)[b.x.held - 1];
  b.x.held = 0;
  putDown(w, p, p.pos);
  tell(w, "lost", p.pos);
}
function follow(p: Part, u: { pos: V3 }, high: number, rate: number): void {
  const k = Math.min(1, STEP * rate);
  p.pos[0] += (u.pos[0] - p.pos[0]) * k;
  p.pos[1] += (high - p.pos[1]) * k;
  p.pos[2] += (u.pos[2] - p.pos[2]) * k;
}
function carry(w: World, b: Boss): void {
  if (!b.x.held) return;
  const i = b.x.held - 1, p = parts(b)[i], u = active(w);
  if (u.act === "squashed" || u.act === "turned") {
    lose(w, b);
    return;
  }
  if (p.act === "puff" && p.t >= p.dur) go(p, "held");
  follow(p, u, u.pos[1] - 0.9 + OVER + (p.act === "puff" ? Math.sin(clamp(p.t / p.dur, 0, 1) * Math.PI) * 1.3 : 0), 22);
  if (i === LIDS) {
    if (b.act === "sit" && !b.x.demo) {
      const d = flatDist(u.pos, b.pos);
      if (b.x.hops > 0) {
        if (d < NEAR.away && b.t > 0.5) hopAway(w, b);
      } else if (d < NEAR.lid && b.t > 0.2) cover(w, b);
    }
    return;
  }
  if (vent(b, i) === 1 && flatDist(u.pos, VENTS[i]) < NEAR.vent) {
    b.x.held = 0;
    settle(w, b, i);
    return;
  }
  puffed(w, b, p, u.pos, (n) => n !== i && vent(b, n) === 1);
}
/** The steam of a vent on which it does not belong lifts it a little. Once each time. */
function puffed(w: World, b: Boss, p: Part, a: V3, wrong: (n: number) => boolean): void {
  const n = [0, 1, 2].find((k) => wrong(k) && flatDist(a, VENTS[k]) < NEAR.wrong);
  if (n === undefined) b.x.wrong = 0;
  else if (b.x.wrong !== n + 1) {
    b.x.wrong = n + 1;
    go(p, "puff", TIME.puff);
    tell(w, "wrong", VENTS[n]);
  }
}
/** Basket i is on its vent. */
function settle(w: World, b: Boss, i: number): void {
  const p = parts(b)[i];
  p.pos = at(VENTS[i]);
  go(p, "on");
  b.x[`v${i + 1}`] = 2;
  gotOn(b);
  sooner(b);
  tell(w, "cover", p.pos);
}
/** The first help comes early here. */
const EARLY = 20;
const sooner = (b: Boss) => (b.x.due = Math.min(b.x.due, EARLY));
function cover(w: World, b: Boss): void {
  b.x.held = 0;
  go(parts(b)[LIDS], "on");
  go(b, "steam", b.x.demo ? SHOW.steam : TIME.steam);
  gotOn(b);
  sooner(b);
  tell(w, "lid");
}
function stepThings(w: World, b: Boss): void {
  parts(b).forEach((p, i) => {
    p.t += STEP;
    if (p.act === "pop") {
      p.pos[1] = p.t < p.dur ? Math.sin((p.t / p.dur) * Math.PI) * 1.2 : 0;
      if (p.t >= p.dur) go(p, "lies");
    } else if (p.act === "off") {
      const k = clamp(p.t / p.dur, 0, 1), h = homeOf(b, i);
      p.pos[0] = b.x[`ox${i}`] + (h[0] - b.x[`ox${i}`]) * k;
      p.pos[1] = 1.4 * (1 - k) + Math.sin(k * Math.PI) * 2.6;
      p.pos[2] = b.x[`oz${i}`] + (h[2] - b.x[`oz${i}`]) * k;
      if (k >= 1) go(p, "lies");
    }
    // The lid rides on him.
    if (i === LIDS && p.act === "on") p.pos = [b.pos[0], b.pos[1], b.pos[2]];
  });
}
function flyOff(b: Boss, i: number): void {
  const p = parts(b)[i];
  b.x[`ox${i}`] = p.pos[0];
  b.x[`oz${i}`] = p.pos[2];
  go(p, "off", TIME.off);
}

// --- He hops into a basket

function hopTo(w: World, b: Boss, act: string, x: number, z: number, dur: number): void {
  b.x.fx = b.pos[0];
  b.x.fy = b.pos[1];
  b.x.fz = b.pos[2];
  b.x.tx = x;
  b.x.tz = z;
  go(b, act, dur);
  tell(w, act);
}
/** The nearest basket on its vent, but not the one in which he sits. */
function seatFor(b: Boss, p: V3, farthest = false): number {
  let best = farthest ? -1 : Infinity, found = 0;
  for (let i = 0; i < 3; i++) {
    const d = flatDist(VENTS[i], p);
    if (vent(b, i) !== 2 || i + 1 === b.x.seat || (farthest ? d <= best : d >= best)) continue;
    best = d;
    found = i + 1;
  }
  return found;
}
function hopIn(w: World, b: Boss, seat: number): void {
  b.x.seat = seat;
  hopTo(w, b, "hop", VENTS[seat - 1][0], VENTS[seat - 1][2], b.x.demo ? SHOW.hop : TIME.hop);
}
function hopAway(w: World, b: Boss): void {
  const seat = seatFor(b, active(w).pos, true);
  b.x.hops--;
  if (!seat) return;
  tell(w, "away");
  hopIn(w, b, seat);
}
function arc(b: Boss, high: number, end: number): boolean {
  const k = clamp(b.t / b.dur, 0, 1), e = k * k * (3 - 2 * k);
  b.pos[0] = b.x.fx + (b.x.tx - b.x.fx) * e;
  b.pos[1] = b.x.fy + (end - b.x.fy) * k + Math.sin(k * Math.PI) * high;
  b.pos[2] = b.x.fz + (b.x.tz - b.x.fz) * e;
  return k >= 1;
}

// --- The lesson: the partner fetches what is needed and gives it to the hero

function lesson(w: World, b: Boss): void {
  if (!b.x.teach) {
    if (b.x.demo || !["still", "walk", "sit", "pant"].includes(b.act) || b.x.held || !wantsLesson(w, b)) return;
    beginLesson(b);
    b.x.took = 0;
    b.x.brings = needs(w, b);
    tell(w, "teach");
  }
  b.x.took += STEP;
  const u = teacherOf(w), p = b.x.brings ? parts(b)[b.x.brings - 1] : null;
  if (!u || !p || b.x.took > LONGEST || b.x.held) {
    if (p?.act === "brought") putDown(w, p, p.pos);
    b.x.brings = b.x.teach = 0;
    return;
  }
  if (p.act === "lies" && flatDist(u.pos, p.pos) < 1.6) go(p, "brought");
  if (p.act !== "brought") return;
  follow(p, u, OVER, 22);
  const a = active(w);
  if (flatDist(a.pos, u.pos) > 3 || a.act === "squashed" || a.act === "turned") return;
  take(w, b, b.x.brings - 1);
  b.x.brings = b.x.teach = 0;
}

// --- The roll

function aimAt(w: World, b: Boss): void {
  const p = bossPrey(w).pos;
  b.x.aim = headingOf(p[0] - b.pos[0], p[2] - b.pos[2]);
}
const LOOK = [0, 0];
function laneEnd(w: World, b: Boss): number[] {
  const dx = dirX(b.x.aim), dz = dirZ(b.x.aim), far = Math.max(2, cast(w.ground, b.pos[0], b.pos[2], dx, dz, LANE.far, R, "walk"));
  LOOK[0] = b.pos[0] + dx * far;
  LOOK[1] = b.pos[2] + dz * far;
  return LOOK;
}
function wind(w: World, b: Boss): void {
  aimAt(w, b);
  const [x, z] = laneEnd(w, b), dur = Math.max(1.4, LANE.warn * (w.tune.bossWarn / 1.6));
  b.x.m0 = warnLine(w, b.pos, x, z, LANE.wide, dur).id;
  go(b, "wind", dur);
  tell(w, "wind");
}
function dropWarning(w: World, b: Boss): void {
  if (b.x.m0) endWarning(w, b.x.m0);
  b.x.m0 = 0;
}

// --- What he does

function kicked(w: World, b: Boss): void {
  dropWarning(w, b);
  gotOn(b);
  sooner(b);
  b.x.left = Math.max(0, b.x.left - 1);
  b.x.wakes = 0;
  say(w, { type: "ballHit", unit: BOSS, pos: at(b.pos), row: 0 });
  tell(w, "hurt");
  flyOff(b, LIDS);
  const p = ahead(w, 6.5, R + 0.3);
  b.x.fx = b.pos[0];
  b.x.fy = b.pos[1];
  b.x.fz = b.pos[2];
  b.x.tx = p[0];
  b.x.tz = p[2];
  go(b, "zoom", TIME.zoom);
  tell(w, "zoom");
}
const next = (b: Boss) => go(b, "still", TIME.pause);
function moreTime(w: World, b: Boss): void {
  // Whoever holds a bad guy just now gets some more time.
  if (w.state.grabs !== "toss" || b.x.waits >= 6) return;
  b.x.waits += STEP;
  b.t -= STEP;
}

const ACTS: Record<string, (w: World, b: Boss) => void> = {
  rise(w, b) {
    faceHero(w, b);
    b.pos[1] = w.state.brief ? Math.max(0, Math.sin(clamp((b.t - 0.4) / 0.7, 0, 1) * Math.PI) * 1.3) : 0;
    if (w.state.brief || b.t < b.dur) return;
    tell(w, "land");
    go(b, "shy", TIME.shy);
    tell(w, "shy");
  },
  shy(w, b) {
    faceHero(w, b);
    if (b.t >= b.dur) hopIn(w, b, 1);
  },
  still(w, b) {
    faceHero(w, b);
    if (b.t < b.dur || w.state.phase !== "boss" || (waitsForHim(w, b) && !b.x.teach)) return;
    if (allCovered(b) && !b.x.bored) {
      go(b, "smell", TIME.smell);
      tell(w, "smell");
    } else go(b, "walk");
  },
  walk(w, b) {
    const p = (b.x.teach ? active(w) : bossPrey(w)).pos;
    glide(w, b, p[0], p[2], WALK.speed[round(b) - 1], WALK.near, R);
    face(b, p);
    if (allCovered(b) && !b.x.bored) {
      go(b, "smell", TIME.smell);
      tell(w, "smell");
      return;
    }
    // In a lesson the thing comes first.
    if (b.x.teach && b.t < 9) return;
    if (b.t > 1 && (flatDist(p, b.pos) < WALK.near + 2 || b.t > WALK.patience)) wind(w, b);
  },
  wind(w, b) {
    const d = findWarning(w, b.x.m0);
    if (d && d.dur - d.t > w.tune.commit) {
      aimAt(w, b);
      const [x, z] = laneEnd(w, b);
      if (d.shape.kind === "line") [d.shape.to[0], d.shape.to[2]] = [x, z];
    }
    b.heading = turnTo(b.heading, b.x.aim, 8 * STEP);
    if (b.t < b.dur) return;
    b.x.fx = b.pos[0];
    b.x.fz = b.pos[2];
    [b.x.tx, b.x.tz] = laneEnd(w, b);
    go(b, "roll", Math.max(0.35, hyp(b.x.tx - b.x.fx, b.x.tz - b.x.fz) / LANE.speed));
    b.x.hit = 0;
    tell(w, "roll");
  },
  roll(w, b) {
    const k = clamp(b.t / b.dur, 0, 1), d = findWarning(w, b.x.m0);
    b.pos[0] = b.x.fx + (b.x.tx - b.x.fx) * k;
    b.pos[2] = b.x.fz + (b.x.tz - b.x.fz) * k;
    for (const u of units(w)) if (u.side === "hero" && d && flatDist(u.pos, b.pos) < R + 0.25 && covers(d, u.pos[0], u.pos[2])) hitHero(w, u, "roll");
    if (k < 1) return;
    dropWarning(w, b);
    tell(w, "bump");
    go(b, "pant", TIME.pant + w.tune.bossRest * 0.4);
    tell(w, "pant");
    b.x.bored = 0;
  },
  pant(w, b) {
    faceHero(w, b, 3);
    if (b.t >= b.dur) next(b);
  },
  smell(w, b) {
    const seat = seatFor(b, b.pos);
    if (seat) face(b, VENTS[seat - 1], 9);
    if (b.t >= b.dur) hopIn(w, b, seat || 1);
  },
  hop(w, b) {
    faceHero(w, b, 9);
    if (!arc(b, 2.4, SEAT)) return;
    go(b, "sit", b.x.demo ? SHOW.sit : TIME.sit + (b.x.shows ? 6 : 0));
    tell(w, "seat");
  },
  sit(w, b) {
    faceHero(w, b, 9);
    if (b.x.demo) {
      if (b.t >= b.dur) cover(w, b);
      return;
    }
    moreTime(w, b);
    if (b.t < b.dur || b.x.teach || b.x.held === LIDS + 1) return;
    b.x.bored = 1;
    b.x.seat = 0;
    const a = active(w).pos, h = headingOf(a[0] - b.pos[0], a[2] - b.pos[2]), p: V3 = [b.pos[0] + dirX(h) * 3, 0, b.pos[2] + dirZ(h) * 3];
    pushOut(w.ground, p, R);
    keepOpen(w, p);
    hopTo(w, b, "out", p[0], p[2], TIME.out);
  },
  out(w, b) {
    if (arc(b, 1.8, 0)) next(b);
  },
  steam(w, b) {
    faceHero(w, b, 9);
    if (b.t < b.dur) return;
    b.x.waits = 0;
    go(b, "float", b.x.demo ? SHOW.float : TIME.float + w.tune.dizzyMore + (b.x.shows ? 3 : 0));
    tell(w, "squeak");
  },
  float(w, b) {
    faceHero(w, b, 9);
    b.pos[1] = SEAT + (FLOAT - SEAT) * clamp(b.t / 0.7, 0, 1) + Math.sin(b.t * 2.6) * 0.16;
    if (Math.floor(b.t / 0.8) > Math.floor((b.t - STEP) / 0.8)) tell(w, "squeak");
    if (!b.x.demo) moreTime(w, b);
    if (b.t < b.dur) return;
    flyOff(b, LIDS);
    b.x.fy = b.pos[1];
    go(b, "sag", b.x.demo ? SHOW.sag : TIME.sag);
    tell(w, "sag");
  },
  sag(_w, b) {
    b.pos[1] = b.x.fy + (SEAT - b.x.fy) * clamp(b.t / b.dur, 0, 1);
    if (b.t < b.dur) return;
    go(b, "sit", TIME.sit);
  },
  zoom(w, b) {
    // Two and a half loops, wide in the middle, and down at the free place before the hero.
    const k = clamp(b.t / b.dur, 0, 1), a = k * Math.PI * 5, r = Math.sin(k * Math.PI) * 4.6, x = b.pos[0], z = b.pos[2];
    b.pos[0] = b.x.fx + (b.x.tx - b.x.fx) * k + Math.sin(a) * r;
    b.pos[1] = Math.max(0, b.x.fy * (1 - k) + Math.sin(k * Math.PI) * 2.6 + Math.sin(a * 1.3) * 0.6 * (1 - k));
    b.pos[2] = b.x.fz + (b.x.tz - b.x.fz) * k + (Math.cos(a) - 1) * r * 0.6;
    if (hyp(b.pos[0] - x, b.pos[2] - z) > 0.01) b.heading = headingOf(b.pos[0] - x, b.pos[2] - z);
    if (k < 1) return;
    b.pos[1] = 0;
    pushOut(w.ground, b.pos, R);
    go(b, "splat", TIME.splat);
    tell(w, "splat");
  },
  splat(w, b) {
    faceHero(w, b, 9);
    if (b.t < b.dur) return;
    if (b.x.left > 0) {
      b.stage = round(b);
      lay(w, b, false);
      next(b);
      return;
    }
    b.x.waits = 0;
    go(b, "dizzy", 7 + (b.x.shows ? 3 : 0) + w.tune.dizzyMore);
    say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
    tell(w, "full");
  },
  dizzy(w, b) {
    stagger(w, b, 1.6, R);
    moreTime(w, b);
    if (b.t < b.dur) return;
    // Back into the warm basket. Only the lid is needed again.
    b.x.left = 1;
    b.x.hops = 0;
    tell(w, "smell");
    go(b, "smell", TIME.smell);
  },
  carried(_w, b) {
    b.size += (SMALL - b.size) * Math.min(1, STEP * 14);
  },
  flying() {},
  jailed(w, b) {
    if (b.t >= b.dur && w.state.phase !== "won") win(w);
  },
};

const him = makeSpot(BOSS), some: Spot[] = [];
const body = makeBulk(0, R), solid: Bulk[] = [];
const wait: V3 = [0, 0, 0], shown: V3[] = [];
const FREE = new Set(["dizzy", "carried", "flying", "jailed", "zoom", "roll", "hop", "out", "rise", "float", "steam"]);

export const bao: BossRules = {
  intro: TIME.rise + TIME.shy + SHOW.hop + SHOW.sit + SHOW.steam + SHOW.float + SHOW.sag,
  progress: ["take", "cover", "lid"],
  create(w, stage) {
    const p = w.spec.bossStart, a = active(w);
    const b: Boss = {
      id: "bao", pos: [p[0], 0, p[2]], vel: [0, 0, 0], heading: headingOf(a.pos[0] - p[0], a.pos[2] - p[2]), stage, act: "rise", t: 0, dur: w.state.brief ? TIME.brief : TIME.rise, size: 1, solid: 0,
      parts: ["fish", "flower", "leaf", "lid"].map((id) => ({ id, pos: [0, 0, 0], heading: 0, act: "lies", t: 0, dur: 0 })),
      x: {
        left: 4 - stage, v1: 0, v2: 0, v3: 0, seat: 0, held: 0, m0: 0, hops: 0, demo: w.state.brief ? 0 : 1, brings: 0, took: 0, seen: 0, wakes: 0, side: 1, fx: 0, fy: 0, fz: 0, tx: 0, tz: 0, aim: 0, wrong: 0, waits: 0, bored: 0, hit: 0,
        ox0: 0, oz0: 0, ox1: 0, oz1: 0, ox2: 0, oz2: 0, ox3: 0, oz3: 0, ...aidX(), due: Math.min(AID.first, EARLY),
      },
    };
    lay(w, b, true);
    if (b.x.demo) {
      // In the show the first basket is on its vent already.
      parts(b)[0].pos = at(VENTS[0]);
      go(parts(b)[0], "on");
      b.x.v1 = 2;
    }
    return b;
  },
  begin(w) {
    const b = boss(w);
    b.x.demo = 0;
    b.pos[1] = 0;
    if (b.x.seat) {
      const p = w.spec.bossStart;
      b.pos[0] = p[0];
      b.pos[2] = p[2];
    }
    lay(w, b, true);
    next(b);
  },
  step(w) {
    const b = boss(w);
    b.t += STEP;
    stepAid(w, b);
    if (w.state.phase === "boss") {
      lesson(w, b);
      carry(w, b);
    } else if (b.x.demo && ["shy", "hop", "sit"].includes(b.act)) {
      const u = teacherOf(w), p = parts(b)[LIDS];
      if (p.act === "lies") go(p, "brought");
      if (u && p.act === "brought") follow(p, u, OVER, 9);
    }
    ACTS[b.act](w, b);
    stepThings(w, b);
    b.solid = b.act === "dizzy" ? 1 : 0;
  },
  spots(w) {
    const b = boss(w);
    some.length = 0;
    if (b.x.demo || !(SOFT.has(b.act) || b.act === "float")) return some;
    him.x = b.pos[0];
    him.z = b.pos[2];
    him.r = b.act === "float" ? R + 0.6 : R;
    him.sure = b.act === "float";
    some.push(him);
    return some;
  },
  bulks(w) {
    const b = boss(w);
    solid.length = 0;
    if (FREE.has(b.act)) return solid;
    body.x = b.pos[0];
    body.z = b.pos[2];
    solid.push(body);
    return solid;
  },
  ball(w, x, z, tx, tz) {
    const b = boss(w), floats = b.act === "float";
    if (b.x.demo || b.x.seen === w.kick.id || !(floats || SOFT.has(b.act)) || distToLine(b.pos[0], b.pos[2], x, z, tx, tz) > R + (floats ? 0.6 : 0) + BALL.r) return null;
    b.x.seen = w.kick.id;
    if (floats) {
      kicked(w, b);
      return "hit";
    }
    say(w, { type: "ballBlocked", pos: [tx, 0.45, tz], why: "wall" });
    tell(w, "pat");
    return "blocked";
  },
  bomb(w, x, z, r) {
    const b = boss(w);
    if (b.act !== "float" || b.x.demo || hyp(b.pos[0] - x, b.pos[2] - z) > r + R + 0.6) return false;
    kicked(w, b);
    return true;
  },
  grab(x, z, reach, w) {
    const b = boss(w);
    if (b.act === "dizzy") return hyp(b.pos[0] - x, b.pos[2] - z) < reach ? BOSS : null;
    // One thing at a time. What he has is always needed, so a second press changes nothing.
    if (w.state.phase !== "boss" || b.x.held || !(PLAYS.has(b.act) || SEATS.has(b.act))) return null;
    let best = reach, found: number | null = null;
    parts(b).forEach((p, i) => {
      const d = hyp(p.pos[0] - x, p.pos[2] - z);
      // The lid goes on last: before that nobody can take it.
      if (p.act !== "lies" || d >= best || (i < LIDS ? vent(b, i) !== 1 : !allCovered(b))) return;
      best = d;
      found = -2 - i;
    });
    return found;
  },
  pull(w, id) {
    const b = boss(w), i = -2 - id;
    if (i < 0 || i > LIDS) return false;
    if (parts(b)[i].act === "lies") take(w, b, i);
    return true;
  },
  posOf: (w, id) => (id === BOSS ? boss(w).pos : parts(boss(w))[-2 - id].pos),
  turn(w, _id, heading) {
    boss(w).heading = heading;
  },
  show(w) {
    const b = boss(w);
    shown.length = 0;
    if (["sit", "steam", "float"].includes(b.act)) shown.push(b.pos);
    return shown;
  },
  /** In the show the partner waits with the lid beside the basket. In a lesson the partner fetches the thing first. */
  across(w) {
    const b = boss(w);
    if (b.x.demo) {
      wait[0] = VENTS[0][0] + 2.6;
      wait[2] = VENTS[0][2] + 1.2;
      return wait;
    }
    if (!b.x.brings) return null;
    const p = parts(b)[b.x.brings - 1];
    return p.act === "brought" ? active(w).pos : p.pos;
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
    b.pos[1] = 0;
    go(b, "dizzy", 2.6 + w.tune.dizzyMore);
  },
  jailed(w) {
    const b = boss(w), d = w.ground.door;
    b.pos[0] = d.x - d.nx * 2;
    b.pos[1] = 0;
    b.pos[2] = d.z - d.nz * 2;
    go(b, "jailed", 2.4);
    tell(w, "end");
  },
  hint(w) {
    const b = boss(w);
    if (b.act === "dizzy") return { hint: "grab", at: b.pos };
    if (b.x.demo) return null;
    if (b.act === "float") return { hint: "kick", at: b.pos, first: true };
    if (!SOFT.has(b.act) || b.act === "steam" || b.act === "sag") return null;
    const calm = w.state.warnings.length === 0, need = needs(w, b), p = parts(b)[need - 1];
    if (b.x.held !== need) return p.act === "lies" ? { hint: `get-${p.id}`, at: p.pos, first: calm } : null;
    if (need <= LIDS) return { hint: `put-${p.id}`, at: VENTS[need - 1], first: calm };
    return b.act === "sit" || b.act === "hop" ? { hint: "lid", at: b.pos, first: calm } : null;
  },
};
