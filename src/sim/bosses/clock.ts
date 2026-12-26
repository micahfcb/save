/**
 * Tick Tock: a fat alarm clock with a moustache of clock hands and a great key in his back. Red light, green light.
 * While he naps, everybody may run. When he stirs, it is time to stop, and when he rings and stares, whoever moves is blown far away (that does not hurt).
 * The key in his back has to be pulled out: three tugs, and each of the first two wakes him. Then his spring has run down, he hangs there, and a kick sends him rolling. After the third time he is small and can be lifted.
 *
 * SIZE. About 3.4 m high with his feet, `pos` is his middle on the ground, he looks along `heading`. `size` 1, and 0.5 while he is dizzy and carried.
 *
 * ACTS (boss.act). `dur` is the full length of each of them, 0 when it is open-ended.
 *   enter 1.0    he drops down from above (intro). After a loss only this
 *   show 4.5     SHOW, in the intro: he naps, rings (1.2) and stares, turns his back, and the key pops out (3.0). Then he winds himself up again. `x.eyes` and parts[0] tell what happens
 *   nap 3.9      eyes shut, he snores. Run! From the second nap on he snores out a cog, on a line on the ground
 *   stir 1.6     one eyelid twitches, the ticking gets fast. Still time to stop
 *   ring 2.4     both eyes wide open, the bells ring, he stares: STAND STILL. `x.caught` 1: he has seen somebody move, and he roars
 *   peek 1.5     from stage 2 on, between two naps: only one eye opens and no bell rings. STAND STILL too
 *   woozy 7.5    the key is out, the spring has run down. KICK HERE
 *   pop 1.5      he rolls to his next place and winds himself up
 *   wake 0.8     nobody kicked. He finds his key again, and one tug is enough now
 *   dizzy        small, he can be lifted. Then carried, flying, jailed
 *
 * STAGES. 1: naps and rings. 2: shorter naps, and he peeks. 3: he stands in the middle of the great cog in the floor, and it turns: it carries along whoever stands still (that is no moving).
 *
 * PARTS. parts[0] "key": `pos` is where it sticks in his back. act "in", and "out" while it lies behind him. `t` seconds since the last tug.
 *   parts[1] "cog": act "none", or "roll" 0.9 when it rolls along its line.
 *
 * X
 *   eyes     0 shut, 0.5 one eye, 1 both: how far he sees now. Red light from 0.5 on
 *   tugs     0 to 3: how far the key is out
 *   caught   1 while he roars at somebody who has moved
 *   blow     seconds that the played hero still flies back, else 0
 *   ring     the angle of the great cog in the floor, and `spin` how fast it turns, radians per second
 *   px, pz   where he looks
 *   m0       id of the warning, or 0
 *   (own memory of the rules: naps, moved, landed, quiet, calm, dx, dz, seen, waits, left, and those of aid.ts)
 *
 * EVENTS { type: "boss", what }
 *   rise, still (the red light begins), peek, caught (somebody moved, `pos` is he), nap (the green light begins), calm (only for the display: the words of the red light end now), stir, snore (a line comes), cog (it rolls), tug (`pos` the key), full (the key is out),
 *   woozy, pat (a ball in vain), pop, wake, teach, end.
 */
import { HOVER, STEP, type Boss, type V3 } from "../../contract.ts";
import { aidX, beginLesson, gotOn, hammers, stagger, stepAid, teacherOf, wantsLesson } from "../aid.ts";
import { bossPrey } from "../attack.ts";
import { hitHero } from "../caught.ts";
import { covers, endWarning, findWarning, warnLine } from "../danger.ts";
import { pushOut } from "../ground.ts";
import { clamp, dirX, dirZ, distToLine, headingOf, hyp, turnTo, wrap } from "../math.ts";
import { BALL, HERO } from "../tuning.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, say, units, type World } from "../world.ts";
import { makeBulk, makeSpot, type BossRules, type Bulk, type Spot } from "./boss.ts";

export const NEED = 3;
const R = 1.6, KEY = -2;
const TIME = { enter: 1, show: 4.5, stir: 1.6, ring: 2.4, peek: 1.5, woozy: 7.5, pop: 1.5, wake: 0.8, dizzy: 8, roll: 0.9 };
const NAP = [3.9, 3.3, 3.5];
/** Red light: so long everybody still has to stop, and so fast he may still be, in meters per second. */
const RED = { grace: 0.45, speed: 1.6, /** Seconds after he has landed. */ again: 0.9 };
/** Whoever has moved flies so far away from him, so fast, at most so long. */
const BLOW = { far: 11.5, speed: 15, most: 1.1, up: 1.3 };
/** Where the key sticks, how far behind him one has to stand, and how near. */
const BACK = { out: 1.75, stand: 2.7, reach: 3, wide: 1.25 };
const COG = { w: 2.3, from: 1.5, more: 3, most: 17, after: 0.35 };
/** The great cog in the floor. */
export const PLATE = { x: 0, z: -1, r: 7.6, spin: 0.42 };
const PLACES: [number, number][] = [[0, -4], [-5.6, 1.4], [PLATE.x, PLATE.z]];
const SMALL = 0.5;

const boss = (w: World) => w.state.boss!;
const RED_ACTS = new Set(["ring", "peek"]);
const FIGHT = new Set(["nap", "stir", "ring", "peek"]);
const AWAKE = new Set([...FIGHT, "woozy", "wake"]);
/** Nobody may move now. */
export const isRed = (b: Boss) => RED_ACTS.has(b.act);
/** It is wise to stop now. */
export const soonRed = (b: Boss) => b.act === "stir" && b.dur - b.t < 0.9;

function go(it: { act: string; t: number; dur: number }, act: string, dur = 0): void {
  it.act = act;
  it.t = 0;
  it.dur = dur;
}
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: boss(w).stage });
const now = (b: Boss, t: number) => b.t >= t && b.t - STEP < t;
function look(b: Boss, p: V3, rate: number): void {
  b.x.px = p[0];
  b.x.pz = p[2];
  if (flatDist(p, b.pos) > 0.3) b.heading = turnTo(b.heading, headingOf(p[0] - b.pos[0], p[2] - b.pos[2]), rate * STEP);
}
function drop(w: World, b: Boss): void {
  if (b.x.m0) endWarning(w, b.x.m0);
  b.x.m0 = 0;
}
/** The key sticks out of his back, and moves out with each tug. */
function placeKey(b: Boss): void {
  const k = b.parts![0];
  // Once it is out it stays where it fell.
  if (k.act === "out" && k.t > 0) return;
  const d = (BACK.out + 0.16 * b.x.tugs) * (k.act === "out" ? 1.5 : 1);
  k.pos[0] = b.pos[0] - dirX(b.heading) * d;
  k.pos[1] = k.act === "out" ? 0.2 : 1.7;
  k.pos[2] = b.pos[2] - dirZ(b.heading) * d;
  k.heading = b.heading;
}
const stand: V3 = [0, 0, 0];
/** Where to stand to pull the key. */
function behind(b: Boss): V3 {
  stand[0] = b.pos[0] - dirX(b.heading) * BACK.stand;
  stand[2] = b.pos[2] - dirZ(b.heading) * BACK.stand;
  return stand;
}
/** Behind him, and near enough to pull. */
export function canTug(b: Boss, x: number, z: number, reach = BACK.reach): boolean {
  if (b.act !== "nap") return false;
  const d = hyp(x - b.pos[0], z - b.pos[2]);
  if (d > BACK.out + Math.min(reach, BACK.reach)) return false;
  return Math.abs(wrap(headingOf(x - b.pos[0], z - b.pos[2]) - b.heading)) > Math.PI - BACK.wide;
}

// --- The lights
function nap(w: World, b: Boss, dur = NAP[b.stage - 1]): void {
  drop(w, b);
  b.x.naps++;
  b.x.caught = b.x.moved = 0;
  // Whoever has needed help gets longer naps.
  go(b, "nap", dur + 0.7 * Math.min(2, b.x.shows) + 0.8 * w.tune.bossWarn - 1.28);
  if (w.state.phaseT > 0) tell(w, "nap");
  // The words "stand still" rest for 8 s after they have ended (ui/hud/lines.ts). Told more often, they would never come back.
  if (w.state.time - b.x.calm < 8) return;
  b.x.calm = w.state.time;
  if (w.state.phaseT > 0) tell(w, "calm");
}
function red(w: World, b: Boss, act: "ring" | "peek"): void {
  go(b, act, TIME[act]);
  b.x.caught = b.x.moved = 0;
  tell(w, act === "ring" ? "still" : "peek");
}
/** Everybody but the played hero plays along by himself: they stand like statues. */
function freeze(w: World): void {
  for (const u of units(w)) {
    if (u.side !== "hero" || u.id === w.state.active || u.act === "squashed") continue;
    u.pos[0] = u.mind.px;
    u.pos[2] = u.mind.pz;
    u.mind.vx = u.mind.vz = 0;
    if (u.act === "move") u.act = "idle";
  }
}
const inFront = (b: Boss, x: number, z: number) => (x - b.pos[0]) * Math.sin(b.heading) - (z - b.pos[2]) * Math.cos(b.heading) > 0.5;
/** So many meters beside him as the hero sees him: an arrow there does not cover his eyes, and it leads round him to the key. Right of him, where the sign has room, but left when the hero is already there. */
function besides(b: Boss, x: number, z: number, far: number): V3 {
  const dx = b.pos[0] - x, dz = b.pos[2] - z, d = hyp(dx, dz) || 1, ahead = Math.sin(b.heading) * -dx - Math.cos(b.heading) * -dz, lies = Math.sin(b.heading) * -dz + Math.cos(b.heading) * -dx, way = ahead > 0 && lies > 0.5 * d ? 1 : -1;
  // `lies` > 0: the hero stands on his right hand, which is left in the picture.
  return [b.pos[0] + (dz / d) * far * way, 0, b.pos[2] - (dx / d) * far * way];
}
const runs = (w: World) => active(w).act !== "squashed" && (hyp(active(w).mind.vx, active(w).mind.vz) > RED.speed || w.dart.left > 0);
/** Has the played hero moved? Short trembling does not count. Whoever has been blown away and runs on is blown away again. */
function watch(w: World, b: Boss): void {
  const a = active(w);
  if (b.x.blow > 0) b.x.landed = 0;
  else b.x.landed += STEP;
  const moves = runs(w);
  b.x.quiet = moves || b.x.blow > 0 ? 0 : b.x.quiet + STEP;
  if (b.x.caught ? b.x.landed < RED.again : b.t < RED.grace) return;
  b.x.moved = moves ? b.x.moved + STEP : Math.max(0, b.x.moved - STEP);
  if (b.x.moved < 0.12) return;
  b.x.caught = 1;
  b.x.moved = b.x.quiet = 0;
  const d = flatDist(a.pos, b.pos) || 1;
  b.x.dx = (a.pos[0] - b.pos[0]) / d;
  b.x.dz = (a.pos[2] - b.pos[2]) / d;
  b.x.blow = clamp((BLOW.far - d) / BLOW.speed, 0.35, BLOW.most);
  b.x.left = b.x.blow;
  w.dart.left = 0;
  b.dur = Math.max(b.dur, b.t + b.x.blow + 0.5);
  tell(w, "caught", a.pos);
}
/** He tumbles through the air, away from him, and lands on his feet. */
function fly(w: World, b: Boss): void {
  if (b.x.blow <= 0) return;
  const a = active(w);
  b.x.blow = Math.max(0, b.x.blow - STEP);
  const k = 1 - b.x.blow / b.x.left;
  a.mind.vx = a.mind.vz = 0;
  a.pos[0] = a.mind.px + b.x.dx * BLOW.speed * STEP;
  a.pos[2] = a.mind.pz + b.x.dz * BLOW.speed * STEP;
  a.pos[1] = HOVER + BLOW.up * Math.sin(k * Math.PI);
  a.heading += 13 * STEP;
  pushOut(w.ground, a.pos, HERO.r);
  if (b.x.blow <= 0) a.heading = headingOf(-b.x.dx, -b.x.dz);
}
/** Everybody on the great cog is carried along. */
function turnPlate(w: World, b: Boss): void {
  const want = b.stage === 3 && w.state.phase === "boss" && (FIGHT.has(b.act) || b.act === "wake") ? PLATE.spin : 0;
  b.x.spin += clamp(want - b.x.spin, -STEP * 0.6, STEP * 0.4);
  if (b.x.spin === 0) return;
  const turn = b.x.spin * STEP;
  b.x.ring += turn;
  const c = Math.cos(turn), s = Math.sin(turn);
  for (const u of units(w)) {
    if (u.act === "carried" || u.act === "flying" || u.role === "cheerer") continue;
    const x = u.pos[0] - PLATE.x, z = u.pos[2] - PLATE.z;
    if (hyp(x, z) > PLATE.r) continue;
    u.pos[0] = PLATE.x + x * c - z * s;
    u.pos[2] = PLATE.z + x * s + z * c;
    u.heading += turn;
    pushOut(w.ground, u.pos, HERO.r);
  }
}

// --- The cog that he snores out
function snore(w: World, b: Boss): void {
  const p = bossPrey(w).pos;
  const h = headingOf(p[0] - b.pos[0], p[2] - b.pos[2]);
  // Whoever is behind him is safe from his snoring.
  if (Math.abs(wrap(h - b.heading)) > 1.9) return;
  const far = clamp(flatDist(p, b.pos) + COG.more, 8, COG.most);
  const from: V3 = [b.pos[0] + dirX(h) * COG.from, 0, b.pos[2] + dirZ(h) * COG.from];
  b.x.m0 = warnLine(w, from, b.pos[0] + dirX(h) * far, b.pos[2] + dirZ(h) * far, COG.w, w.tune.bossWarn).id;
  tell(w, "snore");
}
function stepCog(w: World, b: Boss): void {
  const c = b.parts![1];
  c.t += STEP;
  const d = findWarning(w, b.x.m0);
  if (d?.shape.kind === "line" && d.t >= d.dur) {
    for (const u of units(w)) if (u.side === "hero" && covers(d, u.pos[0], u.pos[2])) hitHero(w, u, "cog");
    c.pos[0] = d.pos[0];
    c.pos[2] = d.pos[2];
    c.heading = headingOf(d.shape.to[0] - d.pos[0], d.shape.to[2] - d.pos[2]);
    b.x.far = flatDist(d.shape.to, d.pos);
    go(c, "roll", TIME.roll);
    drop(w, b);
    tell(w, "cog", c.pos);
  }
  if (c.act !== "roll") return;
  c.pos[0] += (dirX(c.heading) * b.x.far * STEP) / c.dur;
  c.pos[2] += (dirZ(c.heading) * b.x.far * STEP) / c.dur;
  if (c.t >= c.dur) go(c, "none");
}

// --- What he does
/** One tug. With the last one the key is out. */
function tug(w: World, b: Boss): void {
  const k = b.parts![0];
  b.x.tugs++;
  k.t = 0;
  b.x.vain = Math.max(0, b.x.vain - 12);
  tell(w, "tug", k.pos);
  drop(w, b);
  // That tickles: he stirs at once, and whoever stands behind him has to become a statue.
  if (b.x.tugs < NEED) {
    go(b, "stir", TIME.stir);
    tell(w, "stir");
    return;
  }
  go(k, "out");
  gotOn(b);
  tell(w, "full");
  b.x.waits = 0;
  if (b.stage < 3) go(b, "woozy", TIME.woozy + w.tune.dizzyMore);
  else {
    go(b, "dizzy", TIME.dizzy + w.tune.dizzyMore);
    say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
  }
  tell(w, "woozy");
}
/** In a lesson the partner runs with the child, stands still with him, and pulls. */
function teach(w: World, b: Boss): void {
  const u = teacherOf(w);
  if (!u) {
    b.x.teach = 0;
    return;
  }
  const k = b.parts![0];
  if (!canTug(b, u.pos[0], u.pos[2]) || flatDist(u.pos, behind(b)) > 0.9) return;
  u.heading = b.heading;
  tug(w, b);
}
const ACTS: Record<string, (w: World, b: Boss) => void> = {
  enter(w, b) {
    look(b, active(w).pos, 9);
    if (b.t >= b.dur && !w.state.brief) go(b, "show", TIME.show);
  },
  show(w, b) {
    const k = b.parts![0];
    const a = active(w).pos;
    if (now(b, 0.05)) tell(w, "nap");
    if (now(b, 0.9)) tell(w, "still");
    // He turns his back to the camera, so that all see the key.
    if (b.t > 2.1 && b.t < 3.9) b.heading = turnTo(b.heading, headingOf(b.pos[0] - a[0], b.pos[2] - a[2]) + 0.5, 6 * STEP);
    else look(b, a, 8);
    for (let i = 0; i < NEED; i++) {
      if (!now(b, 2.6 + i * 0.3)) continue;
      b.x.tugs = i + 1;
      k.t = 0;
      tell(w, "tug", k.pos);
      if (i === NEED - 1) {
        go(k, "out");
        tell(w, "full");
      }
    }
    if (now(b, 3.9)) {
      go(k, "in");
      b.x.tugs = 0;
      tell(w, "wake");
    }
  },
  nap(w, b) {
    if (b.x.teach) teach(w, b);
    else if (b.t < 0.1 && wantsLesson(w, b)) {
      beginLesson(b);
      b.dur += 1;
      tell(w, "teach");
    }
    if (b.act !== "nap") return;
    if (b.x.naps > 1 && !b.x.teach && now(b, COG.after) && b.x.naps % 2 === 0) snore(w, b);
    if (b.t < b.dur || b.x.m0) return;
    go(b, "stir", TIME.stir);
    tell(w, "stir");
  },
  stir(w, b) {
    if (b.t < b.dur) return;
    // From stage 2 on he only peeks every second time.
    red(w, b, b.stage > 1 && b.x.naps % 2 === 0 ? "peek" : "ring");
  },
  ring(w, b) {
    freeze(w);
    watch(w, b);
    // He turns to whom he has seen, so the key is on the other side again.
    if (b.x.caught) look(b, active(w).pos, 7);
    else {
      b.x.px = active(w).pos[0];
      b.x.pz = active(w).pos[2];
    }
    // While somebody still runs he goes on staring.
    if (b.t >= b.dur && (!b.x.caught || b.x.quiet > 0.3)) nap(w, b);
  },
  peek(w, b) {
    ACTS.ring(w, b);
  },
  woozy(w, b) {
    if (w.state.phase === "boss") stagger(w, b, 1.4, R);
    // He sways round to the hero, so that everybody sees his dizzy face.
    if (b.t < 1.5) look(b, active(w).pos, 3.4);
    if (w.state.grabs === "toss" && b.x.waits < 6) {
      b.x.waits += STEP;
      b.t -= STEP;
    }
    if (b.t >= b.dur) wake(w, b);
  },
  wake(w, b) {
    look(b, active(w).pos, 5);
    if (b.t >= b.dur) nap(w, b);
  },
  pop(w, b) {
    const [x, z] = PLACES[b.stage - 1];
    const left = Math.max(STEP, b.dur * 0.7 - b.t);
    const k = Math.min(1, STEP / left);
    b.pos[0] += (x - b.pos[0]) * k;
    b.pos[2] += (z - b.pos[2]) * k;
    look(b, active(w).pos, 6);
    if (now(b, b.dur * 0.75)) {
      go(b.parts![0], "in");
      b.x.tugs = 0;
    }
    if (b.t < b.dur) return;
    b.x.naps = 0;
    nap(w, b, NAP[b.stage - 1] + 0.6);
  },
  dizzy(w, b) {
    stagger(w, b, 1.4, 1);
    if (b.t < 1.5) look(b, active(w).pos, 3.4);
    if (b.t >= b.dur) wake(w, b);
  },
  carried() {},
  flying() {},
  jailed(w, b) {
    if (b.t >= b.dur && w.state.phase !== "won") win(w);
  },
};
/** Nobody has used it: he winds himself up a little, and one tug is enough now, or two for whoever only hammers. */
function wake(w: World, b: Boss): void {
  go(b.parts![0], "in");
  b.x.tugs = NEED - (hammers(b) ? 2 : 1);
  b.x.waits = 0;
  go(b, "wake", TIME.wake);
  tell(w, "wake");
}
/** A kick when he hangs there: he rolls to his next place. */
function hit(w: World, b: Boss): void {
  say(w, { type: "ballHit", unit: BOSS, pos: at(b.pos), row: 0 });
  gotOn(b);
  b.stage++;
  go(b, "pop", TIME.pop);
  tell(w, "pop");
}

const bodySpot = makeSpot(BOSS);
const some: Spot[] = [];
const body = makeBulk(0, R);
const solid: Bulk[] = [];
const shown: V3[] = [];

export const clock: BossRules = {
  intro: TIME.enter + TIME.show - 0.05,
  progress: ["tug", "full"],
  create(w, stage) {
    const [x, z] = PLACES[stage - 1];
    const a = active(w).pos;
    const part = (id: string, act: string) => ({ id, pos: [x, 0, z] as V3, heading: 0, act, t: 9, dur: 0 });
    const b: Boss = {
      id: "clock", pos: [x, 0, z], vel: [0, 0, 0], heading: headingOf(a[0] - x, a[2] - z), stage, act: "enter", t: 0, dur: TIME.enter, size: 1, solid: 0, parts: [part("key", "in"), part("cog", "none")],
      x: { eyes: 0, tugs: 0, caught: 0, blow: 0, landed: 0, quiet: 0, calm: -99, ring: 0, spin: 0, px: a[0], pz: a[2], m0: 0, naps: 0, moved: 0, dx: 0, dz: 1, left: 1, seen: 0, waits: 0, far: 0, ...aidX() },
    };
    placeKey(b);
    return b;
  },
  begin(w) {
    const b = boss(w);
    b.size = 1;
    b.x.tugs = b.x.naps = 0;
    go(b.parts![0], "in");
    b.heading = headingOf(active(w).pos[0] - b.pos[0], active(w).pos[2] - b.pos[2]);
    drop(w, b);
    nap(w, b, NAP[b.stage - 1] + 0.8);
  },
  step(w) {
    const b = boss(w);
    b.t += STEP;
    b.parts![0].t += STEP;
    stepAid(w, b);
    ACTS[b.act](w, b);
    fly(w, b);
    turnPlate(w, b);
    stepCog(w, b);
    placeKey(b);
    const show = b.act === "show";
    const eyes = b.act === "ring" || b.act === "wake" || b.act === "pop" || (show && ((b.t > 0.9 && b.t < 2.1) || b.t > 3.9)) || b.act === "enter" ? 1 : b.act === "peek" ? 0.5 : 0;
    b.x.eyes = eyes;
    const small = b.act === "dizzy" || b.act === "carried" || b.act === "flying";
    if (b.act !== "jailed") b.size += ((small ? SMALL : 1) - b.size) * Math.min(1, STEP * 9);
    b.solid = b.act === "woozy" || b.act === "dizzy" ? 1 : 0;
  },
  spots(w) {
    const b = boss(w);
    some.length = 0;
    if (w.state.phase !== "boss" || !AWAKE.has(b.act)) return some;
    bodySpot.x = b.pos[0];
    bodySpot.z = b.pos[2];
    bodySpot.r = R;
    bodySpot.sure = b.act === "woozy";
    some.push(bodySpot);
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
    if (b.x.seen === w.kick.id || !AWAKE.has(b.act) || distToLine(b.pos[0], b.pos[2], x, z, tx, tz) > R + BALL.r) return null;
    b.x.seen = w.kick.id;
    if (b.act === "woozy" && w.state.phase === "boss") {
      hit(w, b);
      return "hit";
    }
    say(w, { type: "ballBlocked", pos: [tx, 0.45, tz], why: "wall" });
    tell(w, "pat");
    return "blocked";
  },
  bomb(w, x, z, r) {
    const b = boss(w);
    if (b.act !== "woozy" || w.state.phase !== "boss" || hyp(b.pos[0] - x, b.pos[2] - z) > r + R) return false;
    hit(w, b);
    return true;
  },
  grab(x, z, reach, w) {
    const b = boss(w);
    if (b.act === "dizzy") return hyp(b.pos[0] - x, b.pos[2] - z) < reach ? BOSS : null;
    return w.state.phase === "boss" && canTug(b, x, z, reach) ? KEY : null;
  },
  posOf: (w, id) => (id === KEY ? boss(w).parts![0].pos : boss(w).pos),
  pull(w, id) {
    if (id !== KEY) return false;
    const b = boss(w);
    if (b.act === "nap") tug(w, b);
    return true;
  },
  turn(w, _id, heading) {
    boss(w).heading = heading;
  },
  show(w) {
    const b = boss(w);
    shown.length = 0;
    if (b.act === "nap") shown.push(b.parts![0].pos);
    return shown;
  },
  /** While he looks, the partner stands like a statue. In a lesson he runs to the key. */
  across(w, u) {
    const b = boss(w);
    if (isRed(b) || soonRed(b)) return u.pos;
    return b.x.teach && (b.act === "nap" || b.act === "stir") ? behind(b) : null;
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
    b.pos[0] = d.x - d.nx * 2;
    b.pos[1] = 0;
    b.pos[2] = d.z - d.nz * 2;
    go(b, "jailed", 2.4);
    tell(w, "end");
  },
  hint(w) {
    const b = boss(w), a = active(w).pos;
    if (b.act === "dizzy") return { hint: "grab", at: b.pos };
    if (b.act === "woozy") return { hint: "kick", at: b.pos, first: true };
    if (isRed(b) || soonRed(b)) return { hint: "still", at: besides(b, a[0], a[2], 2.3), first: true };
    if (b.act !== "nap" && b.act !== "stir") return null;
    return canTug(b, a[0], a[2]) || w.state.grabTarget === KEY ? { hint: "tug", at: b.parts![0].pos, first: true } : { hint: "key", at: inFront(b, a[0], a[2]) ? besides(b, a[0], a[2], 3) : behind(b) };
  },
};
