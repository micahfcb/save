/** Step on mustard bottles to draw a real route to a matching bun. */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { FRANK_BOTTLES, FRANK_BUNS, FRANK_START } from "../../worlds/grillpark.ts";
import { aidX, beginLesson, gotOn, stepAid, teacherOf, waitsForHim, wantsLesson } from "../aid.ts";
import { bossPrey } from "../attack.ts";
import { hitHero } from "../caught.ts";
import { covers, endWarning, findWarning, warnRing } from "../danger.ts";
import { clamp, headingOf, hyp } from "../math.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, isFit, say, units, type Body, type World } from "../world.ts";
import type { BossRules } from "./boss.ts";
import { FRANK_JOIN, FRANK_ONION_DIST, frankLength, frankSample } from "./frank-rail.ts";

type Part = NonNullable<Boss["parts"]>[number];
const DONE = new Set(["dizzy", "carried", "flying", "jailed"]);
const SPEED = 7.8, PRESS = 1.22, ONION = 1.44, SMALL = 0.46;
const PAUSE = [10.8, 9.8, 9.2];
const boss = (w: World) => w.state.boss!;
const part = (b: Boss, i: number) => b.parts![i];
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: boss(w).stage });
const delay = (w: World, b: Boss) => PAUSE[b.stage - 1] * Math.max(1, w.tune.bossGap / 1.6);
const controller = (w: World, b: Boss): Body | null => b.x.demo || b.x.teach ? teacherOf(w) : active(w);
function go(b: Boss, act: string, dur = 0): void {
  b.act = act;
  b.t = 0;
  b.dur = dur;
}
function mark(p: Part, act: string, dur = 0): void {
  if (p.act === act) return;
  Object.assign(p, { act, t: 0, dur });
}
function route(b: Boss, i: number): void {
  b.x.route = i;
  b.x.length = frankLength(i);
}
function setup(b: Boss): void {
  b.pos = at(FRANK_START);
  b.x.travel = b.x.ink = b.x.bend = b.x.onion = b.x.elapsed = b.x.demoEnd = 0;
  b.x.press = -1;
  route(b, b.stage === 1 ? 1 : -1);
  b.x.nextSneeze = PAUSE[b.stage - 1];
  for (let i = 0; i < 4; i++) mark(part(b, i), i === 0 || (b.stage > 1 && i < 3) ? "ready" : "off");
  part(b, 4).pos = frankSample(1, FRANK_ONION_DIST);
  mark(part(b, 4), b.stage === 3 ? "ready" : "off");
  mark(part(b, 5), "wait");
  mark(part(b, 6), b.stage === 1 ? "off" : "wait");
}
function clearWarning(w: World, b: Boss): void {
  if (b.x.m0) endWarning(w, b.x.m0);
  b.x.m0 = 0;
}
function atDistance(b: Boss, d: number): void {
  b.x.travel = d;
  b.pos = frankSample(b.x.route, d);
  const ahead = frankSample(b.x.route, d + 0.15), behind = frankSample(b.x.route, d - 0.15);
  b.heading = headingOf(ahead[0] - behind[0], ahead[2] - behind[2]);
}
function choose(w: World, b: Boss, i: number): void {
  if (i === 0 && b.x.route < 0) return;
  clearWarning(w, b);
  b.x.nextSneeze = b.x.elapsed + delay(w, b);
  mark(part(b, i), "pressed", 0.24);
  if (i > 0) {
    const alreadyPainted = b.x.route >= 0 && b.x.ink > 0;
    route(b, i === 3 ? (b.x.route === 2 ? 1 : 2) : i - 1);
    b.x.ink = alreadyPainted ? FRANK_JOIN / b.x.length : 0;
    tell(w, "squirt", part(b, i).pos);
    go(b, "wait");
    return;
  }
  b.x.ink = b.stage === 1 ? 0 : 1;
  tell(w, "squirt", part(b, i).pos);
  go(b, "squirt", 0.51);
}
function rollOnion(w: World, b: Boss): void {
  b.x.onion = 1;
  mark(part(b, 4), "rolling", 0.72);
  tell(w, "roll-onion", part(b, 4).pos);
}
function bottle(w: World, b: Boss): void {
  const u = controller(w, b);
  if (!u || !isFit(u) || u.act === "squashed") return;
  if (b.stage === 3 && b.x.onion === 0 && flatDist(u.pos, part(b, 4).pos) < 1.29) rollOnion(w, b);
  const i = FRANK_BOTTLES.findIndex((p, j) => part(b, j).act !== "off" && flatDist(u.pos, p) < PRESS);
  if (i < 0) {
    if (b.x.press >= 0 && flatDist(u.pos, part(b, b.x.press).pos) > PRESS + 0.22) b.x.press = -1;
    return;
  }
  if (i !== b.x.press) {
    b.x.press = i;
    choose(w, b, i);
  }
}
function warn(w: World, b: Boss): void {
  const p = bossPrey(w).pos, dur = Math.max(1.68, 1.8 * w.tune.bossWarn / 1.6);
  b.x.m0 = warnRing(w, p[0], p[2], 2.24, dur).id;
  b.x.nextSneeze = b.x.elapsed + delay(w, b);
  go(b, "warn", dur);
  tell(w, "warn", p);
}
function wait(w: World, b: Boss): void {
  bottle(w, b);
  if (b.act !== "wait" || b.x.demo || b.x.teach || w.state.phase !== "boss") return;
  if (b.stage === 1 && wantsLesson(w, b)) {
    beginLesson(b);
    b.x.press = -1;
    tell(w, "teach", FRANK_BOTTLES[0]);
    return;
  }
  const shortBreak = w.cheek.idle > 2.5 && w.cheek.idle < 20;
  if (!shortBreak && b.x.elapsed >= b.x.nextSneeze && !waitsForHim(w, b)) warn(w, b);
}
function slide(w: World, b: Boss): void {
  const d = Math.min(b.x.length, b.x.travel + SPEED * STEP);
  atDistance(b, d);
  if (b.stage === 3 && !b.x.onion && flatDist(frankSample(b.x.route, d + 2.65), part(b, 4).pos) < ONION) {
    go(b, "bump", 0.48);
    tell(w, "bump", part(b, 4).pos);
  } else if (d >= b.x.length) {
    const short = b.x.route === 0;
    mark(part(b, short ? 6 : 5), short ? "misfit" : "fit");
    go(b, short ? "misfit" : "fit", 0.55);
    tell(w, short ? "misfit" : "fit", FRANK_BUNS[short ? 1 : 0]);
  }
}
function decorations(b: Boss): void {
  const bend = part(b, 3);
  if (b.stage < 3 || b.x.route < 1) mark(bend, "off");
  else if (bend.act === "off") mark(bend, "ready");
  for (let i = 0; i < 4; i++) {
    const p = part(b, i);
    if (p.act === "off" || (p.act === "pressed" && p.t < p.dur)) continue;
    mark(p, i > 0 && i - 1 === b.x.route ? "lit" : "ready");
  }
  const p = part(b, 4);
  if (p.act !== "rolling") return;
  const a = frankSample(1, FRANK_ONION_DIST), k = clamp(p.t / p.dur, 0, 1);
  p.pos = [a[0] + 2.25 * k, a[1] + 0.4 * Math.sin(k * Math.PI), a[2] - 0.65 * k];
  if (k >= 1) mark(p, "aside");
}
const ACTS: Record<string, (w: World, b: Boss) => void> = {
  enter(w, b) {
    if (b.t < b.dur || w.state.brief) return;
    b.x.demo = Number(b.stage === 1);
    go(b, "wait");
    tell(w, "land");
  },
  wait,
  squirt(w, b) {
    b.x.ink = Math.max(b.x.ink, clamp(b.t / b.dur, 0, 1));
    if (b.t >= b.dur) {
      go(b, "slide");
      tell(w, "launch");
    }
  },
  slide,
  misfit(_w, b) {
    if (b.t >= b.dur) go(b, "return");
  },
  bump(_w, b) {
    if (b.t >= b.dur) go(b, "return");
  },
  return(w, b) {
    atDistance(b, Math.max(0, b.x.travel - 14.8 * STEP));
    if (b.x.travel > 0) return;
    if (b.stage > 1) mark(part(b, 6), "wait");
    b.x.nextSneeze = b.x.elapsed + delay(w, b);
    go(b, "wait");
  },
  fit(w, b) {
    if (b.t < b.dur || b.x.demoEnd) return;
    if (b.x.demo) {
      b.x.demoEnd = 1;
      return;
    }
    if (b.stage < 3) {
      b.stage++;
      gotOn(b);
      setup(b);
      go(b, "wait");
      return;
    }
    b.pos = at(FRANK_BUNS[0]);
    go(b, "dizzy");
    say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
    tell(w, "full");
  },
  warn(w, b) {
    bottle(w, b);
    if (b.act !== "warn" || b.t < b.dur) return;
    const d = findWarning(w, b.x.m0);
    if (d) {
      for (const u of units(w)) if (u.side === "hero" && covers(d, u.pos[0], u.pos[2])) hitHero(w, u, "sneeze");
      tell(w, "sneeze", d.pos);
    }
    clearWarning(w, b);
    go(b, "sneeze", 0.45);
  },
  sneeze(_w, b) {
    if (b.t >= b.dur) go(b, "wait");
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
const BEND = new Set(["slide", "bump", "return", "misfit", "fit"]);
function guide(b: Boss): number {
  if (b.x.route < 0 || b.x.route === 0) return 2;
  if (b.stage === 3 && b.x.route === 1 && !b.x.onion) return 3;
  return 0;
}
export const frank: BossRules = {
  intro: 5.7,
  progress: ["squirt", "launch", "roll-onion", "fit", "full"],
  create(w, stage) {
    const p = (id: string, pos: V3): Part => ({ id, pos: at(pos), heading: Math.PI, act: "", t: 0, dur: 0 });
    const names = ["starter-bottle", "short-bottle", "long-bottle", "bend-bottle"];
    const b: Boss = {
      id: "frank", pos: at(w.spec.bossStart), vel: [0, 0, 0], heading: Math.PI, stage, act: "enter", t: 0, dur: 0.72, size: 1, solid: 0,
      x: { demo: 0, m0: 0, ...aidX() },
      parts: [...FRANK_BOTTLES.map((pos, i) => p(names[i], pos)), p("onion", FRANK_START),
        p("long-bun", FRANK_BUNS[0]), p("short-bun", FRANK_BUNS[1])],
    };
    setup(b);
    return b;
  },
  begin(w) {
    const b = boss(w);
    b.x.demo = 0;
    setup(b);
    go(b, "wait");
  },
  step(w) {
    const b = boss(w);
    b.t += STEP;
    b.x.elapsed += STEP;
    for (const p of b.parts!) p.t += STEP;
    b.x.bend += (Number(BEND.has(b.act)) - b.x.bend) * 7.8 * STEP;
    if (b.act === "wait" || b.act === "warn") stepAid(w, b);
    if (b.stage > 1 && b.x.route >= 0 && (b.act === "wait" || b.act === "warn")) {
      b.x.ink = Math.min(1, b.x.ink + 2.6 * STEP);
    }
    decorations(b);
    ACTS[b.act](w, b);
  },
  spots: () => [],
  bulks: () => [],
  ball: () => null,
  bomb: () => false,
  grab(x, z, reach, w) {
    const b = boss(w);
    return b.act === "dizzy" && hyp(b.pos[0] - x, b.pos[2] - z) < reach ? BOSS : null;
  },
  posOf: (w) => boss(w).pos,
  turn(w, _id, heading) {
    boss(w).heading = heading;
  },
  across(w) {
    const b = boss(w);
    return (b.x.demo || b.x.teach) && b.act === "wait" ? FRANK_BOTTLES[0] : null;
  },
  show(w) {
    const b = boss(w);
    if (DONE.has(b.act) || b.act === "slide" || b.act === "fit") return [b.pos];
    return [b.pos, FRANK_BOTTLES[guide(b)]];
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
    if (w.state.phase !== "boss" || b.x.teach || (b.act !== "wait" && b.act !== "warn")) return null;
    const i = guide(b);
    return { hint: i === 0 ? "frank-start" : i === 2 ? "frank-bun" : "frank-bend", at: FRANK_BOTTLES[i] };
  },
};
