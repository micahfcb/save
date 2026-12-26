/**
 * Big Cheese. A wedge of cheese who wants to be a football star, with far too large shoulders. He throws long passes, and nobody of his own team can catch.
 * Stand in the golden ring where the ball comes down, or pick it up, and carry it past his biscuits into the golden end zone before the jail: touchdown! Each one costs him one of his fine things.
 *
 * SIZE. About 2.9 m high with his helmet, `pos` is the middle on the ground. Size 1, and 0.5 while he is carried.
 *
 * ACTS (boss.act). `dur` is the full length of each of them.
 *   enter 1       he stamps on to the field and beats his chest (intro)
 *   THE SHOW, in the intro with `x.demo` 1: wind, pass and watch. The partner catches, runs past a biscuit that dives into the snow, and scores: rage
 *   strut 1       he goes to his place, the ball in his hand. The biscuits go to theirs, and the piles of snow come up
 *   wind 0.9      his arm goes back. The ring is there already (`x.ring` 1)
 *   pass 1.9      the ball is in the air
 *   watch         he hops about and shouts. Stage 4: he runs after whoever has the ball
 *   shove         nobody has fetched the ball for a long time: he looks for the hero, a long line (warning), then `slide` 0.7: he comes on his belly
 *   leap          stage 4: a ring under the hero (warning), and he jumps there with his belly first
 *   flat 1.7      after a slide or a leap he lies on his belly and kicks his legs
 *   rage 2.2      touchdown: he throws himself on his back and drums with his fists, and one of his things flies off: helmet, shoulders, shorts, gum shield. `x.left` counts without it already
 *   dizzy         none is left: he can be lifted. Then carried, flying, jailed. Whoever leaves him there too long: he finds his helmet again
 *
 * STAGES. 1: two biscuits. 2: piles of snow in the way. 3: a third biscuit. 4: only two biscuits again, but he runs after the ball himself.
 * HELP. While somebody has the ball golden arrows run over the snow to the end zone. After about 40 s in vain the partner waits in the end zone and waves, and all biscuits take a nap (`x.teach` 1, aid.ts).
 *
 * PARTS (boss.parts)
 *   0     "ball", see cheese-ball.ts
 *   1-3   "biscuit": none (not in this stage), jog (at its place, and it keeps between the ball and the end zone), aim (it looks at the hero, warning), dive 0.35, down 2 (it lies in the snow), nap (in a lesson),
 *         conk 3.6 (a kick has hit it: it spins and falls). It costs no heart: the hero falls into the snow, and the ball jumps away.
 *   4-6   "pile": none, rise 0.6, sit, puff 0.5 (a kick has hit it: it is gone until the next pass)
 *
 * X
 *   left       his fine things, 4 to 0
 *   ring       1: the golden ring lies at gox, goz. who, gox, goz, fx, fy, fz: see cheese-ball.ts
 *   m0         id of his own warning, or 0. m1, m2, m3: of the biscuits
 *   gap        seconds until the next biscuit may dive
 *   hx, hz     where he stands when he throws
 *   tx, tz     where he looks
 *   lx, lz     from where he slides or jumps
 *   demo       1 in the show
 *   and those of aid.ts: vain, mash, shows, due, teach
 *
 * EVENTS { type: "boss", what }
 *   rise, wind, throw, land (nobody caught it), catch, pick, drop, dive (`pos`: a biscuit), tackle (it got him), conk, snow (the piles come up), puff, shove, slide, leap, thud, touchdown, rage, wake, full, end.
 */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { END } from "../../worlds/snowbowl.ts";
import { aidX, beginLesson, gotOn, stagger, stepAid, teacherOf, wantsLesson } from "../aid.ts";
import { drop as letGo } from "../carry.ts";
import { hitHero } from "../caught.ts";
import { covers, endWarning, findWarning, warnLine, warnRing } from "../danger.ts";
import { isFree, pushOut } from "../ground.ts";
import { clamp, dirX, dirZ, distToLine, headingOf, hyp, turnTo } from "../math.ts";
import { BALL, CAUGHT } from "../tuning.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, partnerOf, say, setAct, units, type World } from "../world.ts";
import { makeBulk, makeSpot, type BossRules, type Bulk, type Spot } from "./boss.ts";
import { BALL_X, CATCH, goBall, isHome, spike, stepBall, throwBall, type Part } from "./cheese-ball.ts";

const R = 1.25;
const SMALL = 0.5;
/** Helmet, shoulders, shorts, gum shield. */
export const THINGS = 4;
const TIME = { enter: 1, strut: 1, wind: 0.9, pass: 1.9, slide: 0.7, leap: 0.6, flat: 1.7, rage: 2.2 };
/** Where he lies on his back: x to the side of the scorer. */
const RAGE = { x: 1.9, most: 6, z: -5.6 };
const SHOW = { wind: 0.5, pass: 1.1, run: 1.75, rage: 0.95, x: 2.6, z: 1.6 };
/** Seconds that the ball lies there before he gets angry, and that he lets somebody stand there with it. */
const WAIT = { loose: 8, held: 7 };
export const BISCUIT = { r: 0.75, see: 5.6, dive: 5.4, w: 1.5, time: 0.35, down: 2, conk: 3.6, jog: 3.1, run: 4.2 };
const HOMES: [number, number][][] = [[[-3.4, -4.4], [3.4, -4.4]], [[-3.6, -4.6], [3.6, -4.6]], [[0, -5.6], [-5, -2.2], [5, -2.2]], [[-5.4, -4.2], [5.4, -4.2]]];
const PILES: [number, number][] = [[-2.6, -0.4], [2.8, -1.6], [0.2, 2.2]];
export const PILE = { r: 1.2, rise: 0.6, puff: 0.5 };
/** He himself in stage 4. */
const CHASE = { speed: 4.8, see: 7, r: 2.1, rest: 1.6 };

const boss = (w: World) => w.state.boss!;
const ballOf = (b: Boss) => b.parts![0];
const biscuits = (b: Boss) => b.parts!.slice(1, 4);
const piles = (b: Boss) => b.parts!.slice(4);
function go(it: { act: string; t: number; dur: number }, act: string, dur = 0): void {
  it.act = act;
  it.t = 0;
  it.dur = dur;
}
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: boss(w).stage });
const inPlay = (b: Boss) => b.act === "watch" || b.act === "shove" || b.act === "slide" || b.act === "leap" || b.act === "flat";

function walk(it: { pos: V3 }, x: number, z: number, speed: number): number {
  const dx = x - it.pos[0];
  const dz = z - it.pos[2];
  const d = hyp(dx, dz);
  const s = Math.min(d, speed * STEP);
  if (d > 1e-6) {
    it.pos[0] += (dx / d) * s;
    it.pos[2] += (dz / d) * s;
  }
  return d - s;
}
function run(b: Boss, x: number, z: number, speed: number): number {
  const px = b.pos[0];
  const pz = b.pos[2];
  const left = walk(b, x, z, speed);
  b.vel[0] = (b.pos[0] - px) / STEP;
  b.vel[2] = (b.pos[2] - pz) / STEP;
  return left;
}
function lookAt(b: Boss, x: number, z: number, rate = 7): void {
  b.x.tx = x;
  b.x.tz = z;
  b.heading = turnTo(b.heading, headingOf(x - b.pos[0], z - b.pos[2]), rate * STEP);
}
const lookAtHero = (w: World, b: Boss, rate = 7) => lookAt(b, active(w).pos[0], active(w).pos[2], rate);

function forget(w: World, b: Boss, key: string): void {
  if (b.x[key]) endWarning(w, b.x[key]);
  b.x[key] = 0;
}
function forgetAll(w: World, b: Boss): void {
  for (const key of ["m0", "m1", "m2", "m3"]) forget(w, b, key);
}

// --- A new pass

/** Where the ball comes down: in the near half, some steps from the hero, and not beside a post. */
function ringFor(w: World, b: Boss): void {
  const a = active(w).pos;
  let best = -1;
  for (let i = 0; i < 24; i++) {
    const x = (w.rnd() * 2 - 1) * 8;
    const z = 3 + w.rnd() * 7;
    if (!isFree(w.ground, x, z, 1.6) || PILES.some(([px, pz]) => b.stage > 1 && hyp(px - x, pz - z) < PILE.r + 2.2)) continue;
    const d = hyp(x - a[0], z - a[2]);
    const v = (d < 4.5 ? d - 9 : -Math.abs(d - 7)) + 20;
    if (v <= best) continue;
    best = v;
    b.x.gox = x;
    b.x.goz = z;
  }
}
function begin(w: World, b: Boss): void {
  forgetAll(w, b);
  b.x.teach = b.x.ring = b.x.held = 0;
  b.x.gap = 1;
  b.x.who = 0;
  goBall(ballOf(b), "hand");
  const homes = HOMES[Math.min(b.stage, 4) - 1];
  biscuits(b).forEach((p, i) => {
    const h = homes[i];
    if (!h) {
      go(p, "none");
      return;
    }
    if (p.act === "none") p.pos = [h[0] * 2.6, 0, h[1] - 2];
    if (p.act !== "conk") go(p, "jog");
  });
  piles(b).forEach((p, i) => {
    const on = b.stage > 1;
    p.pos = [PILES[i][0], 0, PILES[i][1]];
    if (!on) go(p, "none");
    else if (p.act !== "sit") go(p, "rise", PILE.rise);
  });
  // He stands on the side where the hero is not.
  b.x.hx = active(w).pos[0] > 0 ? -7.4 : 7.4;
  b.x.hz = -6.6;
  b.x.fresh = b.stage > 1 ? 1 : 0;
  go(b, "strut", TIME.strut);
}
function inHand(b: Boss): void {
  const p = ballOf(b);
  if (p.act !== "hand") return;
  // His right hand.
  const h = b.heading;
  p.pos[0] = b.pos[0] - dirZ(h) * -1.5 * b.size;
  p.pos[2] = b.pos[2] + dirX(h) * -1.5 * b.size;
  p.pos[1] = 1.7 * b.size;
  p.heading = h;
}

// --- The biscuits

/** The hero lies in the snow, and the ball is gone. It costs no heart. */
function tackle(w: World, u: ReturnType<typeof active>, pos: V3): void {
  if (u.act === "squashed" || u.act === "turned" || u.mind.safe > 0) return;
  letGo(w, u);
  u.mind.wx = u.mind.wz = 0;
  u.mind.safe = CAUGHT.squash + CAUGHT.safe;
  setAct(u, "squashed", CAUGHT.squash);
  say(w, { type: "squashed", unit: u.id, pos: at(u.pos) });
  tell(w, "tackle", pos);
}
function stepBiscuit(w: World, b: Boss, p: Part, i: number): void {
  if (p.act === "none") return;
  p.t += STEP;
  const key = `m${i + 1}`;
  const a = active(w);
  const home = HOMES[Math.min(b.stage, 4) - 1][i];
  const held = ballOf(b).act === "held";
  if (p.act === "dive") {
    const go_ = (BISCUIT.dive / BISCUIT.time) * STEP;
    p.pos[0] += dirX(p.heading) * go_;
    p.pos[2] += dirZ(p.heading) * go_;
    pushOut(w.ground, p.pos, BISCUIT.r);
    // Its warning lies there until it is over, and it only gets who stands in it.
    const d = findWarning(w, b.x[key]);
    if (d) for (const u of units(w)) if (u.side === "hero" && covers(d, u.pos[0], u.pos[2]) && hyp(u.pos[0] - p.pos[0], u.pos[2] - p.pos[2]) < BISCUIT.r + 0.35) tackle(w, u, p.pos);
    if (p.t < p.dur) return;
    forget(w, b, key);
    go(p, "down", BISCUIT.down);
    return;
  }
  if (p.act === "down" || p.act === "conk") {
    if (p.t >= p.dur) go(p, "jog");
    return;
  }
  if (b.x.teach) {
    if (p.act !== "nap") {
      forget(w, b, key);
      go(p, "nap");
    }
    return;
  }
  if (p.act === "nap") go(p, "jog");
  if (p.act === "aim") {
    const d = findWarning(w, b.x[key]);
    if (!d || !held) {
      forget(w, b, key);
      go(p, "jog");
      return;
    }
    if (d.dur - d.t > w.tune.commit) aimLine(p, d, a.pos);
    if (d.t < d.dur) return;
    b.x.gap = w.tune.bossGap * 0.7;
    go(p, "dive", BISCUIT.time);
    tell(w, "dive", p.pos);
    return;
  }
  // jog: it keeps between the ball and the end zone. Whoever waits too long with the ball is visited.
  if (!home || b.x.demo) return;
  const late = held && b.x.held > WAIT.held;
  const far = !held;
  const x = far ? home[0] : late ? a.pos[0] : clamp(a.pos[0] * 0.75 + home[0] * 0.55, -9, 9);
  const z = late ? a.pos[2] : far ? home[1] : Math.min(home[1], a.pos[2] - 1.5);
  const px = p.pos[0];
  const pz = p.pos[2];
  walk(p, x, z, late ? BISCUIT.run : BISCUIT.jog);
  for (const q of biscuits(b)) if (q !== p && q.act !== "none") apart(p, q.pos, 1.9);
  for (const q of piles(b)) if (q.act === "sit" || q.act === "rise") apart(p, q.pos, PILE.r + BISCUIT.r);
  pushOut(w.ground, p.pos, BISCUIT.r);
  const speed = hyp(p.pos[0] - px, p.pos[2] - pz) / STEP;
  p.dur = speed;
  p.heading = turnTo(p.heading, headingOf(a.pos[0] - p.pos[0], a.pos[2] - p.pos[2]), 6 * STEP);
  // In stage 4 he himself is the first.
  if (!held || b.x.gap > 0 || (b.stage > 3 && b.x.rest <= 0) || a.act === "squashed" || b.x.m1 || b.x.m2 || b.x.m3 || b.x.m0 || a.mind.safe > 0.4) return;
  const d = flatDist(p.pos, a.pos);
  if (d > BISCUIT.see || d < 1 || isHome(a.pos)) return;
  const dur = Math.max(1.25, w.tune.bossWarn * 0.8);
  p.heading = headingOf(a.pos[0] - p.pos[0], a.pos[2] - p.pos[2]);
  b.x[key] = warnLine(w, p.pos, a.pos[0], a.pos[2], BISCUIT.w, dur).id;
  aimLine(p, findWarning(w, b.x[key])!, a.pos);
  go(p, "aim", dur);
}
function aimLine(p: Part, d: { pos: V3; shape: { kind: string } }, a: V3): void {
  p.heading = turnTo(p.heading, headingOf(a[0] - p.pos[0], a[2] - p.pos[2]), 5 * STEP);
  const to = (d.shape as unknown as { to: V3 }).to;
  d.pos[0] = p.pos[0];
  d.pos[2] = p.pos[2];
  to[0] = p.pos[0] + dirX(p.heading) * (BISCUIT.dive + 0.9);
  to[2] = p.pos[2] + dirZ(p.heading) * (BISCUIT.dive + 0.9);
}
function apart(p: Part, q: V3, near: number): void {
  const dx = p.pos[0] - q[0];
  const dz = p.pos[2] - q[2];
  const d = hyp(dx, dz) || 1e-3;
  if (d >= near) return;
  p.pos[0] = q[0] + (dx / d) * near;
  p.pos[2] = q[2] + (dz / d) * near;
}

// --- What he does

function touchdown(w: World, b: Boss): void {
  const p = ballOf(b);
  const u = w.byId.get(b.x.who) ?? active(w);
  forgetAll(w, b);
  b.x.ring = b.x.teach = 0;
  spike(p, b.x);
  u.mind.safe = Math.max(u.mind.safe, 1.5);
  tell(w, "touchdown", u.pos);
  if (!b.x.demo) {
    b.x.left--;
    gotOn(b);
    for (const q of biscuits(b)) if (q.act !== "none" && q.act !== "conk") go(q, "down", TIME.rage + 0.3);
    for (const q of piles(b)) if (q.act === "sit") go(q, "puff", PILE.puff);
  }
  b.pos[1] = 0;
  b.vel[0] = b.vel[2] = 0;
  go(b, "rage", b.x.demo ? SHOW.rage : TIME.rage);
  tell(w, "rage");
}
function ends(w: World, b: Boss): void {
  if (w.state.phase !== "boss" || b.x.demo) return;
  if (b.x.left > 0) {
    b.stage = THINGS + 1 - b.x.left;
    begin(w, b);
    return;
  }
  for (const q of biscuits(b)) if (q.act !== "none") go(q, "nap");
  go(b, "dizzy", 7 + w.tune.dizzyMore);
  say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
  tell(w, "full");
}
const still = (b: Boss) => {
  b.vel[0] = b.vel[2] = 0;
};
const ACTS: Record<string, (w: World, b: Boss) => void> = {
  enter(w, b) {
    lookAtHero(w, b);
    if (w.state.brief || b.t < b.dur) return;
    b.x.demo = 1;
    b.x.gox = SHOW.x;
    b.x.goz = SHOW.z;
    b.x.ring = 1;
    const p = b.parts![1];
    p.pos = [SHOW.x + 3.4, 0, -4.6];
    p.heading = headingOf(-1, 0);
    go(p, "jog");
    goBall(ballOf(b), "hand");
    go(b, "wind", SHOW.wind);
    tell(w, "wind");
  },
  strut(w, b) {
    if (b.x.fresh) {
      b.x.fresh = 0;
      tell(w, "snow", piles(b)[0].pos);
    }
    const far = run(b, b.x.hx, b.x.hz, Math.max(6, flatDist(b.pos, [b.x.hx, 0, b.x.hz]) / Math.max(STEP, b.dur - b.t)));
    if (far > 0.5) b.heading = turnTo(b.heading, headingOf(b.vel[0], b.vel[2]), 10 * STEP);
    else lookAtHero(w, b);
    if (b.t < b.dur) return;
    ringFor(w, b);
    b.x.ring = 1;
    go(b, "wind", TIME.wind);
    tell(w, "wind");
  },
  wind(w, b) {
    still(b);
    lookAt(b, b.x.gox, b.x.goz);
    if (b.t < b.dur) return;
    const dur = b.x.demo ? SHOW.pass : TIME.pass;
    throwBall(ballOf(b), b.x, { x: b.x.gox, z: b.x.goz }, dur);
    go(b, "pass", dur);
    tell(w, "throw", ballOf(b).pos);
  },
  pass(w, b) {
    lookAt(b, b.x.gox, b.x.goz, 4);
    // `watch` begins when the ball is down, see `step`.
  },
  watch(w, b) {
    const p = ballOf(b);
    if (b.x.demo) {
      lookAt(b, p.pos[0], p.pos[2]);
      const q = b.parts![1];
      if (q.act === "jog" && b.t > 0.55) {
        go(q, "dive", BISCUIT.time);
        tell(w, "dive", q.pos);
      }
      if (b.t >= SHOW.run || (p.act === "held" && isHome(p.pos))) touchdown(w, b);
      return;
    }
    if (wantsLesson(w, b)) beginLesson(b);
    const held = p.act === "held";
    if (b.stage > 3 && held && !b.x.teach) {
      const a = active(w);
      const d = flatDist(a.pos, b.pos);
      run(b, a.pos[0], a.pos[2], d > 1.8 && b.x.rest <= 0 ? CHASE.speed : 0);
      for (const q of piles(b)) if (q.act === "sit") apart(b as unknown as Part, q.pos, PILE.r + R);
      pushOut(w.ground, b.pos, R);
      lookAtHero(w, b);
      b.x.rest -= STEP;
      if (d < CHASE.see && b.x.rest <= 0 && b.x.gap <= 0 && !b.x.m1 && !b.x.m2 && !b.x.m3 && !isHome(a.pos) && a.mind.safe <= 0.4) {
        const dur = Math.max(1.4, w.tune.bossWarn);
        b.x.m0 = warnRing(w, a.pos[0] + a.vel[0] * 0.3, a.pos[2] + a.vel[2] * 0.3, CHASE.r, dur).id;
        go(b, "leap", dur + TIME.leap);
        b.x.lx = b.pos[0];
        b.x.lz = b.pos[2];
        tell(w, "leap");
      }
      return;
    }
    still(b);
    lookAt(b, p.pos[0], p.pos[2]);
    // Nobody wants the ball: he comes himself.
    if (held || p.act !== "loose" || p.t < WAIT.loose || b.x.teach) return;
    const a = active(w);
    const dur = Math.max(1.5, w.tune.bossWarn);
    b.x.m0 = warnLine(w, b.pos, a.pos[0], a.pos[2], 2.3, dur).id;
    go(b, "shove", dur);
    tell(w, "shove");
  },
  shove(w, b) {
    still(b);
    const d = findWarning(w, b.x.m0);
    const a = active(w).pos;
    if (d && d.shape.kind === "line") {
      if (d.dur - d.t > w.tune.commit) lookAtHero(w, b, 5);
      const far = clamp(flatDist(a, b.pos) + 2, 7, 24);
      d.pos[0] = b.pos[0];
      d.pos[2] = b.pos[2];
      if (d.dur - d.t > w.tune.commit) b.x.far = far;
      d.shape.to[0] = b.pos[0] + dirX(b.heading) * b.x.far;
      d.shape.to[2] = b.pos[2] + dirZ(b.heading) * b.x.far;
      if (d.t < d.dur) return;
    }
    b.x.lx = b.pos[0];
    b.x.lz = b.pos[2];
    go(b, "slide", TIME.slide);
    tell(w, "slide");
  },
  slide(w, b) {
    const d = findWarning(w, b.x.m0);
    const k = clamp(b.t / b.dur, 0, 1);
    const go_ = b.x.far * (1 - (1 - k) ** 2);
    b.pos[0] = b.x.lx + dirX(b.heading) * go_;
    b.pos[2] = b.x.lz + dirZ(b.heading) * go_;
    pushOut(w.ground, b.pos, R);
    if (d && b.x.m0) for (const u of units(w)) if (u.side === "hero" && covers(d, u.pos[0], u.pos[2]) && flatDist(u.pos, b.pos) < R + 0.9) hitHero(w, u, "cheese");
    if (b.t < b.dur) return;
    forget(w, b, "m0");
    still(b);
    go(b, "flat", TIME.flat);
    tell(w, "thud");
  },
  leap(w, b) {
    const d = findWarning(w, b.x.m0);
    const up = b.t - (b.dur - TIME.leap);
    if (!d) {
      b.pos[1] = 0;
      go(b, "flat", TIME.flat);
      return;
    }
    if (up < 0) {
      still(b);
      lookAt(b, d.pos[0], d.pos[2], 9);
      // The warning is over when he lands.
      return;
    }
    const k = clamp(up / TIME.leap, 0, 1);
    b.pos[0] = b.x.lx + (d.pos[0] - b.x.lx) * k;
    b.pos[2] = b.x.lz + (d.pos[2] - b.x.lz) * k;
    b.pos[1] = 3.4 * 4 * k * (1 - k);
    if (k < 1) return;
    b.pos[1] = 0;
    for (const u of units(w)) if (u.side === "hero" && covers(d, u.pos[0], u.pos[2])) hitHero(w, u, "cheese");
    forget(w, b, "m0");
    b.x.rest = CHASE.rest;
    b.x.gap = 0.8;
    pushOut(w.ground, b.pos, R);
    go(b, "flat", TIME.flat);
    tell(w, "thud");
  },
  flat(w, b) {
    still(b);
    if (b.t < b.dur) return;
    const p = ballOf(b);
    // After a slide there is a new pass. After a leap he gets up and runs on.
    if (p.act === "loose" && p.t > WAIT.loose) begin(w, b);
    else go(b, "watch");
  },
  rage(w, b) {
    still(b);
    // He slides on his back to a place near the one who scored, so that everybody sees it.
    if (!b.x.demo && b.t < 0.9) {
      const at = clamp(active(w).pos[0], -RAGE.most, RAGE.most);
      const to = at + (b.pos[0] > at ? RAGE.x : -RAGE.x);
      b.pos[0] += (to - b.pos[0]) * Math.min(1, STEP * 6);
      b.pos[2] += (RAGE.z - b.pos[2]) * Math.min(1, STEP * 6);
    }
    if (b.t < b.dur) return;
    ends(w, b);
  },
  dizzy(w, b) {
    stagger(w, b, 1.8, R);
    if (b.t < b.dur) return;
    b.x.left = 1;
    tell(w, "wake");
    begin(w, b);
  },
  carried(_w, b) {
    b.size += (SMALL - b.size) * Math.min(1, STEP * 14);
  },
  flying() {},
  jailed(w, b) {
    if (b.t >= b.dur && w.state.phase !== "won") win(w);
  },
};

const own = makeSpot(BOSS);
const crackers = [-3, -4, -5].map((id): Spot => ({ ...makeSpot(id), pick: true }));
const some: Spot[] = [];
const body = makeBulk(0, R);
const heaps = [makeBulk(0, PILE.r), makeBulk(0, PILE.r), makeBulk(0, PILE.r)];
const solid: Bulk[] = [];
const shown: V3[] = [];
const place: V3 = [0, 0, 0];
const canConk = (p: Part) => p.act === "jog" || p.act === "aim";
function conk(w: World, b: Boss, i: number): void {
  forget(w, b, `m${i + 1}`);
  go(b.parts![1 + i], "conk", BISCUIT.conk);
  say(w, { type: "ballHit", unit: -3 - i, pos: at(b.parts![1 + i].pos), row: 0 });
  tell(w, "conk", b.parts![1 + i].pos);
}
const upright = (b: Boss) => ["strut", "wind", "pass", "watch", "shove"].includes(b.act);

export const cheese: BossRules = {
  intro: TIME.enter + SHOW.wind + SHOW.pass + SHOW.run + SHOW.rage,
  progress: ["catch", "pick", "touchdown"],
  create(w, stage) {
    const p = w.spec.bossStart;
    const a = active(w);
    const part = (id: string): Part => ({ id, pos: [0, 0, 0], heading: 0, act: "none", t: 0, dur: 0 });
    return {
      id: "cheese", pos: [p[0], 0, p[2]], vel: [0, 0, 0], heading: headingOf(a.pos[0] - p[0], a.pos[2] - p[2]), stage, act: "enter", t: 0, dur: TIME.enter, size: 1, solid: 0,
      parts: [part("ball"), part("biscuit"), part("biscuit"), part("biscuit"), part("pile"), part("pile"), part("pile")],
      x: { ...BALL_X, left: THINGS + 1 - stage, ring: 0, m0: 0, m1: 0, m2: 0, m3: 0, gap: 1, rest: 0, held: 0, hx: 0, hz: 0, tx: a.pos[0], tz: a.pos[2], lx: 0, lz: 0, far: 0, demo: 0, fresh: 0, seen: 0, ...aidX() },
    };
  },
  begin(w) {
    const b = boss(w);
    b.x.demo = 0;
    begin(w, b);
  },
  step(w) {
    const b = boss(w);
    b.t += STEP;
    stepAid(w, b);
    b.x.gap -= STEP;
    const p = ballOf(b);
    if (b.x.demo) stepShow(w, b, p);
    else {
      const what = stepBall(w, p, b.x);
      if (what) tell(w, what, p.pos);
      if (what === "catch" || what === "pick" || what === "land") {
        b.x.ring = 0;
        b.x.held = 0;
        if (b.act === "pass") go(b, "watch");
      }
      if (what === "drop") b.x.teach = 0;
      b.x.held = p.act === "held" ? b.x.held + STEP : 0;
    }
    biscuits(b).forEach((q, i) => stepBiscuit(w, b, q, i));
    for (const q of piles(b)) {
      q.t += STEP;
      if (q.act === "rise" && q.t >= q.dur) go(q, "sit");
      else if (q.act === "puff" && q.t >= q.dur) go(q, "none");
    }
    ACTS[b.act](w, b);
    inHand(b);
    if (!b.x.demo && inPlay(b) && p.act === "held" && isHome(active(w).pos) && b.x.who === w.state.active) touchdown(w, b);
    if (b.act !== "carried" && b.act !== "flying" && b.act !== "jailed") b.size += clamp(1 - b.size, -STEP, STEP);
    b.solid = b.act === "dizzy" ? 1 : 0;
  },
  spots(w) {
    const b = boss(w);
    some.length = 0;
    if (b.x.demo) return some;
    biscuits(b).forEach((p, i) => {
      if (!canConk(p)) return;
      const s = crackers[i];
      s.x = p.pos[0];
      s.z = p.pos[2];
      s.r = BISCUIT.r;
      some.push(s);
    });
    if (upright(b) || b.act === "flat") {
      own.x = b.pos[0];
      own.z = b.pos[2];
      own.r = R;
      own.sure = false;
      some.push(own);
    }
    return some;
  },
  bulks(w) {
    const b = boss(w);
    solid.length = 0;
    if (upright(b) || b.act === "enter" || b.act === "flat") {
      body.x = b.pos[0];
      body.z = b.pos[2];
      solid.push(body);
    }
    piles(b).forEach((p, i) => {
      if (p.act !== "sit" && !(p.act === "rise" && p.t > 0.3)) return;
      heaps[i].x = p.pos[0];
      heaps[i].z = p.pos[2];
      solid.push(heaps[i]);
    });
    return solid;
  },
  ball(w, x, z, tx, tz) {
    const b = boss(w);
    if (b.x.demo) return null;
    if (b.x.seen !== w.kick.id) {
      const pile = piles(b).find((p) => p.act === "sit" && distToLine(p.pos[0], p.pos[2], x, z, tx, tz) < PILE.r + BALL.r);
      if (pile) {
        b.x.seen = w.kick.id;
        go(pile, "puff", PILE.puff);
        tell(w, "puff", pile.pos);
        say(w, { type: "ballBlocked", pos: [pile.pos[0], 0.6, pile.pos[2]], why: "wall" });
        return "blocked";
      }
    }
    const i = biscuits(b).findIndex((p) => canConk(p) && distToLine(p.pos[0], p.pos[2], x, z, tx, tz) < BISCUIT.r + BALL.r);
    if (i >= 0) {
      conk(w, b, i);
      return "pass";
    }
    if (!(upright(b) || b.act === "flat") || distToLine(b.pos[0], b.pos[2], x, z, tx, tz) > R + BALL.r) return null;
    // His belly is soft: the ball bounces back.
    say(w, { type: "ballBlocked", pos: [tx, 0.7, tz], why: "wall" });
    return "blocked";
  },
  bomb(w, x, z, r) {
    const b = boss(w);
    if (b.x.demo) return false;
    let hit = false;
    biscuits(b).forEach((p, i) => {
      if (!canConk(p) || hyp(p.pos[0] - x, p.pos[2] - z) > r + BISCUIT.r) return;
      conk(w, b, i);
      hit = true;
    });
    return hit;
  },
  grab(x, z, reach, w) {
    const b = boss(w);
    return b.act === "dizzy" && hyp(b.pos[0] - x, b.pos[2] - z) < reach ? BOSS : null;
  },
  posOf: (w) => boss(w).pos,
  turn(w, _id, heading) {
    boss(w).heading = heading;
  },
  /** The friends never stand in the ring, on the ball, nor in the way of who carries it. */
  show(w) {
    const b = boss(w);
    shown.length = 0;
    if (b.x.ring) shown.push([b.x.gox, 0, b.x.goz]);
    else if (ballOf(b).act === "loose") shown.push(ballOf(b).pos);
    return shown;
  },
  /** In the show she is the one who catches and runs. In a lesson the partner waits in the end zone. */
  across(w, u) {
    const b = boss(w);
    if (u !== partnerOf(w)) return null;
    if (w.state.phase === "bossIntro" && !w.state.brief) {
      if (b.act === "rage") return null;
      const runs = b.act === "watch";
      place[0] = SHOW.x;
      place[2] = runs ? END.middle : SHOW.z;
      return place;
    }
    if (!b.x.teach || teacherOf(w) !== u) return null;
    place[0] = clamp(active(w).pos[0] * 0.5, -6, 6);
    place[2] = END.middle - 0.6;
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
    boss(w).size = 0.88;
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
    const p = ballOf(b);
    if (b.act === "dizzy") return { hint: "grab", at: b.pos };
    if (b.x.demo) return null;
    if (p.act === "held") return { hint: "run", at: [clamp(active(w).pos[0], -7, 7), 0, END.middle], first: true };
    if (b.x.ring) return { hint: "catch", at: [b.x.gox, 0, b.x.goz] };
    if (p.act === "loose") return { hint: "fetch", at: [p.pos[0], 0, p.pos[2]] };
    return null;
  },
};
/** The partner has the ball in the show, and nobody can lose it. */
function stepShow(w: World, b: Boss, p: Part): void {
  const u = partnerOf(w) ?? active(w);
  if (p.act === "held") {
    p.t += STEP;
    p.pos = [u.pos[0], u.pos[1] + 1.95, u.pos[2]];
    p.heading = u.heading;
    return;
  }
  // The played hero cannot catch it, wherever he stands.
  const what = p.act === "air" && p.t + STEP >= p.dur ? "land" : stepBall(w, p, b.x);
  if (what !== "land") return;
  b.x.who = u.id;
  b.x.ring = 0;
  goBall(p, "held");
  tell(w, "catch", u.pos);
  go(b, "watch");
}
