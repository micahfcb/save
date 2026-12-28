/**
 * The Block Boss: a tower of wooden blocks with his face on the top one. A ball only knocks on wood. But one block is always loose: it shines, wiggles and sticks out on ONE side.
 * Go to that side and kick it: it flies out on the other side, and he is one block lower. When only his head is left, kick that. If you are fast, you get the block out before he lets himself fall on you.
 *
 * ACTS (boss.act). `dur` is the full length of each of them.
 *   enter 1.3    the blocks fall down one on the other, the head last. The whole entrance after a loss
 *   SHOW, in the intro, `x.demo` 1: the partner stands at the loose block and kicks it out (`sink`), he is startled and pulls it back (`mend`)
 *   still        between two things
 *   hop          he hops toward the hero, `x.hop` seconds for each hop
 *   tip          he leans back and aims: a red strip before him (`dur` is the warning). He falls along `x.fall`, so far: `reach(b)`
 *   slam 0.35    he falls. The hit is at its end
 *   lie 0.7      flat on his face, all blocks in a row along `x.fall`
 *   up 0.6       he stands up again
 *   stand        out of breath. THE BEST TIME for the loose block, but any time will do while he stands
 *   twist 0.7    he turns a quarter, and the loose side with him. `x.yaw` is how his blocks are turned
 *   sink 0.8     a block has flown out, all above it come down
 *   bare 6       only the head is left. KICK IT
 *   hurt 0.9     the kick has hit
 *   mend 1.2     all blocks jump back into the tower: the next round, or nobody has kicked his head
 *   dizzy        he can be lifted. Then carried, flying, jailed
 *
 * ROUNDS (`stage`). 1: two blocks. 2: two, and he turns. 3: three, and each time a second block sticks out that is GLUED: it only goes boing.
 * PARTS  "block" x 3, from the ground up. `pos` its middle, `heading` the side on which it sticks out. Acts: in, loose, glued, boing 0.5 (the glued one was kicked), out 0.9 (it flies along `heading` + half a turn), away
 * X  from (at this height the block has just flown out), next (so many come back), yaw, turn (which way he twists), left (blocks in the tower), fall, hop, m0 id of the warning, demo, seen the last kick, waits, side (glide). vain, mash, shows, due, teach: ../aid.ts
 * EVENTS { type: "boss", what }: block (one lands on the tower), land, hop, warn, slam, laugh (a kick in vain), loose (a new one), out, boing, twist, bare, mend, hurt, full (he can be lifted), teach, end
 */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { aidX, beginLesson, gotOn, hammers, stagger, stepAid, teacherOf, waitsForHim, wantsLesson } from "../aid.ts";
import { bossPrey } from "../attack.ts";
import { canKick, kick } from "../ball.ts";
import { hitHero } from "../caught.ts";
import { covers, endWarning, findWarning, warnLine } from "../danger.ts";
import { isFree, pushOut } from "../ground.ts";
import { clamp, dirX, dirZ, distToLine, headingOf, hyp, turnTo, wrap } from "../math.ts";
import { BALL } from "../tuning.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, partnerOf, say, units, type World } from "../world.ts";
import { makeBulk, makeSpot, type BossRules, type Bulk, type Spot } from "./boss.ts";
import { glide, keepOpen } from "./move.ts";

/** Half a block, its height, and the height of the head. */
export const BLOCK = { half: 0.8, high: 0.95, head: 1.35, /** So far a loose one sticks out. */ out: 0.42 };
/** Whoever stands within this angle of the loose side pushes the block through. */
export const CONE = 0.9;
const R = 1.1, SMALL = 0.62, /** So far before the loose side is the best place for the hero. */ PLACE = 3.1;
const TIME = { enter: 1.3, still: 0.5, slam: 0.35, lie: 0.7, up: 0.6, twist: 0.7, sink: 0.8, bare: 6, hurt: 0.9, mend: 1.2, boing: 0.5, out: 0.9 };
const TIP = 1.7;
/** For each round: blocks, seconds of rest, seconds until he turns (0 never), is a second one glued in. */
const ROUND = [{ blocks: 2, stand: 6.5, turns: 0, glued: false }, { blocks: 2, stand: 7.5, turns: 3.4, glued: false }, { blocks: 3, stand: 7, turns: 0, glued: true }];
const HOP = { long: 0.45, least: 3, most: 13, speed: 3.6 };

const boss = (w: World) => w.state.boss!;
const roundOf = (b: Boss) => ROUND[clamp(b.stage, 1, 3) - 1];
const LIMP = new Set(["dizzy", "carried", "flying", "jailed"]);
/** He stands upright, so the loose block can be kicked out. */
const STANDS = new Set(["still", "hop", "tip", "stand"]);
const idOf = (i: number) => -2 - i;
/** How long he is when he lies there. */
export const reach = (b: Boss) => b.x.left * BLOCK.high + BLOCK.head + 0.9;
const loose = (b: Boss) => b.parts!.findIndex((p) => p.act === "loose");
/** Is somebody at (x, z) on the side of this block? */
// The gold mark asks for a close kick. A stray shot from across the mat only knocks on wood.
const BLOCK_REACH = 5.2;
const before = (b: Boss, i: number, x: number, z: number) =>
  hyp(x - b.pos[0], z - b.pos[2]) < BLOCK_REACH &&
  Math.abs(wrap(headingOf(x - b.pos[0], z - b.pos[2]) - b.parts![i].heading)) < CONE + (b.x.shows ? 0.15 : 0);

function go(b: Boss, act: string, dur = 0): void {
  b.act = act;
  b.t = 0;
  b.dur = dur;
}
function set(b: Boss, i: number, act: string, dur = 0): void {
  Object.assign(b.parts![i], { act, t: 0, dur });
}
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: boss(w).stage });
function lookAt(b: Boss, p: V3): void {
  if (hyp(p[0] - b.pos[0], p[2] - b.pos[2]) > 0.3) b.heading = turnTo(b.heading, headingOf(p[0] - b.pos[0], p[2] - b.pos[2]), 7 * STEP);
}
const spotBefore = (b: Boss, i: number, far: number): V3 => {
  const h = b.parts![i].heading;
  return [b.pos[0] + dirX(h) * far, 0, b.pos[2] + dirZ(h) * far];
};
/** Another block comes loose, on a side where the hero is not standing already, and where there is room for him. */
function loosen(w: World, b: Boss, announce = true): void {
  const blocks = b.parts!, a = active(w).pos, from = headingOf(a[0] - b.pos[0], a[2] - b.pos[2]);
  blocks.forEach((p) => { if (p.act !== "out" && p.act !== "away") p.act = "in"; });
  const sides = [0, 1, 2, 3].map((k) => {
    const h = b.x.yaw + (k * Math.PI) / 2, off = Math.abs(wrap(h - from)), free = isFree(w.ground, b.pos[0] + dirX(h) * PLACE, b.pos[2] + dirZ(h) * PLACE, 0.6);
    // The first one of all is beside him and not behind him.
    return { h, worth: (free ? 9 : 0) + (off < CONE + 0.3 ? -6 : 0) + (b.stage === 1 && off > 2.4 ? -2 : 0) + w.rnd() };
  }).sort((p, q) => q.worth - p.worth);
  if (b.x.demo) sides[0].h = b.x.yaw + Math.PI / 2;
  // The lowest one stays as long as it can: he looks best with his feet on wood.
  const i = b.x.left - 1 - (b.x.left > 2 && w.rnd() < 0.5 ? 1 : 0);
  if (i < 0) return;
  set(b, i, "loose");
  blocks[i].heading = sides[0].h;
  if (roundOf(b).glued && !b.x.demo && b.x.left > 1) {
    const k = i === 0 ? 1 : i - 1;
    set(b, k, "glued");
    blocks[k].heading = sides[1].h;
  }
  if (announce) tell(w, "loose", spotBefore(b, i, 1));
}
/** Where the blocks are now. The figure draws them there, and the sound comes from there. */
function placeBlocks(b: Boss): void {
  b.parts!.forEach((p, i) => {
    p.t += STEP;
    if (p.act === "boing" && p.t >= p.dur) Object.assign(p, { act: "glued", t: 0 });
    if (p.act === "out") {
      const k = Math.min(1, p.t / p.dur), h = p.heading + Math.PI, y = (b.x.from + 0.5) * BLOCK.high;
      p.pos[0] = b.pos[0] + dirX(h) * 6.5 * k;
      p.pos[2] = b.pos[2] + dirZ(h) * 6.5 * k;
      p.pos[1] = Math.max(BLOCK.high / 2, y + 3.2 * k * (1 - k) * 2 - y * k * k);
      if (k >= 1) Object.assign(p, { act: "away", t: 0 });
      return;
    }
    if (p.act === "away") return;
    p.pos[0] = b.pos[0];
    p.pos[1] = (i + 0.5) * BLOCK.high;
    p.pos[2] = b.pos[2];
  });
}
function build(b: Boss, many: number): void {
  b.x.left = many;
  b.parts!.forEach((p, i) => Object.assign(p, { act: i < many ? "in" : "away", t: 0 }));
}
function dropWarning(w: World, b: Boss): void {
  if (b.x.m0) endWarning(w, b.x.m0);
  b.x.m0 = 0;
}
/** The loose block flies out. */
function knock(w: World, b: Boss, i: number): void {
  dropWarning(w, b);
  // Blocks above it come down: what stands in the tower is always a row from the ground up.
  const p = b.parts![i], top = b.parts![b.x.left - 1];
  if (p !== top) [p.act, top.act, p.heading, top.heading] = ["in", "loose", top.heading, p.heading];
  const out = b.x.left - 1;
  b.x.from = i;
  set(b, out, "out", TIME.out);
  b.x.left--;
  if (!b.x.demo) gotOn(b);
  b.x.teach = 0;
  tell(w, "out", spotBefore(b, out, 1));
  go(b, "sink", TIME.sink);
}
function hit(w: World, b: Boss): void {
  gotOn(b);
  b.x.waits = 0;
  say(w, { type: "ballHit", unit: BOSS, pos: at(b.pos), row: 0 });
  go(b, "hurt", TIME.hurt);
  tell(w, "hurt");
}
function next(w: World, b: Boss): void {
  if (waitsForHim(w, b)) {
    go(b, "still", TIME.still);
    return;
  }
  if (wantsLesson(w, b)) {
    beginLesson(b);
    tell(w, "teach");
    go(b, "stand", 9);
    return;
  }
  go(b, "hop", HOP.long * HOP.least);
}
/** The partner stands at the loose side and kicks it out: in the show and in a lesson. */
function mate(w: World, b: Boss): void {
  const i = loose(b), u = b.x.demo ? partnerOf(w) : teacherOf(w);
  if (i < 0 || !u || b.t < 0.7) return;
  const to = spotBefore(b, i, PLACE);
  if (flatDist(u.pos, to) > 1.1) return;
  if (canKick(u) && w.state.ball.state === "ready" && !b.x.demo) {
    w.shot.heading = headingOf(b.pos[0] - u.pos[0], b.pos[2] - u.pos[2]);
    kick(w, u);
    return;
  }
  // Whoever has no ball gives it a push.
  if (b.x.demo || b.t > 5) knock(w, b, i);
}

const ACTS: Record<string, (w: World, b: Boss) => void> = {
  enter(w, b) {
    lookAt(b, active(w).pos);
    if (w.state.brief) return;
    for (let i = 0; i <= b.x.left; i++) {
      const when = 0.35 + i * 0.25;
      if (b.t >= when && b.t - STEP < when) tell(w, i < b.x.left ? "block" : "land");
    }
    if (b.t < b.dur) return;
    b.x.demo = 1;
    loosen(w, b);
    go(b, "stand", 9);
  },
  still(w, b) {
    lookAt(b, active(w).pos);
    if (b.t < b.dur || w.state.phase !== "boss") return;
    if (loose(b) < 0) loosen(w, b);
    next(w, b);
  },
  hop(w, b) {
    const p = bossPrey(w).pos, k = (b.t % HOP.long) / HOP.long, long = reach(b);
    lookAt(b, p);
    // He moves only while he is in the air.
    if (k > 0.25 && k < 0.85) glide(w, b, p[0], p[2], HOP.speed * 1.6, Math.min(3.6, long - 0.3), R);
    if (Math.floor(b.t / HOP.long) !== Math.floor((b.t - STEP) / HOP.long)) tell(w, "hop");
    if (b.t < b.dur) return;
    // Hop closer before warning a hero on the far side of the mat.
    if (flatDist(p, b.pos) > long && b.dur < HOP.long * HOP.most) {
      b.dur += HOP.long;
      return;
    }
    b.x.fall = headingOf(p[0] - b.pos[0], p[2] - b.pos[2]);
    const warn = Math.max(1.4, TIP * (w.tune.bossWarn / 1.6));
    b.x.m0 = warnLine(w, b.pos, b.pos[0] + dirX(b.x.fall) * long, b.pos[2] + dirZ(b.x.fall) * long, 2.1, warn).id;
    go(b, "tip", warn);
    tell(w, "warn");
  },
  tip(w, b) {
    b.heading = turnTo(b.heading, b.x.fall, 7 * STEP);
    const d = findWarning(w, b.x.m0);
    if (d && d.t < d.dur) return;
    go(b, "slam", TIME.slam);
    if (!d) return;
    for (const u of units(w)) if (u.side === "hero" && covers(d, u.pos[0], u.pos[2])) hitHero(w, u, "slam");
    dropWarning(w, b);
  },
  slam(w, b) {
    if (b.t < b.dur) return;
    tell(w, "slam", [b.pos[0] + dirX(b.x.fall) * 2, 0, b.pos[2] + dirZ(b.x.fall) * 2]);
    go(b, "lie", TIME.lie);
  },
  lie(_w, b) {
    if (b.t >= b.dur) go(b, "up", TIME.up);
  },
  up(_w, b) {
    if (b.t < b.dur) return;
    b.x.twists = 1;
    go(b, "stand", roundOf(b).stand);
  },
  stand(w, b) {
    lookAt(b, b.x.demo || b.x.teach ? (partnerOf(w) ?? active(w)).pos : active(w).pos);
    if (b.x.demo || b.x.teach) mate(w, b);
    if (b.act !== "stand") return;
    // Whoever holds a bad guy just now gets some more time.
    if (w.state.grabs === "toss" && b.x.waits < 6) {
      b.x.waits += STEP;
      b.t -= STEP;
    }
    const { turns } = roundOf(b);
    if (turns && b.x.twists && !b.x.demo && !b.x.teach && b.t >= turns) {
      b.x.twists = 0;
      twist(w, b, w.rnd() < 0.5 ? 1 : -1);
      return;
    }
    if (b.t < b.dur) return;
    b.x.teach = 0;
    go(b, "still", b.x.demo ? 9 : 0.2);
  },
  twist(_w, b) {
    const step = ((Math.PI / 2) * b.x.turn * STEP) / b.dur;
    b.x.yaw += step;
    for (const p of b.parts!) if (p.act !== "out") p.heading += step;
    if (b.t >= b.dur) go(b, "stand", roundOf(b).stand - 2);
  },
  sink(w, b) {
    if (b.t < b.dur) return;
    if (b.x.demo) {
      b.x.next = ROUND[0].blocks;
      go(b, "mend", TIME.mend);
      tell(w, "mend");
      return;
    }
    if (b.x.left > 0) {
      loosen(w, b);
      go(b, "still", w.tune.bossRest * 0.35);
      return;
    }
    go(b, "bare", TIME.bare + w.tune.dizzyMore + (b.x.shows ? 3 : 0));
    tell(w, "bare");
  },
  bare(w, b) {
    if (w.state.grabs === "toss" && b.x.waits < 6) {
      b.x.waits += STEP;
      b.t -= STEP;
    }
    if (b.t < b.dur) return;
    b.x.waits = 0;
    go(b, "mend", TIME.mend);
    // Only one comes back, so that nobody has to begin again.
    b.x.next = 1;
    tell(w, "mend");
  },
  hurt(w, b) {
    if (b.t < b.dur) return;
    if (b.stage < 3) {
      b.stage++;
      b.x.next = roundOf(b).blocks;
      go(b, "mend", TIME.mend);
      tell(w, "mend");
      return;
    }
    go(b, "dizzy", 7 + (b.x.shows ? 3 : 0) + w.tune.dizzyMore);
    say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
    tell(w, "full");
  },
  mend(w, b) {
    lookAt(b, active(w).pos);
    if (b.t < b.dur) return;
    build(b, b.x.next);
    if (!b.x.demo) loosen(w, b);
    go(b, "still", b.x.demo ? 9 : TIME.still);
  },
  dizzy(w, b) {
    stagger(w, b, 1.6, R);
    if (b.t < b.dur) return;
    b.x.next = 1;
    go(b, "mend", TIME.mend);
    tell(w, "mend");
  },
  carried(_w, b) {
    b.size += (SMALL - b.size) * Math.min(1, STEP * 14);
  },
  flying() {},
  jailed(w, b) {
    if (b.t >= b.dur && w.state.phase !== "won") win(w);
  },
};
function twist(w: World, b: Boss, way: number): void {
  b.x.turn = way;
  go(b, "twist", TIME.twist);
  tell(w, "twist");
}
/** A ball knocks on wood. Whoever only hammers never finds the right side: he turns away from him. */
function vain(w: World, b: Boss): void {
  tell(w, "laugh");
  const i = loose(b), a = active(w).pos;
  if (b.act !== "stand" || !hammers(b) || i < 0) return;
  twist(w, b, wrap(b.parts![i].heading - headingOf(a[0] - b.pos[0], a[2] - b.pos[2])) > 0 ? 1 : -1);
}

const bodySpot = makeSpot(BOSS), blockSpots = [0, 1, 2].map((i) => makeSpot(idOf(i))), some: Spot[] = [], place: V3 = [0, 0, 0];
const round = makeBulk(0, R), flat: Bulk = makeBulk(1, 1), solid: Bulk[] = [];

export const tower: BossRules = {
  intro: 6,
  progress: ["out"],
  create(w, stage) {
    const p = w.spec.bossStart, a = active(w), left = ROUND[clamp(stage, 1, 3) - 1].blocks;
    const b: Boss = {
      id: "tower", pos: [p[0], 0, p[2]], vel: [0, 0, 0], heading: headingOf(a.pos[0] - p[0], a.pos[2] - p[2]), stage, act: "enter", t: 0, dur: TIME.enter, size: 1, solid: 0,
      x: { yaw: 0, turn: 1, left, next: left, from: 0, fall: 0, twists: 0, hop: HOP.long, m0: 0, demo: 0, seen: 0, waits: 0, side: 1, ...aidX() },
      parts: [0, 1, 2].map((i) => ({ id: "block", pos: [p[0], (i + 0.5) * BLOCK.high, p[2]], heading: 0, act: i < left ? "in" : "away", t: 0, dur: 0 })),
    };
    return b;
  },
  begin(w) {
    const b = boss(w);
    b.x.demo = 0;
    build(b, roundOf(b).blocks);
    loosen(w, b, false);
    b.x.twists = 1;
    // The first look at him is calm.
    go(b, "stand", 4);
  },
  step(w) {
    const b = boss(w);
    b.t += STEP;
    b.vel[0] = b.vel[2] = 0;
    stepAid(w, b);
    const x = b.pos[0], z = b.pos[2];
    ACTS[b.act](w, b);
    if (b.act !== "carried" && b.act !== "flying" && b.act !== "jailed") {
      b.size = 1;
      if (w.state.phase !== "bossIntro") keepOpen(w, b.pos);
      pushOut(w.ground, b.pos, R * 0.9);
      b.vel[0] = (b.pos[0] - x) / STEP;
      b.vel[2] = (b.pos[2] - z) / STEP;
    }
    placeBlocks(b);
    b.solid = b.act === "bare" || b.act === "dizzy" ? 1 : 0;
  },
  spots(w) {
    const b = boss(w), a = active(w).pos, i = loose(b);
    some.length = 0;
    if (b.x.demo || LIMP.has(b.act) || b.act === "enter" || b.act === "hurt" || b.act === "mend") return some;
    b.parts!.forEach((p, k) => {
      if ((p.act !== "loose" && p.act !== "glued") || !STANDS.has(b.act) || !before(b, k, a[0], a[2])) return;
      const h = p.heading, far = BLOCK.half + 0.1;
      some.push(Object.assign(blockSpots[k], { x: b.pos[0] + dirX(h) * far, z: b.pos[2] + dirZ(h) * far, vx: b.vel[0], vz: b.vel[2], r: 0.7, sure: k === i }));
    });
    // From the wrong side the ball only knocks on wood.
    if (!some.length) some.push(Object.assign(bodySpot, { x: b.pos[0], z: b.pos[2], vx: b.vel[0], vz: b.vel[2], r: R, sure: b.act === "bare" }));
    return some;
  },
  bulks(w) {
    const b = boss(w);
    solid.length = 0;
    if (LIMP.has(b.act) || b.act === "enter") return solid;
    if (b.act === "lie") {
      const long = reach(b) - 0.7;
      solid.push(Object.assign(flat, { x: b.pos[0] + (dirX(b.x.fall) * long) / 2, z: b.pos[2] + (dirZ(b.x.fall) * long) / 2, heading: b.x.fall + Math.PI / 2, half: long / 2, front: 0.85, back: 0.85 }));
      return solid;
    }
    solid.push(Object.assign(round, { x: b.pos[0], z: b.pos[2] }));
    return solid;
  },
  ball(w, x, z, tx, tz) {
    const b = boss(w);
    if (LIMP.has(b.act) || b.act === "hurt" || b.act === "enter" || b.x.demo || b.x.seen === w.kick.id || distToLine(b.pos[0], b.pos[2], x, z, tx, tz) > R + BALL.r) return null;
    b.x.seen = w.kick.id;
    if (b.act === "bare") {
      hit(w, b);
      return "hit";
    }
    // From where the ball was kicked, not where it is now: in the last step it is already at the wood.
    const from = w.byId.get(w.kick.by)?.pos ?? [x, 0, z];
    if (STANDS.has(b.act)) for (const act of ["loose", "glued"]) {
      const i = b.parts!.findIndex((p) => p.act === act);
      if (i < 0 || !before(b, i, from[0], from[2])) continue;
      if (act === "loose") {
        say(w, { type: "ballHit", unit: BOSS, pos: at(b.pos), row: 0 });
        knock(w, b, i);
        return "hit";
      }
      set(b, i, "boing", TIME.boing);
      tell(w, "boing", spotBefore(b, i, 1));
    }
    say(w, { type: "ballBlocked", pos: [tx, 0.6, tz], why: "wall" });
    vain(w, b);
    return "blocked";
  },
  bomb(w, x, z, r) {
    const b = boss(w), i = loose(b), a = active(w).pos;
    if (b.x.demo || hyp(b.pos[0] - x, b.pos[2] - z) > r + R) return false;
    if (b.act === "bare") {
      hit(w, b);
      return true;
    }
    if (!STANDS.has(b.act)) return false;
    if (i < 0 || !before(b, i, a[0], a[2])) {
      vain(w, b);
      return false;
    }
    knock(w, b, i);
    return true;
  },
  grab(x, z, reachOf, w) {
    const b = boss(w);
    return b.act === "dizzy" && hyp(b.pos[0] - x, b.pos[2] - z) < reachOf ? BOSS : null;
  },
  posOf: (w) => boss(w).pos,
  turn(w, _id, heading) {
    boss(w).heading = heading;
  },
  /** In the show and in a lesson the partner stands at the loose side. */
  across(w) {
    const b = boss(w), i = loose(b);
    if (i < 0 || (!b.x.teach && !b.x.demo)) return null;
    return Object.assign(place, spotBefore(b, i, PLACE));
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
    const b = boss(w), i = loose(b), a = active(w).pos;
    if (b.act === "dizzy") return { hint: "grab", at: b.pos };
    if (b.x.demo || LIMP.has(b.act)) return null;
    if (b.act === "bare") return { hint: "head", at: b.pos, first: true };
    if (i < 0 || !STANDS.has(b.act)) return null;
    // The sign names the loose one, never the glued one.
    return before(b, i, a[0], a[2]) ? { hint: "loose", at: spotBefore(b, i, 0.9), first: b.act !== "tip" } : { hint: "side", at: spotBefore(b, i, PLACE) };
  },
};
