/**
 * Tricky Tops, a blue plush triceratops who is very proud of his three horns. He runs at everything red.
 * Hold the red pillow and stand before a fat heap of pillows. He scrapes the floor with his foot, a line shows his way, and he runs. Step aside: his horns stick in the heap, and the feathers fly. Kick his bottom!
 * He comes out with a pillow on one of his horns. After three rounds all three horns are soft, and he is dizzy.
 * Stage 1: one fat heap. Stage 2: the heap is flat, a kick makes it fat again. Stage 3: two heaps, one of them fat, and first he only pretends to run. The line on the floor never lies.
 *
 * ACTS (boss.act). `dur` is the full length of each of them.
 *   enter 0.9   he comes in. The whole entrance after a loss
 *   SHOW, in the intro, `x.demo` 1: the partner holds the red pillow before the heap: scrape, charge, stuck, free
 *   still       between two things
 *   trot        he trots after the hero, while nobody holds the red pillow
 *   flop        a ring on the floor, then he jumps there with his tummy first. `dur` is the warning and 0.55
 *   flat 1.3    after a flop, and after a run into nothing (`x.miss` 1): he lies there and shakes his head
 *   eye         he has seen red! He trots to the place from where he runs, and looks at the pillow
 *   feint 1.5   stage 3: he scrapes, makes one small jump, and giggles. No line, no danger
 *   scrape      the warning: his foot scrapes, his nose snorts, and the line on the floor shows his way. It does not move any more: all of this time is there to step aside
 *   charge      head down, 13 m/s, straight along the line
 *   proud 1.2   he has bumped into a hero, and shows his horns
 *   stuck 6     KICK HERE. Horns in the heap, his bottom wags. A bomb counts too
 *   free 0.9    he has pulled himself out
 *   hurt 1.1    the kick has hit: he plops out, with one more pillow on his horns (`x.caps`, 0 to 3)
 *   dizzy       he can be lifted. Then carried, flying, jailed
 *
 * PARTS  [0] "red", [1] and [2] "pile": see tricky-pillows.ts. Their ids are -2, -3, -4.
 * X  m0 id of the warning, caps, miss, far (length of the run), gone, pile (1 or 2: he would stick in this heap now, 0: in none), way the heading of the line, well how long the pillow is held well, lx, lz where he ran off, rest until the next flop, wait how long he has looked, fake, demo, seen the last kick, waits, side (glide). who and more: RED_X. vain, mash, shows, due, teach: ../aid.ts
 * EVENTS { type: "boss", what }: land, red (somebody has the pillow), drop, eye, feint, giggle, scrape, charge, bump, miss, stuck, free, hurt, puff (a heap is fat again, `pos`), flop, thud, full (he can be lifted), teach, end
 */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { AID, aidX, beginLesson, gotOn, hammers, stagger, stepAid, teacherOf } from "../aid.ts";
import { hitHero } from "../caught.ts";
import { covers, endWarning, findWarning, warnLine, warnRing } from "../danger.ts";
import { pushOut } from "../ground.ts";
import { clamp, dirX, dirZ, distToLine, headingOf, hyp, turnTo, wrap } from "../math.ts";
import { BALL } from "../tuning.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, partnerOf, say, units, type Body, type World } from "../world.ts";
import { makeBulk, makeSpot, type BossRules, type Bulk, type Spot } from "./boss.ts";
import { glide, keepOpen } from "./move.ts";
import { PILE, RED_X, flatOnWay, go, isFat, part, popTo, stepPile, stepRed, take, type Part } from "./tricky-pillows.ts";

const R = 1.15, SMALL = 0.5;
const TIME = { enter: 0.9, pause: 0.4, flop: 0.55, flat: 1.3, feint: 1.5, proud: 1.2, stuck: 6, free: 0.9, hurt: 1.1 };
/** Meters in a second. A hero runs 7.2. */
const SPEED = { trot: 3, eye: 6.5, charge: 13 };
/** Seconds of the scraping, all of them to step aside. In the show, in a lesson, and in the three stages. */
const SCRAPE = { show: 1.5, teach: 2, aside: [2, 1.8, 1.6] };
const FLOP = { r: 2.2, near: 5.5, rest: 5, first: 3 };
/** The line is so wide. */
const WIDE = 2.3;
/** From here he runs, and he waits so long until the hero stands well. */
const START: V3 = [0, 0, -7.6];
const PATIENCE = 5;
/** The two heaps. He runs toward the camera, so they lie in the near half. */
export const PILES: V3[] = [[-3.4, 0, 5.2], [4.8, 0, 3.6]];
/** Where the red pillow lands. */
const REDS: V3[] = [[1.8, 0, 9], [-6.6, 0, 0.6], [0.6, 0, 1], [7.6, 0, 8]];
/** So far before a heap one stands well. */
const BEFORE = 3.4;
/** Help comes after so many seconds without getting on, also for a child who touches nothing. */
const HELP = { first: 20, soon: 14 };
export const HORNS = 3;

const boss = (w: World) => w.state.boss!;
const red = (b: Boss) => b.parts![0];
const piles = (b: Boss) => b.parts!.slice(1);
const LIMP = new Set(["dizzy", "carried", "flying", "jailed"]);
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: boss(w).stage });
function lookAt(b: Boss, p: V3, rate = 7): void {
  if (hyp(p[0] - b.pos[0], p[2] - b.pos[2]) > 0.3) b.heading = turnTo(b.heading, headingOf(p[0] - b.pos[0], p[2] - b.pos[2]), rate * STEP);
}
function forget(w: World, b: Boss): void {
  if (b.x.m0) endWarning(w, b.x.m0);
  b.x.m0 = 0;
}
/** Who holds the red pillow. */
const bearer = (w: World, b: Boss): Body | undefined => (red(b).act === "held" ? w.byId.get(b.x.who) : undefined);
/** A good place: on the way from him to this heap, some steps before it. */
const spot: V3 = [0, 0, 0];
export function placeBefore(p: V3): V3 {
  const x = START[0] - p[0], z = START[2] - p[2], d = hyp(x, z);
  spot[0] = p[0] + (x / d) * BEFORE;
  spot[2] = p[2] + (z / d) * BEFORE;
  return spot;
}
/** The fat heap that is meant now: the nearest one. */
const goalOf = (b: Boss, p: V3): Part | undefined => piles(b).filter(isFat).sort((q, r) => flatDist(q.pos, p) - flatDist(r.pos, p))[0];
/** In which heap he would stick if he ran along `h`, past somebody at distance `from`. 1, 2, or 0 for none. */
function heapOn(b: Boss, h: number, from: number, more = 0): number {
  let best = 0, near = 99;
  piles(b).forEach((p, i) => {
    if (!isFat(p)) return;
    const x = p.pos[0] - b.pos[0], z = p.pos[2] - b.pos[2], along = x * dirX(h) + z * dirZ(h), off = Math.abs(x * dirZ(h) - z * dirX(h));
    if (off > PILE.catch + more || along < from + 0.6 || along > near) return;
    near = along;
    best = i + 1;
  });
  return best;
}
/** Where he runs when the pillow is here. He means the pillow, and a heap behind it draws him a little: a child does not have to stand to the centimeter. */
function aim(b: Boss, p: V3): number {
  const d = flatDist(b.pos, p), h = headingOf(p[0] - b.pos[0], p[2] - b.pos[2]), i = heapOn(b, h, d, 1.5);
  if (!i) return h;
  const q = piles(b)[i - 1].pos, off = wrap(headingOf(q[0] - b.pos[0], q[2] - b.pos[2]) - h), most = Math.atan2(WIDE * 0.42, d);
  return wrap(h + clamp(off, -most, most));
}
/** How far he runs along `h`: into the heap, or on to the edge of the open floor. */
function wayOf(b: Boss, h: number, from: number): number {
  const i = heapOn(b, h, from);
  b.x.pile = i;
  if (i) {
    const p = piles(b)[i - 1].pos;
    return (p[0] - b.pos[0]) * dirX(h) + (p[2] - b.pos[2]) * dirZ(h) - 1.1;
  }
  let far = from + 4;
  while (far < 21 && hyp(b.pos[0] + dirX(h) * (far + 0.5), b.pos[2] + dirZ(h) * (far + 0.5)) < 16.5) far += 0.5;
  return far;
}

/** He has made up his mind: this is his way. */
function scrape(w: World, b: Boss, p: V3, dur: number): void {
  const h = aim(b, p);
  b.x.way = h;
  b.x.far = wayOf(b, h, flatDist(p, b.pos));
  if (!b.x.demo) b.x.m0 = warnLine(w, b.pos, b.pos[0] + dirX(h) * b.x.far, b.pos[2] + dirZ(h) * b.x.far, WIDE, dur).id;
  go(b, "scrape", dur);
  tell(w, "scrape");
}
const isDue = (w: World, b: Boss) => w.state.phase === "boss" && w.tune.aid > 0 && !b.x.teach && b.x.vain >= b.x.due && !hammers(b) && teacherOf(w) !== null && active(w).carries === undefined;
function next(w: World, b: Boss): void {
  b.x.wait = b.x.well = b.x.miss = b.x.fake = b.x.teach = 0;
  b.x.rest = Math.max(b.x.rest, FLOP.first);
  if (isDue(w, b)) {
    // The partner shows it. A heap is fat for her at once.
    beginLesson(b);
    b.x.due = b.x.vain + HELP.first;
    if (!piles(b).some(isFat)) fluff(w, piles(b).find((p) => p.act !== "none")!);
    take(red(b), b.x, teacherOf(w)!);
    tell(w, "teach");
  }
  if (red(b).act === "none") popTo(red(b), b.x, nextRed(w, b));
  go(b, "trot");
}
/** The red pillow lands where neither he nor the hero is, one place after the other. */
function nextRed(w: World, b: Boss): V3 {
  for (let i = 0; i < REDS.length; i++) {
    b.x.nth = (b.x.nth + 1) % REDS.length;
    const p = REDS[b.x.nth];
    if (flatDist(p, active(w).pos) > 3 && flatDist(p, b.pos) > 4) break;
  }
  return REDS[b.x.nth];
}
function fluff(w: World, p: Part): void {
  go(p, "puff", PILE.puff);
  tell(w, "puff", p.pos);
}
function hit(w: World, b: Boss): void {
  gotOn(b);
  b.x.due = b.x.shows ? HELP.soon : HELP.first;
  b.x.caps = b.stage;
  say(w, { type: "ballHit", unit: BOSS, pos: at(b.pos), row: 0 });
  b.x.lx = b.pos[0];
  b.x.lz = b.pos[2];
  go(b, "hurt", TIME.hurt);
  tell(w, "hurt");
}
/** He backs out of the heap, so that he does not stand in it. */
function backOut(b: Boss, k: number): void {
  const far = 2.6 * Math.min(1, k * 1.6);
  b.pos[0] = b.x.lx - dirX(b.heading) * far;
  b.pos[2] = b.x.lz - dirZ(b.heading) * far;
}

const ACTS: Record<string, (w: World, b: Boss) => void> = {
  enter(w, b) {
    lookAt(b, active(w).pos);
    if (b.t < b.dur || w.state.brief) return;
    tell(w, "land");
    b.x.demo = 1;
    const p = partnerOf(w);
    if (p) take(red(b), b.x, p);
    else red(b).pos = at(placeBefore(PILES[0]));
    scrape(w, b, placeBefore(PILES[0]), SCRAPE.show);
  },
  still(w, b) {
    lookAt(b, active(w).pos);
    if (b.t >= b.dur && w.state.phase === "boss") next(w, b);
  },
  trot(w, b) {
    if (bearer(w, b)) {
      go(b, "eye");
      tell(w, "eye");
      return;
    }
    if (isDue(w, b)) {
      next(w, b);
      return;
    }
    const a = active(w).pos, d = flatDist(a, b.pos);
    glide(w, b, a[0], a[2], SPEED.trot, 3.2, R);
    lookAt(b, a);
    b.x.rest -= STEP;
    if (b.x.rest > 0 || d > FLOP.near || active(w).mind.safe > 0.5) return;
    const warn = Math.max(1.5, w.tune.bossWarn);
    b.x.m0 = warnRing(w, a[0], a[2], FLOP.r, warn).id;
    b.x.lx = b.pos[0];
    b.x.lz = b.pos[2];
    go(b, "flop", warn + TIME.flop);
    tell(w, "flop", a);
  },
  flop(w, b) {
    const d = findWarning(w, b.x.m0), k = clamp((b.t - (b.dur - TIME.flop)) / TIME.flop, 0, 1);
    if (d) {
      lookAt(b, d.pos);
      b.pos[0] = b.x.lx + (d.pos[0] - b.x.lx) * k;
      b.pos[2] = b.x.lz + (d.pos[2] - b.x.lz) * k;
      b.pos[1] = 9 * k * (1 - k);
      if (k < 1) return;
      for (const u of units(w)) if (u.side === "hero" && covers(d, u.pos[0], u.pos[2])) hitHero(w, u, "flop");
    }
    b.pos[1] = 0;
    forget(w, b);
    tell(w, "thud");
    b.x.rest = FLOP.rest * (w.tune.bossRest / 2.4);
    go(b, "flat", TIME.flat);
  },
  flat(_w, b) {
    if (b.t < b.dur) return;
    go(b, "still", TIME.pause);
  },
  eye(w, b) {
    const u = bearer(w, b);
    if (!u) {
      next(w, b);
      return;
    }
    const there = flatDist(b.pos, START) < 0.6;
    if (!there) glide(w, b, START[0], START[2], SPEED.eye, 0.4, R);
    lookAt(b, there ? u.pos : START, 10);
    if (!there && b.t < 5) {
      b.x.wait = 0;
      return;
    }
    b.x.wait += STEP;
    lookAt(b, u.pos, 10);
    // As soon as the pillow is held well for a moment he begins. Whoever stands somewhere else sees him run past.
    const d = flatDist(u.pos, b.pos);
    b.x.pile = d < 4 ? 0 : heapOn(b, aim(b, u.pos), d);
    b.x.well = b.x.pile ? b.x.well + STEP : 0;
    if (d < 4 || (b.x.well < 0.4 && b.x.wait < PATIENCE)) return;
    if (b.stage > 2 && !b.x.fake && !b.x.teach) {
      b.x.fake = 1;
      go(b, "feint", TIME.feint);
      tell(w, "feint");
      return;
    }
    scrape(w, b, u.pos, b.x.teach ? SCRAPE.teach : SCRAPE.aside[clamp(b.stage, 1, 3) - 1] * (w.tune.bossWarn / 1.6));
  },
  feint(w, b) {
    const u = bearer(w, b);
    if (u) lookAt(b, u.pos, 10);
    if (b.t - STEP < 0.8 && b.t >= 0.8) tell(w, "giggle");
    if (b.t < b.dur) return;
    go(b, "eye");
    b.x.wait = b.x.well = 0;
  },
  scrape(w, b) {
    b.heading = turnTo(b.heading, b.x.way, 9 * STEP);
    if (b.t < b.dur) return;
    b.heading = b.x.way;
    b.x.lx = b.pos[0];
    b.x.lz = b.pos[2];
    b.x.gone = 0;
    go(b, "charge", b.x.far / SPEED.charge);
    tell(w, "charge");
  },
  charge(w, b) {
    const d = findWarning(w, b.x.m0);
    b.x.gone = Math.min(b.x.far, b.x.gone + SPEED.charge * STEP);
    b.pos[0] = b.x.lx + dirX(b.heading) * b.x.gone;
    b.pos[2] = b.x.lz + dirZ(b.heading) * b.x.gone;
    let bump = false;
    if (d && !b.x.teach) for (const u of units(w)) if (u.side === "hero" && covers(d, u.pos[0], u.pos[2]) && flatDist(u.pos, b.pos) < R + 0.8 && hitHero(w, u, "charge") && u.id === w.state.active) bump = true;
    if (bump) {
      forget(w, b);
      go(b, "proud", TIME.proud);
      tell(w, "bump");
      return;
    }
    if (b.x.gone < b.x.far) return;
    forget(w, b);
    const p = b.x.pile ? piles(b)[b.x.pile - 1] : null;
    if (!p) {
      b.x.miss = 1;
      go(b, "flat", TIME.flat);
      tell(w, "miss");
      return;
    }
    go(p, "burst", PILE.burst);
    b.x.lx = b.pos[0];
    b.x.lz = b.pos[2];
    // The pillow has done its work: it flies up with the feathers.
    if (red(b).act === "held" || red(b).act === "loose") popTo(red(b), b.x, nextRed(w, b));
    go(b, "stuck", b.x.demo ? 1.5 : TIME.stuck + (b.x.shows ? 3 : 0));
    tell(w, "stuck");
  },
  proud(w, b) {
    lookAt(b, active(w).pos);
    if (b.t >= b.dur) go(b, "still", TIME.pause);
  },
  stuck(w, b) {
    b.x.teach = 0;
    // Whoever holds a bad guy just now gets some more time.
    if (w.state.grabs === "toss" && b.x.waits < 6) {
      b.x.waits += STEP;
      b.t -= STEP;
    }
    if (b.t < b.dur + (b.x.demo ? 0 : w.tune.dizzyMore)) return;
    go(b, "free", TIME.free);
    tell(w, "free");
  },
  free(w, b) {
    backOut(b, b.t / b.dur);
    if (b.t < b.dur) return;
    b.x.waits = 0;
    go(b, "still", b.x.demo ? 9 : TIME.pause);
  },
  hurt(w, b) {
    backOut(b, b.t / b.dur);
    if (b.t < b.dur) return;
    if (b.stage < HORNS) {
      b.stage++;
      dress(b);
      go(b, "still", TIME.pause);
      return;
    }
    go(red(b), "none");
    go(b, "dizzy", 7 + (b.x.shows ? 3 : 0) + w.tune.dizzyMore);
    say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
    tell(w, "full");
  },
  dizzy(w, b) {
    stagger(w, b, 1.6, R);
    if (b.t < b.dur) return;
    b.x.caps = HORNS - 1;
    dress(b);
    go(b, "still", TIME.pause);
    tell(w, "free");
  },
  carried(_w, b) {
    b.size += (SMALL - b.size) * Math.min(1, STEP * 14);
  },
  flying() {},
  jailed(w, b) {
    if (b.t >= b.dur && w.state.phase !== "won") win(w);
  },
};
/** The heaps of a stage. */
function dress(b: Boss): void {
  const [one, two] = piles(b);
  if (b.stage === 1) go(one, "fat");
  if (b.stage === 2) go(one, "limp");
  if (b.stage === 3) {
    if (one.act === "none" || isFat(one)) go(one, "limp");
    if (!isFat(two)) go(two, "puff", PILE.puff);
  }
}

const bodySpot = makeSpot(BOSS), pileSpots = [-3, -4].map((id): Spot => ({ ...makeSpot(id), pick: true })), some: Spot[] = [], solid: Bulk[] = [], heaps = [makeBulk(0, PILE.r), makeBulk(0, PILE.r)], bodyBulk = makeBulk(0, R * 0.8), shown: V3[] = [], place: V3 = [0, 0, 0];

export const tricky: BossRules = {
  intro: 5.4,
  progress: ["red", "puff", "stuck"],
  create(w, stage) {
    const p = w.spec.bossStart, a = active(w);
    const b: Boss = {
      id: "tricky", pos: [p[0], 0, p[2]], vel: [0, 0, 0], heading: headingOf(a.pos[0] - p[0], a.pos[2] - p[2]), stage, act: "enter", t: 0, dur: TIME.enter, size: 1, solid: 0,
      x: { m0: 0, caps: stage - 1, way: 0, well: 0, miss: 0, far: 0, gone: 0, pile: 0, lx: 0, lz: 0, rest: 2.5, wait: 0, fake: 0, demo: 0, seen: 0, waits: 0, side: 1, nth: REDS.length - 1, ...RED_X, ...aidX() },
      parts: [part("red", REDS[0], "none"), part("pile", PILES[0], "fat"), part("pile", PILES[1], "none")],
    };
    b.x.due = HELP.first;
    return b;
  },
  begin(w) {
    const b = boss(w);
    forget(w, b);
    b.x.demo = 0;
    b.pos[1] = 0;
    dress(b);
    go(red(b), "none");
    b.x.who = 0;
    red(b).pos = at(b.pos);
    popTo(red(b), b.x, nextRed(w, b));
    go(b, "still", TIME.pause);
  },
  step(w) {
    const b = boss(w);
    b.t += STEP;
    stepAid(w, b);
    for (const p of piles(b)) stepPile(p);
    if (w.state.phase === "boss" || b.x.demo) {
      const what = stepRed(w, red(b), b.x);
      if (what) tell(w, what, red(b).pos);
    }
    ACTS[b.act](w, b);
    if (b.act !== "carried" && b.act !== "flying" && b.act !== "jailed") {
      b.size = 1;
      if (b.act !== "charge" && b.act !== "stuck") {
        if (w.state.phase !== "bossIntro") keepOpen(w, b.pos);
        pushOut(w.ground, b.pos, R * 0.8);
        if (b.act === "trot" || b.act === "eye" || b.act === "dizzy") for (const p of piles(b)) if (isFat(p)) {
          const x = b.pos[0] - p.pos[0], z = b.pos[2] - p.pos[2], d = hyp(x, z) || 1, r = PILE.r + R;
          if (d < r) {
            b.pos[0] = p.pos[0] + (x / d) * r;
            b.pos[2] = p.pos[2] + (z / d) * r;
          }
        }
      }
    }
    b.solid = b.act === "stuck" || b.act === "dizzy" ? 1 : 0;
  },
  spots(w) {
    const b = boss(w);
    some.length = 0;
    if (LIMP.has(b.act) || b.act === "enter" || b.act === "hurt" || b.x.demo) return some;
    piles(b).forEach((p, i) => {
      // While he sticks there is only one thing to do.
      if (p.act !== "limp" || b.act === "stuck") return;
      Object.assign(pileSpots[i], { x: p.pos[0], z: p.pos[2], r: PILE.r });
      some.push(pileSpots[i]);
    });
    if (b.act === "charge") return some;
    Object.assign(bodySpot, { x: b.pos[0], z: b.pos[2], r: R, sure: b.act === "stuck" });
    some.push(bodySpot);
    return some;
  },
  bulks(w) {
    const b = boss(w);
    solid.length = 0;
    piles(b).forEach((p, i) => {
      if (!isFat(p) && !(b.act === "stuck" && b.x.pile === i + 1)) return;
      heaps[i].x = p.pos[0];
      heaps[i].z = p.pos[2];
      solid.push(heaps[i]);
    });
    if (!LIMP.has(b.act) && b.act !== "charge" && b.act !== "flop") {
      bodyBulk.x = b.pos[0];
      bodyBulk.z = b.pos[2];
      solid.push(bodyBulk);
    }
    return solid;
  },
  ball(w, x, z, tx, tz) {
    const b = boss(w);
    if (b.x.demo) return null;
    const p = flatOnWay(piles(b), x, z, tx, tz, PILE.r + BALL.r);
    if (p) {
      fluff(w, p);
      return "pass";
    }
    if (LIMP.has(b.act) || b.act === "hurt" || b.x.seen === w.kick.id || distToLine(b.pos[0], b.pos[2], x, z, tx, tz) > R + BALL.r) return null;
    b.x.seen = w.kick.id;
    if (b.act === "stuck") {
      hit(w, b);
      return "hit";
    }
    // So soft that the ball only sinks in and comes back.
    say(w, { type: "ballBlocked", pos: [tx, 0.6, tz], why: "wall" });
    return "blocked";
  },
  bomb(w, x, z, r) {
    const b = boss(w);
    if (b.x.demo) return false;
    let on = false;
    for (const p of piles(b)) if (p.act === "limp" && hyp(p.pos[0] - x, p.pos[2] - z) < r + PILE.r) {
      fluff(w, p);
      on = true;
    }
    if (b.act !== "stuck" || hyp(b.pos[0] - x, b.pos[2] - z) > r + R) return on;
    hit(w, b);
    return true;
  },
  grab(x, z, reach, w) {
    const b = boss(w), p = red(b);
    if (b.act === "dizzy") return hyp(b.pos[0] - x, b.pos[2] - z) < reach ? BOSS : null;
    return !b.x.demo && p.act === "loose" && hyp(p.pos[0] - x, p.pos[2] - z) < reach ? -2 : null;
  },
  /** The hand takes the red pillow too, for whoever does not walk over it. */
  pull(w, id) {
    if (id !== -2) return false;
    const b = boss(w);
    if (red(b).act === "loose") {
      take(red(b), b.x, active(w));
      tell(w, "red", red(b).pos);
    }
    return true;
  },
  posOf: (w, id) => (id === -2 ? red(boss(w)).pos : boss(w).pos),
  turn(w, _id, heading) {
    boss(w).heading = heading;
  },
  /** His friends never stand in his way, nor on the pillow. */
  bait: (w) => ["scrape", "charge", "eye"].includes(boss(w).act),
  show(w) {
    const b = boss(w);
    shown.length = 0;
    if (red(b).act === "loose") shown.push(red(b).pos);
    return shown;
  },
  /** In the show and in a lesson the partner holds the pillow before the heap, and steps aside in time. */
  across(w, u) {
    const b = boss(w), show = w.state.phase === "bossIntro" && !w.state.brief;
    if ((!b.x.teach && !show) || (b.x.teach && b.x.who !== u.id && red(b).act === "held") || u !== partnerOf(w)) return null;
    const p = goalOf(b, u.pos) ?? piles(b)[Math.max(0, b.x.pile - 1)], on = placeBefore(p.pos);
    place[0] = on[0];
    place[2] = on[2];
    // Round the heap, when it is in between.
    if (distToLine(p.pos[0], p.pos[2], u.pos[0], u.pos[2], on[0], on[2]) < PILE.r + 0.6 && flatDist(u.pos, on) > 1.5) {
      const dx = on[0] - p.pos[0], dz = on[2] - p.pos[2], d = hyp(dx, dz), side = (u.pos[0] - p.pos[0]) * -dz + (u.pos[2] - p.pos[2]) * dx >= 0 ? 1 : -1;
      place[0] = p.pos[0] - (dz / d) * side * 3;
      place[2] = p.pos[2] + (dx / d) * side * 3;
    }
    if ((b.act === "scrape" && b.t > 0.5) || b.act === "charge" || b.act === "stuck" || b.act === "free") {
      const x = p.pos[0] - START[0], z = p.pos[2] - START[2], d = hyp(x, z), side = p.pos[0] < 0 ? 1 : -1;
      place[0] += (z / d) * 3 * side;
      place[2] -= (x / d) * 3 * side;
    }
    return place;
  },
  carried(w) {
    go(boss(w), "carried");
  },
  thrown(w) {
    boss(w).size = SMALL;
    go(boss(w), "flying");
  },
  plopped(w) {
    go(boss(w), "dizzy", 2.6 + w.tune.dizzyMore);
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
    const b = boss(w), a = active(w), r = red(b);
    if (b.act === "dizzy") return { hint: "grab", at: b.pos };
    if (b.x.demo || b.x.teach || LIMP.has(b.act) || b.act === "enter") return null;
    if (b.act === "stuck") return { hint: "kick", at: b.pos, first: true };
    if (b.act === "hurt" || b.act === "charge") return null;
    if (b.act === "scrape") {
      const d = findWarning(w, b.x.m0);
      return d && covers(d, a.pos[0], a.pos[2], 0.3) ? { hint: "aside", at: a.pos, first: true } : null;
    }
    if (!piles(b).some(isFat)) {
      const flat = piles(b).filter((p) => p.act === "limp").sort((p, q) => flatDist(p.pos, a.pos) - flatDist(q.pos, a.pos))[0];
      return flat ? { hint: "fluff", at: flat.pos } : null;
    }
    if (r.act === "loose") return { hint: "red", at: r.pos };
    if (r.act !== "held") return null;
    return { hint: "stand", at: placeBefore(goalOf(b, a.pos)!.pos), first: true };
  },
};
