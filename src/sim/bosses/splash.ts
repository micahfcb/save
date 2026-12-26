/**
 * Captain Splash. A blown-up duck with the fin and the teeth of a shark, a sailor hat and an anchor. He is proud, and he has a leak. A ball only bounces off his belly.
 * So blow him up until he is too full: two pumps at the same time. One hero stands on the first pump, and at the switch he stays there. The other one runs to the second pump.
 * Then he swells, floats, his plug pops out, and he whizzes through the air like a balloon. Flat as a towel he lies in the water: kick him. Three times, with one more plaster each time.
 *
 * SIZE. About 3.2 m high at size 1, `pos` is his middle on the water, `pos[1]` how high he flies. 0.5 while he is carried.
 *
 * ACTS (boss.act). `dur` is the full length, 0 open-ended.
 *   SHOW, in the intro: `rise` 0.8 out of the water. `proud` 0.55. Two friends jump on the pumps: `gulp` until he is full. Then `full`, `fly`, `flop` (short), `puff`. All with x.demo 1. After a loss only `rise`, 1.3
 *   still        he looks at the hero
 *   waddle       a few steps, always near the middle
 *   gulp         somebody pumps: he swells and giggles, and cannot help it. From the second round on he whistles for a crook, who pushes the friend off the pump
 *   aim          a line on the ground. Then `squirt` 0.7: a jet of water out of his beak
 *   lob          from the second round on: three rings, and water balloons fly there. They burst at its end
 *   full 0.9     both pumps, and he is as round as a ball and floats up
 *   fly 2.3      the plug pops out: round and round, and down
 *   flop         flat on the water. KICK HERE. A bomb counts too
 *   boing 1      it has hit him. `x.left` counts without this round already
 *   puff 1.5     he puts a plaster on, blows himself up again, and his waves carry the pumps to other places
 *   dizzy        he can be lifted. Then carried, flying, jailed
 *
 * STAGES 1 to 3 = the rounds. 1: the pumps are near. 2: far apart, and a crook pushes the friend off. 3: the pumps swim round the middle, and the crook comes too.
 * PARTS "pump-1", "pump-2": see splash-pumps.ts. "balloon-1" to "balloon-3": `none` or `fly`, `pos` in the air.
 *
 * X: those of splash-pumps.ts, and
 *   air      how full he is: 0 as always, 0.5 one pump, 1 bursting
 *   left     rounds, 3 to 0.  demo: 1 in the show
 *   fx, fz, tx, tz    from where to where he flies.  tx, tz: also where his jet lands
 *   thief    id of the crook who pushes, or 0
 *   m0, m1, m2        ids of his warnings, or 0
 *   vain, mash, shows, due, teach    the help, see aid.ts.  at, took: the pump of the lesson and its length so far.  one, two: who shows it, or 0
 *   (own memory of the rules: seen, wakes, turn, calm, hired, was)
 *
 * EVENTS { type: "boss", what }
 *   rise, proud, pumpOn, pumpOff, stay, aim, squirt, wet (the jet has hit somebody), lob, burst (`pos`, each balloon), whistle, shove (`pos`), full, pfft (he whizzes off), flop, hurt, puff, boing (a ball in vain),
 *   ready (he can be lifted), wake, teach, end.
 */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { FOUNTAIN, PUMPS, ROUND } from "../../worlds/pool.ts";
import { aidX, beginLesson, gotOn, hammers, stagger, stepAid, teacherOf, waitsForHim, wantsLesson } from "../aid.ts";
import { bossPrey } from "../attack.ts";
import { hitHero } from "../caught.ts";
import { covers, endWarning, findWarning, warnLine, warnRing } from "../danger.ts";
import { isFree, pushOut } from "../ground.ts";
import { clamp, distToLine, headingOf, hyp, turnTo } from "../math.ts";
import { goTo } from "../steer.ts";
import { BALL } from "../tuning.ts";
import { win } from "../waves.ts";
import { BOSS, active, addUnit, at, flatDist, isAwake, isFit, partnerOf, say, setAct, units, type Body, type World } from "../world.ts";
import { makeBulk, makeSpot, type BossRules, type Bulk, type Spot } from "./boss.ts";
import { ahead } from "./move.ts";
import { hold, letOff, makePumps, mine, pumpX, pumps, stays, stepPumps } from "./splash-pumps.ts";

const R = 1.45;
const SMALL = 0.5;
const TIME = { rise: 0.8, brief: 1.3, proud: 0.55, squirt: 0.7, full: 0.9, shortFull: 0.6, fly: 2.3, shortFly: 1.3, shortFlop: 0.6, flop: 6.5, boing: 1, puff: 1.5 };
const WALK = { speed: 1.5, long: 1.6, wide: 2.2, back: 1.6, front: 1.8 };
/** Air for each second. With one pump he stops at a half. */
const AIR = { up: 0.62, show: 1, down: 0.7 };
/** wide: of the jet. far: how far it goes. */
const JET = { wide: 1.8, far: 17 };
const BALLOON = { many: 3, r: 2.1, high: 5, from: 0.75 };
/** Seconds between his attacks while somebody pumps, and until the crook comes. */
const GULP = { calm: 4.2, whistle: 1 };
const CREW = { speed: 2.3, from: 11, reach: 1.15, most: 2, /** So near he is what matters now. */ near: 6.5 };
/** longest: then the friends give up. fly: how fast they go to their pumps. more: so much longer he lies there, by lesson. both: from this lesson on a second friend shows all of it. */
const LESSON = { longest: 15, speed: 8.5, more: [1.5, 3, 5], both: 2 };

const boss = (w: World) => w.state.boss!;
const HOME = [FOUNTAIN.x, FOUNTAIN.z] as const;
const STANDS = new Set(["still", "gulp", "aim", "squirt", "lob", "proud", "puff"]);
const CALM = new Set(["still", "waddle", "gulp"]);
const AWAKE = new Set(["still", "waddle", "gulp", "aim", "squirt", "lob", "flop", "puff"]);
const teaches = (b: Boss) => b.x.teach > 0;
const easier = (w: World, b: Boss) => (w.tune.aid && b.x.shows && !hammers(b) ? LESSON.more[Math.min(LESSON.more.length, b.x.shows) - 1] : 0);

function go(b: Boss, act: string, dur = 0): void {
  b.act = act;
  b.t = 0;
  b.dur = dur;
}
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: boss(w).stage });
function face(b: Boss, x: number, z: number, rate = 6): void {
  if (hyp(x - b.pos[0], z - b.pos[2]) > 0.3) b.heading = turnTo(b.heading, headingOf(x - b.pos[0], z - b.pos[2]), rate * STEP);
}
const faceHero = (w: World, b: Boss) => face(b, active(w).pos[0], active(w).pos[2]);
function drop(w: World, b: Boss): void {
  for (const m of ["m0", "m1", "m2"]) {
    if (b.x[m]) endWarning(w, b.x[m]);
    b.x[m] = 0;
  }
  for (const p of b.parts!.slice(2)) p.act = "none";
}
const rest = (w: World, b: Boss) => go(b, "still", w.tune.bossRest * 0.7);

// --- The pumps

/** They swim to the places of this round, and in the third on and on round the middle. Whoever stands on one is carried along. */
function drift(w: World, b: Boss): void {
  const now = PUMPS[b.stage - 1];
  if (now.turn) b.x.turn += now.turn * STEP;
  const c = Math.cos(b.x.turn);
  const s = Math.sin(b.x.turn);
  pumps(w).forEach((p, i) => {
    const x = now.at[i][0] - ROUND.x;
    const z = now.at[i][1] - ROUND.z;
    const gx = ROUND.x + (now.turn ? x * c - z * s : x);
    const gz = ROUND.z + (now.turn ? x * s + z * c : z);
    const far = hyp(gx - p.pos[0], gz - p.pos[2]);
    const k = far < 0.05 ? 1 : Math.min(1, (6 * STEP) / far);
    const dx = (gx - p.pos[0]) * k;
    const dz = (gz - p.pos[2]) * k;
    p.pos[0] += dx;
    p.pos[2] += dz;
    p.heading = headingOf(b.pos[0] - p.pos[0], b.pos[2] - p.pos[2]);
    if (mine(w) !== i) return;
    const a = active(w);
    a.pos[0] += dx;
    a.pos[2] += dz;
  });
}

// --- Friends who show it

/** The rules bring this one to a pump, and he stays there and pumps. True when he is there. */
function send(w: World, id: number, i: number): Body | null {
  const u = w.byId.get(id);
  if (!u || u.act === "turned" || u.act === "squashed" || u.id === w.state.active) return null;
  const p = pumps(w)[i].pos;
  const d = flatDist(u.pos, p);
  const step = LESSON.speed * STEP;
  if (d < 0.6) {
    hold(u, p);
    return u;
  }
  // His own brain has moved him in this step already: that does not count.
  const x = u.mind.px;
  const z = u.mind.pz;
  const l = hyp(p[0] - x, p[2] - z) || 1;
  u.pos[0] = x + ((p[0] - x) / l) * Math.min(step, l);
  u.pos[2] = z + ((p[2] - z) / l) * Math.min(step, l);
  u.heading = headingOf(p[0] - x, p[2] - z);
  if (u.act !== "move") setAct(u, "move");
  return u;
}
const shown: Body[] = [];
function helpers(w: World, b: Boss): Body[] {
  shown.length = 0;
  for (const [id, i] of [[b.x.one, b.x.at], [b.x.two, 1 - b.x.at]]) {
    const u = id ? send(w, id, i) : null;
    if (u) shown.push(u);
  }
  return shown;
}
/** Somebody else of the team, or a pal, who is near. */
function second(w: World): number {
  const p = partnerOf(w);
  const a = active(w);
  let best: Body | undefined;
  let value = Infinity;
  for (const u of units(w)) {
    if (u.side !== "hero" || u === p || u === a || u.act === "turned" || u.act === "squashed" || u.act === "catchAndSlam" || u.role === "cheerer" || w.hauls.some((h) => h.pal === u.id)) continue;
    const v = flatDist(u.pos, a.pos) + (u.mind.team ? 0 : 30);
    if (v >= value) continue;
    value = v;
    best = u;
  }
  return best?.id ?? 0;
}
/** After some time in vain the partner goes to a pump by himself, and only the other one is still free. Later two friends show the whole trick, and the player has to kick. */
function lesson(w: World, b: Boss): void {
  if (!teaches(b)) {
    if (!CALM.has(b.act) || b.x.stay || !wantsLesson(w, b)) return;
    const a = active(w).pos;
    const list = pumps(w);
    // The far one, so that the near one is his.
    b.x.at = flatDist(list[0].pos, a) > flatDist(list[1].pos, a) ? 0 : 1;
    b.x.took = 0;
    b.x.one = teacherOf(w)!.id;
    beginLesson(b);
    b.x.two = b.x.shows >= LESSON.both ? second(w) : 0;
    tell(w, "teach", list[b.x.at].pos);
  }
  b.x.took += STEP;
  // He has switched to the one who pumps: that one is played now.
  if (b.x.took > LESSON.longest || w.byId.get(b.x.one)?.act === "turned" || b.x.one === w.state.active) endLesson(b);
}
function endLesson(b: Boss): void {
  b.x.teach = b.x.one = b.x.two = 0;
}

// --- The crook who pushes

const pusher = (w: World, b: Boss): Body | undefined => {
  const u = b.x.thief ? w.byId.get(b.x.thief) : undefined;
  return u && isAwake(u) ? u : undefined;
};
/** Which friend, on which pump, in which round. */
const turnOf = (b: Boss) => b.x.stay * 100 + b.stage * 10 + b.x.stayAt;
function hire(w: World, b: Boss): void {
  const friend = stays(w);
  if (!friend || b.stage < 2 || b.x.stayT < GULP.whistle || pusher(w, b) || b.x.hired === turnOf(b)) return;
  // One for each time that a friend stays, and never more than two in the pool.
  b.x.hired = turnOf(b);
  const old = units(w).filter(isAwake);
  if (old.length) {
    b.x.thief = old.sort((p, q) => flatDist(p.pos, friend.pos) - flatDist(q.pos, friend.pos))[0].id;
    tell(w, "whistle");
    return;
  }
  if (units(w).filter((u) => u.side === "crook" && u.act !== "jailed").length >= CREW.most) return;
  // From outside, behind the friend, and not out of a toy.
  const p = friend.pos;
  const out = headingOf(p[0], p[2]);
  for (const turn of [0, 0.6, -0.6, 1.1, -1.1, 1.6, -1.6]) {
    const x = p[0] + Math.sin(out + turn) * CREW.from;
    const z = p[2] - Math.cos(out + turn) * CREW.from;
    if (hyp(x, z) > w.ground.radius - 1.5 || !isFree(w.ground, x, z, 0.8)) continue;
    const u = addUnit(w, "crook", "sneak", x, 0, z);
    b.x.thief = u.id;
    w.state.left++;
    tell(w, "whistle");
    return;
  }
}
/** He walks to the friend and pushes him down. mind: as in crooks/sneak.ts, so that his own brain leaves him in peace. */
function push(w: World, b: Boss): void {
  const u = pusher(w, b);
  if (!u) {
    b.x.thief = 0;
    return;
  }
  const friend = stays(w);
  if (!friend || b.x.on > 1) return;
  const m = u.mind;
  if (u.act !== "flee") setAct(u, "flee");
  m.a = m.think = 9;
  goTo(w, u, friend.pos[0], friend.pos[2], CREW.speed, 0.3);
  if (flatDist(u.pos, friend.pos) > CREW.reach) return;
  // He falls into the water beside the pump. That costs no heart.
  const x = friend.pos[0] - u.pos[0];
  const z = friend.pos[2] - u.pos[2];
  const l = hyp(x, z) || 1;
  friend.pos[0] += (x / l) * 2;
  friend.pos[2] += (z / l) * 2;
  pushOut(w.ground, friend.pos, 0.55);
  setAct(friend, "squashed", 0.9);
  tell(w, "shove", friend.pos);
  letOff(w);
  m.a = 1.5;
  m.think = 0;
  b.x.thief = 0;
}

// --- His attacks

const prey = (w: World) => bossPrey(w).pos;
function aim(w: World, b: Boss): void {
  const p = prey(w);
  b.x.m0 = warnLine(w, b.pos, p[0], p[2], JET.wide, w.tune.bossWarn).id;
  go(b, "aim", w.tune.bossWarn);
  point(w, b);
  tell(w, "aim");
}
function point(w: World, b: Boss): void {
  const m = findWarning(w, b.x.m0);
  if (!m || m.shape.kind !== "line") return;
  const p = prey(w);
  const x = p[0] - b.pos[0];
  const z = p[2] - b.pos[2];
  const d = hyp(x, z) || 1;
  b.x.tx = b.pos[0] + (x / d) * JET.far;
  b.x.tz = b.pos[2] + (z / d) * JET.far;
  m.pos[0] = b.pos[0];
  m.pos[2] = b.pos[2];
  m.shape.to[0] = b.x.tx;
  m.shape.to[2] = b.x.tz;
}
/** One flies to the hero, and one to each side of him, so there is always a way out. Never at the friend who pumps. */
function lob(w: World, b: Boss): void {
  const p = prey(w);
  const friend = stays(w);
  const side = headingOf(p[0] - b.pos[0], p[2] - b.pos[2]) + Math.PI / 2;
  const dur = Math.max(1.8, w.tune.bossWarn + 0.2);
  [0, 1, -1].forEach((k, i) => {
    const spot: V3 = [p[0] + Math.sin(side) * k * 4.9, 0, p[2] - Math.cos(side) * k * 4.9];
    if (i && (hyp(spot[0], spot[2]) > w.ground.radius - 2 || (friend && flatDist(friend.pos, spot) < BALLOON.r + 1.2))) return;
    b.x[`m${i}`] = warnRing(w, spot[0], spot[2], BALLOON.r, dur).id;
    b.parts![2 + i].act = "fly";
  });
  go(b, "lob", dur);
  tell(w, "lob");
}
function strike(w: World, b: Boss, m: string, by: string): void {
  const d = findWarning(w, b.x[m]);
  if (!d) return;
  const friend = stays(w);
  for (const u of units(w)) if (u.side === "hero" && u !== friend && !shown.includes(u) && covers(d, u.pos[0], u.pos[2]) && hitHero(w, u, by) && by === "jet") tell(w, "wet", u.pos);
}
/** Whom could he attack now? Nobody who pumps, and nobody at all while somebody shows the trick or the tablet lies on the table. */
function wants(w: World, b: Boss): boolean {
  return w.state.phase === "boss" && !teaches(b) && mine(w) < 0 && !w.state.warnings.length && !waitsForHim(w, b);
}
function attack(w: World, b: Boss): void {
  b.x.calm = 0;
  b.x.was = b.stage > 1 && !b.x.was ? 1 : 0;
  if (b.x.was) lob(w, b);
  else aim(w, b);
}

// --- What he does

function flop(w: World, b: Boss): void {
  b.pos[1] = 0;
  pushOut(w.ground, b.pos, R);
  go(b, "flop", b.x.demo ? TIME.shortFlop : hammers(b) ? 2 : TIME.flop + easier(w, b) + w.tune.dizzyMore);
  tell(w, "flop");
}
function burst(w: World, b: Boss): void {
  drop(w, b);
  if (!b.x.demo) endLesson(b);
  letOff(w);
  go(b, "full", b.x.demo ? TIME.shortFull : TIME.full);
  tell(w, "full");
}
function hurt(w: World, b: Boss): void {
  b.x.left--;
  gotOn(b);
  b.x.wakes = 0;
  go(b, "boing", TIME.boing);
  say(w, { type: "ballHit", unit: BOSS, pos: at(b.pos), row: 0 });
  tell(w, "hurt");
}
function puff(w: World, b: Boss): void {
  b.x.air = 0;
  b.x.fx = b.pos[0];
  b.x.fz = b.pos[2];
  if (!b.x.demo) b.stage = 4 - Math.max(1, b.x.left);
  go(b, "puff", TIME.puff);
  tell(w, "puff");
}

const ACTS: Record<string, (w: World, b: Boss) => void> = {
  rise(w, b) {
    faceHero(w, b);
    if (b.t < b.dur || !b.x.demo) return;
    go(b, "proud", TIME.proud);
    tell(w, "proud");
  },
  proud(w, b) {
    faceHero(w, b);
    if (b.t >= b.dur) go(b, "gulp");
  },
  still(w, b) {
    faceHero(w, b);
    if (b.t < b.dur || w.state.phase !== "boss" || teaches(b)) return;
    if (wants(w, b) && b.x.calm > 1.5) attack(w, b);
    else go(b, "waddle", WALK.long);
  },
  waddle(w, b) {
    const a = active(w).pos;
    // To the side where the hero is, but never far from the middle: so both pumps stay free, and his belly is always in view.
    const x = HOME[0] + clamp((a[0] - HOME[0]) * 0.3, -WALK.wide, WALK.wide);
    const z = HOME[1] + clamp((a[2] - HOME[1]) * 0.2, -WALK.back, WALK.front);
    const d = hyp(x - b.pos[0], z - b.pos[2]);
    if (d > 0.1) {
      b.pos[0] += ((x - b.pos[0]) / d) * Math.min(d, WALK.speed * STEP);
      b.pos[2] += ((z - b.pos[2]) / d) * Math.min(d, WALK.speed * STEP);
    }
    faceHero(w, b);
    if (b.t < b.dur) return;
    if (wants(w, b)) attack(w, b);
    else rest(w, b);
  },
  gulp(w, b) {
    faceHero(w, b);
    if (b.x.demo) return;
    if (b.x.on === 0) rest(w, b);
    else if (b.x.on === 1 && b.x.calm > GULP.calm && b.x.stay && wants(w, b)) attack(w, b);
  },
  aim(w, b) {
    const m = findWarning(w, b.x.m0)!;
    if (m.dur - m.t > w.tune.commit) point(w, b);
    face(b, b.x.tx, b.x.tz, 9);
    if (b.t < b.dur) return;
    go(b, "squirt", TIME.squirt);
    tell(w, "squirt");
    strike(w, b, "m0", "jet");
    drop(w, b);
  },
  squirt(w, b) {
    if (b.t >= b.dur) rest(w, b);
  },
  lob(w, b) {
    faceHero(w, b);
    const k = clamp((b.t - BALLOON.from) / (b.dur - BALLOON.from), 0, 1);
    for (let i = 0; i < BALLOON.many; i++) {
      const m = findWarning(w, b.x[`m${i}`]);
      const p = b.parts![2 + i];
      if (!m) continue;
      p.pos[0] = b.pos[0] + (m.pos[0] - b.pos[0]) * k;
      p.pos[1] = 2.2 * (1 - k) + BALLOON.high * 4 * k * (1 - k);
      p.pos[2] = b.pos[2] + (m.pos[2] - b.pos[2]) * k;
    }
    if (b.t < b.dur) return;
    for (let i = 0; i < BALLOON.many; i++) {
      const m = findWarning(w, b.x[`m${i}`]);
      if (m) tell(w, "burst", m.pos);
      strike(w, b, `m${i}`, "balloon");
    }
    drop(w, b);
    rest(w, b);
  },
  full(w, b) {
    b.pos[1] = 1.6 * clamp(b.t / b.dur, 0, 1) ** 2;
    if (b.t < b.dur) return;
    const to = b.x.demo ? HOME : ahead(w, 5.5, R).filter((_, i) => i !== 1);
    b.x.fx = b.pos[0];
    b.x.fz = b.pos[2];
    b.x.tx = to[0];
    b.x.tz = to[1];
    go(b, "fly", b.x.demo ? TIME.shortFly : TIME.fly);
    tell(w, "pfft");
  },
  /** Loops that get smaller, and down to a place before the hero. */
  fly(w, b) {
    const k = clamp(b.t / b.dur, 0, 1);
    const turns = (b.x.demo ? 1 : 2) * Math.PI * 2;
    const r = 5 * Math.sin(k * Math.PI);
    const x = b.x.fx + (b.x.tx - b.x.fx) * k + Math.sin(k * turns) * r;
    const z = b.x.fz + (b.x.tz - b.x.fz) * k + (Math.cos(k * turns) - 1) * r * 0.6;
    if (k < 0.98) b.heading = headingOf(x - b.pos[0], z - b.pos[2]);
    b.pos[0] = x;
    b.pos[1] = 1.6 * (1 - k) + 3.2 * Math.sin(k * Math.PI) + 0.5 * Math.sin(k * 22) * (1 - k) * k * 2;
    b.pos[2] = z;
    b.x.air = Math.max(0, 1 - k * 1.05);
    if (k >= 1) flop(w, b);
  },
  flop(w, b) {
    b.x.air = 0;
    if (!b.x.demo) stagger(w, b, 1.2, R);
    // Whoever has his hands full gets the time to empty them.
    if (w.state.grabs === "toss" && b.x.wakes < 6) {
      b.x.wakes += STEP;
      b.t -= STEP;
    }
    if (b.t < b.dur) return;
    b.x.wakes = 0;
    puff(w, b);
  },
  boing(w, b) {
    b.pos[1] = 2.2 * Math.sin(clamp(b.t / b.dur, 0, 1) * Math.PI);
    if (b.t < b.dur) return;
    b.pos[1] = 0;
    if (b.x.left > 0) {
      puff(w, b);
      return;
    }
    go(b, "dizzy", 8 + easier(w, b) + w.tune.dizzyMore);
    say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
    tell(w, "ready");
  },
  /** Round again, and back to the middle. */
  puff(w, b) {
    const k = clamp((b.t - 0.5) / (b.dur - 0.5), 0, 1);
    const s = k * k * (3 - 2 * k);
    b.pos[0] = b.x.fx + (HOME[0] - b.x.fx) * s;
    b.pos[2] = b.x.fz + (HOME[1] - b.x.fz) * s;
    faceHero(w, b);
    if (b.t < b.dur) return;
    if (b.x.demo) {
      endLesson(b);
      go(b, "still", 9);
    } else rest(w, b);
    b.x.calm = 0;
  },
  dizzy(w, b) {
    if (b.x.wakes) stagger(w, b, 1.6, R);
    if (b.t < b.dur) return;
    b.x.wakes++;
    b.x.left = 1;
    tell(w, "wake");
    puff(w, b);
  },
  carried(_w, b) {
    b.size += (SMALL - b.size) * Math.min(1, STEP * 14);
  },
  flying() {},
  jailed(w, b) {
    if (b.t >= b.dur && w.state.phase !== "won") win(w);
  },
};

/** How full he gets. Two pumps, and he is bursting. */
function breathe(w: World, b: Boss): void {
  if (!CALM.has(b.act) && !["aim", "squirt", "lob"].includes(b.act)) return;
  const goal = Math.min(1, b.x.on / 2);
  b.x.air += clamp(goal - b.x.air, -AIR.down * STEP, (b.x.demo ? AIR.show : AIR.up) * STEP);
  if (b.x.on > 1 && b.x.air >= 0.999) {
    burst(w, b);
    return;
  }
  if (!b.x.on) return;
  // The first stroke takes his breath away: a jet that he has not loosed yet is off.
  if (b.act === "aim" && b.x.on > 1) {
    drop(w, b);
    go(b, "gulp");
  } else if (b.act === "still" || b.act === "waddle") go(b, "gulp");
}

const him = makeSpot(BOSS);
const some: Spot[] = [];
const body = makeBulk(0, R);
const solid: Bulk[] = [];
const see: V3[] = [];

export const splash: BossRules = {
  progress: ["stay", "full", "hurt"],
  intro: TIME.rise + TIME.proud + 1.5 + TIME.shortFull + TIME.shortFly + TIME.shortFlop + 0.75,
  create(w, stage) {
    const a = active(w);
    const p: V3 = [HOME[0], 0, HOME[1]];
    const brief = !!w.state.brief;
    const none = (id: string) => ({ id, pos: at(p), heading: 0, act: "none", t: 0, dur: 0 });
    return {
      id: "splash", pos: p, vel: [0, 0, 0], heading: headingOf(a.pos[0] - p[0], a.pos[2] - p[2]), stage, act: "rise", t: 0, dur: brief ? TIME.brief : TIME.rise, size: 1, solid: 0,
      parts: [...makePumps(stage), none("balloon-1"), none("balloon-2"), none("balloon-3")],
      x: {
        ...pumpX(), air: 0, left: 4 - stage, demo: brief ? 0 : 1, fx: p[0], fz: p[2], tx: p[0], tz: p[2], thief: 0, m0: 0, m1: 0, m2: 0, seen: 0, wakes: 0, turn: 0, calm: 0, hired: 0, was: 0,
        at: 0, took: 0, one: brief ? 0 : (w.state.partner ?? 0), two: brief ? 0 : second(w), ...aidX(),
      },
    };
  },
  begin(w) {
    const b = boss(w);
    b.x.demo = b.x.air = b.x.calm = 0;
    endLesson(b);
    letOff(w);
    b.pos[0] = HOME[0];
    b.pos[1] = 0;
    b.pos[2] = HOME[1];
    go(b, "still", 0.8);
  },
  step(w) {
    const b = boss(w);
    b.t += STEP;
    b.x.calm += STEP;
    for (const p of b.parts!.slice(2)) p.t += STEP;
    stepAid(w, b);
    drift(w, b);
    if (!b.x.demo) lesson(w, b);
    shown.length = 0;
    if ((b.x.demo && b.act !== "rise" && b.act !== "flop" && b.act !== "puff" && b.act !== "fly") || teaches(b)) helpers(w, b);
    stepPumps(w, shown);
    if (w.state.phase === "boss") {
      hire(w, b);
      push(w, b);
    }
    breathe(w, b);
    ACTS[b.act](w, b);
    b.solid = b.act === "flop" || b.act === "dizzy" ? 1 : 0;
  },
  spots(w) {
    const b = boss(w);
    some.length = 0;
    if (!AWAKE.has(b.act) || b.x.demo) return some;
    him.x = b.pos[0];
    him.z = b.pos[2];
    him.r = R;
    him.sure = b.act === "flop";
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
    if (b.x.seen === w.kick.id || b.x.demo || !AWAKE.has(b.act) || distToLine(b.pos[0], b.pos[2], x, z, tx, tz) > R + BALL.r) return null;
    b.x.seen = w.kick.id;
    if (b.act === "flop") {
      hurt(w, b);
      return "hit";
    }
    say(w, { type: "ballBlocked", pos: [tx, 0.45, tz], why: "wall" });
    tell(w, "boing");
    return "blocked";
  },
  bomb(w, x, z, r) {
    const b = boss(w);
    if (b.act !== "flop" || b.x.demo || hyp(b.pos[0] - x, b.pos[2] - z) > r + R) return false;
    hurt(w, b);
    return true;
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
    see.length = 0;
    for (const p of pumps(w)) see.push(p.pos);
    return see;
  },
  carried(w) {
    go(boss(w), "carried");
  },
  thrown(w) {
    boss(w).size = SMALL;
    go(boss(w), "flying");
  },
  plopped(w) {
    boss(w).size = 1;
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
    if (b.act === "dizzy") return { hint: "grab", at: b.pos };
    if (b.act === "flop") return { hint: "kick", at: b.pos, first: true };
    if (b.x.demo || !["still", "waddle", "gulp", "aim", "squirt", "lob"].includes(b.act)) return null;
    const list = pumps(w);
    const a = active(w);
    if (teaches(b)) {
      if (shown.length > 1 || mine(w) === 1 - b.x.at) return null;
      return { hint: "second", at: list[1 - b.x.at].pos, first: true };
    }
    const friend = stays(w);
    if (friend) {
      const other = 1 - b.x.stayAt;
      if (mine(w) === other) return null;
      const u = pusher(w, b);
      const left = u ? flatDist(u.pos, friend.pos) : 99;
      // Is there still time to get to the pump? Then that is the better answer.
      if (u && left < CREW.near && (left - CREW.reach) / CREW.speed < flatDist(a.pos, list[other].pos) / 6 + 1.2) return { hint: "guard", at: u.pos, first: true };
      return { hint: "second", at: list[other].pos, first: true };
    }
    if (mine(w) >= 0) return partnerOf(w) && isFit(partnerOf(w)!) ? { hint: "stay", at: list[mine(w)].pos, first: true } : null;
    if (b.stage > 1 && b.x.vain < 9) return null;
    const near = flatDist(list[0].pos, a.pos) < flatDist(list[1].pos, a.pos) ? 0 : 1;
    return { hint: "pump", at: list[near].pos };
  },
};
