/** Slow down to see the bubble trail. Take the goggles off to catch up. */
import { HERO_H, STEP, type Boss, type V3 } from "../../contract.ts";
import { NELLY_GOGGLES, NELLY_ROUTES, NELLY_WHIRL, NELLY_WHIRL_R } from "../../worlds/gogglebay.ts";
import { aidX, beginLesson, gotOn, stepAid, teacherOf, wantsLesson } from "../aid.ts";
import { bossPrey } from "../attack.ts";
import { hitHero } from "../caught.ts";
import { covers, endWarning, findWarning, warnRing } from "../danger.ts";
import { pushOut } from "../ground.ts";
import { clamp, headingOf, hyp, turnTo } from "../math.ts";
import { HERO } from "../tuning.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, isFit, say, units, type Body, type World } from "../world.ts";
import type { BossRules } from "./boss.ts";

type Part = NonNullable<Boss["parts"]>[number];
const TIME = { enter: 0.85, splash: 0.53, touch: 0.92, whirl: 2.45, warn: 1.72 };
const GLASSES = -2, GOGGLE_PACE = 0.56;
const SIGHT = 2.12, TRAIL = 2.1, TAG = 2.1;
const TRAIL_MIN = 0.31;
const SMALL = 0.46;
const LIMP = new Set(["dizzy", "carried", "flying", "jailed"]);
const HAZARD = new Set(["warn", "whirl", "splash"]);
const boss = (w: World) => w.state.boss!;
const parts = (b: Boss) => b.parts!;
const glass = (b: Boss) => parts(b)[0];
const bubble = (b: Boss, i: number) => parts(b)[i + 1];
const bag = (b: Boss) => parts(b)[7];
const whirl = (b: Boss) => parts(b)[8];
const route = (b: Boss) => NELLY_ROUTES[b.x.route];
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
function progress(b: Boss): void {
  if (!b.x.demo && !b.x.teach) b.x.vain = 0;
}
function mode(b: Boss): void {
  if (HAZARD.has(b.act)) return;
  go(b, b.x.hunt && !b.x.wear ? "chase" : b.x.fog ? "fog" : b.x.seen ? "reveal" : "search");
}
function stopWarning(w: World, b: Boss): void {
  if (b.x.m0) endWarning(w, b.x.m0);
  b.x.m0 = 0;
}
function reset(b: Boss): void {
  b.x.route = b.stage === 1 ? 0 : b.stage === 2 ? b.x.side : 3;
  b.x.wear = b.x.fog = b.x.clear = b.x.seen = b.x.next = b.x.hunt = b.x.trail = b.x.elapsed = b.x.sprint = b.x.whirl = b.x.bagT = 0;
  b.x.needsWipe = Number(b.stage === 2);
  b.x.canPick = 1;
  b.x.nextWarn = b.stage === 3 ? 2.6 : 9;
  const path = route(b), middle = path[path.length - 2];
  b.pos = [middle[0], 0, middle[2]];
  b.heading = Math.PI;
  glass(b).pos = at(NELLY_GOGGLES[b.stage - 1]);
  mark(glass(b), "floor");
  for (let i = 0; i < 6; i++) {
    const p = bubble(b, i), next = path[i];
    if (next) p.pos = at(next);
    mark(p, next ? "hidden" : "off");
  }
  bag(b).pos = [b.x.side === 1 ? 6 : -6, 0.14, 2.9];
  mark(bag(b), b.stage === 2 ? "float" : "off");
  whirl(b).pos = at(NELLY_WHIRL);
  mark(whirl(b), "off");
}
function putOn(w: World, b: Boss, u: Body): void {
  b.x.wear = u.id;
  b.x.fog = b.x.needsWipe;
  b.x.clear = Number(!b.x.fog);
  mark(glass(b), b.x.fog ? "fogged" : "wear");
  tell(w, "on", u.pos);
  if (b.x.fog) tell(w, "fog", u.pos);
  mode(b);
}
function wipe(w: World, b: Boss, u: Body): void {
  b.x.fog = b.x.needsWipe = 0;
  b.x.clear = 1;
  mark(glass(b), "wear");
  tell(w, "wipe", u.pos);
  progress(b);
  mode(b);
}
function doff(w: World, b: Boss, u: Body): void {
  b.x.wear = b.x.clear = b.x.fog = b.x.canPick = 0;
  glass(b).pos = [u.pos[0], 0.24, u.pos[2]];
  mark(glass(b), "floor");
  if (b.x.seen) {
    if (!b.x.hunt) b.x.sprint = 0;
    b.x.hunt = 1;
    b.x.trail = 1;
  }
  tell(w, "off", glass(b).pos);
  mode(b);
}
function lens(w: World, b: Boss): void {
  if (!b.x.wear) {
    if (!b.x.canPick && flatDist(active(w).pos, glass(b).pos) > 3.1) b.x.canPick = 1;
    return;
  }
  const u = w.byId.get(b.x.wear);
  if (!u) {
    b.x.wear = b.x.clear = b.x.fog = 0;
    glass(b).pos = at(NELLY_GOGGLES[b.stage - 1]);
    mark(glass(b), "floor");
    return;
  }
  if (!isFit(u) || u.act === "squashed" || u.carries !== undefined || (!b.x.demo && !b.x.teach && u.id !== w.state.active)) {
    doff(w, b, u);
    return;
  }
  // Keep the hero's normal controls and collisions. Scale the actual step while the lenses are on.
  u.pos[0] = u.mind.px + (u.pos[0] - u.mind.px) * GOGGLE_PACE;
  u.pos[2] = u.mind.pz + (u.pos[2] - u.mind.pz) * GOGGLE_PACE;
  glass(b).pos = [u.pos[0], u.pos[1] + HERO_H * 0.71, u.pos[2]];
  glass(b).heading = u.heading;
}
function paint(b: Boss): void {
  const path = route(b);
  for (let i = 0; i < path.length; i++) {
    const p = bubble(b, i);
    const act = b.x.hunt && i < b.x.next ? "spent" : b.x.clear ? "clue" : b.x.hunt ? "trail" : "hidden";
    mark(p, act);
  }
}
function actor(w: World, b: Boss): Body | null {
  return b.x.demo || b.x.teach ? teacherOf(w) : active(w);
}
function discover(w: World, b: Boss, u: Body): void {
  if (!b.x.clear || b.x.wear !== u.id || b.x.seen || flatDist(u.pos, bubble(b, 0).pos) > SIGHT) return;
  b.x.seen = 1;
  b.x.next = 1;
  tell(w, "found", bubble(b, 0).pos);
  progress(b);
  mode(b);
}
function touch(w: World, b: Boss): void {
  stopWarning(w, b);
  b.x.whirl = 0;
  mark(whirl(b), "off");
  mark(glass(b), "off");
  go(b, "touch", TIME.touch);
  tell(w, "touch");
}
function chase(w: World, b: Boss, u: Body): void {
  if (!b.x.hunt || b.x.wear || b.act === "touch") return;
  const path = route(b), i = b.x.next;
  b.x.trail = Math.max(TRAIL_MIN, b.x.trail - STEP / 11.5);
  if (i < path.length && flatDist(u.pos, bubble(b, i).pos) <= TRAIL) {
    b.x.next++;
    b.x.trail = Math.max(b.x.trail, 0.72);
    tell(w, "bubble", bubble(b, i).pos);
    progress(b);
  }
  if (b.x.next >= path.length && flatDist(u.pos, b.pos) <= TAG) touch(w, b);
}
function swim(b: Boss, u: Body | null): void {
  const path = route(b), start = path[path.length - 2], end = path[path.length - 1];
  if (b.x.hunt && !b.x.wear) b.x.sprint += STEP;
  const k = Math.min(1, b.x.sprint / 2.8);
  const wave = b.x.elapsed * 1.8, toX = start[0] + (end[0] - start[0]) * k + Math.sin(wave) * 0.67;
  const toZ = start[2] + (end[2] - start[2]) * k + Math.cos(wave) * 0.38;
  b.pos[0] += (toX - b.pos[0]) * 0.085;
  b.pos[1] = 0.16 + Math.sin(wave * 1.2) * 0.13;
  b.pos[2] += (toZ - b.pos[2]) * 0.085;
  if (u && flatDist(b.pos, u.pos) > 0.4) b.heading = turnTo(b.heading, headingOf(u.pos[0] - b.pos[0], u.pos[2] - b.pos[2]), 2.5 * STEP);
}
function lookAtBag(w: World, b: Boss, u: Body): void {
  const p = bag(b);
  b.x.bagT = Math.max(0, b.x.bagT - STEP);
  if (p.act === "poke" && b.x.bagT === 0) mark(p, "float");
  if (p.act !== "float" || !b.x.clear || b.x.bagT > 0 || b.x.bagSeen || flatDist(u.pos, p.pos) > 2.35) return;
  b.x.bagT = 2.2;
  b.x.bagSeen = 1;
  mark(p, "poke");
  tell(w, "bag", p.pos);
}
function help(w: World, b: Boss, u: Body): void {
  if (b.x.wear === u.id) {
    if (b.x.fog) wipe(w, b, u);
    else if (b.x.seen) doff(w, b, u);
  } else if (!b.x.hunt && flatDist(u.pos, glass(b).pos) <= 1.35) putOn(w, b, u);
}
function announce(w: World, b: Boss): void {
  if (b.x.demo || b.x.teach || HAZARD.has(b.act) || b.x.elapsed < b.x.nextWarn) return;
  if (b.x.hunt && b.stage < 3) return;
  const current = b.stage === 3;
  const pos = current ? whirl(b).pos : bossPrey(w).pos;
  const duration = Math.max(1.48, TIME.warn * w.tune.bossWarn / 1.6);
  b.x.m0 = warnRing(w, pos[0], pos[2], current ? NELLY_WHIRL_R : 2.35, duration).id;
  b.x.nextWarn = b.x.elapsed + (current ? 12 : 9);
  if (current) mark(whirl(b), "warn");
  go(b, "warn", duration);
  tell(w, "warn", pos);
}
function current(w: World, b: Boss): void {
  const p = whirl(b).pos;
  b.x.whirl = clamp(1 - b.t / b.dur, 0, 1);
  for (const u of units(w)) {
    if (u.side !== "hero" || u.act === "turned") continue;
    const dx = u.pos[0] - p[0], dz = u.pos[2] - p[2], d = hyp(dx, dz);
    if (d > NELLY_WHIRL_R) continue;
    const force = (2.4 + b.x.whirl) * STEP;
    const nx = d > 0.12 ? dx / d : 1, nz = d > 0.12 ? dz / d : 0;
    u.pos[0] += (nx - nz * 0.64) * force;
    u.pos[2] += (nz + nx * 0.64) * force;
    pushOut(w.ground, u.pos, HERO.r);
  }
  if (b.t < b.dur) return;
  b.x.whirl = 0;
  mark(whirl(b), "off");
  tell(w, "calm", p);
  go(b, "search");
  mode(b);
}
function inPlay(w: World, b: Boss): void {
  if (w.state.phase === "boss" && b.stage === 1 && wantsLesson(w, b)) {
    beginLesson(b);
    const old = w.byId.get(b.x.wear);
    if (old) doff(w, b, old);
    tell(w, "teach", glass(b).pos);
  }
  lens(w, b);
  const u = actor(w, b);
  if (!u) {
    b.x.teach = 0;
    return;
  }
  swim(b, u);
  if (b.x.demo || b.x.teach) help(w, b, u);
  discover(w, b, u);
  lookAtBag(w, b, u);
  chase(w, b, u);
  paint(b);
  if (w.state.phase === "boss" && b.act !== "touch") announce(w, b);
}
const ACTS: Record<string, (w: World, b: Boss) => void> = {
  enter(w, b) {
    if (w.state.brief || b.t < b.dur) return;
    b.x.demo = 1;
    go(b, "search");
    tell(w, "land");
  },
  search() {},
  fog() {},
  reveal() {},
  chase() {},
  warn(w, b) {
    if (b.t < b.dur) return;
    const d = findWarning(w, b.x.m0);
    stopWarning(w, b);
    if (b.stage === 3) {
      mark(whirl(b), "live");
      b.x.whirl = 1;
      go(b, "whirl", TIME.whirl);
      tell(w, "whirl", whirl(b).pos);
      return;
    }
    if (d) {
      for (const u of units(w)) if (u.side === "hero" && covers(d, u.pos[0], u.pos[2])) hitHero(w, u, "splash");
      tell(w, "splash", d.pos);
    }
    go(b, "splash", TIME.splash);
  },
  splash(_w, b) {
    if (b.t < b.dur) return;
    go(b, "search");
    mode(b);
  },
  whirl: current,
  touch(w, b) {
    if (b.x.demo || b.t < b.dur) return;
    gotOn(b);
    if (b.stage < 3) {
      b.stage++;
      b.x.bagSeen = 0;
      reset(b);
      go(b, "search");
      return;
    }
    for (const p of parts(b)) mark(p, "off");
    go(b, "dizzy");
    say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
    tell(w, "full");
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
export const nelly: BossRules = {
  intro: 5.55,
  progress: ["wipe", "found", "bubble", "touch", "full"],
  create(w, stage) {
    const p = (id: string): Part => ({ id, pos: [0, 0, 0], heading: Math.PI, act: "off", t: 0, dur: 0 });
    const b: Boss = {
      id: "nelly", pos: at(w.spec.bossStart), vel: [0, 0, 0], heading: Math.PI, stage, act: "enter", t: 0, dur: TIME.enter, size: 1, solid: 0,
      x: { m0: 0, demo: 0, bagSeen: 0, side: w.rnd() < 0.5 ? 1 : 2, ...aidX() },
      parts: [p("goggles"), ...Array.from({ length: 6 }, (_, i) => p("bubble-" + i)), p("bag"), p("whirl")],
    };
    reset(b);
    return b;
  },
  begin(w) {
    const b = boss(w);
    b.x.demo = b.x.teach = b.x.bagSeen = 0;
    reset(b);
    go(b, "search");
  },
  step(w) {
    const b = boss(w);
    b.t += STEP;
    for (const p of parts(b)) p.t += STEP;
    if (!LIMP.has(b.act) && b.act !== "enter" && b.act !== "touch") {
      b.x.elapsed += STEP;
      stepAid(w, b);
      inPlay(w, b);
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
    if (w.state.phase !== "boss" || LIMP.has(b.act) || b.act === "touch") return null;
    if (b.x.wear) return b.x.wear === w.state.active && (b.x.fog || b.x.seen) ? GLASSES : null;
    const p = glass(b).pos;
    return b.x.canPick && hyp(x - p[0], z - p[2]) < Math.min(2.9, reach) ? GLASSES : null;
  },
  pull(w, id) {
    if (id !== GLASSES) return false;
    const b = boss(w), u = active(w);
    if (!b.x.wear) {
      b.x.teach = 0;
      putOn(w, b, u);
    } else if (b.x.wear === u.id && b.x.fog) wipe(w, b, u);
    else if (b.x.wear === u.id && b.x.seen) doff(w, b, u);
    return true;
  },
  posOf(w, id) {
    const b = boss(w);
    return id === GLASSES ? glass(b).pos : b.pos;
  },
  turn(w, id, heading) {
    if (id === BOSS) boss(w).heading = heading;
  },
  across(w, u) {
    const b = boss(w);
    if (!b.x.demo && !b.x.teach) return null;
    if (b.x.wear === u.id && !b.x.seen) return bubble(b, 0).pos;
    if (!b.x.hunt) return glass(b).pos;
    return b.x.next < route(b).length ? bubble(b, b.x.next).pos : b.pos;
  },
  show(w) {
    const b = boss(w);
    if (LIMP.has(b.act)) return [b.pos];
    if (b.x.hunt && b.x.next < route(b).length) return [bubble(b, b.x.next).pos];
    return [b.x.clear || b.x.hunt ? b.pos : glass(b).pos];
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
    if (w.state.phase !== "boss" || b.act === "touch") return null;
    if (b.x.wear) {
      if (b.x.fog) return { hint: "nelly-wipe", at: glass(b).pos };
      if (b.x.bagT > 0) return { hint: "nelly-bag", at: bag(b).pos };
      if (b.x.seen) return { hint: "nelly-off", at: glass(b).pos };
      return { hint: "nelly-look", at: bubble(b, 0).pos };
    }
    if (b.x.hunt) {
      if (b.act === "whirl" && flatDist(active(w).pos, whirl(b).pos) < NELLY_WHIRL_R + 0.5) return { hint: "nelly-whirl", at: whirl(b).pos };
      const p = b.x.next < route(b).length ? bubble(b, b.x.next).pos : b.pos;
      return { hint: "nelly-run", at: p };
    }
    return { hint: "nelly-goggles", at: glass(b).pos };
  },
};
