/**
 * Turbo, a toy race car with teeth and a helmet that is too small. He races laps and nobody can stop him. But the track has switches: a kick turns the arrow, and he follows it
 * into the wall of tires, or into the car wash. A route the child chose shakes a part off him. Only a partner demonstration needs a kick.
 *
 * SIZE. 1 on the track: 3.4 m long, 1.9 m high. 0.5 when he is carried, without his wheels. `pos` is his middle on the ground, pos[1] his height in a jump.
 *
 * ACTS (boss.act). `dur` is the full length, 0 open-ended.
 *   enter 1.7 (the short entrance 1.6)    he comes along the track. SHOW (x.show 1), in the intro: a friend turns the switch, turnoff, crash, flat, roll. Nobody can be hurt
 *   lap          he drives. x.hold > 0: he stands on the track and lets his engine roar for so long
 *   rev 2        he has stopped and looks at the hero. The strip on the ground shows his way
 *   dash         straight through the middle. join: from there back to the track
 *   turnoff      he is on the side road, and it is too late to brake. x.way 1: to the tires, 2: to the car wash
 *   crash 0.9 (tires): BOING, he turns over in the air and lands on his roof. wash 2 (car wash): brushes and foam, and out he comes, spinning
 *   flat 0.65    after the child's switch. A lesson gives 5.5 seconds to kick instead. He lies on his roof and his wheels turn
 *   hit 1.1      a part of him flies off: x.lost 1 the wing on his back, 2 the lid of his engine, 3 all wheels
 *   roll 0.8     nobody kicked, or after `hit`: he rolls back on his wheels. back: he drives to the track
 *   dizzy        without wheels: he can be lifted. Then carried, flying, jailed 2.4
 *
 * STAGES. 1: one switch. 2: the car wash too, and a crook guards the first switch and turns it back. 3: before one of the two a ramp stands up in each lap and he jumps over it, and the crook guards the other.
 *
 * PARTS: "switch0", "switch1". pos: where it stands, heading: where its arrow points now. act: "off" (a cover is on it), "wait", "now" (a kick counts), "set" (he will follow it),
 *   "twang" 0.8 (turned too early or by force, it jumps back). Their unit numbers are -2 and -3.
 *
 * X: s (place on the loop, see turbo-track.ts), way, k (0 to 1 on the side road), hold, ramp (0 none, 1 before switch 0, 2 before switch 1), lost, v (his speed), eta (seconds until he is at the switch that counts next, 99: none),
 *    fork (that switch, or -1), show, teach (the partner turns the switch), dx, dz (goal of the dash), m0 (his warning).
 *    Own memory: laps, crew (id of the crook), spare (crooks that may still come), seen, wakes, told, dashed (in this lap), and those of aid.ts.
 *
 * EVENTS { type: "boss", what }: rise, vroom (he stands and roars), rev, dash, set (the arrow is turned and stays), early, whirl, guard (the crook has turned it back), pass (he laughs and is past the switch), jump, land, ramp (one stands up),
 *   turnoff, crash, wash, out (he comes out of the car wash), flat, hurt (a part flies off), roll, full (he can be lifted), wake, teach, end.
 */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { aidX, beginLesson, gotOn, hammers, stagger, stepAid, teacherOf, wantsLesson } from "../aid.ts";
import { bossPrey } from "../attack.ts";
import { canKick } from "../ball.ts";
import { hitHero } from "../caught.ts";
import { fitOnes } from "../cheek.ts";
import { covers, endWarning, findWarning, warnLine } from "../danger.ts";
import { cast, isFree, pushOut } from "../ground.ts";
import { clamp, dirX, dirZ, distToLine, headingOf, hyp, turnTo } from "../math.ts";
import { goTo } from "../steer.ts";
import { win } from "../waves.ts";
import { BOSS, active, addUnit, at, flatDist, isAwake, say, setAct, units, type Body, type World } from "../world.ts";
import { makeBulk, makeSpot, type BossRules, type Bulk, type Spot } from "./boss.ts";
import { keepOpen } from "./move.ts";
import { FORKS, around, nearest, onLoop, onRoad, roadLong, type On } from "./turbo-track.ts";

const TIME = { enter: 1.7, brief: 1.6, rev: 2, crash: 0.9, wash: 2, flat: 5.5, hit: 1.1, roll: 0.8, twang: 0.8, wreck: 1.2 };
const SPEED = [9, 9.8, 10.4];
const DASH = 17;
const SMALL = 0.5;
/** Seconds before the switch in which a kick turns it for him. Longer for whoever tries in vain. */
const WINDOW = { long: 3.6, more: 1.4, last: 0.3 };
/** After so many seconds in vain everything is a little easier. */
const EASY = { from: 25, to: 80 };
/** Where he may stop to look at a hero, once in each lap: along the near straight, and then on the far one between the two switches. He takes the first place that is in line with the hero and from where nothing stands between them, or else the last one. So he and his warning are in the picture, also on an upright phone. */
const STOPS = [40, 42, 44, 46, 48, 50, 52, 54, 56, 58, 5, 6.5, 8, 9.5, 11];
const LINE = 2.4;
/** Behind the last switch the next lap begins, with its ramp and its guard. */
const NEW = 21;
/** He jumps so high. */
const HIGH = 2.3;
/** Whoever only hammers the button turns the arrow right round. */
const MASH = 4.4;
const SWITCH_R = 1.15;
const STRIP = 2.4;
const GUARD = 2.2;
const BODY = 1.5;

const boss = (w: World) => w.state.boss!;
const ROAD = new Set(["lap"]);
const LIES = new Set(["flat", "dizzy"]);
const GONE_AWAY = new Set(["carried", "flying", "jailed"]);
const here: On = { x: 0, z: 0, heading: 0 };

function go(b: Boss, act: string, dur = 0): void {
  b.act = act;
  b.t = 0;
  b.dur = dur;
}
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: boss(w).stage });
const patience = (b: Boss) => clamp((b.x.vain - EASY.from) / (EASY.to - EASY.from), 0, 1);
const speedOf = (b: Boss) => SPEED[b.stage - 1] * (1 - 0.15 * patience(b));
const windowOf = (b: Boss) => WINDOW.long + WINDOW.more * patience(b);
const mashes = (w: World, b: Boss) => w.cheek.vain >= MASH || hammers(b);

// --- The switches

const isOpen = (b: Boss, i: number) => (b.stage === 1 ? i === 0 : b.x.ramp !== i + 1);
const guardOf = (w: World, b: Boss): Body | undefined => {
  const u = w.byId.get(b.x.crew);
  return u && u.side === "crook" && isAwake(u) ? u : undefined;
};
function guarded(w: World, b: Boss, i: number): boolean {
  const u = guardOf(w, b);
  return !!u && !b.x.teach && hyp(u.pos[0] - FORKS[i].at[0], u.pos[2] - FORKS[i].at[1]) < GUARD;
}
/** Seconds until he is at this switch. */
const etaOf = (b: Boss, i: number) => (ROAD.has(b.act) ? around(FORKS[i].s - b.x.s) / speedOf(b) + b.x.hold : 99);
/** Turned now, would he follow it? */
function counts(w: World, b: Boss, i: number): boolean {
  const eta = etaOf(b, i);
  return isOpen(b, i) && eta < windowOf(b) && eta > WINDOW.last && !guarded(w, b, i);
}
function setPart(b: Boss, i: number, act: string, dur = 0): void {
  const p = b.parts![i];
  b.x.switched &= ~(1 << i);
  p.act = act;
  p.t = 0;
  p.dur = dur;
}
function stepSwitches(w: World, b: Boss): void {
  b.x.fork = -1;
  b.x.eta = 99;
  b.parts!.forEach((p, i) => {
    p.t += STEP;
    const covered = b.stage === 1 && i === 1;
    if (p.act === "set") {
      // He is somewhere else, or the crook is back at his place: it goes back.
      if (guarded(w, b, i) && p.t > 0.7) {
        setPart(b, i, "twang", TIME.twang);
        tell(w, "guard", p.pos);
      } else if (!ROAD.has(b.act) && b.act !== "turnoff" && !b.x.show) setPart(b, i, "wait");
    } else if (p.act === "twang") {
      if (p.t >= p.dur) setPart(b, i, "wait");
    } else {
      const act = covered ? "off" : counts(w, b, i) && !b.x.show ? "now" : "wait";
      if (act !== p.act) setPart(b, i, act);
    }
    const f = FORKS[i];
    const straight = i ? Math.PI / 2 + 0.75 : Math.PI / 2;
    const aside = i ? Math.PI / 2 : Math.PI / 2 + 0.9;
    const goal = p.act === "set" ? aside : p.act === "twang" ? straight + (aside - straight) * Math.abs(Math.cos(p.t * 22)) * Math.exp(-p.t * 3) : straight;
    p.heading = p.act === "twang" ? goal : turnTo(p.heading, goal, 12 * STEP);
    p.pos[0] = f.at[0];
    p.pos[2] = f.at[1];
    const eta = etaOf(b, i);
    if (isOpen(b, i) && eta < b.x.eta && eta > WINDOW.last) {
      b.x.eta = eta;
      b.x.fork = i;
    }
  });
}
/** A kick or a bomb has met it. */
function turnSwitch(w: World, b: Boss, i: number): void {
  const p = b.parts![i];
  if (p.act === "set" || p.act === "off") return;
  if (p.act === "now" && !mashes(w, b)) {
    setPart(b, i, "set");
    b.x.switched |= 1 << i;
    tell(w, "set", p.pos);
    return;
  }
  const whirl = p.act === "now";
  setPart(b, i, "twang", TIME.twang);
  tell(w, whirl ? "whirl" : "early", p.pos);
}

// --- The crook who guards a switch

function newLap(w: World, b: Boss): void {
  b.x.laps++;
  b.x.dashed = 0;
  if (b.stage < 3) return;
  b.x.ramp = b.x.ramp === 1 ? 2 : 1;
  tell(w, "ramp", [FORKS[b.x.ramp - 1].at[0], 0, FORKS[b.x.ramp - 1].at[1]]);
}
function hire(w: World, b: Boss): void {
  b.x.spare = 0;
  const f = FORKS[b.stage === 2 ? 0 : 1];
  const u = addUnit(w, "crook", "sneak", f.at[0], 0, f.at[1] - 1);
  pushOut(w.ground, u.pos, 0.5);
  b.x.crew = u.id;
  w.state.left++;
}
/** He walks to his switch and stays there. mind: as in crooks/sneak.ts, so that his own brain leaves him in peace. */
function stepCrew(w: World, b: Boss): void {
  const u = guardOf(w, b);
  if (!u) return;
  const m = u.mind;
  const i = b.stage === 2 ? 0 : b.x.ramp === 1 ? 1 : 0;
  // After many tries in vain he has had enough of it, and only watches.
  const [x, z] = b.x.vain > EASY.to ? [i ? 12 : -10, 7] : [FORKS[i].at[0] + (i ? 0.9 : -0.9), FORKS[i].at[1] + 0.7];
  if (hyp(u.pos[0] - x, u.pos[2] - z) > 0.6) {
    if (u.act !== "flee") setAct(u, "flee");
    m.a = m.think = 9;
    goTo(w, u, x, z, 4.6, 0.3);
    return;
  }
  if (u.act !== "idle") setAct(u, "idle");
  m.b = 2;
  m.mark = 1;
  m.a = 9;
  m.wx = m.wz = 0;
}

// --- Driving

function place(b: Boss, o: On): void {
  b.pos[0] = o.x;
  b.pos[2] = o.z;
  b.heading = o.heading;
}
function calmSign(w: World, b: Boss): void {
  if (b.x.m0) endWarning(w, b.x.m0);
  b.x.m0 = 0;
}
/** On the track again. He waits there until the next switch is far enough away to be turned in time. */
function rejoin(w: World, b: Boss, s: number): void {
  b.x.s = around(s);
  b.x.way = b.x.hold = 0;
  b.pos[1] = 0;
  go(b, "lap");
  let next = 99;
  for (const i of [0, 1]) if (isOpen(b, i)) next = Math.min(next, etaOf(b, i));
  b.x.hold = clamp(windowOf(b) + 0.9 - next, 0, 4);
  if (b.x.hold > 0.3 && !b.x.show) tell(w, "vroom");
}
/** So much of the way from `was` to `now` on the loop passes this place. */
const passes = (was: number, step: number, s: number) => around(s - was) <= step && step > 0;

function lap(w: World, b: Boss): void {
  if (b.x.hold > 0) {
    b.x.hold = Math.max(0, b.x.hold - STEP);
    b.x.v = 0;
    place(b, onLoop(b.x.s, here));
    return;
  }
  const top = speedOf(b);
  b.x.v = Math.min(top, b.x.v + 30 * STEP);
  const step = b.x.v * STEP;
  const was = b.x.s;
  b.x.s = around(was + step);
  // The ramp.
  const r = b.x.ramp - 1;
  b.pos[1] = 0;
  if (r >= 0) {
    const [from, to] = FORKS[r].ramp;
    if (passes(was, step, from)) tell(w, "jump");
    if (passes(was, step, to)) tell(w, "land");
    const k = around(b.x.s - from) / (to - from);
    if (k < 1) b.pos[1] = 4 * HIGH * k * (1 - k);
  }
  for (const i of [0, 1]) {
    if (!passes(was, step, FORKS[i].s)) continue;
    if (b.parts![i].act === "set" && isOpen(b, i)) {
      // Latch the driver of this fork before the arrow resets. A lesson can start
      // while the child is lining up the shot, so x.teach alone is not enough.
      b.x.trapped = (b.x.switched >> i) & 1;
      b.x.way = i + 1;
      b.x.k = 0;
      go(b, "turnoff");
      tell(w, "turnoff");
      return;
    }
    if (isOpen(b, i) && !b.x.show) tell(w, "pass");
  }
  place(b, onLoop(b.x.s, here));
  if (passes(was, step, NEW)) newLap(w, b);
  for (const s of STOPS) if (!b.x.dashed && b.parts!.every((p) => p.act !== "set") && passes(was, step, s) && wantsDash(w, b) && (s === STOPS[STOPS.length - 1] || sees(w, b))) {
    b.x.dashed = 1;
    rev(w, b);
    return;
  }
}
/** Would a dash from here reach the one whom he looks at? */
function sees(w: World, b: Boss): boolean {
  const a = active(w).pos;
  const d = flatDist(a, b.pos);
  return Math.abs(a[0] - b.pos[0]) < LINE && d > 3 && d < 24 && cast(w.ground, b.pos[0], b.pos[2], (a[0] - b.pos[0]) / d, (a[2] - b.pos[2]) / d, d, 1, "ball") > d - 1;
}
const BREAK = { from: 8, to: 18 };
/** Not while the player has put the tablet down, and seldom while few are left or the played one is in danger. */
function wantsDash(w: World, b: Boss): boolean {
  if (w.state.phase !== "boss" || b.x.teach || w.state.warnings.length || (w.cheek.idle > BREAK.from && w.cheek.idle < BREAK.to)) return false;
  const weak = active(w).cracked || fitOnes(w) < 3;
  return weak ? b.x.laps % 3 === 0 : b.stage > 1 || b.x.laps !== 1;
}

// --- The dash

function rev(w: World, b: Boss): void {
  go(b, "rev", Math.max(TIME.rev, w.tune.bossWarn + 0.4));
  b.x.prey = bossPrey(w).id;
  const m = warnLine(w, b.pos, b.pos[0] - 1, b.pos[2], STRIP, b.dur);
  b.x.m0 = m.id;
  point(w, b);
  tell(w, "rev");
}
function point(w: World, b: Boss): void {
  const m = findWarning(w, b.x.m0);
  if (!m || m.shape.kind !== "line") return;
  const a = (w.byId.get(b.x.prey) ?? active(w)).pos;
  const x = a[0] - b.pos[0];
  const z = a[2] - b.pos[2];
  const d = hyp(x, z) || 1;
  b.heading = turnTo(b.heading, headingOf(x, z), 7 * STEP);
  // Through him and on, until something stands there.
  const far = Math.max(2.5, cast(w.ground, b.pos[0], b.pos[2], x / d, z / d, Math.min(28, d + 9), 1, "ball"));
  b.x.dx = b.pos[0] + (x / d) * far;
  b.x.dz = b.pos[2] + (z / d) * far;
  m.pos[0] = b.pos[0];
  m.pos[2] = b.pos[2];
  m.shape.to[0] = b.x.dx;
  m.shape.to[2] = b.x.dz;
}
function drive(b: Boss, x: number, z: number, speed: number, turn: number): boolean {
  const dx = x - b.pos[0];
  const dz = z - b.pos[2];
  const d = hyp(dx, dz);
  const step = Math.min(d, speed * STEP);
  if (d > 1e-3) {
    b.heading = turnTo(b.heading, headingOf(dx, dz), turn * STEP);
    b.pos[0] += (dx / d) * step;
    b.pos[2] += (dz / d) * step;
  }
  return d - step < 0.05;
}

// --- Lying there

function lies(w: World, b: Boss): void {
  const f = FORKS[b.x.way - 1];
  b.pos[0] = f.lies[0];
  b.pos[1] = 0;
  b.pos[2] = f.lies[1];
  go(b, "flat", b.x.show ? 1 : b.x.trapped ? 0.65 : mashes(w, b) ? 2 : TIME.flat + 2 * patience(b) + w.tune.dizzyMore);
  tell(w, "flat");
}
function hurt(w: World, b: Boss): void {
  gotOn(b);
  b.x.lost = b.stage;
  b.x.wakes = 0;
  go(b, "hit", b.stage === 3 ? TIME.wreck : TIME.hit);
  if (!b.x.trapped) say(w, { type: "ballHit", unit: BOSS, pos: at(b.pos), row: 0 });
  tell(w, "hurt");
}
/** He flies from the end of the side road to where he lies, k from 0 to 1. */
function flies(b: Boss, k: number, high: number): void {
  const f = FORKS[b.x.way - 1];
  onRoad(f, 1, here);
  b.pos[0] = here.x + (f.lies[0] - here.x) * k;
  b.pos[2] = here.z + (f.lies[1] - here.z) * k;
  b.pos[1] = 4 * high * k * (1 - k);
}

const ACTS: Record<string, (w: World, b: Boss) => void> = {
  enter(w, b) {
    b.x.s = around(FORKS[0].s - Math.max(0, b.dur - b.t) * 10.5);
    b.x.v = SPEED[0];
    place(b, onLoop(b.x.s, here));
    if (b.x.show && !w.state.brief && b.t > 0.9 && b.parts![0].act !== "set") demo(w, b);
    if (b.t < b.dur) return;
    if (b.x.show && !w.state.brief) {
      b.x.way = 1;
      b.x.k = 0;
      go(b, "turnoff");
      tell(w, "turnoff");
    } else rejoin(w, b, b.x.s + 0.1);
  },
  lap,
  rev(w, b) {
    if (b.dur - b.t > w.tune.commit + 0.5) point(w, b);
    if (b.t < b.dur) return;
    go(b, "dash");
    tell(w, "dash");
  },
  dash(w, b) {
    const there = drive(b, b.x.dx, b.x.dz, DASH, 20);
    const m = findWarning(w, b.x.m0);
    if (m) for (const u of units(w)) if (u.side === "hero" && flatDist(u.pos, b.pos) < 2 && covers(m, u.pos[0], u.pos[2])) hitHero(w, u, "dash");
    if (!there) return;
    calmSign(w, b);
    b.x.s = nearest(b.pos[0], b.pos[2]);
    go(b, "join");
  },
  join(w, b) {
    onLoop(b.x.s, here);
    if (drive(b, here.x, here.z, 8, 6)) rejoin(w, b, b.x.s);
  },
  turnoff(w, b) {
    const i = b.x.way - 1;
    b.pos[1] = 0;
    b.x.k = Math.min(1, b.x.k + (Math.max(b.x.v, 9) * STEP) / roadLong[i]);
    place(b, onRoad(FORKS[i], b.x.k, here));
    if (b.x.k < 1) return;
    setPart(b, i, "wait");
    go(b, i ? "wash" : "crash", i ? TIME.wash : TIME.crash);
    tell(w, b.act);
  },
  crash(w, b) {
    flies(b, clamp((b.t - 0.12) / (b.dur - 0.12), 0, 1), 2.6);
    if (b.t >= b.dur) lies(w, b);
  },
  wash(w, b) {
    const out = (b.t - 1.3) / 0.7;
    if (out > 0 && !b.x.told) {
      b.x.told = 1;
      tell(w, "out");
    }
    if (out > 0) flies(b, clamp(out, 0, 1), 0.5);
    else b.pos[0] = FORKS[1].road[3][0] + clamp(b.t / 0.25, 0, 1) * 2;
    if (b.t < b.dur) return;
    b.x.told = 0;
    lies(w, b);
  },
  flat(w, b) {
    if (b.t < b.dur) return;
    if (b.x.trapped) return hurt(w, b);
    if (coming(w)) return;
    b.x.teach = 0;
    go(b, "roll", TIME.roll);
    tell(w, "roll");
  },
  hit(w, b) {
    if (b.t < b.dur) return;
    if (b.stage === 3) {
      go(b, "dizzy", 7 + Math.min(3, 1.5 * b.x.wakes) + w.tune.dizzyMore);
      say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
      tell(w, "full");
      return;
    }
    b.stage++;
    b.x.spare = 1;
    b.x.laps = 0;
    b.x.ramp = b.stage === 3 ? 1 : 0;
    if (b.x.ramp) tell(w, "ramp", [FORKS[0].at[0], 0, FORKS[0].at[1]]);
    go(b, "roll", TIME.roll);
    tell(w, "roll");
  },
  roll(_w, b) {
    if (b.t < b.dur) return;
    b.x.s = nearest(b.pos[0], b.pos[2]);
    go(b, "back");
  },
  back(w, b) {
    onLoop(b.x.s, here);
    if (!drive(b, here.x, here.z, 7, 6)) return;
    if (b.x.spare && w.state.phase === "boss") hire(w, b);
    rejoin(w, b, b.x.s);
  },
  dizzy(w, b) {
    const to: V3 = [b.pos[0], 0, b.pos[2]];
    keepOpen(w, to);
    pushOut(w.ground, to, 1);
    b.pos[0] += (to[0] - b.pos[0]) * 0.1;
    b.pos[2] += (to[2] - b.pos[2]) * 0.1;
    b.pos[1] = 0;
    stagger(w, b, 0.8, 1);
    if (b.t < b.dur) return;
    // He has found his wheels again.
    b.x.wakes++;
    b.x.lost = 2;
    b.size = 1;
    go(b, "roll", TIME.roll);
    tell(w, "wake");
  },
  carried(_w, b) {
    b.size += (SMALL - b.size) * Math.min(1, STEP * 14);
  },
  flying() {},
  jailed(w, b) {
    if (b.t >= b.dur && w.state.phase !== "won") win(w);
  },
};
const coming = (w: World) => w.state.ball.state === "flying" && w.kick.at === BOSS;

/** The show: one of the heroes turns the switch. */
function demo(w: World, b: Boss): void {
  setPart(b, 0, "set");
  tell(w, "set", b.parts![0].pos);
}
/** The partner flies to the switch and turns it, and he drives into it. The kick is for the player. */
function lesson(w: World, b: Boss): void {
  if (b.x.teach) {
    const i = b.x.fork;
    const u = teacherOf(w);
    if (b.act !== "lap" || i < 0 || b.parts![i].act === "set") return;
    if (!u) return void (b.x.teach = 0);
    if (b.x.eta > windowOf(b) || (b.x.eta > 0.8 && flatDist(u.pos, b.parts![i].pos) > 2.4)) return;
    if (b.x.eta < WINDOW.last) return;
    setPart(b, i, "set");
    tell(w, "teach", b.parts![i].pos);
    return;
  }
  if (b.act === "lap" && b.x.fork >= 0 && b.x.eta > 2 && b.x.eta < 7 && b.parts![b.x.fork].act !== "set" && wantsLesson(w, b)) beginLesson(b);
}

const some: Spot[] = [];
const him = makeSpot(BOSS);
him.r = 1.4;
const arrows = [makeSpot(-2), makeSpot(-3)];
const solid: Bulk[] = [];
const body = makeBulk(0, BODY);

export const turbo: BossRules = {
  intro: 6,
  progress: ["set", "turnoff"],
  create(w, stage) {
    const b: Boss = {
      id: "turbo", pos: [0, 0, 0], vel: [0, 0, 0], heading: 0, stage, act: "enter", t: 0, dur: w.state.brief ? TIME.brief : TIME.enter, size: 1, solid: 0,
      parts: FORKS.map((f, i) => ({ id: `switch${i}`, pos: [f.at[0], 0, f.at[1]] as V3, heading: Math.PI / 2, act: "wait", t: 0, dur: 0 })),
      x: { switched: 0, trapped: 0, s: 0, way: 0, k: 0, hold: 0, ramp: stage === 3 ? 1 : 0, lost: stage - 1, v: 0, eta: 99, fork: -1, show: 1, dx: 0, dz: 0, m0: 0, laps: 0, crew: 0, spare: stage > 1 ? 1 : 0, seen: 0, wakes: 0, told: 0, prey: 0, dashed: 0, ...aidX() },
    };
    ACTS.enter(w, b);
    return b;
  },
  begin(w) {
    const b = boss(w);
    b.x.laps = 0;
    if (b.x.spare) hire(w, b);
    if (LIES.has(b.act) || b.act === "crash") go(b, "roll", TIME.roll);
    else if (b.act === "enter") {
      // The same as after the whole show: he rolls to the track and starts from there.
      b.x.s = around(b.x.s + 6);
      go(b, "back");
    }
    b.x.show = 0;
    // Nothing before he has passed the switches once.
    b.x.dashed = 1;
  },
  step(w) {
    const b = boss(w);
    b.t += STEP;
    stepAid(w, b);
    ACTS[b.act](w, b);
    if (!GONE_AWAY.has(b.act)) stepSwitches(w, b);
    if (w.state.phase === "boss") {
      lesson(w, b);
      stepCrew(w, b);
    }
    b.solid = LIES.has(b.act) ? 1 : 0;
  },
  spots(w) {
    const b = boss(w);
    some.length = 0;
    if (b.x.show) return some;
    if (b.act === "flat") {
      if (b.x.trapped) return some;
      him.x = b.pos[0];
      him.z = b.pos[2];
      some.push(him);
      return some;
    }
    const i = b.x.fork;
    if (i < 0 || b.act !== "lap" || b.parts![i].act === "set") return some;
    const s = arrows[i];
    s.x = FORKS[i].at[0];
    s.z = FORKS[i].at[1];
    s.r = SWITCH_R;
    s.sure = b.parts![i].act === "now";
    some.push(s);
    return some;
  },
  bulks(w) {
    const b = boss(w);
    solid.length = 0;
    if (GONE_AWAY.has(b.act) || b.pos[1] > 0.8 || b.act === "dash" || (b.act === "wash" && b.t < 1.3)) return solid;
    body.x = b.pos[0];
    body.z = b.pos[2];
    solid.push(body);
    return solid;
  },
  ball(w, x, z, tx, tz) {
    const b = boss(w);
    if (GONE_AWAY.has(b.act) || b.x.show || b.x.seen === w.kick.id) return null;
    if (b.act === "flat" && !b.x.trapped && distToLine(b.pos[0], b.pos[2], x, z, tx, tz) < 1.6) {
      b.x.seen = w.kick.id;
      hurt(w, b);
      return "hit";
    }
    for (const i of [0, 1]) {
      const p = b.parts![i];
      if (p.act === "off" || distToLine(p.pos[0], p.pos[2], x, z, tx, tz) > (w.kick.at === -2 - i ? 1.2 : 0.8)) continue;
      b.x.seen = w.kick.id;
      const good = p.act === "now" && !mashes(w, b);
      if (good) say(w, { type: "ballHit", unit: -2 - i, pos: at(p.pos), row: 0 });
      else say(w, { type: "ballBlocked", pos: [tx, 0.45, tz], why: "wall" });
      turnSwitch(w, b, i);
      return good ? "hit" : "blocked";
    }
    if (b.act === "hit" || b.act === "dizzy" || b.pos[1] > 1 || distToLine(b.pos[0], b.pos[2], x, z, tx, tz) > 1.5) return null;
    b.x.seen = w.kick.id;
    say(w, { type: "ballBlocked", pos: [tx, 0.45, tz], why: "wall" });
    tell(w, "pat");
    return "blocked";
  },
  bomb(w, x, z, r, aimed) {
    const b = boss(w);
    if (b.x.show) return false;
    if (b.act === "flat" && !b.x.trapped && (aimed === BOSS || hyp(b.pos[0] - x, b.pos[2] - z) < r + 0.8)) {
      hurt(w, b);
      return true;
    }
    for (const i of [0, 1]) {
      const p = b.parts![i];
      if (p.act !== "now" || (aimed !== -2 - i && hyp(p.pos[0] - x, p.pos[2] - z) > r)) continue;
      const good = !mashes(w, b);
      if (good) say(w, { type: "ballHit", unit: -2 - i, pos: at(p.pos), row: 0 });
      turnSwitch(w, b, i);
      return good;
    }
    return false;
  },
  grab(x, z, reach, w) {
    const b = boss(w);
    return b.act === "dizzy" && hyp(b.pos[0] - x, b.pos[2] - z) < reach ? BOSS : null;
  },
  posOf: (w, id) => (id < BOSS ? boss(w).parts![-2 - id].pos : boss(w).pos),
  turn(w, _id, heading) {
    boss(w).heading = heading;
  },
  /** In the lesson the partner waits beside the switch. */
  across(w, u) {
    const b = boss(w);
    if (!b.x.teach || u.id !== w.state.partner || b.x.fork < 0) return null;
    const [x, z] = FORKS[b.x.fork].at;
    return isFree(w.ground, x - 1.3, z + 1, 0.6) ? [x - 1.3, 0, z + 1] : [x, 0, z + 1.4];
  },
  carried(w) {
    go(boss(w), "carried");
  },
  thrown(w) {
    boss(w).size = SMALL;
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
    const b = boss(w);
    if (b.x.show) return null;
    if (b.act === "dizzy") return { hint: "grab", at: b.pos };
    const plain = canKick(active(w)) ? "kick" : "stick";
    if (b.act === "flat") return b.x.trapped ? null : { hint: plain, at: b.pos };
    const i = b.x.fork;
    if (i < 0 || b.act !== "lap" || b.parts![i].act === "set") return null;
    const p = b.parts![i].pos;
    if (b.parts![i].act === "now") return { hint: "flip", at: p };
    const u = guardOf(w, b);
    // From far away he needs the way to the switch first, whoever stands there.
    if (b.x.eta < 9 && flatDist(active(w).pos, p) > 9) return { hint: "flip", at: p };
    return u && guarded(w, b, i) ? { hint: w.state.target === u.id ? plain : "move", at: u.pos } : null;
  },
};
