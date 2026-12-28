/** Grab a lifted corner and walk back from the page to peel it off. */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { PEELY_PAGES } from "../../worlds/stickerbook.ts";
import { aidX, beginLesson, gotOn, stepAid, teacherOf, waitsForHim, wantsLesson } from "../aid.ts";
import { bossPrey } from "../attack.ts";
import { hitHero } from "../caught.ts";
import { covers, endWarning, findWarning, warnRing } from "../danger.ts";
import { clamp, headingOf, hyp } from "../math.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, isFit, say, units, type Body, type World } from "../world.ts";
import { makeBulk, type BossRules } from "./boss.ts";

type Corner = 0 | 1;
type Tab = NonNullable<Boss["parts"]>[number];
const TAB_IDS = ["tab-left", "tab-right"] as const;
const PULL = [4.2, 4.5, 4.5];
const SNAP = { r: 2.35, warn: 1.65, after: 0.55, interval: [8, 6.8, 6.2] };
const TIME = { enter: 0.8, peel: 0.8, restick: 0.85, first: 6 };
const SMALL = 0.45;
const LIMP = new Set(["dizzy", "carried", "flying", "jailed"]);
const sheet = makeBulk(1.8, 0.15, 0.17);
const boss = (w: World) => w.state.boss!;
const tabs = (b: Boss) => b.parts!;
const forTab = (b: Boss, i: Corner) => tabs(b)[i];
const remaining = (b: Boss) => tabs(b).findIndex((p) => p.act === "loose") as Corner | -1;
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: boss(w).stage });

function go(b: Boss, act: string, dur = 0): void {
  b.act = act;
  b.t = 0;
  b.dur = dur;
}
function mark(p: Tab, act: string): void {
  p.act = act;
  p.t = 0;
}
function page(b: Boss): void {
  b.pos = at(PEELY_PAGES[b.stage - 1]);
  b.heading = Math.PI;
  b.x.corner = -1;
  b.x.by = b.x.peel = b.x.left = b.x.right = 0;
  tabs(b).forEach((p, i) => {
    p.pos = [b.pos[0] + (i ? 1.55 : -1.55), 0.95, b.pos[2] + 0.4];
    mark(p, b.stage === 3 || i === b.stage - 1 ? "loose" : "sealed");
  });
}
function stopWarning(w: World, b: Boss): void {
  if (b.x.m0) endWarning(w, b.x.m0);
  b.x.m0 = 0;
}
function latch(w: World, b: Boss, i: Corner, u: Body): void {
  stopWarning(w, b);
  if (u.id === w.state.active) b.x.teach = 0;
  b.x.corner = i;
  b.x.by = u.id;
  b.x.ox = u.pos[0];
  b.x.oz = u.pos[2];
  b.x.peel = 0;
  mark(forTab(b, i), "held");
  go(b, "pulling");
  tell(w, "latch", forTab(b, i).pos);
}
function release(b: Boss): void {
  mark(forTab(b, b.x.corner as Corner), "loose");
  b.x.by = b.x.peel = b.x.teach = 0;
  b.x.corner = -1;
  go(b, "ready", 2.5);
}
function peeled(w: World, b: Boss): void {
  const i = b.x.corner as Corner;
  const p = forTab(b, i);
  b.x[i ? "right" : "left"] = 1;
  b.x.peel = 1;
  b.x.by = 0;
  mark(p, "peeled");
  if (!b.x.demo) gotOn(b);
  tell(w, "peel", p.pos);
  go(b, "peel-off", TIME.peel);
}
function pullTo(b: Boss): V3 {
  return [b.x.ox, 0, b.x.oz + PULL[b.stage - 1] + 0.5];
}
function approach(p: Tab): V3 {
  return [p.pos[0], 0, p.pos[2] + 0.8];
}
function progress(w: World, b: Boss, value: number): void {
  if (b.x.peel < 0.22 && value >= 0.22) tell(w, "stretch", forTab(b, b.x.corner as Corner).pos);
  b.x.peel = value;
  if (value >= 1) peeled(w, b);
}
function pulling(w: World, b: Boss): void {
  const u = w.byId.get(b.x.by);
  if (!u || !isFit(u) || u.act === "squashed" || u.carries !== undefined || (!b.x.demo && !b.x.teach && u.id !== w.state.active)) {
    release(b);
    return;
  }
  const tab = forTab(b, b.x.corner as Corner);
  const along = u.pos[2] - b.x.oz, across = Math.abs(u.pos[0] - b.x.ox);
  if (along < -2 || across > 5.6) {
    release(b);
    return;
  }
  if (u.act === "move" || u.act === "idle") u.heading = headingOf(tab.pos[0] - u.pos[0], tab.pos[2] - u.pos[2]);
  // A slight diagonal pull works, and a short step back toward the page keeps the part peeled so far.
  if (across > 2.4 + Math.max(0, along) * 0.55) return;
  progress(w, b, Math.max(b.x.peel, clamp(along / PULL[b.stage - 1], 0, 1)));
}
function lesson(w: World, b: Boss): void {
  const u = teacherOf(w), i = remaining(b);
  if (!u || i === -1) {
    b.x.teach = 0;
    return;
  }
  const p = forTab(b, i);
  if (flatDist(u.pos, approach(p)) > 0.85) return;
  if (b.x.demo || (b.stage === 1 && b.x.shows >= 2)) latch(w, b, i, u);
  else b.x.teach = 0;
}
function warn(w: World, b: Boss): void {
  const p = bossPrey(w).pos, time = Math.max(1.4, SNAP.warn * (w.tune.bossWarn / 1.6));
  b.x.m0 = warnRing(w, p[0], p[2], SNAP.r, time).id;
  tell(w, "warn", p);
  go(b, "warn", time);
}
function ready(w: World, b: Boss): void {
  if (b.x.demo || b.x.teach) {
    lesson(w, b);
    return;
  }
  if (w.state.phase !== "boss") return;
  if (wantsLesson(w, b)) {
    beginLesson(b);
    const i = remaining(b);
    if (i !== -1) tell(w, "teach", forTab(b, i).pos);
    return;
  }
  if (!waitsForHim(w, b) && b.t >= b.dur) warn(w, b);
}
function warnStep(w: World, b: Boss): void {
  if (b.t < b.dur) return;
  const d = findWarning(w, b.x.m0);
  if (d) {
    for (const u of units(w)) if (u.side === "hero" && covers(d, u.pos[0], u.pos[2])) hitHero(w, u, "snap");
    tell(w, "snap", d.pos);
  }
  stopWarning(w, b);
  go(b, "snap", SNAP.after);
}
function off(w: World, b: Boss): void {
  if (b.t < b.dur) return;
  if (b.x.demo) {
    go(b, "ready");
    return;
  }
  if (remaining(b) !== -1) {
    b.x.corner = -1;
    b.x.peel = 0;
    go(b, "ready", SNAP.interval[b.stage - 1]);
  } else if (b.stage < 3) {
    b.stage++;
    page(b);
    go(b, "restick", TIME.restick);
    tell(w, "restick");
  } else {
    go(b, "dizzy");
    say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
    tell(w, "full");
  }
}
const ACTS: Record<string, (w: World, b: Boss) => void> = {
  enter(w, b) {
    if (b.t < b.dur || w.state.brief) return;
    b.x.demo = 1;
    tell(w, "land");
    go(b, "ready", TIME.first);
  },
  ready,
  pulling,
  "peel-off": off,
  restick(_w, b) {
    if (b.t >= b.dur) go(b, "ready", TIME.first);
  },
  warn: warnStep,
  snap(_w, b) {
    if (b.t >= b.dur) go(b, "ready", SNAP.interval[b.stage - 1]);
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

export const peely: BossRules = {
  intro: 5.4,
  progress: ["stretch", "peel", "full"],
  create(_w, stage) {
    const b: Boss = {
      id: "peely", pos: [0, 0, 0], vel: [0, 0, 0], heading: Math.PI, stage, act: "enter", t: 0, dur: TIME.enter, size: 1, solid: 0,
      x: { m0: 0, demo: 0, corner: -1, peel: 0, left: 0, right: 0, by: 0, ox: 0, oz: 0, ...aidX() },
      parts: TAB_IDS.map((id) => ({ id, pos: [0, 0, 0], heading: Math.PI, act: "sealed", t: 0, dur: 0 })),
    };
    page(b);
    return b;
  },
  begin(w) {
    const b = boss(w);
    b.x.demo = b.x.teach = 0;
    page(b);
    go(b, "ready", TIME.first);
  },
  step(w) {
    const b = boss(w);
    b.t += STEP;
    for (const p of tabs(b)) p.t += STEP;
    stepAid(w, b);
    ACTS[b.act]?.(w, b);
  },
  spots: () => [],
  bulks(w) {
    const b = boss(w);
    if (LIMP.has(b.act) || b.act === "peel-off" || b.act === "enter") return [];
    Object.assign(sheet, { x: b.pos[0], z: b.pos[2], heading: b.heading });
    return [sheet];
  },
  ball: () => null,
  bomb: () => false,
  grab(x, z, reach, w) {
    const b = boss(w);
    if (b.act === "dizzy") return hyp(b.pos[0] - x, b.pos[2] - z) < reach ? BOSS : null;
    if (w.state.phase !== "boss" || !["ready", "warn", "snap"].includes(b.act)) return null;
    let near: number | null = null, best = Math.min(reach + 0.15, 2.55);
    tabs(b).forEach((p, i) => {
      const d = hyp(x - p.pos[0], z - p.pos[2]);
      if (p.act !== "loose" || z < p.pos[2] - 0.35 || d >= best) return;
      near = -2 - i;
      best = d;
    });
    return near;
  },
  pull(w, id) {
    if (id !== -2 && id !== -3) return false;
    const b = boss(w), i = (-2 - id) as Corner;
    if (forTab(b, i).act === "loose") latch(w, b, i, active(w));
    return true;
  },
  posOf(w, id) {
    const b = boss(w);
    return tabs(b)[-2 - id]?.pos ?? b.pos;
  },
  turn(w, id, heading) {
    if (id === BOSS) boss(w).heading = heading;
  },
  across(w, u) {
    const b = boss(w);
    if ((!b.x.demo && !b.x.teach) || u.id !== w.state.partner) return null;
    if (b.act === "pulling" && b.x.by === u.id) return pullTo(b);
    const i = remaining(b);
    return i === -1 ? null : approach(forTab(b, i));
  },
  show(w) {
    return [boss(w).pos];
  },
  carried(w) {
    go(boss(w), "carried");
  },
  thrown(w) {
    boss(w).size = SMALL;
    go(boss(w), "flying");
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
    if (b.act === "pulling") return { hint: "peel-pull", at: pullTo(b), first: true };
    if (b.act !== "ready" && b.act !== "warn" && b.act !== "snap") return null;
    const i = remaining(b);
    if (i === -1) return null;
    const other = b.stage === 3 && (b.x.left || b.x.right);
    return { hint: other ? "peel-other" : "peel-grab", at: forTab(b, i).pos };
  },
};
