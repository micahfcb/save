/** Turn each mirror the sun reaches. The reflected beam melts one scoop at a time. */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { SCOOP_STANDS, SUN_BEAM, SUN_MIRRORS } from "../../worlds/sundae.ts";
import { aidX, beginLesson, gotOn, stepAid, teacherOf, waitsForHim, wantsLesson } from "../aid.ts";
import { bossPrey } from "../attack.ts";
import { hitHero } from "../caught.ts";
import { covers, endWarning, findWarning, warnRing } from "../danger.ts";
import { clamp, headingOf, hyp } from "../math.ts";
import { mirrorNormal, traceSun } from "../sunbeam.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, say, units, type World } from "../world.ts";
import { makeBulk, type BossRules } from "./boss.ts";

type Part = NonNullable<Boss["parts"]>[number];
const TIME = { enter: 0.85, melt: 1.55, settle: 0.75, chill: 0.5 };
const RING = { r: 2.5, warn: 1.7, interval: [7.2, 7.4, 6.6] };
const LIMP = new Set(["dizzy", "carried", "flying", "jailed"]);
const ANGLE = ["a0", "a1", "a2"] as const;
const BODY = makeBulk(0, 1.25);
const SMALL = 0.46;
const BEND_CROOK: V3 = [-8.8, 0, 8.7];
const BOUNCES = 5;
const CLOUD_AT = [-8.3, 5.9, 11.35] as const;
const CLOUD_FAR = 0.7;
const CLOUD_SPEED = 2.85;
const boss = (w: World) => w.state.boss!;
const parts = (b: Boss) => b.parts!;
const mirror = (b: Boss, i: number) => parts(b)[i];
const cloud = (b: Boss) => parts(b)[8];
const crook = (b: Boss) => parts(b)[9];
const angles = (b: Boss) => ANGLE.map((name) => b.x[name]);
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: boss(w).stage });

function mark(p: Part, act: string): void {
  if (p.act === act) return;
  p.act = act;
  p.t = 0;
}
function go(b: Boss, act: string, dur = 0): void {
  b.act = act;
  b.t = 0;
  b.dur = dur;
}
function unset(b: Boss): void {
  for (let i = 0; i < BOUNCES; i++) mark(parts(b)[i + 3], "off");
}
function reset(b: Boss): void {
  b.pos = at(SCOOP_STANDS[b.stage - 1]);
  b.heading = Math.PI;
  b.x.scoop = b.x.melted = b.stage - 1;
  b.x.heat = b.x.shade = b.x.shown = b.x.sab = 0;
  b.x.cloudAt = b.stage === 2 ? 0.1 : 3.5;
  b.x.elapsed = 0;
  b.x.aim = b.stage - 1;
  ANGLE.forEach((name, i) => {
    b.x[name] = i < b.stage - 1 ? 1 : i === 0 ? 0 : 2;
    mirror(b, i).heading = mirrorNormal(i, b.x[name]);
    mark(mirror(b, i), i >= b.stage ? "off" : b.x[name] === 1 ? "aimed" : "lit");
  });
  mark(cloud(b), "off");
  mark(crook(b), "off");
  unset(b);
}
function turnMirror(w: World, b: Boss, i: number): void {
  const name = ANGLE[i];
  b.x[name] = (b.x[name] + 1) % 3;
  mirror(b, i).heading = mirrorNormal(i, b.x[name]);
  mirror(b, i).t = 0;
  tell(w, "mirror", mirror(b, i).pos);
}
function paint(w: World, b: Boss): boolean {
  const c = cloud(b), a = angles(b);
  const beam = traceSun(b.stage, a, b.pos, c.act === "off" ? undefined : c.pos);
  for (let i = 0; i < BOUNCES; i++) {
    const p = parts(b)[i + 3], point = beam.points[i];
    if (point) p.pos = point;
    mark(p, point ? "beam" : "off");
  }
  b.x.aim = a.findIndex((v, i) => i < b.stage && v !== 1);
  for (let i = 0; i < b.stage; i++) {
    mark(mirror(b, i), a[i] === 1 ? "aimed" : beam.mirrors.includes(i) ? "lit" : "tilted");
  }
  if (beam.shadow && !b.x.shade) tell(w, "shadow", c.pos);
  b.x.shade = Number(beam.shadow);
  if (c.act !== "off") mark(c, beam.shadow ? "shade" : c.pos[2] > SUN_BEAM[2] ? "approach" : "leaving");
  return beam.hit;
}
function stopWarning(w: World, b: Boss): void {
  if (b.x.m0) endWarning(w, b.x.m0);
  b.x.m0 = 0;
}
function melt(w: World, b: Boss): void {
  stopWarning(w, b);
  b.x.teach = 0;
  b.x.heat = 0;
  b.x.scoop = b.stage - 1;
  tell(w, "glint");
  tell(w, "melt");
  go(b, "melt", TIME.melt);
}
function finish(w: World, b: Boss): void {
  if (b.x.demo) {
    go(b, "settle");
    return;
  }
  gotOn(b);
  if (b.stage === 3) {
    unset(b);
    mark(cloud(b), "off");
    mark(crook(b), "off");
    b.x.aim = -1;
    go(b, "dizzy");
    say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
    tell(w, "full");
    return;
  }
  b.stage++;
  reset(b);
  go(b, "settle", TIME.settle);
  tell(w, "settle");
}
function stepCloud(w: World, b: Boss): void {
  if (b.stage === 1 || b.x.demo) return;
  const c = cloud(b);
  if (c.act === "off") {
    if (b.act === "melt" || b.x.elapsed < b.x.cloudAt) return;
    c.pos = [...CLOUD_AT];
    mark(c, "approach");
    tell(w, "cloud-in", c.pos);
    return;
  }
  c.pos[2] -= CLOUD_SPEED * STEP;
  if (c.pos[2] > CLOUD_FAR) return;
  mark(c, "off");
  b.x.cloudAt = b.x.elapsed + 12;
  tell(w, "cloud-out", c.pos);
}
function stepCrook(w: World, b: Boss): void {
  if (b.stage < 3 || b.x.demo || b.act === "melt") return;
  const c = crook(b), p = mirror(b, 0);
  if (!b.x.sab && c.act === "off" && b.x.elapsed >= 1.7) {
    c.pos = at(BEND_CROOK);
    c.heading = headingOf(p.pos[0] - c.pos[0], p.pos[2] - c.pos[2]);
    mark(c, "sneak");
    tell(w, "sneak", c.pos);
  }
  if (c.act === "sneak") {
    const k = Math.min(c.t / 2.2, 1);
    c.pos = [BEND_CROOK[0] + (p.pos[0] - BEND_CROOK[0]) * k, 0, BEND_CROOK[2] + (p.pos[2] - BEND_CROOK[2]) * k];
    if (k < 1) return;
    b.x.sab = 1;
    if (b.x.a0 === 1) {
      b.x.a0 = 0;
      p.heading = mirrorNormal(0, b.x.a0);
      tell(w, "flip", p.pos);
    }
    mark(c, "flip");
  } else if (c.act === "flip" && c.t > 0.34) {
    c.heading = headingOf(-4.2, 2.6);
    mark(c, "flee");
  } else if (c.act === "flee") {
    c.pos[0] -= 4.2 * STEP;
    c.pos[2] += 2.6 * STEP;
    if (c.t >= 2) mark(c, "off");
  }
}
function lesson(w: World, b: Boss): void {
  const i = b.x.aim;
  if (i < 0) return;
  const u = teacherOf(w);
  if ((!u && !b.x.demo) || (u && flatDist(u.pos, mirror(b, i).pos) > 2.1 && (!b.x.demo || b.t < 2.2))) return;
  if (b.x.demo || (b.stage === 1 && b.x.shows >= 2)) {
    if (!b.x.shown || b.t - b.x.shown > 0.45) {
      turnMirror(w, b, i);
      b.x.shown = b.t;
    }
  } else b.x.teach = 0;
}
function wait(w: World, b: Boss): void {
  if (b.x.demo || b.x.teach) {
    lesson(w, b);
    return;
  }
  if (w.state.phase !== "boss") return;
  if (wantsLesson(w, b) && b.x.aim >= 0) {
    beginLesson(b);
    b.x.shown = 0;
    tell(w, "teach", mirror(b, b.x.aim).pos);
    return;
  }
  if (waitsForHim(w, b) || b.t < b.dur) return;
  const p = bossPrey(w).pos, warning = Math.max(1.45, RING.warn * w.tune.bossWarn / 1.6);
  b.x.m0 = warnRing(w, p[0], p[2], RING.r, warning).id;
  tell(w, "warn", p);
  go(b, "warn", warning);
}
function ready(w: World, b: Boss): void {
  if (paint(w, b)) {
    melt(w, b);
    return;
  }
  if (b.act === "ready") wait(w, b);
}
const ACTS: Record<string, (w: World, b: Boss) => void> = {
  enter(w, b) {
    if (w.state.brief || b.t < b.dur) return;
    b.x.demo = 1;
    tell(w, "land");
    go(b, "ready");
  },
  ready,
  warn(w, b) {
    ready(w, b);
    if (b.act !== "warn" || b.t < b.dur) return;
    const d = findWarning(w, b.x.m0);
    if (d) {
      for (const u of units(w)) if (u.side === "hero" && covers(d, u.pos[0], u.pos[2])) hitHero(w, u, "chill");
      tell(w, "chill", d.pos);
    }
    stopWarning(w, b);
    go(b, "chill", TIME.chill);
  },
  chill(w, b) {
    ready(w, b);
    if (b.act === "chill" && b.t >= b.dur) go(b, "ready", RING.interval[b.stage - 1]);
  },
  melt(w, b) {
    paint(w, b);
    if (b.x.heat < 0.5 && b.t >= b.dur / 2) tell(w, "drip");
    b.x.heat = clamp(b.t / b.dur, 0, 1);
    if (b.t < b.dur) return;
    b.x.melted = b.stage;
    finish(w, b);
  },
  settle(w, b) {
    if (b.x.demo || b.t < b.dur) return;
    paint(w, b);
    go(b, "ready", RING.interval[b.stage - 1]);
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

export const scoop: BossRules = {
  intro: 5.65,
  progress: ["mirror", "melt", "full"],
  create(_w, stage) {
    const p = (id: string, pos: V3): Part => ({ id, pos: at(pos), heading: 0, act: "off", t: 0, dur: 0 });
    const b: Boss = {
      id: "scoop", pos: at(SCOOP_STANDS[stage - 1]), vel: [0, 0, 0], heading: Math.PI, stage, act: "enter", t: 0, dur: TIME.enter, size: 1, solid: 0,
      x: { m0: 0, demo: 0, ...aidX() },
      parts: [...SUN_MIRRORS.map((v, i) => p("mirror-" + i, v)), ...Array.from({ length: BOUNCES }, (_, i) => p("beam-" + i, SUN_BEAM)), p("cloud", SUN_BEAM), p("trick-crook", BEND_CROOK)],
    };
    reset(b);
    return b;
  },
  begin(w) {
    const b = boss(w);
    b.x.demo = b.x.teach = 0;
    reset(b);
    go(b, "ready", RING.interval[b.stage - 1]);
  },
  step(w) {
    const b = boss(w);
    b.t += STEP;
    for (const p of parts(b)) p.t += STEP;
    if (w.state.phase === "boss") {
      stepAid(w, b);
      if (b.act === "ready" || b.act === "warn" || b.act === "chill" || b.act === "melt") {
        b.x.elapsed += STEP;
        stepCloud(w, b);
        stepCrook(w, b);
      }
    }
    ACTS[b.act]?.(w, b);
  },
  spots: () => [],
  bulks(w) {
    const b = boss(w);
    if (LIMP.has(b.act) || b.act === "enter" || b.act === "settle") return [];
    BODY.x = b.pos[0];
    BODY.z = b.pos[2];
    return [BODY];
  },
  ball: () => null,
  bomb: () => false,
  grab(x, z, reach, w) {
    const b = boss(w);
    if (b.act === "dizzy") return hyp(b.pos[0] - x, b.pos[2] - z) < reach ? BOSS : null;
    if (w.state.phase !== "boss" || b.x.aim < 0 || (b.act !== "ready" && b.act !== "warn" && b.act !== "chill")) return null;
    const p = mirror(b, b.x.aim).pos;
    return hyp(p[0] - x, p[2] - z) < Math.min(2.7, reach) ? -2 - b.x.aim : null;
  },
  pull(w, id) {
    const b = boss(w);
    if (id > -2 || id < -4) return false;
    if (id === -2 - b.x.aim) {
      turnMirror(w, b, b.x.aim);
      b.x.teach = 0;
      paint(w, b);
    }
    return true;
  },
  posOf(w, id) {
    return id === BOSS ? boss(w).pos : mirror(boss(w), -2 - id).pos;
  },
  turn(w, id, heading) {
    if (id === BOSS) boss(w).heading = heading;
  },
  across(w) {
    const b = boss(w);
    if ((!b.x.demo && !b.x.teach) || b.x.aim < 0 || b.act !== "ready") return null;
    const p = mirror(b, b.x.aim).pos;
    return [p[0], 0, p[2] + 1.1];
  },
  show(w) {
    const b = boss(w);
    return b.x.aim < 0 ? [b.pos] : [b.pos, mirror(b, b.x.aim).pos];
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
    if (b.act !== "ready" && b.act !== "warn" && b.act !== "chill") return null;
    if (b.x.aim < 0) return b.x.shade ? { hint: "mirror-cloud", at: cloud(b).pos } : null;
    return { hint: b.x.aim > 0 ? "mirror-next" : "mirror-turn", at: mirror(b, b.x.aim).pos };
  },
};
