/** Jumbo sees a lit runway from the air, descends along it, then rolls gently to a stop. */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { RUNWAY } from "../../worlds/cloudport.ts";
import { aidX, beginLesson, gotOn, stagger, stepAid, teacherOf, waitsForHim, wantsLesson } from "../aid.ts";
import { bossPrey } from "../attack.ts";
import { hitHero } from "../caught.ts";
import { covers, endWarning, findWarning, warnLine } from "../danger.ts";
import { headingOf, hyp, wrap } from "../math.ts";
import { FULL_ROW, SHORT_ROW, airportEvent, go, grabLamp, putOut, runway, saveLamp, stepLights, switchLamp, warnedLamp, type Lights } from "../runway.ts";
import { win } from "../waves.ts";
import { BOSS, at, flatDist, say, units, type World } from "../world.ts";
import type { BossRules } from "./boss.ts";

const TIME = { enter: 1.03, loop: 7.5, gust: 0.55, approach: 1.58, land: 1.7, taxi: 0.84, takeoff: 1.26, dizzy: 9.5 };
const AIR = { start: -2.43, radX: 8.75, radZ: 9.05, midZ: -1.65, speed: 0.7 };
const TURN = { width: 3.6, outer: 6.4 };
const SMALL = 0.48, R = 1.2, SOUTH = Math.PI;
const SWITCHING = new Set(["loop", "aim", "gust"]);
const LIMP = new Set(["dizzy", "carried", "flying", "jailed"]);
type Plane = Boss & Lights;
const plane = (w: World) => w.state.boss as Plane;
const tell = (w: World, name: string, p = plane(w).pos) => airportEvent(w, name, p);
const layout = (stage: number) => runway(stage === 3 ? SHORT_ROW : FULL_ROW, stage === 3);

function resetLights(b: Plane): void {
  const row = layout(b.stage);
  b.parts = row.parts;
  Object.assign(b.x, row.x);
  b.x.winds = 0;
}

function loopPos(a: number): V3 {
  return [Math.sin(a) * AIR.radX, 4.15 + 0.47 * Math.sin(a * 2 - 0.25), AIR.midZ + Math.cos(a) * AIR.radZ];
}
const loopHeading = (a: number) => headingOf(Math.cos(a) * AIR.radX, -Math.sin(a) * AIR.radZ);
const near = (b: Plane) => b.stage === 3 ? 4.5 : 5.25;
const far = (b: Plane) => b.stage === 3 ? -6.0 : -11.0;
const progress = (b: Plane) => Math.min(1, b.t / b.dur);

function path(b: Plane, act: string, dur: number): void {
  [b.x.sx, b.x.sy, b.x.sz] = b.pos;
  b.x.fromHeading = b.heading;
  b.x.fromBank = b.x.bank;
  go(b, act, dur);
}
function to(b: Plane, p: V3, heading: number, k: number, bank = 0): void {
  b.pos[0] = b.x.sx + (p[0] - b.x.sx) * k;
  b.pos[1] = b.x.sy + (p[1] - b.x.sy) * k;
  b.pos[2] = b.x.sz + (p[2] - b.x.sz) * k;
  b.heading = b.x.fromHeading + wrap(heading - b.x.fromHeading) * k;
  b.x.bank = b.x.fromBank + (bank - b.x.fromBank) * k;
}
function flyLoop(b: Plane): void {
  b.x.phase += AIR.speed * STEP;
  b.pos = loopPos(b.x.phase);
  b.heading = loopHeading(b.x.phase);
  b.x.bank = 0.28 + 0.05 * Math.sin(b.x.phase);
}
function loop(w: World, b: Plane): void {
  go(b, "loop", TIME.loop + w.tune.bossRest * 0.4);
}

function clearWind(w: World, b: Plane): void {
  if (b.x.m0) endWarning(w, b.x.m0);
  b.x.m0 = 0;
  saveLamp(b);
}
function startGust(w: World, b: Plane): void {
  b.x.out = b.stage < 2 ? -1 : warnedLamp(b);
  if (b.x.out >= 0) b.x.winds++;
  const p = b.x.out < 0 ? bossPrey(w).pos : b.parts[b.x.out].pos;
  const delay = Math.max(1.4, w.tune.bossWarn);
  b.x.m0 = warnLine(w, [p[0] - TURN.outer, 0, p[2]], p[0] + TURN.outer, p[2], TURN.width, delay).id;
  go(b, "aim", delay);
  tell(w, "warn", p);
}

function approach(w: World, b: Plane): void {
  clearWind(w, b);
  b.x.showed = 1;
  b.x.teach = 0;
  path(b, "approach", b.x.demo ? 0.73 : TIME.approach);
  tell(w, "approach", [0, 0, far(b)]);
}
function takeoff(w: World, b: Plane): void {
  b.x.phase = 0.25;
  path(b, "takeoff", b.x.demo ? 0.62 : TIME.takeoff);
  tell(w, "takeoff");
}

function light(w: World, b: Plane, i: number): boolean {
  const next = i === b.x.next;
  if (!switchLamp(w, b, i)) return false;
  if (next && !b.x.demo) {
    gotOn(b);
    if (b.stage >= 2 && b.x.winds === 0 && b.act === "loop") b.dur = Math.min(b.dur, b.t + 0.35);
  }
  if (b.x.next < 0) approach(w, b);
  return true;
}

function help(w: World, b: Plane): boolean {
  if (b.x.teach) {
    const u = teacherOf(w);
    if (!u) { b.x.teach = 0; return true; }
    b.x.lesson += STEP;
    if (flatDist(u.pos, b.parts[b.x.next].pos) < 1.5 || b.x.lesson > 4.8) {
      light(w, b, b.x.next);
      if (b.act === "loop") loop(w, b);
    }
    return true;
  }
  if (!wantsLesson(w, b)) return false;
  beginLesson(b);
  b.x.lesson = 0;
  tell(w, "teach", b.parts[b.x.next].pos);
  return true;
}

const ACTS: Record<string, (w: World, b: Plane) => void> = {
  enter(w, b) {
    to(b, loopPos(b.x.phase), loopHeading(b.x.phase), progress(b), 0.24);
    if (b.t < b.dur || w.state.brief) return;
    b.x.demo = 1;
    loop(w, b);
    tell(w, "ready");
  },
  loop(w, b) {
    flyLoop(b);
    if (b.x.demo) {
      if (!b.x.showed && b.x.next >= 0 && b.t >= 0.34 + 0.48 * b.x.lit) light(w, b, b.x.next);
      return;
    }
    if (b.t < b.dur || waitsForHim(w, b) || help(w, b)) return;
    startGust(w, b);
  },
  aim(w, b) {
    flyLoop(b);
    const warning = findWarning(w, b.x.m0);
    if (warning && warning.t < warning.dur) return;
    if (warning) {
      for (const u of units(w)) if (u.side === "hero" && covers(warning, u.pos[0], u.pos[2])) hitHero(w, u, "gust");
      const z = warning.pos[2], to = warning.shape.kind === "line" ? warning.shape.to[0] : warning.pos[0];
      tell(w, "gust", [(warning.pos[0] + to) / 2, 0, z]);
    }
    putOut(w, b);
    clearWind(w, b);
    go(b, "gust", TIME.gust);
  },
  gust(w, b) {
    flyLoop(b);
    if (b.t >= b.dur) loop(w, b);
  },
  approach(w, b) {
    to(b, [0, 3.15, far(b)], SOUTH, progress(b));
    if (b.t < b.dur) return;
    path(b, "land", b.x.demo ? 1.07 : TIME.land);
  },
  land(w, b) {
    const k = progress(b);
    to(b, [0, 0, near(b)], SOUTH, k);
    b.pos[1] = b.x.sy * (1 - k) ** 1.4;
    if (b.t < b.dur) return;
    path(b, "taxi", b.x.demo ? 0.55 : TIME.taxi);
    tell(w, "land");
  },
  taxi(w, b) {
    const k = progress(b);
    to(b, [0, 0, 7.56], SOUTH, 1 - (1 - k) ** 2);
    if (b.t <= STEP) tell(w, "taxi");
    if (b.t < b.dur) return;
    if (b.x.demo) { takeoff(w, b); return; }
    if (b.stage < 3) {
      b.stage++;
      resetLights(b);
      takeoff(w, b);
      return;
    }
    go(b, "dizzy", TIME.dizzy + w.tune.dizzyMore + Math.min(2, b.x.shows));
    say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
    tell(w, "full");
  },
  takeoff(w, b) {
    const k = progress(b);
    const dest = loopPos(b.x.phase);
    to(b, dest, loopHeading(b.x.phase), k, 0.28);
    b.pos[1] = dest[1] * k * k;
    if (b.t >= b.dur) loop(w, b);
  },
  dizzy(w, b) {
    stagger(w, b, 1.55, R);
    if (b.t < b.dur) return;
    // One lamp has gone dark while he sat. Keep the rest of the runway lit.
    b.x.out = warnedLamp(b);
    putOut(w, b);
    saveLamp(b);
    takeoff(w, b);
  },
  carried(_w, b) { b.size += (SMALL - b.size) * Math.min(1, STEP * 13); },
  flying() {},
  jailed(w, b) { if (b.t >= b.dur && w.state.phase !== "won") win(w); },
};

export const jumbo: BossRules = {
  intro: 5.9,
  progress: ["light", "land"],
  create(w, stage) {
    const pos = at(w.spec.bossStart), row = layout(stage);
    return {
      id: "jumbo", stage, pos, vel: [0, 0, 0], heading: -0.62, act: "enter", t: 0, dur: TIME.enter, size: 1, solid: 0,
      x: {
        ...row.x, ...aidX(), demo: 0, showed: 0, m0: 0, winds: 0, lesson: 0, bank: -0.24, phase: AIR.start,
        sx: pos[0], sy: pos[1], sz: pos[2], fromHeading: -0.62, fromBank: -0.24,
      },
      parts: row.parts,
    } as Plane;
  },
  begin(w) {
    const b = plane(w);
    b.x.demo = 0;
    resetLights(b);
    if (b.act !== "takeoff") loop(w, b);
  },
  step(w) {
    const b = plane(w);
    b.t += STEP;
    stepAid(w, b);
    stepLights(b);
    ACTS[b.act](w, b);
    if (!LIMP.has(b.act)) b.size = 1;
  },
  spots() { return []; },
  bulks() { return []; },
  ball() { return null; },
  bomb() { return false; },
  grab(x, z, reach, w) {
    const b = plane(w);
    if (b.act === "dizzy" && hyp(b.pos[0] - x, b.pos[2] - z) < reach) return BOSS;
    return SWITCHING.has(b.act) && !b.x.demo ? grabLamp(b, x, z, reach) : null;
  },
  pull(w, id) { return id !== BOSS && light(w, plane(w), -2 - id); },
  posOf(w, id) {
    const b = plane(w);
    return id === BOSS ? b.pos : b.parts[-2 - id].pos;
  },
  across(w) {
    const b = plane(w);
    return (b.x.demo || b.x.teach) && b.x.next >= 0 ? b.parts[b.x.next].pos : null;
  },
  turn(w, _id, heading) { plane(w).heading = heading; },
  carried(w) { go(plane(w), "carried"); },
  thrown(w) { const b = plane(w); b.size = SMALL; go(b, "flying"); },
  plopped(w) { go(plane(w), "dizzy", 3.4 + w.tune.dizzyMore); },
  jailed(w) {
    const b = plane(w), d = w.ground.door;
    b.pos = [d.x - d.nx * 2, 0, d.z - d.nz * 2];
    go(b, "jailed", 2.4);
    tell(w, "end");
  },
  hint(w) {
    const b = plane(w), i = b.x.next;
    if (!SWITCHING.has(b.act) || b.x.demo || b.x.teach || i < 0) return null;
    return { hint: b.x.missing === i ? "relight" : "lamp", at: RUNWAY[i] };
  },
};
