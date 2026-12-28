/**
 * The Black Hole of the Star Room: a round glutton with three belts of light. He sucks in everything, and he does not know when it is enough.
 * Little planets lie on brass cups around him. A planet that is kicked toward him bends into his pull, flies round him and into his mouth.
 * Three of them are too much: he burps them all out again and is dizzy. Fly through the stars on the loose end of his belt to unravel it. After the third time he shrinks, and can be lifted.
 *
 * SIZE. About 3.4 m high with his feet, `pos` is his middle on the ground. `size` 1 to 1.36, it grows with each planet that he has in his belly. 0.5 while he is dizzy and carried.
 *
 * ACTS (boss.act). `dur` is the full length of each of them, 0 when it is open-ended.
 *   enter 1.2    a dot in the air that becomes him (intro). After a loss only this
 *   feast 2.6    SHOW, in the intro: three planets fly into his mouth one after the other, by themselves
 *   full 0.7     his belly is a ball, his eyes bulge
 *   burp 0.9     all planets shoot out of him
 *   woozy        fly through the gold stars. His pull is off. In the show 1 s, and then he shakes it off (`wake`)
 *   pop 1.2      a belt has burst, `x.belts` counts without it already
 *   wake 0.7     nobody kicked. One planet more is enough now, or two for whoever only hammers
 *   hungry       the mouth is wide open, he floats slowly toward the hero, never far from the middle
 *   breathe 1.6+ he stands still and breathes in, in a ring that is drawn on the ground. Then
 *   gulp 0.5     whoever is in the ring is hit
 *   aim 1.6+     his cheeks are full of star crumbs, a line on the ground. Then
 *   spit 0.5     whoever is on the line is hit
 *   hot 1.7      a sun was in his mouth: smoke comes out of his ears, and a line on the ground. Then `spit` with x.hot 1
 *   rest 1.4     he pats his belly
 *   dizzy        small, he can be lifted. Then carried, flying, jailed. Whoever leaves him there too long: one planet more
 *
 * STAGES. 1: planets. 2: every second one is a hot sun. It burns in his mouth: he spits everything out, and a ball of fire at the hero. 3: a grey shell of a moon hides each planet, the first kick opens it.
 *
 * PARTS (boss.parts). One for each cup, "p0" to "p5", in the order of the props. `kind` 0 planet, 1 sun. `shell` 1 while a moon hides it. `look`: which planet.
 *   none     the cup is empty. A new one comes with
 *   grow 0.5 it drops into the cup
 *   rest     it lies there and can be kicked. `heading`: the way to him
 *   loose    kicked in a wrong direction: it rolls off, and comes back to its cup
 *   fly      on its way, `heading` is where it flies, `pos[1]` its height. It bends into his pull
 *   orbit    round him, closer and closer
 *   out 1.1  burped out: in an arc back to its cup
 *
 * X
 *   fed      planets in his belly, 0 to 3
 *   belts    belts of light, 3 to 0
 *   ate      seconds since the last one went into his mouth
 *   pull     0 to 1: how strong he sucks now. It draws the swirl
 *   hot      1 while a sun burns in his mouth, and while he spits it
 *   px, pz   where he looks: the hero, or the planet that comes
 *   m0       id of the warning, or 0
 *   (own memory of the rules: next, turn, side, push, seen, and those of aid.ts)
 *
 * EVENTS { type: "boss", what }
 *   rise, kicked (a planet is on its way, `pos`), loose, shell (a moon has burst, `pos`), orbit (it has come into his pull), melt (he got nothing for long, and has one less in his belly), taste (a planet is in his mouth), ouch (a sun is),
 *   breathe, gulp, aim, spit, ball (he ate the ball), pat (a ball in vain), full, burp, woozy, unwind (one star), pop, wake, teach, grown (a new planet, `pos`), end.
 */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { STAR_REACH, starCount, trailPoint } from "../../worlds/startrail.ts";
import { aidX, beginLesson, gotOn, hammers, stagger, stepAid, teacherOf, waitsForHim, wantsLesson } from "../aid.ts";
import { bossPrey } from "../attack.ts";
import { hitHero } from "../caught.ts";
import { calmDown } from "../cheek.ts";
import { covers, endWarning, findWarning, warnLine, warnRing } from "../danger.ts";
import { pushOut } from "../ground.ts";
import { DEG, clamp, dirX, dirZ, distToLine, headingOf, hyp, turnTo, wrap } from "../math.ts";
import { BALL } from "../tuning.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, say, units, type World } from "../world.ts";
import { makeBulk, makeSpot, type BossRules, type Bulk, type Spot } from "./boss.ts";

export type Planet = NonNullable<Boss["parts"]>[number] & { kind: number; shell: number; look: number; /** Kicked: from where it began, and how fast it is. */ v: number; fx: number; fz: number };

export const NEED = 3;
const R = 1.5;
/** Height of his mouth, and of a planet on its cup. */
export const MOUTH = 1.9, CUP = 0.95;
const TIME = { enter: 1.2, feast: 2.6, full: 0.7, burp: 0.9, woozy: 7.5, show: 0.9, pop: 1.2, wake: 0.7, gulp: 0.5, spit: 0.5, hot: 1.7, rest: 1.4, dizzy: 8, grow: 0.5, out: 1.1, empty: 3.5 };
/** So far from the middle he goes, and so near he comes to a hero. */
const ROAM = { far: 4.2, near: 3.6, speed: 1.5 };
/** The breath: ring, and how he pulls the heroes, in meters and meters per second, while he is hungry and while he breathes in. */
const BREATH = { r: 4.6, within: 8.5, hungry: [7, 0.9], breathe: [9.5, 2.6] };
const SPIT = { w: 2.4, more: 3, from: 1.4, most: 17 };
/** A planet. ok: the kick may point so far past him, in radians, by stage. orbit: from here on it flies round him. */
const FLY = { speed: 13, turn: 4.2, ok: [62 * DEG, 50 * DEG, 50 * DEG], orbit: 4, lean: 80 * DEG, in: 1.35, loose: 1.5, roll: 3.4 };
/** So near the hero is to a planet that he cannot kick to him now, before the button means it. */
const BESIDE = 2.6;
const DIGEST = { wait: 32, soon: 8 };
const SMALL = 0.5;
const STAGGER = 1.7;

const boss = (w: World) => w.state.boss!;
export const planets = (b: Boss) => b.parts as Planet[];
const EATS = new Set(["hungry", "breathe", "gulp", "rest"]);
const AWAKE = new Set([...EATS, "aim", "spit", "hot", "full", "burp", "woozy", "wake", "pop"]);
/** The fight goes on: no pause between two of his acts. */
const BUSY = new Set([...EATS, "aim", "spit", "hot"]);

function go(it: { act: string; t: number; dur: number }, act: string, dur = 0): void {
  it.act = act;
  it.t = 0;
  it.dur = dur;
}
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: boss(w).stage });
const now = (b: Boss, t: number) => b.t >= t && b.t - STEP < t;
const cupOf = (w: World, i: number) => w.spec.props[i].pos;
function look(b: Boss, x: number, z: number, rate = 5): void {
  b.x.px = x;
  b.x.pz = z;
  if (hyp(x - b.pos[0], z - b.pos[2]) > 0.3) b.heading = turnTo(b.heading, headingOf(x - b.pos[0], z - b.pos[2]), rate * STEP);
}
function lookAtHero(w: World, b: Boss, rate = 5): void {
  const p = active(w).pos;
  look(b, p[0], p[2], rate);
}
function drop(w: World, b: Boss): void {
  if (b.x.m0) endWarning(w, b.x.m0);
  b.x.m0 = 0;
}

// --- The planets

/** What lies in the cups at the begin of a stage. */
function lay(w: World, b: Boss): void {
  const all = planets(b);
  const first = Math.floor(w.rnd() * all.length);
  all.forEach((p, i) => {
    p.kind = b.stage > 1 && (i - first + all.length) % 2 === 0 ? 1 : 0;
    p.shell = b.stage === 3 && p.kind === 0 ? 1 : 0;
  });
}
function home(w: World, p: Planet, i: number): void {
  const c = cupOf(w, i);
  p.pos[0] = c[0];
  p.pos[1] = CUP;
  p.pos[2] = c[2];
}
/** Would a kick in this direction bring it to him? */
const goes = (b: Boss, p: Planet, h: number, more = 0) => Math.abs(wrap(h - headingOf(b.pos[0] - p.pos[0], b.pos[2] - p.pos[2]))) < FLY.ok[b.stage - 1] + more;
/** More help for whoever has needed a lesson. */
const more = (b: Boss) => Math.min(b.x.shows, 2) * 8 * DEG;
function launch(w: World, b: Boss, p: Planet, h: number): boolean {
  if (p.shell) {
    p.shell = 0;
    p.t = 0;
    tell(w, "shell", p.pos);
    return true;
  }
  p.heading = h;
  p.fx = p.pos[0];
  p.fz = p.pos[2];
  if (goes(b, p, h, more(b))) {
    p.v = FLY.speed;
    go(p, "fly");
    tell(w, "kicked", p.pos);
    return true;
  }
  go(p, "loose", FLY.loose);
  tell(w, "loose", p.pos);
  return false;
}
/** It flies on, bends to him, and round him. */
function fly(w: World, b: Boss, p: Planet): void {
  const dx = b.pos[0] - p.pos[0];
  const dz = b.pos[2] - p.pos[2];
  const d = hyp(dx, dz);
  const to = headingOf(dx, dz);
  p.v = Math.min(17, p.v + 5 * STEP);
  if (p.act === "fly") {
    // To the edge of his orbit, on the side to which it flies already.
    const side = wrap(p.heading - to) >= 0 ? 1 : -1;
    const edge = d > FLY.orbit ? Math.asin(clamp(FLY.orbit / d, 0, 1)) : FLY.lean;
    p.heading = turnTo(p.heading, to + side * edge, FLY.turn * (1 + Math.max(0, p.t - 0.4) * 2) * STEP);
    if (d <= FLY.orbit + 0.4 || p.t > 3) {
      (p as Planet & { side: number }).side = side;
      go(p, "orbit");
      tell(w, "orbit", p.pos);
    }
  } else {
    // He keeps it out there while his mouth is shut.
    const open = EATS.has(b.act) || b.act === "feast";
    const lean = open || d > FLY.orbit * 0.8 ? FLY.lean - Math.min(0.5, p.t * 0.16) : 90 * DEG + (2.6 - d) * 0.3;
    p.heading = to + ((p as Planet & { side: number }).side || 1) * lean;
  }
  const s = p.v * STEP;
  p.pos[0] += dirX(p.heading) * s;
  p.pos[2] += dirZ(p.heading) * s;
  const near = p.act === "orbit" ? clamp((FLY.orbit - d) / (FLY.orbit - FLY.in), 0, 1) : 0;
  p.pos[1] += (CUP + (p.act === "orbit" ? 0.5 : 0) + (MOUTH - CUP - 0.5) * near - p.pos[1]) * Math.min(1, STEP * 7);
}
function swallow(w: World, b: Boss, p: Planet): void {
  const sun = p.kind === 1;
  go(p, "none", TIME.empty);
  p.shell = 0;
  b.x.ate = b.x.melt = 0;
  if (b.x.teach) b.x.teach = 0;
  if (sun && b.act !== "feast") {
    drop(w, b);
    b.x.hot = 1;
    // It burns, and everything comes out again.
    b.x.fed = 0;
    burst(w, b);
    const prey = bossPrey(w).pos;
    aimAt(w, b, prey, Math.max(TIME.hot, w.tune.bossWarn));
    go(b, "hot", Math.max(TIME.hot, w.tune.bossWarn));
    tell(w, "ouch");
    return;
  }
  b.x.fed = Math.min(NEED, b.x.fed + 1);
  tell(w, "taste");
  if (b.act === "feast") return;
  if (b.x.fed > b.x.best) {
    b.x.best = b.x.fed;
    gotOn(b);
  }
  calmDown(w);
  if (b.x.fed < NEED) return;
  drop(w, b);
  go(b, "full", TIME.full);
  tell(w, "full");
}
function stepPlanets(w: World, b: Boss): void {
  const all = planets(b);
  all.forEach((p, i) => {
    p.t += STEP;
    if (p.act === "none") {
      if (p.t < p.dur || !(BUSY.has(b.act) || b.act === "wake")) return;
      home(w, p, i);
      p.shell = b.stage === 3 && p.kind === 0 ? 1 : 0;
      go(p, "grow", TIME.grow);
      tell(w, "grown", p.pos);
    } else if (p.act === "grow") {
      p.pos[1] = CUP + 3 * Math.max(0, 1 - p.t / p.dur) ** 2;
      if (p.t >= p.dur) go(p, "rest");
    } else if (p.act === "rest") {
      home(w, p, i);
      p.heading = headingOf(b.pos[0] - p.pos[0], b.pos[2] - p.pos[2]);
    } else if (p.act === "loose") {
      // Out, and back to its cup, as if it hung on a string.
      const k = p.t / p.dur;
      const far = FLY.roll * Math.sin(Math.min(1, k * 1.05) * Math.PI) ** 0.8;
      p.pos[0] = p.fx + dirX(p.heading) * far;
      p.pos[2] = p.fz + dirZ(p.heading) * far;
      pushOut(w.ground, p.pos, 0.5);
      p.pos[1] = CUP + Math.abs(Math.sin(k * Math.PI * 3)) * 0.35 * (1 - k);
      if (k >= 1) go(p, "rest");
    } else if (p.act === "out") {
      const k = Math.min(1, p.t / p.dur);
      const c = cupOf(w, i);
      p.pos[0] = p.fx + (c[0] - p.fx) * k;
      p.pos[2] = p.fz + (c[2] - p.fz) * k;
      p.pos[1] = MOUTH + (CUP - MOUTH) * k + Math.sin(k * Math.PI) * 2.6;
      if (k >= 1) go(p, "rest");
    } else {
      fly(w, b, p);
      const d = flatDist(p.pos, b.pos);
      if (p.act === "orbit" && (d < FLY.in || p.t > 4) && (EATS.has(b.act) || b.act === "feast")) swallow(w, b, p);
      else if (!BUSY.has(b.act) && b.act !== "feast") {
        // He has had enough: it goes home.
        p.fx = p.pos[0];
        p.fz = p.pos[2];
        go(p, "out", TIME.out);
      }
    }
  });
}
/** Everything that he has eaten shoots out again. */
function burst(w: World, b: Boss): void {
  planets(b).forEach((p, i) => {
    if (p.act !== "none" || p.kind === 1) return;
    p.fx = b.pos[0];
    p.fz = b.pos[2];
    p.heading = headingOf(cupOf(w, i)[0] - p.fx, cupOf(w, i)[2] - p.fz);
    go(p, "out", TIME.out + (i % 3) * 0.12);
  });
}

/** Nothing to eat for a while: one planet melts in his belly. Not for a child who has needed a lesson, and soon for whoever only hammers. */
function digest(w: World, b: Boss): void {
  if (w.state.phase !== "boss" || !BUSY.has(b.act) || b.x.fed === 0 || (b.x.shows && !hammers(b))) return;
  const wait = hammers(b) ? DIGEST.soon : DIGEST.wait;
  if (Math.min(b.x.ate, b.x.melt) < wait || planets(b).some((p) => p.act === "fly" || p.act === "orbit")) return;
  b.x.fed--;
  b.x.melt = 0;
  tell(w, "melt");
}

// --- What he does

/** Everybody near him is drawn to him, slower than anybody flies. */
function draw(w: World, b: Boss): void {
  const on = b.act === "breathe" ? BREATH.breathe : b.act === "hungry" ? BREATH.hungry : null;
  const want = b.act === "breathe" || b.act === "feast" ? 1 : b.act === "hungry" || b.act === "gulp" ? 0.55 : b.act === "rest" || b.act === "aim" ? 0.25 : 0;
  b.x.pull += clamp(want - b.x.pull, -STEP * 2, STEP * 1.6);
  if (!on || w.state.phase !== "boss") return;
  const [far, speed] = on;
  for (const u of units(w)) {
    if (u.side !== "hero" || u.act === "squashed" || u.act === "turned" || u.act === "grab" || u.role === "cheerer") continue;
    const dx = b.pos[0] - u.pos[0];
    const dz = b.pos[2] - u.pos[2];
    const d = hyp(dx, dz);
    if (d > far || d < R + 0.7) continue;
    const s = speed * Math.min(1, (far - d) / 3) * STEP;
    u.pos[0] += (dx / d) * s;
    u.pos[2] += (dz / d) * s;
  }
}
function aimAt(w: World, b: Boss, p: V3, dur: number): void {
  const h = headingOf(p[0] - b.pos[0], p[2] - b.pos[2]);
  const far = clamp(flatDist(p, b.pos) + SPIT.more, 8, SPIT.most);
  const from: V3 = [b.pos[0] + dirX(h) * SPIT.from, 0, b.pos[2] + dirZ(h) * SPIT.from];
  b.x.m0 = warnLine(w, from, b.pos[0] + dirX(h) * far, b.pos[2] + dirZ(h) * far, SPIT.w, dur).id;
  b.x.px = p[0];
  b.x.pz = p[2];
}
/** The line follows him until shortly before. */
function follow(w: World, b: Boss): void {
  const d = findWarning(w, b.x.m0);
  if (d?.shape.kind !== "line") return;
  const p = bossPrey(w).pos;
  if (d.dur - d.t > w.tune.commit + 0.25) {
    look(b, p[0], p[2], 6);
    const far = clamp(flatDist(p, b.pos) + SPIT.more, 8, SPIT.most);
    d.pos[0] = b.pos[0] + dirX(b.heading) * SPIT.from;
    d.pos[2] = b.pos[2] + dirZ(b.heading) * SPIT.from;
    d.shape.to[0] = b.pos[0] + dirX(b.heading) * far;
    d.shape.to[2] = b.pos[2] + dirZ(b.heading) * far;
  }
}
function strike(w: World, b: Boss, by: string): void {
  const d = findWarning(w, b.x.m0);
  if (d) for (const u of units(w)) if (u.side === "hero" && covers(d, u.pos[0], u.pos[2])) hitHero(w, u, by);
  drop(w, b);
}
/** Toward the hero, but the cups are always farther out than he. */
function roam(w: World, b: Boss): void {
  const a = active(w).pos;
  const l = hyp(a[0], a[2]) || 1;
  const k = Math.min(1, ROAM.far / l);
  const x = a[0] * k - b.pos[0];
  const z = a[2] * k - b.pos[2];
  const d = hyp(x, z);
  if (d < 0.1 || flatDist(a, b.pos) < ROAM.near) return;
  const s = Math.min(d, ROAM.speed * STEP);
  b.pos[0] += (x / d) * s;
  b.pos[2] += (z / d) * s;
}
function hungry(w: World, b: Boss, first = 1): void {
  go(b, "hungry");
  b.x.next = (2.6 + w.tune.bossGap * 1.6) * first;
}
function attack(w: World, b: Boss): void {
  const prey = bossPrey(w).pos;
  const dur = w.tune.bossWarn + (b.stage === 1 ? 0.3 : 0);
  b.x.turn++;
  // From far he spits, and from near he breathes in. In between he takes turns.
  const d = flatDist(prey, b.pos);
  if (d < 5.5 || (d < BREATH.within && b.x.turn % 2)) {
    b.x.m0 = warnRing(w, b.pos[0], b.pos[2], BREATH.r, dur).id;
    go(b, "breathe", dur);
    tell(w, "breathe");
  } else {
    look(b, prey[0], prey[2], 99);
    aimAt(w, b, prey, dur);
    go(b, "aim", dur);
    tell(w, "aim");
  }
}
/** The partner gets behind the planet that is nearest to the player, and pushes it to him. */
function teach(w: World, b: Boss): void {
  const u = teacherOf(w);
  const p = planets(b)[b.x.push];
  if (!u || b.t > 12) {
    b.x.teach = 0;
    return;
  }
  if (p?.act !== "rest") return;
  const h = headingOf(b.pos[0] - p.pos[0], b.pos[2] - p.pos[2]);
  if (hyp(p.pos[0] - dirX(h) * 1.5 - u.pos[0], p.pos[2] - dirZ(h) * 1.5 - u.pos[2]) > 0.8) return;
  u.heading = h;
  if (p.t > (p.shell ? 0 : 0.5)) launch(w, b, p, h);
}
const ACTS: Record<string, (w: World, b: Boss) => void> = {
  enter(w, b) {
    lookAtHero(w, b, 9);
    if (b.t >= b.dur && !w.state.brief) go(b, "feast", TIME.feast);
  },
  feast(w, b) {
    // The three that are nearest to the camera come by themselves, one after the other.
    [0, 1, 3].forEach((i, k) => {
      const p = planets(b)[i];
      if (!now(b, 0.1 + k * 0.36)) return;
      p.v = FLY.speed * 1.15;
      p.heading = headingOf(b.pos[0] - p.pos[0], b.pos[2] - p.pos[2]) + 0.5;
      go(p, "fly");
      tell(w, "kicked", p.pos);
    });
    const next = planets(b).find((p) => p.act === "fly" || p.act === "orbit");
    // His face stays toward the player, only his eyes follow the food.
    lookAtHero(w, b, 6);
    if (next) {
      b.x.px = next.pos[0];
      b.x.pz = next.pos[2];
    }
    if (b.t < b.dur && b.x.fed < NEED) return;
    go(b, "full", TIME.full * 0.8);
    tell(w, "full");
  },
  hungry(w, b) {
    const next = planets(b).find((p) => p.act === "fly" || p.act === "orbit");
    if (next) look(b, next.pos[0], next.pos[2], 7);
    else lookAtHero(w, b, 3);
    if (b.x.teach) {
      teach(w, b);
      return;
    }
    if (wantsLesson(w, b) && !next) {
      const i = wanted(w, b, true);
      if (i >= 0) {
        beginLesson(b);
        b.t = 0;
        b.x.push = i;
        tell(w, "teach");
        return;
      }
    }
    roam(w, b);
    // He does not begin anything while one is on its way: he looks forward to it.
    if (b.t >= b.x.next && !next && !waitsForHim(w, b)) attack(w, b);
  },
  breathe(w, b) {
    lookAtHero(w, b, 3);
    if (b.t < b.dur) return;
    strike(w, b, "gulp");
    go(b, "gulp", TIME.gulp);
    tell(w, "gulp");
  },
  gulp(_w, b) {
    if (b.t >= b.dur) go(b, "rest", TIME.rest);
  },
  aim(w, b) {
    follow(w, b);
    if (b.t < b.dur) return;
    strike(w, b, "crumbs");
    go(b, "spit", TIME.spit);
    tell(w, "spit");
  },
  hot(w, b) {
    ACTS.aim(w, b);
  },
  spit(_w, b) {
    if (b.t < b.dur) return;
    b.x.hot = 0;
    go(b, "rest", TIME.rest);
  },
  rest(w, b) {
    lookAtHero(w, b, 3);
    if (b.t >= b.dur) hungry(w, b);
  },
  full(w, b) {
    if (b.t < b.dur) return;
    go(b, "burp", TIME.burp);
    burst(w, b);
    tell(w, "burp");
  },
  burp(w, b) {
    lookAtHero(w, b, 9);
    if (b.t < b.dur) return;
    if (w.state.phase !== "boss") {
      go(b, "woozy", TIME.show);
      return;
    }
    if (b.x.belts > 1) {
      const a = active(w).pos;
      b.x.firstStar = headingOf(a[0] - b.pos[0], a[2] - b.pos[2]);
      b.x.stars = 0;
      go(b, "woozy", 4 + TIME.woozy + 1.5 * Math.min(2, b.x.shows) + w.tune.dizzyMore);
      tell(w, "woozy");
      return;
    }
    go(b, "dizzy", TIME.dizzy + 1.5 * Math.min(2, b.x.shows) + w.tune.dizzyMore);
    say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
    tell(w, "woozy");
  },
  woozy(w, b) {
    if (w.state.phase === "boss") {
      const next = trailPoint(b, b.x.stars);
      if (flatDist(active(w).pos, next) < STAR_REACH) {
        b.x.stars++;
        tell(w, "unwind", next);
        if (b.x.stars === starCount(b)) return free(w, b);
        // Give a child who found the trail time to follow its next bend.
        b.t = Math.min(b.t, b.dur - 5);
      }
    }
    // Whoever has his hands full gets the time to empty them.
    if (w.state.grabs === "toss" && b.x.waits < 6) {
      b.x.waits += STEP;
      b.t -= STEP;
    }
    if (b.t >= b.dur) wake(w, b);
  },
  pop(w, b) {
    lookAtHero(w, b);
    if (b.t < b.dur) return;
    b.stage = 4 - b.x.belts;
    b.x.fed = b.x.best = b.x.stars = 0;
    lay(w, b);
    hungry(w, b, 1.4);
  },
  wake(w, b) {
    if (b.t >= b.dur && w.state.phase === "boss") hungry(w, b);
  },
  dizzy(w, b) {
    stagger(w, b, STAGGER, 1);
    if (b.t >= b.dur) wake(w, b);
  },
  carried() {},
  flying() {},
  jailed(w, b) {
    if (b.t >= b.dur && w.state.phase !== "won") win(w);
  },
};
function wake(w: World, b: Boss): void {
  b.x.fed = w.state.phase === "boss" ? NEED - (hammers(b) ? 2 : 1) : 0;
  b.x.waits = 0;
  go(b, "wake", TIME.wake);
  tell(w, "wake");
}
/** The last star pulled the belt free. */
function free(w: World, b: Boss): void {
  b.x.belts--;
  b.x.waits = 0;
  gotOn(b);
  go(b, "pop", TIME.pop);
  tell(w, "pop");
}

/** The planet that is quickest to reach and to kick. The one that he was shown before stays the one until another is much nearer. */
function wanted(w: World, b: Boss, any = false): number {
  const a = active(w).pos;
  let best = Infinity;
  let found = -1;
  planets(b).forEach((p, i) => {
    if (p.act !== "rest" || p.kind === 1) return;
    const d = flatDist(p.pos, a);
    const from = !goes(b, p, headingOf(p.pos[0] - a[0], p.pos[2] - a[2]), more(b)) && !any ? 4 : 0;
    const v = d + from - (i === b.x.side ? 1.5 : 0);
    if (v >= best) return;
    best = v;
    found = i;
  });
  return found;
}

const bodySpot = makeSpot(BOSS);
const planetSpots = Array.from({ length: 6 }, (_, i) => makeSpot(-2 - i));
const some: Spot[] = [];
const body = makeBulk(0, R);
const solid: Bulk[] = [];
const shown: V3[] = [];
const behind: V3 = [0, 0, 0];
/** Where to stand to kick this planet to him. */
function place(b: Boss, p: Planet, far = 1.7): V3 {
  const h = headingOf(b.pos[0] - p.pos[0], b.pos[2] - p.pos[2]);
  behind[0] = p.pos[0] - dirX(h) * far;
  behind[2] = p.pos[2] - dirZ(h) * far;
  return behind;
}

export const blackhole: BossRules = {
  intro: TIME.enter + TIME.feast + TIME.full * 0.8 + TIME.burp + TIME.show - 0.05,
  create(w, stage) {
    const p = w.spec.bossStart;
    const a = active(w);
    const cups = w.spec.props.map((c, i): Planet => ({ id: `p${i}`, pos: [c.pos[0], CUP, c.pos[2]], heading: 0, act: "rest", t: 0, dur: 0, kind: 0, shell: 0, look: i, v: 0, fx: 0, fz: 0 }));
    return {
      id: "blackhole", pos: [p[0], 0, p[2]], vel: [0, 0, 0], heading: headingOf(a.pos[0] - p[0], a.pos[2] - p[2]), stage, act: "enter", t: 0, dur: TIME.enter, size: 1, solid: 0, parts: cups,
      x: { firstStar: 0, stars: 0, fed: 0, belts: 4 - stage, ate: 9, pull: 0, hot: 0, px: a.pos[0], pz: a.pos[2], m0: 0, next: 0, turn: 0, side: -1, push: -1, seen: 0, waits: 0, melt: 0, best: 0, ...aidX() },
    };
  },
  begin(w) {
    const b = boss(w);
    b.x.fed = b.x.hot = 0;
    b.size = 1;
    drop(w, b);
    planets(b).forEach((p, i) => {
      if (p.act === "none") {
        home(w, p, i);
        go(p, "grow", TIME.grow);
      }
    });
    lay(w, b);
    hungry(w, b, 1.6);
  },
  step(w) {
    const b = boss(w);
    b.t += STEP;
    b.x.ate += STEP;
    b.x.melt += STEP;
    stepAid(w, b);
    ACTS[b.act](w, b);
    stepPlanets(w, b);
    digest(w, b);
    draw(w, b);
    const small = b.act === "dizzy" || b.act === "carried" || b.act === "flying";
    // After the show he is thin again before the fight begins.
    const belly = w.state.phase !== "boss" && b.act === "woozy" ? 0 : b.x.fed;
    if (b.act !== "jailed") b.size += ((small ? SMALL : 1 + 0.12 * belly) - b.size) * Math.min(1, STEP * (small ? 9 : 6));
    b.solid = b.act === "woozy" || b.act === "dizzy" ? 1 : 0;
  },
  spots(w) {
    const b = boss(w);
    const a = active(w);
    some.length = 0;
    if (w.state.phase !== "boss") return some;
    if (AWAKE.has(b.act) && b.act !== "woozy") {
      bodySpot.x = b.pos[0];
      bodySpot.z = b.pos[2];
      bodySpot.r = R;
      bodySpot.sure = false;
      some.push(bodySpot);
    }
    if (!BUSY.has(b.act)) return some;
    planets(b).forEach((p, i) => {
      if (p.act !== "rest") return;
      const sure = p.kind === 0 && (p.shell === 1 || goes(b, p, headingOf(p.pos[0] - a.pos[0], p.pos[2] - a.pos[2]), more(b)));
      if (!sure && flatDist(p.pos, a.pos) > BESIDE) return;
      const s = planetSpots[i];
      s.x = p.pos[0];
      s.z = p.pos[2];
      s.r = 0.6;
      s.sure = sure;
      some.push(s);
    });
    return some;
  },
  bulks(w) {
    const b = boss(w);
    solid.length = 0;
    if (!AWAKE.has(b.act)) return solid;
    body.x = b.pos[0];
    body.z = b.pos[2];
    solid.push(body);
    return solid;
  },
  ball(w, x, z, tx, tz) {
    const b = boss(w);
    if (b.x.seen === w.kick.id) return null;
    if (BUSY.has(b.act)) {
      const p = planets(b).find((q) => q.act === "rest" && distToLine(q.pos[0], q.pos[2], x, z, tx, tz) < 0.55 + BALL.r);
      if (p) {
        b.x.seen = w.kick.id;
        say(w, { type: "ballBounce", pos: [tx, 0.6, tz] });
        // The way of the ball from his foot, so the last step to the planet does not turn it.
        const by = w.byId.get(w.kick.by);
        return launch(w, b, p, by ? headingOf(p.pos[0] - by.pos[0], p.pos[2] - by.pos[2]) : headingOf(tx - x, tz - z)) ? "hit" : "blocked";
      }
    }
    if (!AWAKE.has(b.act) || distToLine(b.pos[0], b.pos[2], x, z, tx, tz) > R + BALL.r) return null;
    b.x.seen = w.kick.id;
    if (EATS.has(b.act)) {
      tell(w, "ball");
      b.x.ate = 0;
      return "swallowed";
    }
    say(w, { type: "ballBlocked", pos: [tx, 0.45, tz], why: "wall" });
    tell(w, "pat");
    return "blocked";
  },
  bomb(w, x, z, r, aimed) {
    const b = boss(w);

    if (!BUSY.has(b.act)) return false;
    // The sprinkles push the planet, away from her who threw them.
    const i = aimed !== undefined && aimed < BOSS ? -2 - aimed : planets(b).findIndex((p) => p.act === "rest" && hyp(p.pos[0] - x, p.pos[2] - z) < r);
    const p = planets(b)[i];
    if (p?.act !== "rest") return false;
    const a = active(w).pos;
    return launch(w, b, p, headingOf(p.pos[0] - a[0], p.pos[2] - a[2]));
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
    if (b.act === "woozy" && w.state.phase === "boss") shown.push(trailPoint(b, b.x.stars));
    if (b.x.side >= 0 && planets(b)[b.x.side].act === "rest" && !b.x.teach) shown.push(planets(b)[b.x.side].pos);
    return shown;
  },
  /** In a lesson the partner goes behind the planet. */
  across(w) {
    const b = boss(w);
    const p = b.x.teach ? planets(b)[b.x.push] : undefined;
    return p?.act === "rest" ? place(b, p, 1.5) : null;
  },
  carried(w) {
    go(boss(w), "carried");
  },
  thrown(w) {
    go(boss(w), "flying");
  },
  plopped(w) {
    go(boss(w), "dizzy", 3 + w.tune.dizzyMore);
  },
  jailed(w) {
    const b = boss(w);
    const d = w.ground.door;
    b.x.belts = 0;
    b.pos[0] = d.x - d.nx * 2;
    b.pos[1] = 0;
    b.pos[2] = d.z - d.nz * 2;
    go(b, "jailed", 2.4);
    tell(w, "end");
  },
  hint(w) {
    const b = boss(w);
    if (b.act === "dizzy") return { hint: "grab", at: b.pos };
    if (b.act === "woozy" && w.state.phase === "boss") return { hint: "unwind", at: trailPoint(b, b.x.stars), first: true };
    if (!BUSY.has(b.act)) return null;
    b.x.side = b.x.teach ? b.x.push : wanted(w, b);
    if (b.x.side < 0) return null;
    const p = planets(b)[b.x.side];
    const a = active(w).pos;
    // He stands on the wrong side of it: the arrow leads him round it.
    if (!b.x.teach && !p.shell && flatDist(p.pos, a) < 6 && !goes(b, p, headingOf(p.pos[0] - a[0], p.pos[2] - a[2]), more(b))) return { hint: "behind", at: place(b, p) };
    return { hint: p.shell ? "moon" : "planet", at: p.pos };
  },
};
/** Only for tests and players. */
export const canGo = (b: Boss, i: number, a: V3) => goes(b, planets(b)[i], headingOf(planets(b)[i].pos[0] - a[0], planets(b)[i].pos[2] - a[2]), more(b));
