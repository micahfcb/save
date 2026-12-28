/** Grab a slider and follow its seam. A curled tooth needs a short step back. */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { ZIP_STAGES, ZIP_STANDS } from "../../worlds/zipperland.ts";
import { aidX, beginLesson, gotOn, stepAid, teacherOf, waitsForHim, wantsLesson } from "../aid.ts";
import { bossPrey } from "../attack.ts";
import { hitHero } from "../caught.ts";
import { covers, endWarning, findWarning, warnRing } from "../danger.ts";
import { clamp, hyp } from "../math.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, isFit, say, units, type Body, type World } from "../world.ts";
import { ZIP_TRACKS, zipNear, zipPose } from "../zip-route.ts";
import type { BossRules } from "./boss.ts";

type Part = NonNullable<Boss["parts"]>[number];
const TIME = { enter: 0.82, sealed: 0.8, nip: 0.52, reopen: 0.68 };
const RING = { r: 2.35, warn: 1.65, every: [8.2, 7.5, 6.8] };
const WIDTH = 2.05, TETHER = 3.7, BACK = 1.05;
const SMALL = 0.46;
const LIMP = new Set(["dizzy", "carried", "flying", "jailed"]);
const PICKS = ["z0", "z1", "z2", "z3"] as const;
const FIXED = ["fixed0", "fixed1", "fixed2", "fixed3"] as const;
const boss = (w: World) => w.state.boss!;
const parts = (b: Boss) => b.parts!;
const slider = (b: Boss, i: number) => parts(b)[i];
const tooth = (b: Boss) => parts(b)[4];
const routes = (b: Boss) => ZIP_STAGES[b.stage - 1];
const distance = (b: Boss, i: number) => b.x[PICKS[i]] * ZIP_TRACKS[i].length;
const remaining = (b: Boss) => routes(b).find((i) => slider(b, i).act === "ready") ?? -1;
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
function showSlider(b: Boss, i: number, s: number): void {
  const p = slider(b, i);
  const pose = zipPose(i, s);
  p.pos = pose.pos;
  p.heading = pose.heading;
  b.x[PICKS[i]] = s / ZIP_TRACKS[i].length;
}
function showTooth(b: Boss): void {
  const i = routes(b).find((i) => ZIP_TRACKS[i].jam !== undefined && slider(b, i).act !== "closed" && slider(b, i).act !== "close");
  const p = tooth(b);
  if (i === undefined) {
    mark(p, "off");
    return;
  }
  const pose = zipPose(i, ZIP_TRACKS[i].jam!);
  p.pos = pose.pos;
  p.heading = pose.heading;
  mark(p, b.x.jam && b.x.at === i ? "jam" : b.x[FIXED[i]] ? "straight" : "curl");
}
function stopWarning(w: World, b: Boss): void {
  if (b.x.m0) endWarning(w, b.x.m0);
  b.x.m0 = 0;
}
function reset(b: Boss): void {
  b.pos = at(ZIP_STANDS[b.stage - 1]);
  b.heading = Math.PI;
  b.x.at = b.x.sealed = b.x.abandoned = -1;
  b.x.by = b.x.back = b.x.jam = b.x.reopened = b.x.done = b.x.elapsed = 0;
  b.x.nextNip = RING.every[b.stage - 1];
  ZIP_TRACKS.forEach((_, i) => {
    b.x[FIXED[i]] = 0;
    showSlider(b, i, 0);
    mark(slider(b, i), routes(b).includes(i) ? "ready" : "off");
  });
  showTooth(b);
}
function latch(w: World, b: Boss, i: number, u: Body): void {
  stopWarning(w, b);
  if (u.id === w.state.active) b.x.teach = 0;
  b.x.at = i;
  b.x.by = u.id;
  b.x.abandoned = -1;
  b.x.lastX = u.pos[0];
  b.x.lastZ = u.pos[2];
  b.x.s = distance(b, i);
  b.x.back = 0;
  b.x.tap = Math.floor(b.x.s / 2.3);
  b.x.jam = Number(!b.x[FIXED[i]] && b.x.s >= (ZIP_TRACKS[i].jam ?? Infinity) - 0.025);
  mark(slider(b, i), b.x.jam ? "jam" : "pull");
  go(b, b.x.jam ? "jam" : "zip");
  tell(w, "latch", slider(b, i).pos);
}
function leave(b: Boss): void {
  const i = b.x.at;
  mark(slider(b, i), "ready");
  b.x.abandoned = i;
  b.x.loosenAt = b.x.elapsed + 3.5;
  b.x.at = -1;
  b.x.by = b.x.jam = b.x.back = b.x.teach = 0;
  go(b, "ready");
}
function shut(w: World, b: Boss, i: number): void {
  b.x.at = -1;
  b.x.sealed = i;
  b.x.by = b.x.jam = b.x.back = 0;
  mark(slider(b, i), "close");
  showSlider(b, i, ZIP_TRACKS[i].length);
  b.x.done++;
  tell(w, "shut", slider(b, i).pos);
  go(b, "sealed", TIME.sealed);
}
function clearTooth(w: World, b: Boss, i: number, s: number): void {
  b.x.s = s;
  b.x.back = 1;
  b.x[FIXED[i]] = 1;
  b.x.jam = 0;
  b.x.tap = Math.floor(s / 2.3);
  showSlider(b, i, s);
  mark(slider(b, i), "pull");
  go(b, "zip");
  tell(w, "free", tooth(b).pos);
}
function straighten(w: World, b: Boss, i: number, u: Body, along: number, move: number): void {
  const snag = ZIP_TRACKS[i].jam!;
  if (along > snag + 0.7) {
    const near = zipPose(i, along).pos, stop = zipPose(i, snag + 0.7).pos;
    u.pos[0] += stop[0] - near[0];
    u.pos[2] += stop[2] - near[2];
    b.x.lastX = u.pos[0];
    b.x.lastZ = u.pos[2];
    return;
  }
  b.x.s = Math.max(snag - BACK, Math.min(b.x.s, Math.max(along, b.x.s - 1.55 * move)));
  b.x.back = clamp((snag - b.x.s) / BACK, 0, 1);
  showSlider(b, i, b.x.s);
  if (b.x.back >= 0.99) clearTooth(w, b, i, snag - BACK);
}
function pushSlider(w: World, b: Boss, u: Body, i: number): void {
  const { length, jam } = ZIP_TRACKS[i];
  const s = b.x.s, p = zipNear(i, u.pos, Math.max(0, s - 4.2), Math.min(length, s + 4.2));
  const move = hyp(u.pos[0] - b.x.lastX, u.pos[2] - b.x.lastZ);
  b.x.lastX = u.pos[0];
  b.x.lastZ = u.pos[2];
  if (p.away > TETHER || (!b.x.jam && p.along < s - 3.4)) {
    leave(b);
    return;
  }
  if (p.away > WIDTH) return;
  if (b.x.jam) {
    straighten(w, b, i, u, p.along, move);
    return;
  }
  const next = clamp(p.along, s, Math.min(length, s + 1.55 * move));
  if (!b.x[FIXED[i]] && jam !== undefined && next >= jam) {
    b.x.s = jam;
    b.x.jam = 1;
    b.x.back = 0;
    showSlider(b, i, jam);
    mark(slider(b, i), "jam");
    go(b, "jam");
    tell(w, "jam", slider(b, i).pos);
    return;
  }
  if (next >= length - 0.6 && flatDist(u.pos, zipPose(i, length).pos) < WIDTH) {
    shut(w, b, i);
    return;
  }
  if (next <= s) return;
  b.x.s = next;
  showSlider(b, i, next);
  const tick = Math.floor(next / 2.3);
  if (tick > b.x.tap) tell(w, "glide", slider(b, i).pos);
  b.x.tap = tick;
}
function zip(w: World, b: Boss): void {
  const u = w.byId.get(b.x.by);
  if (!u || !isFit(u) || u.act === "squashed" || u.carries !== undefined || (!b.x.demo && !b.x.teach && u.id !== w.state.active)) {
    leave(b);
    return;
  }
  u.mind.safe = Math.max(0.24, u.mind.safe);
  pushSlider(w, b, u, b.x.at);
}
function tryLesson(w: World, b: Boss): void {
  const u = teacherOf(w), i = remaining(b);
  if (i < 0) return;
  if (!u) {
    b.x.teach = 0;
    return;
  }
  if (flatDist(u.pos, slider(b, i).pos) < 1.25) latch(w, b, i, u);
}
function warn(w: World, b: Boss): void {
  const p = bossPrey(w).pos, time = Math.max(1.47, RING.warn * w.tune.bossWarn / 1.6);
  b.x.m0 = warnRing(w, p[0], p[2], RING.r, time).id;
  b.x.nextNip = b.x.elapsed + RING.every[b.stage - 1];
  go(b, "warn", time);
  tell(w, "warn", p);
}
function ready(w: World, b: Boss): void {
  if (b.x.demo || b.x.teach) {
    tryLesson(w, b);
    return;
  }
  if (w.state.phase !== "boss") return;
  if (b.stage === 1 && wantsLesson(w, b)) {
    beginLesson(b);
    tell(w, "teach", slider(b, 0).pos);
    return;
  }
  const i = b.x.abandoned;
  if (b.stage === 3 && !b.x.reopened && i >= 0 && distance(b, i) > 1.25 && b.x.elapsed >= b.x.loosenAt) {
    b.x.reopened = 1;
    b.x.openFrom = distance(b, i);
    go(b, "reopen", TIME.reopen);
    tell(w, "reopen", slider(b, i).pos);
    return;
  }
  if (!waitsForHim(w, b) && b.x.elapsed >= b.x.nextNip) warn(w, b);
}
const ACTS: Record<string, (w: World, b: Boss) => void> = {
  enter(w, b) {
    if (w.state.brief || b.t < b.dur) return;
    b.x.demo = 1;
    go(b, "ready");
    tell(w, "land");
  },
  ready, zip, jam: zip,
  reopen(_w, b) {
    const i = b.x.abandoned;
    if (i >= 0) showSlider(b, i, b.x.openFrom - 0.9 * clamp(b.t / b.dur, 0, 1));
    if (b.t >= b.dur) go(b, "ready");
  },
  sealed(w, b) {
    if (b.t < b.dur) return;
    const p = slider(b, b.x.sealed);
    mark(p, "closed");
    tell(w, "lock", p.pos);
    b.x.sealed = -1;
    if (b.x.demo || b.x.done < routes(b).length) {
      go(b, "ready");
      return;
    }
    gotOn(b);
    if (b.stage < 3) {
      b.stage++;
      reset(b);
      go(b, "ready");
      return;
    }
    mark(tooth(b), "off");
    go(b, "dizzy");
    say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
    tell(w, "full");
  },
  warn(w, b) {
    if (b.t < b.dur) return;
    const d = findWarning(w, b.x.m0);
    if (d) {
      for (const u of units(w)) if (u.side === "hero" && covers(d, u.pos[0], u.pos[2])) hitHero(w, u, "nip");
      tell(w, "nip", d.pos);
    }
    stopWarning(w, b);
    go(b, "nip", TIME.nip);
  },
  nip(_w, b) {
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

export function zipGoal(b: Boss): V3 {
  const i = b.x.at;
  const s = b.x.jam ? ZIP_TRACKS[i].jam! - BACK - 0.55 : b.x.s + 1.65;
  return zipPose(i, s).pos;
}

export const zippy: BossRules = {
  intro: 5.65,
  progress: ["glide", "free", "shut", "lock", "full"],
  create(_w, stage) {
    const part = (id: string): Part => ({ id, pos: [0, 0, 0], heading: 0, act: "off", t: 0, dur: 0 });
    const b: Boss = {
      id: "zippy", pos: at(ZIP_STANDS[stage - 1]), vel: [0, 0, 0], heading: Math.PI, stage, act: "enter", t: 0, dur: TIME.enter, size: 1, solid: 0,
      x: { m0: 0, demo: 0, ...aidX() },
      parts: [...ZIP_TRACKS.map((p) => part(p.id)), part("jam-tooth")],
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
    if (!LIMP.has(b.act)) showTooth(b);
  },
  spots: () => [],
  bulks: () => [],
  ball: () => null,
  bomb: () => false,
  grab(x, z, reach, w) {
    const b = boss(w);
    if (b.act === "dizzy") return hyp(b.pos[0] - x, b.pos[2] - z) < reach ? BOSS : null;
    if (w.state.phase !== "boss" || b.x.by || b.act === "sealed") return null;
    let near = Math.min(reach, 2.85), id: number | null = null;
    for (const i of routes(b)) {
      const p = slider(b, i), d = hyp(p.pos[0] - x, p.pos[2] - z);
      if (p.act !== "ready" || d >= near) continue;
      id = -2 - i;
      near = d;
    }
    return id;
  },
  pull(w, id) {
    const i = -2 - id;
    if (i < 0 || i >= ZIP_TRACKS.length) return false;
    const b = boss(w);
    if (slider(b, i).act === "ready" && !b.x.by) latch(w, b, i, active(w));
    return true;
  },
  posOf(w, id) {
    const b = boss(w);
    return id === BOSS ? b.pos : slider(b, -2 - id).pos;
  },
  turn(w, id, heading) {
    if (id === BOSS) boss(w).heading = heading;
  },
  across(w, u) {
    const b = boss(w);
    if (!b.x.demo && !b.x.teach) return null;
    if (b.x.by === u.id) return zipGoal(b);
    const i = remaining(b);
    return i === -1 ? null : slider(b, i).pos;
  },
  show(w) {
    const b = boss(w);
    const i = b.x.at >= 0 ? b.x.at : remaining(b);
    return i < 0 ? [b.pos] : [b.pos, slider(b, i).pos];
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
    if (w.state.phase !== "boss" || b.act === "sealed") return null;
    if (b.x.at >= 0) return { hint: b.x.jam ? "zip-back" : "zip-run", at: zipGoal(b), first: true };
    const i = remaining(b);
    return i < 0 ? null : { hint: b.x.done ? "zip-next" : "zip-grab", at: slider(b, i).pos };
  },
};
