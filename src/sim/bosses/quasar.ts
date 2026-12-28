/**
 * Quasar: a fat star with sunglasses and a lighthouse on his head, who has stopped all the planets because he wants to be the only one who shines. He is afraid of the dark.
 * A mirror at the end of the lane sends him sunlight in stripes, one for each orbit. Whoever rolls a planet along its orbit into the lane blocks its stripe. When all are home the park has an eclipse: it gets dark, he shivers, and a kick counts.
 *
 * SIZE. About 3.6 m high with the lighthouse, `pos` is his middle on the ground and stays in the middle of the orbits, he looks along `heading`. `size` 1, and 0.5 while he is dizzy and carried.
 *
 * ACTS (boss.act). `dur` is the full length of each of them, 0 when it is open-ended.
 *   enter 1.0    he drops down from above (intro). After a loss only this
 *   show 4.9     SHOW, in the intro: the planets circle, he whistles and they stop (0.9). Two of them roll home by themselves (1.9, 2.7), it gets dark and he shivers. Then he blows himself up and they roll away (3.9)
 *   shine 3.8    he basks in his light. Nothing is dangerous
 *   aim 1.6      his lighthouse looks at somebody, the line on the ground shows where its beam begins. 
 *   beam 1.8     the beam is on and turns by `x.sweep` radians in all, `x.turn` 1 or -1 is the way: away from somebody who has stepped aside. From stage 2 on there is another one on the other side. Behind a planet that lies on the ground there is shadow
 *   woozy 8      all planets are home, it is dark, he shivers. KICK HERE
 *   pop 1.7      he spins with fright, the lane turns to its next place, and all planets roll away
 *   wake 0.9     nobody kicked. One planet rolls out again
 *   dizzy        small, he can be lifted. Then carried, flying, jailed
 *
 * STAGES. 1: two planets. 2: three, and two beams. 3: three, and when two are home a comet comes down on one of them and knocks it out, once.
 *
 * PARTS. parts[0] to parts[2]: the planets from the inside, see quasar-planets.ts. In stage 1 the third one is "away". parts[3] "comet": act "none", or "fall" while it comes down on `pos`.
 *
 * X
 *   cup      the angle of the lane, seen from the middle (a heading)
 *   dark     0 to 1: the eclipse
 *   homes    how many are home, and `need` how many it takes
 *   beam     the heading of the beam, `turn` its way, `sweep` how far it turns in all, `beams` 1 or 2
 *   roll     number of the planet that is rolled now, or -1. `pick`: the one that the sign is about
 *   px, pz   where he looks
 *   m0, m1   ids of the lines of the beams, or 0. m2 the ring of the comet
 *   (own memory of the rules: count, hits, comets, seen, waits, those of the planets and of aid.ts)
 *
 * EVENTS { type: "boss", what }
 *   rise, whistle, roll (a planet starts to roll), home (`pos` the planet, `x.homes` counts), out (one rolls away), dark (the eclipse begins), light (it is over), aim, beam, clink (a ball met a planet),
 *   comet (it comes), crash (it has hit), woozy, pat (a ball in vain), pop, wake, teach, end.
 */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { aidX, beginLesson, gotOn, hammers, stepAid, teacherOf, wantsLesson, waitsForHim } from "../aid.ts";
import { bossPrey } from "../attack.ts";
import { hitHero } from "../caught.ts";
import { covers, endWarning, findWarning, warnLine, warnRing } from "../danger.ts";
import { approach, clamp, dirX, dirZ, distToLine, headingOf, hyp, turnTo, wrap } from "../math.ts";
import { BALL } from "../tuning.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, say, units, type World } from "../world.ts";
import { makeBulk, makeSpot, type BossRules, type Bulk, type Spot } from "./boss.ts";
import { LANE, ORBITS, PARK, PUSH, ahead, behind, clink, makePlanet, orbitPlace, place, pushes, rollOut, stepPlanet, touches, wayHome, type Planet } from "./quasar-planets.ts";

const R = 1.6, SMALL = 0.5;
const TIME = { enter: 1, show: 4.9, woozy: 8, pop: 1.7, wake: 0.9, dizzy: 8 };
/** For each stage: how many planets, how long he basks, how long the beam turns and how far, and how many beams. */
const STAGE = [{ need: 2, shine: 4.1, beam: 1.8, sweep: 0.75, beams: 1 }, { need: 3, shine: 3.8, beam: 2, sweep: 0.8, beams: 2 }, { need: 3, shine: 3.6, beam: 2.1, sweep: 0.9, beams: 2 }];
/** Where the lane is, never straight before the camera, and how far from it each planet lies at first. */
const LANES = [2.2, -2.3, 1.75];
const STARTS = [[1.9, -2.1, 0], [2.3, -1.9, 1.5], [-2.5, 2.1, -1.6]];
export const BEAM = { from: 1.3, to: 17, w: 2.3 };
const COMET = { r: 2.3, more: 0.5, away: 1.35 };

const boss = (w: World) => w.state.boss!;
const planets = (b: Boss) => b.parts! as Planet[];
const FIGHT = new Set(["shine", "aim", "beam"]);
const AWAKE = new Set([...FIGHT, "woozy", "wake"]);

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
function drop(w: World, b: Boss, comet = true): void {
  for (const m of comet ? ["m0", "m1", "m2"] : ["m0", "m1"]) {
    if (b.x[m]) endWarning(w, b.x[m]);
    b.x[m] = 0;
  }
  if (comet) go(b.parts![3], "none");
}
const used = (b: Boss) => STAGE[b.stage - 1].need;

/** All planets roll away to where they lie at the beginning of this stage. */
function scatter(b: Boss, dur: number): void {
  for (let i = 0; i < used(b); i++) {
    const p = planets(b)[i];
    if (p.act === "away") place(p, i, b.x, b.x.cup + STARTS[b.stage - 1][i] * 1.4);
    // From where it is, the way that leads round the outside of the lane.
    const goal = LANES[b.stage - 1] + STARTS[b.stage - 1][i], from = b.x[`a${i}`];
    rollOut(p, i, b.x, from + wrap(goal - from), dur * (0.75 + 0.1 * i));
  }
  b.x.homes = 0;
  b.x.comets = 0;
}
function shine(w: World, b: Boss, more = 0): void {
  drop(w, b, false);
  go(b, "shine", STAGE[b.stage - 1].shine + w.tune.bossRest - 2.4 + 0.6 * Math.min(2, b.x.shows) + more);
}

// --- The beam of the lighthouse
function layBeam(w: World, b: Boss): void {
  const s = STAGE[b.stage - 1];
  b.x.beams = s.beams;
  b.x.sweep = s.sweep;
  for (let k = 0; k < s.beams; k++) {
    const h = b.x.beam + k * Math.PI, from: V3 = [PARK.x + dirX(h) * BEAM.from, 0, PARK.z + dirZ(h) * BEAM.from];
    b.x[`m${k}`] = warnLine(w, from, PARK.x + dirX(h) * BEAM.to, PARK.z + dirZ(h) * BEAM.to, BEAM.w, w.tune.bossWarn).id;
  }
}
function turnBeam(w: World, b: Boss): void {
  // It stands still for a moment before it begins to turn.
  const k = clamp((b.t - 0.25) / (b.dur - 0.35), 0, 1), h0 = b.x.beam + b.x.turn * b.x.sweep * k;
  for (let i = 0; i < b.x.beams; i++) {
    const d = findWarning(w, b.x[`m${i}`]);
    if (d?.shape.kind !== "line") continue;
    const h = h0 + i * Math.PI;
    d.pos[0] = PARK.x + dirX(h) * BEAM.from;
    d.pos[2] = PARK.z + dirZ(h) * BEAM.from;
    d.shape.to[0] = PARK.x + dirX(h) * BEAM.to;
    d.shape.to[2] = PARK.z + dirZ(h) * BEAM.to;
    for (const u of units(w)) if (u.side === "hero" && covers(d, u.pos[0], u.pos[2]) && !inShadow(b, u.pos)) hitHero(w, u, "beam");
  }
}
/** Behind a planet that lies on the ground the light does not reach. */
export function inShadow(b: Boss, p: V3): boolean {
  const d = hyp(p[0] - PARK.x, p[2] - PARK.z), h = headingOf(p[0] - PARK.x, p[2] - PARK.z);
  for (let i = 0; i < 3; i++) {
    if (planets(b)[i].act !== "loose" || d < ORBITS[i].r) continue;
    if (Math.abs(wrap(h - b.x[`a${i}`])) * ORBITS[i].r < ORBITS[i].ball) return true;
  }
  return false;
}

// --- The comet of stage 3
function callComet(w: World, b: Boss): void {
  const at0 = planets(b).findIndex((p) => p.act === "home"), c = b.parts![3];
  if (at0 < 0) return;
  b.x.comets++;
  orbitPlace(at0, b.x.cup, c.pos);
  c.heading = at0;
  b.x.m2 = warnRing(w, c.pos[0], c.pos[2], COMET.r, w.tune.bossWarn + COMET.more).id;
  go(c, "fall", w.tune.bossWarn + COMET.more);
  tell(w, "comet", c.pos);
}
function stepComet(w: World, b: Boss): void {
  const c = b.parts![3];
  c.t += STEP;
  if (c.act !== "fall") return;
  const d = findWarning(w, b.x.m2);
  if (d && d.t < d.dur) return;
  if (d) {
    for (const u of units(w)) if (u.side === "hero" && covers(d, u.pos[0], u.pos[2])) hitHero(w, u, "comet");
    endWarning(w, d.id);
  }
  b.x.m2 = 0;
  go(c, "none");
  tell(w, "crash", c.pos);
  if (planets(b)[c.heading].act === "home") sendOut(w, b, c.heading, COMET.away);
}
function sendOut(w: World, b: Boss, i: number, far: number): void {
  rollOut(planets(b)[i], i, b.x, b.x[`a${i}`] + far * Math.sign(STARTS[b.stage - 1][i]), 1);
  b.x.homes--;
  tell(w, "out", planets(b)[i].pos);
}

// --- What he does
/** All are home: it gets dark, and he is afraid. */
function eclipse(w: World, b: Boss): void {
  drop(w, b);
  gotOn(b);
  b.x.waits = 0;
  tell(w, "dark");
  if (b.stage < 3) go(b, "woozy", TIME.woozy + w.tune.dizzyMore);
  else {
    go(b, "dizzy", TIME.dizzy + w.tune.dizzyMore);
    say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
  }
  tell(w, "woozy");
}
/** The planets, and who rolls them. */
function stepPlanets(w: World, b: Boss): void {
  const fights = w.state.phase === "boss" && FIGHT.has(b.act), a = active(w), list = planets(b);
  const helper = b.x.teach && fights ? teacherOf(w) : null;
  if (b.x.teach && !helper) b.x.teach = 0;
  b.x.roll = -1;
  for (let i = 0; i < used(b); i++) {
    const p = list[i];
    if (p.act === "away") continue;
    if (!fights && p.act === "loose") {
      p.t += STEP;
      continue;
    }
    const what = stepPlanet(w, p, i, b.x, b.x.cup, i === b.x.pick ? helper : null);
    if (p.act === "loose" && Math.abs(b.x[`v${i}`]) > 0.5) b.x.roll = i;
    if (what === "roll") tell(w, "roll", p.pos);
    if (what !== "home") continue;
    b.x.homes++;
    b.x.teach = 0;
    b.x.vain = Math.max(0, b.x.vain - 15);
    if (b.x.pick === i) b.x.pick = -1;
    tell(w, "home", p.pos);
    if (b.stage === 3 && b.x.homes === 2 && b.x.comets < 1) callComet(w, b);
  }
  if (!fights) return;
  // The sign is about the one that he touches, or walks to, or the nearest. It stays with one, and does not jump to and fro.
  let best = -1, far = Infinity;
  for (let i = 0; i < used(b); i++) {
    if (list[i].act !== "loose") continue;
    const points = w.stick !== null && Math.abs(wrap(w.stick - headingOf(list[i].pos[0] - a.pos[0], list[i].pos[2] - a.pos[2]))) < 0.5;
    const d = touches(list[i], i, a) ? -5 : flatDist(list[i].pos, a.pos) - (b.x.pick === i ? 3 : 0) - (points ? 3 : 0);
    if (d < far) {
      far = d;
      best = i;
    }
  }
  if (!b.x.teach || list[b.x.pick]?.act !== "loose") b.x.pick = best;
  if (b.x.homes >= used(b)) eclipse(w, b);
}
const ACTS: Record<string, (w: World, b: Boss) => void> = {
  enter(w, b) {
    look(b, active(w).pos, 9);
    if (b.t < b.dur || w.state.brief) return;
    go(b, "show", TIME.show);
  },
  show(w, b) {
    look(b, active(w).pos, 6);
    const list = planets(b);
    for (let i = 0; i < 2; i++) {
      const a = b.x.cup + STARTS[0][i], from = 1.9 + i * 0.8;
      if (b.t < 0.9) {
        const was = b.x[`a${i}`];
        place(list[i], i, b.x, a - 2.2 * (0.9 - b.t) * (i ? 0.8 : 1.2));
        list[i].heading += (wrap(b.x[`a${i}`] - was) * ORBITS[i].r) / ORBITS[i].ball;
      } else if (now(b, from - 0.75)) rollOut(list[i], i, b.x, a - STARTS[0][i], 0.75);
      else if (now(b, from)) {
        go(list[i], "home");
        b.x.homes++;
        tell(w, "home", list[i].pos);
      }
    }
    if (now(b, 0.9)) tell(w, "whistle");
    if (now(b, 2.75)) tell(w, "dark");
    if (now(b, 3.9)) {
      tell(w, "light");
      scatter(b, 0.95);
    }
  },
  shine(w, b) {
    look(b, active(w).pos, 2.5);
    if (b.x.teach) {
      b.dur = Math.max(b.dur, b.t + 0.8);
      return;
    }
    if (wantsLesson(w, b) && planets(b)[b.x.pick]?.act === "loose") {
      beginLesson(b);
      tell(w, "teach");
      return;
    }
    if (b.t < b.dur || waitsForHim(w, b) || b.x.m2) return;
    b.x.count++;
    const p = bossPrey(w).pos;
    b.x.beam = headingOf(p[0] - PARK.x, p[2] - PARK.z);
    go(b, "aim", w.tune.bossWarn);
    layBeam(w, b);
    tell(w, "aim");
  },
  aim(w, b) {
    b.heading = turnTo(b.heading, b.x.beam, 5 * STEP);
    if (b.t < b.dur) return;
    // Whoever has stepped aside is safe: it turns the other way. Far out it is faster than anybody runs.
    const p = bossPrey(w).pos, off = wrap(headingOf(p[0] - PARK.x, p[2] - PARK.z) - b.x.beam), far = Math.abs(off) * flatDist(p, b.pos);
    b.x.turn = far > 0.6 && far < 7 ? -Math.sign(off) : b.x.count % 2 ? 1 : -1;
    go(b, "beam", STAGE[b.stage - 1].beam);
    tell(w, "beam");
  },
  beam(w, b) {
    turnBeam(w, b);
    if (b.t >= b.dur) shine(w, b);
  },
  woozy(w, b) {
    if (b.t < 1.5) look(b, active(w).pos, 3.4);
    if (w.state.grabs === "toss" && b.x.waits < 6) {
      b.x.waits += STEP;
      b.t -= STEP;
    }
    if (b.t >= b.dur) wake(w, b);
  },
  wake(w, b) {
    look(b, active(w).pos, 5);
    if (b.t >= b.dur) shine(w, b);
  },
  pop(w, b) {
    b.x.cup = wrap(b.x.cup + wrap(LANES[b.stage - 1] - b.x.cup) * Math.min(1, STEP * 6));
    look(b, active(w).pos, 6);
    if (now(b, 0.2)) tell(w, "light");
    if (now(b, 0.4)) scatter(b, 1.2);
    if (b.t < b.dur) return;
    b.x.cup = LANES[b.stage - 1];
    shine(w, b, 1);
  },
  dizzy(w, b) {
    if (b.t < 1.5) look(b, active(w).pos, 3.4);
    if (b.x.shows && w.tune.aid && !hammers(b)) meet(w, b);
    if (b.t >= b.dur) wake(w, b);
  },
  carried() {},
  flying() {},
  jailed(w, b) {
    if (b.t >= b.dur && w.state.phase !== "won") win(w);
  },
};
/** Small as he is, he toddles to a player who needed a lesson and does not find him. */
function meet(w: World, b: Boss): void {
  const a = active(w).pos, d = flatDist(a, b.pos);
  if (d < 1.8) return;
  b.pos[0] += ((a[0] - b.pos[0]) / d) * 1.4 * STEP;
  b.pos[2] += ((a[2] - b.pos[2]) / d) * 1.4 * STEP;
}
/** Nobody has used it: one planet rolls out again, or two for whoever only hammers. */
function wake(w: World, b: Boss): void {
  b.pos[0] = PARK.x;
  b.pos[2] = PARK.z;
  b.x.waits = 0;
  go(b, "wake", TIME.wake);
  tell(w, "wake");
  tell(w, "light");
  sendOut(w, b, used(b) - 1, 1.3);
  if (hammers(b)) sendOut(w, b, 0, 2);
}
/** A kick in the dark: he jumps with fright. */
function hit(w: World, b: Boss): void {
  say(w, { type: "ballHit", unit: BOSS, pos: at(b.pos), row: 0 });
  gotOn(b);
  b.stage++;
  b.x.need = used(b);
  go(b, "pop", TIME.pop);
  tell(w, "pop");
}

const bodySpot = makeSpot(BOSS);
const some: Spot[] = [];
const body = makeBulk(0, R);
const balls = ORBITS.map((o) => makeBulk(0, o.ball + 0.5));
const solid: Bulk[] = [];
const shown: V3[] = [];
const stand: V3 = [0, 0, 0];
const cupAt: V3 = [0, 0, 0];
const over: V3 = [0, 0, 0];
/** The arrow stands over his lighthouse, not before his face. */
function above(b: Boss, y: number): V3 {
  over[0] = b.pos[0];
  over[1] = y;
  over[2] = b.pos[2];
  return over;
}

export const quasar: BossRules = {
  intro: TIME.enter + TIME.show - 0.05,
  progress: ["home"],
  create(w, stage) {
    const a = active(w).pos;
    const b: Boss = {
      id: "quasar", pos: [PARK.x, 0, PARK.z], vel: [0, 0, 0], heading: headingOf(a[0] - PARK.x, a[2] - PARK.z), stage, act: "enter", t: 0, dur: TIME.enter, size: 1, solid: 0,
      parts: [...ORBITS.map((_, i) => makePlanet(i)), { id: "comet", pos: [0, 0, 0], heading: 0, act: "none", t: 0, dur: 0 }],
      x: { cup: LANES[stage - 1], dark: 0, homes: 0, need: STAGE[stage - 1].need, beam: 0, turn: 1, sweep: 0, beams: 1, roll: -1, pick: -1, px: a[0], pz: a[2], m0: 0, m1: 0, m2: 0, count: 0, comets: 0, seen: 0, waits: 0, v0: 0, v1: 0, v2: 0, f0: 0, f1: 0, f2: 0, g0: 0, g1: 0, g2: 0, a0: 0, a1: 0, a2: 0, ...aidX() },
    };
    for (let i = 0; i < 3; i++) {
      place(planets(b)[i], i, b.x, b.x.cup + STARTS[stage - 1][i]);
      if (i >= used(b)) planets(b)[i].act = "away";
    }
    return b;
  },
  begin(w) {
    const b = boss(w);
    b.size = 1;
    b.x.homes = b.x.comets = b.x.count = 0;
    b.x.pick = -1;
    for (let i = 0; i < used(b); i++) {
      place(planets(b)[i], i, b.x, b.x.cup + STARTS[b.stage - 1][i]);
      go(planets(b)[i], "loose");
      b.x[`v${i}`] = 0;
    }
    drop(w, b);
    shine(w, b, 1.4);
  },
  step(w) {
    const b = boss(w);
    b.t += STEP;
    stepAid(w, b);
    ACTS[b.act](w, b);
    if (b.act !== "show" || planets(b).some((p) => p.act === "out")) stepPlanets(w, b);
    stepComet(w, b);
    const dark = b.act === "woozy" || b.act === "dizzy" || b.act === "carried" || b.act === "flying" || (b.act === "show" && b.t > 2.75 && b.t < 3.9);
    b.x.dark = approach(b.x.dark, dark ? 1 : 0, STEP * (dark ? 1.6 : 2.2));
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
    if (AWAKE.has(b.act)) {
      body.x = b.pos[0];
      body.z = b.pos[2];
      solid.push(body);
    }
    planets(b).slice(0, 3).forEach((p, i) => {
      if (p.act !== "loose" && p.act !== "out") return;
      balls[i].x = p.pos[0];
      balls[i].z = p.pos[2];
      solid.push(balls[i]);
    });
    return solid;
  },
  ball(w, x, z, tx, tz) {
    const b = boss(w);
    if (b.x.seen === w.kick.id) return null;
    const l = hyp(tx - x, tz - z) || 1;
    for (let i = 0; i < 3; i++) {
      const p = planets(b)[i];
      if (p.act !== "loose" || distToLine(p.pos[0], p.pos[2], x, z, tx, tz) > ORBITS[i].ball + BALL.r) continue;
      b.x.seen = w.kick.id;
      clink(p, i, b.x, (tx - x) / l, (tz - z) / l);
      say(w, { type: "ballBlocked", pos: [tx, 0.45, tz], why: "wall" });
      tell(w, "clink", p.pos);
      return "blocked";
    }
    if (!AWAKE.has(b.act) || distToLine(b.pos[0], b.pos[2], x, z, tx, tz) > R + BALL.r) return null;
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
    return b.act === "dizzy" && hyp(b.pos[0] - x, b.pos[2] - z) < reach ? BOSS : null;
  },
  posOf: (w) => boss(w).pos,
  turn(w, _id, heading) {
    boss(w).heading = heading;
  },
  show(w) {
    const b = boss(w);
    shown.length = 0;
    if (FIGHT.has(b.act) && b.x.pick >= 0) shown.push(planets(b)[b.x.pick].pos);
    return shown;
  },
  /** In a lesson the partner runs behind the planet and rolls it. */
  across(w) {
    const b = boss(w);
    return b.x.teach && b.x.pick >= 0 ? behind(b.x, b.x.pick, b.x.cup, stand) : null;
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
    tell(w, "light");
    tell(w, "end");
  },
  hint(w) {
    const b = boss(w);
    if (b.act === "dizzy") return { hint: "grab", at: above(b, 1.5) };
    if (b.act === "woozy") return { hint: "kick", at: above(b, 3.5), first: true };
    if (!FIGHT.has(b.act) || b.x.pick < 0) return null;
    const i = b.x.pick, p = planets(b)[i];
    if (p.act !== "loose") return null;
    return pushes(p, i, b.x, b.x.cup, active(w)) ? { hint: LANE[i], at: ahead(b.x, i, b.x.cup, cupAt) } : { hint: PUSH[i], at: behind(b.x, i, b.x.cup, stand) };
  },
};
/** The way in which the planet of the sign has to roll, for the picture: 1 clockwise, -1 the other way. */
export const wayOf = (b: Boss, i: number) => wayHome(b.x, i, b.x.cup);
