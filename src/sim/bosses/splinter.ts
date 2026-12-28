/** Lead Splinter onto one end of a seesaw and stomp the peg in the raised wood. */
import { HOVER, STEP, type Boss, type V3 } from "../../contract.ts";
import { SPLINTER_BOARDS, SPLINTER_HALF, SPLINTER_PEGS } from "../../worlds/sawdust.ts";
import { aidX, beginLesson, gotOn, stepAid, teacherOf, waitsForHim, wantsLesson } from "../aid.ts";
import { bossPrey } from "../attack.ts";
import { hitHero } from "../caught.ts";
import { covers, endWarning, findWarning, warnRing } from "../danger.ts";
import { clamp, headingOf, hyp, turnTo } from "../math.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, isFit, say, setAct, units, type Body, type World } from "../world.ts";
import type { BossRules } from "./boss.ts";
import { glide } from "./move.ts";

type Part = NonNullable<Boss["parts"]>[number];
const TIME = { enter: 0.82, mount: 0.35, straight: 0.38, stamp: 0.38, settle: 0.72, clack: 0.55, first: 9.2, warn: 1.72 };
const RING = { r: 2.37, interval: [8.5, 7.5, 7.2] };
const TILT = [0.17, 0.21, 0.25];
const ANGLES = ["tiltA", "tiltB"] as const, DEPTH = ["d0", "d1", "d2"] as const;
const SEAT = 1.55, FOOT = 0.25, SMALL = 0.46;
const LIMP = new Set(["dizzy", "carried", "flying", "jailed"]);
const boss = (w: World) => w.state.boss!;
const parts = (b: Boss) => b.parts!;
const pegs = (b: Boss) => SPLINTER_PEGS[b.stage - 1];
const peg = (b: Boss, i = b.x.peg) => parts(b)[2 + i];
const lure = (b: Boss) => parts(b)[5];
const foot = (b: Boss) => parts(b)[6];
const playing = (w: World) => w.state.boss?.id === "splinter" && !LIMP.has(w.state.boss.act);
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: boss(w).stage });

function go(b: Boss, act: string, dur = 0): void {
  b.act = act;
  b.t = 0;
  b.dur = dur;
}
function mark(p: Part, act: string): void {
  if (p.act === act) return;
  p.act = act;
  p.t = 0;
}
function boardHeight(b: Boss, board: number, z: number): number {
  const p = SPLINTER_BOARDS[board];
  return p[1] + (z - p[2]) * Math.sin(b.x[ANGLES[board]]);
}
function loadSpot(b: Boss): V3 {
  const p = SPLINTER_BOARDS[b.x.board], z = p[2] + b.x.side * 2.42;
  return [p[0], boardHeight(b, b.x.board, z), z];
}
function stopWarning(w: World, b: Boss): void {
  if (b.x.m0) endWarning(w, b.x.m0);
  b.x.m0 = 0;
}
function setupPeg(b: Boss): void {
  const spec = pegs(b)[b.x.peg];
  b.x.board = spec.board;
  b.x.side = -Math.sign(spec.z);
  b.x.straight = Number(!spec.bent);
  b.x.depth = b.x.pressure = b.x.queue = b.x.loaded = b.x.stomper = 0;
  const p = SPLINTER_BOARDS[spec.board];
  lure(b).pos = [p[0], 0.04, p[2] + b.x.side * 5.1];
  mark(lure(b), "live");
  mark(foot(b), "off");
}
function reset(b: Boss): void {
  b.x.peg = b.x.seated = b.x.tilt = b.x.tiltA = b.x.tiltB = b.x.impact = b.x.elapsed = 0;
  b.x.nextClack = TIME.first;
  for (const key of DEPTH) b.x[key] = 0;
  setupPeg(b);
}
function layout(b: Boss): void {
  const list = pegs(b);
  for (const [i] of SPLINTER_BOARDS.entries()) {
    const active = list.some((p) => p.board === i);
    mark(parts(b)[i], b.x.loaded && b.x.board === i ? "loaded" : active ? "free" : "off");
  }
  for (let i = 0; i < 3; i++) {
    const a = list[i], p = peg(b, i);
    if (!a) {
      mark(p, "off");
      continue;
    }
    const center = SPLINTER_BOARDS[a.board], z = center[2] + a.z;
    p.pos = [center[0] + a.x, boardHeight(b, a.board, z), z];
    if (i < b.x.seated) mark(p, "seated");
    else if (i !== b.x.peg || !b.x.loaded || -b.x.side * b.x.tilt < 0.085) mark(p, "covered");
    else if (b.act === "stamp" || b.act === "straighten") mark(p, "strike");
    else mark(p, b.x.straight ? "loose" : "bent");
  }
  if (b.x.peg >= list.length) return;
  foot(b).pos = at(peg(b).pos);
  mark(foot(b), !b.x.loaded ? "off" : b.stage < 3 || b.x.pressure >= 1 ? "ready" : "live");
}
function rock(b: Boss): void {
  b.x.impact = Math.max(0, b.x.impact - 1.9 * STEP);
  for (const [i, name] of ANGLES.entries()) {
    const weighted = b.x.loaded && b.x.board === i;
    const sign = -b.x.side;
    const wobble = 0.038 * b.x.impact * Math.sin(b.t * 22);
    const target = weighted ? sign * (TILT[b.stage - 1] + wobble) : 0;
    b.x[name] += (target - b.x[name]) * 8.5 * STEP;
  }
  b.x.tilt = b.x[ANGLES[b.x.board]];
  if (b.x.loaded) b.pos[1] = loadSpot(b)[1];
}
function actor(w: World, b: Boss): Body | null {
  return b.x.demo || b.x.teach ? teacherOf(w) : active(w);
}
function nextWarning(w: World, b: Boss): void {
  const p = bossPrey(w).pos, duration = Math.max(1.5, TIME.warn * w.tune.bossWarn / 1.6);
  b.x.m0 = warnRing(w, p[0], p[2], RING.r, duration).id;
  b.x.nextClack = b.x.elapsed + RING.interval[b.stage - 1];
  go(b, "warn", duration);
  tell(w, "warn", p);
}
function mount(w: World, b: Boss): void {
  const p = loadSpot(b);
  if (flatDist(b.pos, p) > 0.23 || b.t < TIME.mount) {
    glide(w, b, p[0], p[2], 5.8, 0.13, 1.05);
    return;
  }
  b.pos = p;
  b.heading = b.x.side < 0 ? Math.PI : 0;
  b.x.loaded = 1;
  mark(lure(b), "off");
  go(b, "balance");
  tell(w, "lift", peg(b).pos);
}
function lookForFoot(w: World, b: Boss): void {
  const u = actor(w, b);
  if (u && isFit(u) && u.act !== "squashed" && flatDist(u.pos, lure(b).pos) < 2.45) {
    stopWarning(w, b);
    go(b, "mount");
    tell(w, "mount", loadSpot(b));
    return;
  }
  b.pos[1] *= 0.9;
  if (u && flatDist(b.pos, u.pos) > 0.5) b.heading = turnTo(b.heading, headingOf(u.pos[0] - b.pos[0], u.pos[2] - b.pos[2]), 4 * STEP);
}
function ready(w: World, b: Boss): void {
  lookForFoot(w, b);
  if (b.act !== "lure" || w.state.phase !== "boss" || b.x.demo || b.x.teach) return;
  if (b.stage === 1 && wantsLesson(w, b)) {
    beginLesson(b);
    tell(w, "teach", lure(b).pos);
    return;
  }
  if (!waitsForHim(w, b) && b.x.elapsed >= b.x.nextClack) nextWarning(w, b);
}
function nearPeg(b: Boss, u: Body): boolean {
  return b.act === "balance" && b.x.loaded > 0 && -b.x.side * b.x.tilt >= 0.085 && flatDist(u.pos, peg(b).pos) <= SEAT && isFit(u) && u.act !== "squashed" && u.carries === undefined;
}
function stomp(w: World, b: Boss, u: Body): void {
  const t = b.x.straight ? TIME.stamp : TIME.straight;
  b.x.queue = b.x.pressure = 0;
  b.x.stomper = u.id;
  const p = peg(b).pos, dx = p[0] - u.pos[0], dz = p[2] - u.pos[2];
  if (hyp(dx, dz) > 0.25) u.heading = headingOf(dx, dz);
  u.mind.safe = Math.max(0.55, u.mind.safe);
  setAct(u, "kick", t);
  go(b, b.x.straight ? "stamp" : "straighten", t);
  tell(w, "stomp", p);
}
function stand(w: World, b: Boss, u: Body): void {
  const p = SPLINTER_BOARDS[b.x.board];
  const x = u.pos[0] - p[0], z = u.pos[2] - p[2];
  if (Math.abs(x) > SPLINTER_HALF.x + 0.14 || Math.abs(z) > SPLINTER_HALF.z + 0.12 || u.act === "squashed") return;
  const k = b.x.stomper === u.id && (b.act === "stamp" || b.act === "straighten") ? clamp(b.t / b.dur, 0, 1) : 0;
  u.pos[1] = HOVER + boardHeight(b, b.x.board, u.pos[2]) + 0.55 * Math.sin(Math.PI * k);
}
function balance(w: World, b: Boss): void {
  const u = actor(w, b);
  if (!u || !nearPeg(b, u)) {
    b.x.pressure = b.x.queue = 0;
    return;
  }
  if (b.x.demo || b.x.teach) {
    stomp(w, b, u);
    return;
  }
  if (b.stage < 3 || w.stick !== null) {
    b.x.pressure = b.x.queue = 0;
    return;
  }
  b.x.pressure = Math.min(1, b.x.pressure + STEP / FOOT);
  if (b.x.queue && b.x.pressure >= 1) stomp(w, b, u);
}
function finishStroke(w: World, b: Boss): void {
  b.x.impact = 1;
  b.x.stomper = 0;
  if (b.act === "straighten") {
    b.x.straight = 1;
    tell(w, "straight", peg(b).pos);
    go(b, "balance");
    return;
  }
  b.x.seated++;
  b.x.depth = 1;
  b.x[DEPTH[b.x.peg]] = 1;
  tell(w, "seat", peg(b).pos);
  if (!b.x.demo && !b.x.teach) b.x.vain = 0;
  go(b, "settle", TIME.settle);
}
const ACTS: Record<string, (w: World, b: Boss) => void> = {
  enter(w, b) {
    if (w.state.brief || b.t < b.dur) return;
    b.x.demo = 1;
    go(b, "lure");
    tell(w, "land");
  },
  lure: ready,
  mount,
  balance,
  straighten(w, b) {
    if (b.t >= b.dur) finishStroke(w, b);
  },
  stamp(w, b) {
    b.x.depth = clamp((b.t / b.dur - 0.48) / 0.52, 0, 1);
    b.x[DEPTH[b.x.peg]] = b.x.depth;
    if (b.t >= b.dur) finishStroke(w, b);
  },
  settle(w, b) {
    if (b.t < b.dur || b.x.demo) return;
    if (b.x.seated < pegs(b).length) {
      b.x.peg++;
      setupPeg(b);
      b.x.nextClack = b.x.elapsed + RING.interval[b.stage - 1];
      go(b, "lure");
      tell(w, "shift", lure(b).pos);
      return;
    }
    gotOn(b);
    if (b.stage < 3) {
      b.stage++;
      reset(b);
      go(b, "lure");
      tell(w, "shift", lure(b).pos);
      return;
    }
    b.x.loaded = 0;
    mark(lure(b), "off");
    mark(foot(b), "off");
    go(b, "dizzy");
    say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
    tell(w, "full");
  },
  warn(w, b) {
    lookForFoot(w, b);
    if (b.act !== "warn" || b.t < b.dur) return;
    const d = findWarning(w, b.x.m0);
    if (d) {
      for (const u of units(w)) if (u.side === "hero" && covers(d, u.pos[0], u.pos[2])) hitHero(w, u, "clack");
      tell(w, "clack", d.pos);
    }
    stopWarning(w, b);
    go(b, "clack", TIME.clack);
  },
  clack(_w, b) {
    if (b.t >= b.dur) go(b, "lure");
  },
  dizzy(_w, b) {
    b.pos[1] *= 0.88;
  },
  carried(_w, b) {
    b.size += (SMALL - b.size) * Math.min(1, STEP * 14);
  },
  flying() {},
  jailed(w, b) {
    if (b.t >= b.dur && w.state.phase !== "won") win(w);
  },
};

export const splinter: BossRules = {
  intro: 5.7,
  progress: ["mount", "lift", "straight", "seat", "full"],
  action: {
    active: playing,
    press(w) {
      const b = boss(w), u = active(w);
      if (w.state.phase !== "boss" || !nearPeg(b, u)) return;
      if (b.stage === 3 && w.stick !== null) return;
      if (b.stage < 3 || b.x.pressure >= 1) stomp(w, b, u);
      else b.x.queue = 1;
    },
    marked(w) {
      const b = boss(w), u = active(w);
      return nearPeg(b, u) && (b.stage < 3 || b.x.pressure >= 1) ? -4 - b.x.peg : null;
    },
  },
  create(w, stage) {
    const p = (id: string, pos: V3 = w.spec.bossStart): Part => ({ id, pos: at(pos), heading: Math.PI, act: "off", t: 0, dur: 0 });
    const b: Boss = {
      id: "splinter", pos: at(w.spec.bossStart), vel: [0, 0, 0], heading: Math.PI, stage, act: "enter", t: 0, dur: TIME.enter, size: 1, solid: 0,
      x: { m0: 0, demo: 0, ...aidX() },
      parts: [p("plank-a", SPLINTER_BOARDS[0]), p("plank-b", SPLINTER_BOARDS[1]), p("peg-0"), p("peg-1"), p("peg-2"), p("lure-mark"), p("foot-mark")],
    };
    reset(b);
    layout(b);
    return b;
  },
  begin(w) {
    const b = boss(w);
    b.x.demo = b.x.teach = 0;
    b.pos = at(w.spec.bossStart);
    reset(b);
    go(b, "lure");
  },
  step(w) {
    const b = boss(w);
    b.t += STEP;
    for (const p of parts(b)) p.t += STEP;
    if (!LIMP.has(b.act)) {
      b.x.elapsed += STEP;
      stepAid(w, b);
      rock(b);
      const u = actor(w, b);
      if (u && b.x.loaded) stand(w, b, u);
    }
    ACTS[b.act]?.(w, b);
    if (!LIMP.has(b.act)) layout(b);
  },
  spots: () => [],
  bulks: () => [],
  ball: () => null,
  bomb: () => false,
  grab(x, z, reach, w) {
    const b = boss(w);
    return b.act === "dizzy" && hyp(b.pos[0] - x, b.pos[2] - z) < reach ? BOSS : null;
  },
  posOf(w, id) {
    const b = boss(w);
    return id === BOSS ? b.pos : parts(b)[-2 - id].pos;
  },
  turn(w, _id, heading) {
    boss(w).heading = heading;
  },
  across(w) {
    const b = boss(w);
    if ((!b.x.demo && !b.x.teach) || b.act === "settle" || LIMP.has(b.act)) return null;
    return b.x.loaded ? peg(b).pos : lure(b).pos;
  },
  show(w) {
    const b = boss(w);
    return LIMP.has(b.act) ? [b.pos] : [b.pos, b.x.loaded ? peg(b).pos : lure(b).pos];
  },
  carried(w) {
    go(boss(w), "carried");
  },
  thrown(w) {
    const b = boss(w);
    b.size = SMALL;
    go(b, "flying");
  },
  plopped(w) {
    const b = boss(w);
    b.size = 1;
    go(b, "dizzy");
  },
  jailed(w) {
    const b = boss(w), d = w.ground.door;
    b.pos = [d.x - d.nx * 2, 0, d.z - d.nz * 2];
    go(b, "jailed", 2.4);
    tell(w, "end");
  },
  hint(w) {
    const b = boss(w);
    if (b.act === "dizzy") return { hint: "grab", at: b.pos };
    if (w.state.phase !== "boss" || b.act === "settle" || b.act === "stamp" || b.act === "straighten") return null;
    if (!b.x.loaded) return { hint: "splinter-lead", at: lure(b).pos };
    if (b.stage === 3 && nearPeg(b, active(w)) && b.x.pressure < 1) return { hint: "splinter-set", at: foot(b).pos };
    return { hint: b.x.straight ? "splinter-peg" : "splinter-bent", at: peg(b).pos, first: true };
  },
};
