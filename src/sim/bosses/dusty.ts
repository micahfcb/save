/** Walk to an arrow and tell Dusty which tile to try next. */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { DUSTY_ARROWS, DUSTY_CRATER, DUSTY_CRATER_R, DUSTY_PITCH, DUSTY_ROUTES } from "../../worlds/rovervalley.ts";
import { aidX, beginLesson, gotOn, stepAid, teacherOf, waitsForHim, wantsLesson } from "../aid.ts";
import { bossPrey } from "../attack.ts";
import { hitHero } from "../caught.ts";
import { covers, endWarning, findWarning, warnRing } from "../danger.ts";
import { clamp, headingOf, hyp, wrap } from "../math.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, say, units, type World } from "../world.ts";
import type { BossRules } from "./boss.ts";

type Part = NonNullable<Boss["parts"]>[number];
const TIME = { enter: 0.8, turn: 0.34, drive: 0.72, edge: 0.38, shake: 0.38, back: 0.34, park: 0.92, dust: 0.47 };
const RING = { r: 2.35, warn: 1.65, every: [8.5, 7.2, 6.8] };
const SMALL = 0.45;
const LIMP = new Set(["dizzy", "carried", "flying", "jailed"]);
const boss = (w: World) => w.state.boss!;
const parts = (b: Boss) => b.parts!;
const arrow = (b: Boss, i: number) => parts(b)[i];
const tile = (b: Boss, i: number) => parts(b)[i + 3];
const crater = (b: Boss) => parts(b)[8];
const garage = (b: Boss) => parts(b)[9];
const route = (b: Boss) => DUSTY_ROUTES[b.stage - 1];
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: boss(w).stage });

export function dustyNext(b: Boss, at = b.x.at): number {
  const path = DUSTY_ROUTES[b.stage - 1], from = path[at], to = path[at + 1];
  if (!to) return -1;
  const x = Math.sign(to[0] - from[0]), z = Math.sign(to[2] - from[2]);
  return DUSTY_ARROWS.findIndex((a) => a.x === x && a.z === z);
}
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
function tracks(b: Boss): void {
  const path = route(b);
  for (let i = 0; i < 5; i++) {
    const p = tile(b, i);
    if (!path[i]) {
      mark(p, "off");
      continue;
    }
    const j = dustyNext(b, i);
    p.pos = at(path[i]);
    p.heading = i === b.x.at && b.x.cmd >= 0 ? DUSTY_ARROWS[b.x.cmd].heading : j >= 0 ? DUSTY_ARROWS[j].heading : p.heading;
    mark(p, i < b.x.at ? "done" : i === b.x.at ? "active" : "ahead");
  }
}
function reset(b: Boss): void {
  const path = route(b), last = path.at(-1)!, before = path.at(-2)!;
  b.pos = [path[0][0], 0, path[0][2]];
  b.heading = 0;
  b.x.at = b.x.drive = b.x.wrong = b.x.crater = b.x.elapsed = b.x.retries = 0;
  b.x.nextWarn = RING.every[b.stage - 1];
  b.x.cmd = -1;
  for (let i = 0; i < 3; i++) mark(arrow(b, i), "ready");
  mark(crater(b), b.stage === 3 ? "pit" : "off");
  garage(b).pos = at(last);
  garage(b).heading = headingOf(before[0] - last[0], before[2] - last[2]);
  mark(garage(b), "open");
  tracks(b);
}
function stopWarning(w: World, b: Boss): void {
  if (b.x.m0) endWarning(w, b.x.m0);
  b.x.m0 = 0;
}
function command(w: World, b: Boss, i: number): void {
  const a = DUSTY_ARROWS[i], from = route(b)[b.x.at];
  stopWarning(w, b);
  b.x.cmd = i;
  b.x.drive = 0;
  b.x.wrong = Number(dustyNext(b) !== i);
  const raw: V3 = [from[0] + a.x * DUSTY_PITCH, 0, from[2] + a.z * DUSTY_PITCH];
  b.x.crater = Number(b.stage === 3 && b.x.wrong > 0 && flatDist(raw, DUSTY_CRATER) < DUSTY_CRATER_R);
  b.x.toX = b.x.wrong ? from[0] + a.x * (b.x.crater ? 0.58 : 1.15) : raw[0];
  b.x.toZ = b.x.wrong ? from[2] + a.z * (b.x.crater ? 0.58 : 1.15) : raw[2];
  b.x.fromHeading = b.heading;
  mark(arrow(b, i), "selected");
  if (b.x.crater) mark(crater(b), "near");
  tracks(b);
  go(b, "turn", TIME.turn);
  tell(w, "order", a.pos);
  tell(w, "turn");
}
function slide(b: Boss, k: number): void {
  const from = route(b)[b.x.at];
  b.pos[0] = from[0] + (b.x.toX - from[0]) * k;
  b.pos[2] = from[2] + (b.x.toZ - from[2]) * k;
  b.x.drive = k;
}
function again(b: Boss): void {
  b.x.cmd = -1;
  b.x.drive = b.x.wrong = b.x.crater = 0;
  for (let i = 0; i < 3; i++) mark(arrow(b, i), "ready");
  if (b.stage === 3) mark(crater(b), "pit");
  tracks(b);
  go(b, "ready");
}
function finishTile(w: World, b: Boss): void {
  b.x.at++;
  if (!b.x.teach && !b.x.demo) b.x.vain = 0;
  b.x.retries = 0;
  tracks(b);
  tell(w, "step");
  if (b.x.at < route(b).length - 1) {
    again(b);
    return;
  }
  mark(garage(b), "parked");
  for (let i = 0; i < 3; i++) mark(arrow(b, i), "off");
  go(b, "park", TIME.park);
  tell(w, "park", garage(b).pos);
}
function offer(w: World, b: Boss): void {
  const i = dustyNext(b), u = teacherOf(w);
  if (!u || i < 0) {
    b.x.teach = 0;
    return;
  }
  if (flatDist(u.pos, arrow(b, i).pos) < 1.25) command(w, b, i);
}
function warn(w: World, b: Boss): void {
  const pos = bossPrey(w).pos, dur = Math.max(1.46, RING.warn * w.tune.bossWarn / 1.6);
  b.x.m0 = warnRing(w, pos[0], pos[2], RING.r, dur).id;
  b.x.nextWarn = b.x.elapsed + RING.every[b.stage - 1];
  go(b, "warn", dur);
  tell(w, "warn", pos);
}
function ready(w: World, b: Boss): void {
  if (b.x.demo || b.x.teach) {
    offer(w, b);
    return;
  }
  if (w.state.phase !== "boss") return;
  if (b.stage === 1 && wantsLesson(w, b)) {
    beginLesson(b);
    tell(w, "teach", arrow(b, dustyNext(b)).pos);
    return;
  }
  if (!waitsForHim(w, b) && b.x.elapsed >= b.x.nextWarn) warn(w, b);
}
const ACTS: Record<string, (w: World, b: Boss) => void> = {
  enter(w, b) {
    if (w.state.brief || b.t < b.dur) return;
    b.x.demo = 1;
    go(b, "ready");
    tell(w, "land");
  },
  ready,
  turn(w, b) {
    const k = clamp(b.t / b.dur, 0, 1), h = DUSTY_ARROWS[b.x.cmd].heading;
    b.heading = b.x.fromHeading + wrap(h - b.x.fromHeading) * k;
    if (k < 1) return;
    go(b, "drive", b.x.wrong ? TIME.edge : TIME.drive);
    tell(w, "drive");
  },
  drive(w, b) {
    const k = clamp(b.t / b.dur, 0, 1);
    slide(b, k);
    if (k < 1) return;
    if (!b.x.wrong) {
      finishTile(w, b);
      return;
    }
    b.x.retries++;
    go(b, "shake", TIME.shake);
    tell(w, "wrong");
    if (b.x.crater) tell(w, "crater", crater(b).pos);
  },
  shake(w, b) {
    if (b.t < b.dur) return;
    go(b, "back", TIME.back);
    tell(w, "back");
  },
  back(_w, b) {
    const k = clamp(b.t / b.dur, 0, 1);
    slide(b, 1 - k);
    if (k >= 1) again(b);
  },
  park(w, b) {
    if (b.x.demo || b.t < b.dur) return;
    gotOn(b);
    if (b.stage < 3) {
      b.stage++;
      reset(b);
      go(b, "ready");
      return;
    }
    go(b, "dizzy");
    say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
    tell(w, "full");
  },
  warn(w, b) {
    if (b.t < b.dur) return;
    const d = findWarning(w, b.x.m0);
    if (d) {
      for (const u of units(w)) if (u.side === "hero" && covers(d, u.pos[0], u.pos[2])) hitHero(w, u, "dust");
      tell(w, "dust", d.pos);
    }
    stopWarning(w, b);
    go(b, "dust", TIME.dust);
  },
  dust(_w, b) {
    if (b.t >= b.dur) go(b, "ready");
  },
  dizzy() {},
  carried(_w, b) {
    b.size += (SMALL - b.size) * Math.min(1, STEP * 14);
  },
  flying() {},
  jailed(w, b) {
    if (b.t >= b.dur && w.state.phase !== "won") win(w);
  },
};
const accepts = (b: Boss) => b.act === "ready" || b.act === "warn" || b.act === "dust";

export const dusty: BossRules = {
  intro: 5.55,
  progress: ["step", "park", "full"],
  create(w, stage) {
    const p = (id: string, pos: V3 = w.spec.bossStart, heading = 0): Part => ({ id, pos: at(pos), heading, act: "off", t: 0, dur: 0 });
    const b: Boss = {
      id: "dusty", pos: at(w.spec.bossStart), vel: [0, 0, 0], heading: 0, stage, act: "enter", t: 0, dur: TIME.enter, size: 1, solid: 0,
      x: { m0: 0, demo: 0, ...aidX() },
      parts: [...DUSTY_ARROWS.map((a) => p(a.id, a.pos, a.heading)), ...Array.from({ length: 5 }, (_, i) => p("track-" + i)),
        p("crater", DUSTY_CRATER), p("garage")],
    };
    reset(b);
    return b;
  },
  begin(w) {
    const b = boss(w);
    b.x.demo = b.x.teach = 0;
    reset(b);
    go(b, "ready");
  },
  step(w) {
    const b = boss(w);
    b.t += STEP;
    for (const p of parts(b)) p.t += STEP;
    if (!LIMP.has(b.act)) {
      b.x.elapsed += STEP;
      stepAid(w, b);
    }
    ACTS[b.act]?.(w, b);
  },
  spots: () => [],
  bulks: () => [],
  ball: () => null,
  bomb: () => false,
  grab(x, z, reach, w) {
    const b = boss(w);
    if (b.act === "dizzy") return hyp(b.pos[0] - x, b.pos[2] - z) < reach ? BOSS : null;
    if (w.state.phase !== "boss" || !accepts(b)) return null;
    let best = Math.min(reach, 2.32), id: number | null = null;
    for (let i = 0; i < 3; i++) {
      const p = arrow(b, i).pos, d = hyp(p[0] - x, p[2] - z);
      if (d >= best) continue;
      best = d;
      id = -2 - i;
    }
    return id;
  },
  pull(w, id) {
    const i = -2 - id;
    if (i < 0 || i >= 3) return false;
    const b = boss(w);
    if (accepts(b)) {
      b.x.teach = 0;
      command(w, b, i);
    }
    return true;
  },
  posOf(w, id) {
    const b = boss(w);
    return id === BOSS ? b.pos : arrow(b, -2 - id).pos;
  },
  turn(w, id, heading) {
    if (id === BOSS) boss(w).heading = heading;
  },
  across(w) {
    const b = boss(w);
    if ((!b.x.teach && !b.x.demo) || LIMP.has(b.act)) return null;
    const i = dustyNext(b);
    return i < 0 ? null : arrow(b, i).pos;
  },
  show(w) {
    const b = boss(w);
    return LIMP.has(b.act) ? [b.pos] : [b.pos, tile(b, Math.min(b.x.at + 1, route(b).length - 1)).pos];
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
    if (w.state.phase !== "boss") return null;
    if (b.act === "park") return { hint: "dusty-park", at: garage(b).pos };
    if (b.act === "shake" || b.act === "back") return { hint: b.x.crater ? "dusty-crater" : "dusty-retry", at: b.x.crater ? crater(b).pos : b.pos };
    if (!accepts(b)) return { hint: "dusty-watch", at: b.pos };
    const next = dustyNext(b);
    if (b.stage === 1 || b.x.retries >= 2 || (b.act === "ready" && b.t >= 2.1)) return { hint: "dusty-arrow", at: arrow(b, next).pos };
    return { hint: "dusty-track", at: tile(b, b.x.at + 1).pos };
  },
};
