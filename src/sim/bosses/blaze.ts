/**
 * Little Blaze. A candle flame with a very short temper. He hops about on his little candle and throws blobs of soft wax. A ball flies right through him. Only water helps:
 * carry the end of the hose to the hydrant that is awake, the nozzle jumps into your hands, and then walk after him with the water until he is out. A wet tuft of smoke sulks there, and lights itself again.
 * The hose, the hydrants, the knot and the water are in ../blaze/hose.ts.
 *
 * SIZE. 1 is about 2.5 m high with his flame. 0.5 while he is carried.
 *
 * ACTS (boss.act). `dur` is the full length of each of them.
 *   enter 1.5   he slides down the brass pole. The whole entrance after a loss
 *   SHOW, in the intro, `x.demo` 1: the partner puts the hose on, the nozzle jumps to the player, the water puts him out, and he lights himself again
 *   still       between two things
 *   hop         he follows the hero
 *   strike      he throws a blob of wax high up. A ring on the ground is the warning (`dur` less 0.5), then it lands. From stage 2 on a second one follows
 *   run         water! He runs away from it. It is on him while `x.wets` is -1, and `x.soak` goes from 0 to 1
 *   wet 1.5     he is out: smoke, and he sulks
 *   tease 1.3   the water is over and he still burns
 *   rev 1.1     he lights himself again, and the next stage begins
 *   dizzy       he can be lifted. Then carried, flying, jailed
 *
 * STAGES. 1: the hose is free. 2: reach the other hydrant, then kick the knot that blocks the water. 3: a second flame hops beside him, and both have to be out.
 * HELP. aid.ts: after 20 s in vain the partner connects the hose or loosens its knot. The water comes to the player.
 *
 * PARTS. 0 to 5 the hose (../blaze/hose.ts). 6 his twin: none, hop, run, wet. Its id is -8.
 *
 * X
 *   m0            id of the warning, or 0. hx, hz: where the wax lands. from: who throws it, 0 he, 1 the twin
 *   demo          1 in the show
 *   again         blobs that still follow
 *   soak, soak2   0 to 1: how wet he is, and the twin
 *   outs          so often he was out
 *   who tap fill left aim len wets rest easy     see ../blaze/hose.ts
 *   vain, mash, shows, due, teach                see ../aid.ts
 *
 * EVENTS { type: "boss", what }
 *   slide, land, warn, plop (`pos`, wax on the ground), pat (a ball in vain), eek (the water starts, he runs), hiss (it hits him now), out (`pos`, he or the twin is out), tease, rev, split (the twin is there),
 *   full (he can be lifted), wake, teach, end. And those of the hose: lay, hose, slip, nope, lock, swell, unknot, jump, water, dry
 */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { aidX, beginLesson, gotOn, stagger, stepAid, teacherOf, waitsForHim, wantsLesson } from "../aid.ts";
import { bossPrey } from "../attack.ts";
import { hitHero } from "../caught.ts";
import { covers, endWarning, findWarning, warnRing } from "../danger.ts";
import { pushOut } from "../ground.ts";
import { END, KNOT, clearHose, endAt, fills, hitKnot, hoseHint, hoseParts, hoseX, isWet, knotOf, knotSpot, layHose, meetsKnot, setPart, stepHose, takeEnd, type Goal, type Rig } from "../blaze/hose.ts";
import { clamp, distToLine, headingOf, hyp, turnTo } from "../math.ts";
import { BALL } from "../tuning.ts";
import { win } from "../waves.ts";
import { LOFT, POLE, TAPS } from "../../worlds/firehouse.ts";
import { BOSS, active, at, flatDist, partnerOf, say, units, type World } from "../world.ts";
import { makeSpot, type BossRules, type Spot } from "./boss.ts";
import { glide, keepOpen } from "./move.ts";

const R = 0.8;
const SMALL = 0.5;
const TWIN = -8;
const TIME = { enter: 1.5, slide: 1.05, pause: 0.4, wet: 1.5, tease: 1.3, rev: 1.1, soak: 2.8, help: 20 };
const SHOW = { whole: 6, pace: 8.5, water: 2.4, soak: 0.7, wet: 0.7 };
const WAX = { r: 2.3, warn: 1.6, after: 0.5 };
/** hop: seconds that he follows. pace, flees: meters in a second. blobs in a row. water: seconds of it. */
const STAGES = [
  { hop: 2.6, pace: 3, flees: 3, blobs: 1, knot: false, water: 11 },
  { hop: 2.2, pace: 3.4, flees: 3.4, blobs: 2, knot: true, water: 11 },
  { hop: 1.8, pace: 3.6, flees: 3.4, blobs: 2, knot: true, water: 16 },
];
const LIMP = new Set(["dizzy", "carried", "flying", "jailed"]);
/** The water can put him out. */
const BURNS = new Set(["still", "hop", "strike", "run", "tease"]);

const boss = (w: World) => w.state.boss!;
const rigOf = (b: Boss) => b as unknown as Rig;
const stageOf = (b: Boss) => STAGES[clamp(b.stage, 1, 3) - 1];
const twinOf = (b: Boss) => rigOf(b).parts[6];
const twinBurns = (b: Boss) => twinOf(b).act === "hop" || twinOf(b).act === "run";
function go(b: Boss, act: string, dur = 0): void {
  b.act = act;
  b.t = 0;
  b.dur = dur;
}
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: boss(w).stage });
function lookAt(b: Boss, p: V3, rate = 6): void {
  if (flatDist(p, b.pos) > 0.3) b.heading = turnTo(b.heading, headingOf(p[0] - b.pos[0], p[2] - b.pos[2]), rate * STEP);
}

// --- The wax

function throwWax(w: World, b: Boss): void {
  const p = bossPrey(w).pos;
  const warn = Math.max(1.4, WAX.warn * (w.tune.bossWarn / 1.6));
  b.x.m0 = warnRing(w, p[0], p[2], WAX.r, warn).id;
  b.x.hx = p[0];
  b.x.hz = p[2];
  b.x.from = twinBurns(b) && b.x.again % 2 ? 1 : 0;
  go(b, "strike", warn + WAX.after);
  tell(w, "warn", p);
}
function dropWarning(w: World, b: Boss): void {
  if (b.x.m0) endWarning(w, b.x.m0);
  b.x.m0 = 0;
}

// --- The water

const goals: Goal[] = [];
function goalsOf(b: Boss): Goal[] {
  goals.length = 0;
  if (BURNS.has(b.act) && b.x.soak < 1) goals.push({ id: BOSS, x: b.pos[0], z: b.pos[2], r: R });
  if (twinBurns(b)) goals.push({ id: TWIN, x: twinOf(b).pos[0], z: twinOf(b).pos[2], r: R });
  return goals;
}
/** He is out, or the twin is. Whoever is out waits for the other one. */
function soak(w: World, b: Boss): void {
  if (!b.x.wets) return;
  const mine = b.x.wets === BOSS;
  const key = mine ? "soak" : "soak2";
  const was = b.x[key];
  b.x[key] = Math.min(1, was + STEP / (b.x.demo ? SHOW.soak : TIME.soak));
  if (was === 0 || Math.floor(was * 3) !== Math.floor(b.x[key] * 3)) tell(w, "hiss", mine ? b.pos : twinOf(b).pos);
  if (b.x[key] < 1) return;
  if (!b.x.demo) gotOn(b);
  b.x.due = TIME.help;
  if (!mine) setPart(twinOf(b), "wet");
  tell(w, "out", mine ? b.pos : twinOf(b).pos);
  if (mine) go(b, "wet", b.x.demo ? SHOW.wet : TIME.wet);
}
/** Away from whoever has the water, and round in a bow, so that he is never stuck at the edge. */
function flee(w: World, b: Boss, p: V3, speed: number, side: number): void {
  const a = active(w).pos;
  const d = hyp(p[0] - a[0], p[2] - a[2]) || 1;
  const nx = (p[0] - a[0]) / d;
  const nz = (p[2] - a[2]) / d;
  const edge = clamp((hyp(p[0], p[2]) - 7) / 5, 0, 1);
  // Not farther away than the water goes, or nobody would see him.
  const away = d > 9 ? -0.3 : 1 - edge * 1.4;
  p[0] += (nx * away - nz * side * 0.8) * speed * STEP;
  p[2] += (nz * away + nx * side * 0.8) * speed * STEP;
  keepOpen(w, p);
  pushOut(w.ground, p, R);
}
function stepTwin(w: World, b: Boss): void {
  const p = twinOf(b);
  if (p.act === "none" || p.act === "wet") return;
  const wet = isWet(rigOf(b));
  if (wet !== (p.act === "run")) setPart(p, wet ? "run" : "hop");
  const speed = stageOf(b).flees * (b.x.wets === TWIN ? 0.45 : 1);
  if (wet) flee(w, b, p.pos, speed, -1);
  else {
    // Beside him, on the side of the hero.
    const a = active(w).pos;
    const d = flatDist(a, b.pos) || 1;
    const x = b.pos[0] + (-(a[2] - b.pos[2]) / d) * 3.4;
    const z = b.pos[2] + ((a[0] - b.pos[0]) / d) * 3.4;
    const far = hyp(x - p.pos[0], z - p.pos[2]);
    const step = Math.min(far, stageOf(b).pace * 1.3 * STEP);
    if (far > 0.05) {
      p.pos[0] += ((x - p.pos[0]) / far) * step;
      p.pos[2] += ((z - p.pos[2]) / far) * step;
    }
    keepOpen(w, p.pos);
    pushOut(w.ground, p.pos, R);
  }
  const a = active(w).pos;
  p.heading = turnTo(p.heading, headingOf(a[0] - p.pos[0], a[2] - p.pos[2]) + (wet ? Math.PI : 0), 7 * STEP);
}

// --- The hose

/** In the show and in a lesson the partner carries the end: first to it, then to the hydrant. */
const mateOf = (w: World, b: Boss) => (b.x.demo ? partnerOf(w) : b.x.teach ? teacherOf(w) : undefined) ?? undefined;
function hose(w: World, b: Boss): void {
  const rig = rigOf(b);
  const u = mateOf(w, b);
  if (b.x.teach && (!u || b.x.vain >= b.x.due || (rig.parts[0].act === "held" && b.x.who !== u.id))) b.x.teach = 0;
  if (u && (b.x.demo || b.x.teach) && rig.parts[0].act === "lie" && b.act !== "enter" && flatDist(rig.parts[0].pos, u.pos) < 1.8) takeEnd(w, rig, u.id);
  const wet = isWet(rig);
  stepHose(w, rig, b.x.demo ? SHOW.water : stageOf(b).water + 2 * Math.max(0, w.tune.ease) + (b.x.shows ? 3 : 0), goalsOf(b), u !== undefined && !!(b.x.demo || b.x.teach));
  if (fills(rig) && rig.parts[1].act === "jump") b.x.teach = 0;
  if (!wet && isWet(rig) && (b.act === "still" || b.act === "hop" || b.act === "strike" || b.act === "tease")) {
    dropWarning(w, b);
    go(b, "run");
    tell(w, "eek");
  }
  if (rig.parts[0].act !== "none" || b.x.demo || !BURNS.has(b.act)) return;
  b.x.rest -= STEP;
  if (b.x.rest > 0 || w.state.phase !== "boss") return;
  b.x.easy = 0;
  layHose(w, rig, stageOf(b).knot, b.stage === 2);
}
/** Every flame is out: the next stage, or he can be lifted. */
function allOut(w: World, b: Boss): void {
  b.x.outs++;
  clearHose(rigOf(b), 0.6);
  setPart(twinOf(b), "none");
  if (b.stage >= 3) {
    go(b, "dizzy", 9 + (b.x.shows ? 8 : 0) + w.tune.dizzyMore);
    say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
    tell(w, "full");
    return;
  }
  b.stage++;
  b.x.soak = b.x.soak2 = 0;
  go(b, "rev", TIME.rev);
  tell(w, "rev");
}
/** In stage 3 the twin jumps out of him. */
function split(w: World, b: Boss, announce = true): void {
  if (b.stage < 3 || twinOf(b).act !== "none") return;
  b.x.soak2 = 0;
  twinOf(b).pos = [b.pos[0], 0, b.pos[2]];
  twinOf(b).heading = b.heading;
  setPart(twinOf(b), "hop");
  if (announce) tell(w, "split");
}

const ACTS: Record<string, (w: World, b: Boss) => void> = {
  enter(w, b) {
    const k = clamp(b.t / TIME.slide, 0, 1);
    const hop = clamp((b.t - TIME.slide) / (b.dur - TIME.slide), 0, 1);
    const p = w.spec.bossStart;
    if (b.x.demo && b.t <= STEP) tell(w, "slide");
    if (b.x.demo && b.t >= TIME.slide && b.t - STEP < TIME.slide) tell(w, "land");
    b.pos[0] = POLE[0] + (p[0] - POLE[0]) * hop;
    b.pos[1] = LOFT * (1 - k) * (1 - k * 0.3) + Math.sin(hop * Math.PI) * 0.6;
    b.pos[2] = POLE[2] + (p[2] - POLE[2]) * hop;
    lookAt(b, active(w).pos, 9);
    if (b.t < b.dur) return;
    b.pos[1] = 0;
    if (!w.state.brief) go(b, "still", 9);
  },
  still(w, b) {
    lookAt(b, active(w).pos);
    if (b.x.demo) {
      // He comes near enough for the water.
      if (flatDist(b.pos, active(w).pos) > 6.5) glide(w, b, active(w).pos[0], active(w).pos[2], SHOW.pace, 6, R);
      return;
    }
    if (b.x.teach || b.t < b.dur || w.state.phase !== "boss" || waitsForHim(w, b)) return;
    const rig = rigOf(b);
    if (wantsLesson(w, b) && (rig.parts[0].act === "lie" || knotOf(rig).act === "swell")) {
      beginLesson(b);
      b.x.easy = 1;
      if (hitKnot(w, rig)) b.x.teach = 0;
      tell(w, "teach");
      return;
    }
    go(b, "hop", stageOf(b).hop);
  },
  hop(w, b) {
    const p = bossPrey(w).pos;
    lookAt(b, p);
    glide(w, b, p[0], p[2], stageOf(b).pace, 4.5, R);
    if (b.t < b.dur) return;
    b.x.again = stageOf(b).blobs - 1;
    throwWax(w, b);
  },
  strike(w, b) {
    const d = findWarning(w, b.x.m0);
    if (d) {
      lookAt(b, d.pos);
      if (d.t < d.dur) return;
      for (const u of units(w)) if (u.side === "hero" && covers(d, u.pos[0], u.pos[2])) hitHero(w, u, "wax");
      tell(w, "plop", d.pos);
      dropWarning(w, b);
    }
    if (b.t < b.dur) return;
    if (b.x.again > 0) {
      b.x.again--;
      throwWax(w, b);
    } else go(b, "still", TIME.pause + 0.5 * w.tune.bossRest);
  },
  run(w, b) {
    flee(w, b, b.pos, b.x.demo ? 0 : stageOf(b).flees * (b.x.wets === BOSS ? 0.45 : 1), 1);
    lookAt(b, active(w).pos, 7);
    if (isWet(rigOf(b)) || rigOf(b).parts[1].act === "lie" || rigOf(b).parts[1].act === "jump") return;
    // It has run dry. What is wet stays a little wet.
    b.x.soak *= 0.5;
    b.x.soak2 *= twinBurns(b) ? 0.5 : 1;
    go(b, "tease", TIME.tease);
    tell(w, "tease");
  },
  wet(w, b) {
    if (b.t < b.dur) return;
    if (b.x.demo) {
      b.x.soak = 0;
      clearHose(rigOf(b), 9);
      go(b, "rev", 9);
      tell(w, "rev");
      return;
    }
    // Out, and he waits for the other one. If the water ends before that, he lights himself again.
    if (twinBurns(b)) {
      if (rigOf(b).parts[0].act !== "none") return;
      b.x.soak = 0.4;
      go(b, "tease", TIME.tease);
      tell(w, "tease");
      return;
    }
    allOut(w, b);
  },
  tease(w, b) {
    lookAt(b, active(w).pos);
    if (b.t >= b.dur) go(b, "still", TIME.pause);
  },
  rev(w, b) {
    if (b.t < b.dur) return;
    split(w, b);
    go(b, "still", TIME.pause);
  },
  dizzy(w, b) {
    stagger(w, b, 1.6, R);
    if (b.t < b.dur) return;
    b.x.soak = b.x.soak2 = 0;
    split(w, b);
    go(b, "still", TIME.pause);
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

const bodySpot = makeSpot(BOSS);
const some: Spot[] = [];
const place: V3 = [0, 0, 0];

export const blaze: BossRules = {
  intro: SHOW.whole,
  progress: ["lock", "unknot", "out"],
  create(w, stage) {
    const b: Boss = {
      id: "blaze", pos: [POLE[0], LOFT, POLE[2]], vel: [0, 0, 0], heading: Math.PI, stage, act: "enter", t: 0, dur: TIME.enter, size: 1, solid: 0,
      x: { m0: 0, hx: 0, hz: 0, from: 0, demo: 0, again: 0, soak: 0, soak2: 0, outs: 0, seen: 0, side: 1, ...hoseX(), ...aidX() },
      parts: [...hoseParts(), { id: "twin", pos: [0, 0, 0], heading: 0, act: "none", t: 0, dur: 0 }],
    };
    if (w.state.brief) return b;
    b.x.demo = b.x.easy = 1;
    layHose(w, rigOf(b), false);
    return b;
  },
  begin(w) {
    const b = boss(w);
    b.pos[1] = 0;
    Object.assign(b.x, { demo: 0, easy: 0, soak: 0, soak2: 0, outs: 0, due: TIME.help });
    clearHose(rigOf(b), 0.5);
    setPart(twinOf(b), "none");
    split(w, b, false);
    go(b, "still", TIME.pause);
  },
  step(w) {
    const b = boss(w);
    b.t += STEP;
    stepAid(w, b);
    hose(w, b);
    if (BURNS.has(b.act) || b.act === "wet") soak(w, b);
    ACTS[b.act](w, b);
    stepTwin(w, b);
    if (b.act !== "carried" && b.act !== "flying" && b.act !== "jailed" && b.act !== "enter") {
      b.size = 1;
      keepOpen(w, b.pos);
      pushOut(w.ground, b.pos, R);
    }
    b.solid = b.act === "wet" || b.act === "dizzy" ? 1 : 0;
  },
  spots(w) {
    const b = boss(w);
    some.length = 0;
    const knot = knotSpot(rigOf(b));
    if (knot && !b.x.demo) some.push(knot);
    if (LIMP.has(b.act) || b.act === "enter" || b.act === "wet" || b.act === "rev" || b.x.demo) return some;
    Object.assign(bodySpot, { x: b.pos[0], z: b.pos[2], r: R, sure: false });
    some.push(bodySpot);
    return some;
  },
  bulks: () => [],
  ball(w, x, z, tx, tz) {
    const b = boss(w);
    if (b.x.demo || b.x.seen === w.kick.id) return null;
    if (meetsKnot(rigOf(b), x, z, tx, tz)) {
      b.x.seen = w.kick.id;
      hitKnot(w, rigOf(b));
      return "hit";
    }
    if (!BURNS.has(b.act) || distToLine(b.pos[0], b.pos[2], x, z, tx, tz) > R + BALL.r) return null;
    b.x.seen = w.kick.id;
    tell(w, "pat");
    say(w, { type: "ballBlocked", pos: [tx, 0.45, tz], why: "wall" });
    return "blocked";
  },
  bomb(w, x, z, r) {
    const k = knotOf(rigOf(boss(w)));
    return !boss(w).x.demo && hyp(k.pos[0] - x, k.pos[2] - z) < r + 0.8 && hitKnot(w, rigOf(boss(w)));
  },
  grab(x, z, reach, w) {
    const b = boss(w);
    if (b.act === "dizzy") return hyp(b.pos[0] - x, b.pos[2] - z) < reach ? BOSS : null;
    return b.x.demo || b.x.teach || LIMP.has(b.act) ? null : endAt(w, rigOf(b), x, z, reach);
  },
  posOf: (w, id) => (id === BOSS ? boss(w).pos : id === KNOT ? knotOf(rigOf(boss(w))).pos : rigOf(boss(w)).parts[0].pos),
  pull: (w, id) => id === END && takeEnd(w, rigOf(boss(w)), w.state.active),
  turn(w, _id, heading) {
    boss(w).heading = heading;
  },
  /** In the show and in a lesson the partner goes to the end of the hose, and with it to the hydrant. */
  across(w) {
    const b = boss(w);
    if (!(b.x.demo || b.x.teach) || w.state.brief) return null;
    const { parts, x } = rigOf(b);
    if (parts[0].act !== "lie" && parts[0].act !== "held") return null;
    const p = parts[0].act === "held" ? TAPS[x.tap] : parts[0].pos;
    place[0] = p[0];
    place[2] = p[2] + (parts[0].act === "held" ? 1.4 : 0);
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
    if (b.x.demo || b.x.teach || LIMP.has(b.act)) return null;
    if (!isWet(rigOf(b))) return hoseHint(rigOf(b));
    const near = goalsOf(b).sort((p, q) => hyp(p.x - active(w).pos[0], p.z - active(w).pos[2]) - hyp(q.x - active(w).pos[0], q.z - active(w).pos[2]))[0];
    return near ? { hint: "spray", at: [near.x, 0, near.z], first: true } : null;
  },
};
