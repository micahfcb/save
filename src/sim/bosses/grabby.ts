/** Bait the claw with your shadow, slip away, and let its jaws grip a plush. */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { GRABBY_CHUTE, GRABBY_HIGH, GRABBY_HOME, GRABBY_TOYS } from "../../worlds/plushmountain.ts";
import { aidX, beginLesson, gotOn, stepAid, teacherOf, waitsForHim, wantsLesson } from "../aid.ts";
import { hitHero } from "../caught.ts";
import { calmDown } from "../cheek.ts";
import { covers, endWarning, findWarning, warnRing } from "../danger.ts";
import { cast } from "../ground.ts";
import { clamp, hyp } from "../math.ts";
import { HERO } from "../tuning.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, isFit, say, units, type Body, type World } from "../world.ts";
import type { BossRules } from "./boss.ts";

type Part = NonNullable<Boss["parts"]>[number];
const RING = 1.8, SMALL = 0.46, DROP = 0.68;
const JAW_REACH = 1.4, PAD_Y = 0.17, PAD_TOLERANCE = 0.16;
const SPEED = [7.65, 8.25, 8.75], TIMING = [1.86, 1.78, 1.7];
const DONE = new Set(["dizzy", "carried", "flying", "jailed"]);
const part = (b: Boss, i: number) => b.parts![i];
const boss = (w: World) => w.state.boss!;
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: boss(w).stage });
const actor = (w: World, b: Boss) => b.x.demo || b.x.teach ? teacherOf(w) : active(w);
const ground = (b: Boss): V3 => [b.x.lockX, 0.06, b.x.lockZ];
const gripY = (i: number) => i < 2 ? 1.02 : 0.75;
const centerY = (b: Boss, i: number) => part(b, i).pos[1] + gripY(i);
const need = (b: Boss, i: number) => (i === 0 || b.stage === 3) && !(b.x.taken & (1 << i));
const nextHeavy = (b: Boss) => need(b, 0) ? 0 : 1;
const allCaught = (b: Boss) => !need(b, 0) && !need(b, 1);

function go(b: Boss, act: string, dur = 0): void {
  b.act = act;
  b.t = 0;
  b.dur = dur;
}
function mark(p: Part, act: string, dur = 0): void {
  if (p.act === act) return;
  Object.assign(p, { act, t: 0, dur });
}
function cloth(b: Boss): void {
  for (let i = 0; i < 4; i++) {
    const p = part(b, i);
    p.pos = at(GRABBY_TOYS[b.stage - 1][i]);
    p.heading = Math.PI;
    mark(p, i === 1 && b.stage < 3 ? "off" : i < 2 && !need(b, i) ? "spent" : "ready");
  }
}
function setup(b: Boss): void {
  b.x.grip = b.x.strain = b.x.snapped = b.x.heavy = b.x.taken = b.x.power = b.x.ready = b.x.sleep = b.x.demoEnd = 0;
  b.x.toy = -1;
  b.x.failed = b.x.misses = b.x.waitForMove = b.x.nudgeHero = 0;
  b.x.lockX = GRABBY_HOME[0];
  b.x.lockZ = GRABBY_HOME[2];
  b.pos = at(GRABBY_HOME);
  cloth(b);
  part(b, 4).pos = ground(b);
  mark(part(b, 4), "track");
}
function unmark(w: World, b: Boss): void {
  if (b.x.m0) endWarning(w, b.x.m0);
  b.x.m0 = 0;
}
function nearest(b: Boss, pos: V3, range: number, contact = false): number {
  let best = Infinity, found = -1;
  for (let i = 0; i < 4; i++) {
    const p = part(b, i), d = flatDist(p.pos, pos);
    if (p.act !== "ready" || d > range || d >= best) continue;
    if (contact && Math.abs(centerY(b, i) - (pos[1] + PAD_Y)) > PAD_TOLERANCE) continue;
    best = d;
    found = i;
  }
  return found;
}
function lock(w: World, b: Boss, u: Body, p: V3): void {
  b.x.lockX = p[0];
  b.x.lockZ = p[2];
  b.pos[0] = p[0];
  b.pos[2] = p[2];
  b.x.target = u.id;
  b.x.ready = b.x.grace = 0;
  part(b, 4).pos = ground(b);
  mark(part(b, 4), "lock");
  const warning = TIMING[b.stage - 1] * w.tune.bossWarn / 1.6;
  // Let a hesitant player see a longer windup after missing.
  const extra = Math.min(2.8, 0.93 * b.x.misses);
  const duration = b.x.demo ? 1.02 : Math.max(1.62, warning) + extra;
  b.x.dropFor = b.x.demo ? 0.5 : DROP;
  if (w.state.phase === "boss" && !b.x.teach) b.x.m0 = warnRing(w, p[0], p[2], RING, duration).id;
  go(b, "aim", duration - b.x.dropFor);
  tell(w, "lock", ground(b));
}
function track(w: World, b: Boss): void {
  if (b.x.demoEnd || (w.state.phase !== "boss" && !b.x.demo)) return;
  if (w.state.phase === "boss" && b.stage === 1 && !b.x.teach && wantsLesson(w, b)) {
    beginLesson(b);
    tell(w, "teach", part(b, 0).pos);
  }
  const u = actor(w, b);
  if (!u || !isFit(u) || u.act === "squashed") return;
  const showing = b.x.demo || b.x.teach;
  const bear = part(b, 0);
  // After a miss or lesson, the first bear is easier to line up. The player still starts inside the ring.
  const bearGap = flatDist(u.pos, bear.pos);
  const helped = !showing && b.stage === 1 && (b.x.failed > 0 || b.x.shows > 0) && bearGap < (b.x.shows ? 2.95 : 2.2);
  // At the edge the claw straddles the bear's near side. The bait starts inside the real ring.
  const edge = bearGap > 1.68 ? (bearGap - 1.68) / bearGap : 0;
  const p: V3 = helped ? [bear.pos[0] + (u.pos[0] - bear.pos[0]) * edge, 0, bear.pos[2] + (u.pos[2] - bear.pos[2]) * edge] : u.pos;
  const target: V3 = [clamp(p[0], -10, 10), GRABBY_HIGH, clamp(p[2], -10, 15)];
  const x = target[0] - b.pos[0], z = target[2] - b.pos[2], d = hyp(x, z);
  const speed = b.x.demo || helped ? 12.2 : SPEED[b.stage - 1];
  const k = d > 0 ? Math.min(1, speed * STEP / d) : 0;
  b.pos[0] += x * k;
  b.pos[1] = GRABBY_HIGH;
  b.pos[2] += z * k;
  part(b, 4).pos = [b.pos[0], 0.06, b.pos[2]];
  mark(part(b, 4), "track");
  if (!showing && w.stick !== null) b.x.waitForMove = 0;
  const unsettled = showing ? flatDist(u.pos, part(b, nextHeavy(b)).pos) > 0.9 : !!b.x.waitForMove || (w.stick !== null && !helped);
  if (unsettled || b.x.sleep > 0 || flatDist(b.pos, p) > 0.85 || (!showing && waitsForHim(w, b))) {
    b.x.ready = 0;
    return;
  }
  b.x.ready += STEP;
  if (b.x.ready >= (helped ? 0.16 : b.x.demo ? 0.22 : 0.43)) {
    const i = nearest(b, u.pos, 1.3);
    lock(w, b, u, helped ? p : i < 0 ? b.pos : part(b, i).pos);
  }
}
function throat(b: Boss): number {
  const i = nearest(b, b.pos, JAW_REACH);
  return i < 0 ? 0.16 : centerY(b, i) - PAD_Y;
}
function drop(w: World, b: Boss): void {
  const k = clamp(b.t / b.dur, 0, 1);
  b.pos[1] = GRABBY_HIGH + (b.x.low - GRABBY_HIGH) * k * k;
  if (k < 1) return;
  const d = findWarning(w, b.x.m0);
  const a = active(w), prey = w.byId.get(b.x.target);
  let missed = false;
  if (d) {
    const under = (u: Body) => covers(d, u.pos[0], u.pos[2]);
    const hit = under(a);
    missed = hit || (!!prey && under(prey));
    if (missed) b.x.misses++;
    if (hit && hitHero(w, a, "drop")) {
      b.x.waitForMove = 1;
      if (a.act === "squashed") {
        b.x.nudgeHero = a.id;
        [b.x.nudgeX, , b.x.nudgeZ] = escape(b, a.pos);
      }
    }
    for (const u of units(w)) if (u !== a && u.side === "hero" && under(u)) hitHero(w, u, "drop");
  }
  unmark(w, b);
  const i = missed ? -1 : nearest(b, b.pos, JAW_REACH, true);
  if (i !== 0 && i !== 1 && !b.x.demo && !b.x.teach) b.x.failed = 1;
  b.x.toy = i;
  b.x.heavy = Number(i >= 0 && i < 2);
  if (i >= 0) {
    mark(part(b, i), "held");
    tell(w, "grip", part(b, i).pos);
  } else tell(w, "miss", ground(b));
  go(b, "grip", 0.25);
}
/** A missed dodge puts the squashed hero outside the toy's bait area before the next try. */
function recover(w: World, b: Boss): void {
  if (!b.x.nudgeHero) return;
  const u = w.byId.get(b.x.nudgeHero);
  if (u?.act !== "squashed") {
    b.x.nudgeHero = 0;
    return;
  }
  const dx = b.x.nudgeX - u.pos[0], dz = b.x.nudgeZ - u.pos[2], d = hyp(dx, dz);
  if (d < 0.03) {
    b.x.nudgeHero = 0;
    return;
  }
  const slide = cast(w.ground, u.pos[0], u.pos[2], dx / d, dz / d, Math.min(d, 7 * STEP), HERO.r, "walk");
  u.pos[0] += dx / d * slide;
  u.pos[2] += dz / d * slide;
}
function held(b: Boss): void {
  if (b.x.toy < 0) return;
  const i = b.x.toy, p = part(b, i);
  p.pos = [b.pos[0], Math.max(0, b.pos[1] + PAD_Y - gripY(i)), b.pos[2]];
}
function reset(b: Boss): void {
  b.x.fromY = b.pos[1];
  b.x.grip = b.x.heavy = b.x.strain = b.x.power = b.x.snapped = 0;
  b.x.toy = -1;
  mark(part(b, 4), "off");
  go(b, "reset", 0.72);
}
function strain(w: World, b: Boss): void {
  const k = clamp(b.t / b.dur, 0, 1);
  b.x.power = k;
  b.x.strain = k;
  b.pos[1] = b.x.low + 0.64 * k + 0.13 * k * Math.sin(k * 55);
  held(b);
  if (k < 1) return;
  // A demonstration moves the real toy. Only the player's own bait earns progress.
  if (w.state.phase === "boss" && !b.x.teach) {
    b.x.taken |= 1 << b.x.toy;
    calmDown(w);
  }
  const p = part(b, b.x.toy);
  p.pos[1] = 0;
  mark(p, "spent");
  b.x.toy = -1;
  b.x.grip = 0;
  b.x.snapped = 1;
  b.x.fromY = b.pos[1];
  mark(part(b, 4), "off");
  go(b, "snap", 0.62);
  tell(w, "snap");
}
const ACTS: Record<string, (w: World, b: Boss) => void> = {
  enter(w, b) {
    if (b.t < b.dur || w.state.brief) return;
    b.x.demo = Number(b.stage === 1);
    go(b, "track");
    tell(w, "land");
  },
  track,
  aim(w, b) {
    // After two misses let a child who puts the tablet down finish the dodge.
    // Hold the claw and its shadow together. Never grant the prize for waiting.
    if (b.x.misses >= 2 && b.x.grace < 20 && !b.x.teach && !b.x.demo && w.cheek.idle > 1.25 && w.cheek.idle < 24) {
      const d = findWarning(w, b.x.m0);
      if (d && covers(d, active(w).pos[0], active(w).pos[2])) {
        b.x.grace += STEP;
        b.t -= STEP;
        d.t = Math.max(0, d.t - STEP);
        return;
      }
    }
    if (b.t < b.dur) return;
    b.x.low = throat(b);
    go(b, "drop", b.x.dropFor);
    tell(w, "drop", ground(b));
  },
  drop,
  grip(w, b) {
    b.x.grip = clamp(b.t / b.dur, 0, 1);
    if (b.t < b.dur) return;
    if (b.x.toy < 0) {
      reset(b);
      return;
    }
    if (b.x.heavy) {
      go(b, "strain", b.x.demo ? 0.72 : 1.16);
      tell(w, "strain");
    } else {
      go(b, "lift", 0.62);
      tell(w, "lift");
    }
  },
  strain,
  lift(w, b) {
    const k = clamp(b.t / b.dur, 0, 1);
    b.x.power = k;
    b.pos[1] = b.x.low + (3.8 - b.x.low) * k;
    held(b);
    if (k < 1) return;
    const p = part(b, b.x.toy);
    [b.x.tossX, b.x.tossY, b.x.tossZ] = p.pos;
    b.x.grip = 0;
    mark(p, "throw", 0.86);
    go(b, "toss", 0.86);
    tell(w, "toss", GRABBY_CHUTE);
  },
  toss(_w, b) {
    const k = clamp(b.t / b.dur, 0, 1);
    const p = part(b, b.x.toy);
    p.pos = [b.x.tossX + (GRABBY_CHUTE[0] - b.x.tossX) * k,
      b.x.tossY + (GRABBY_CHUTE[1] - b.x.tossY) * k + 1.5 * Math.sin(Math.PI * k),
      b.x.tossZ + (GRABBY_CHUTE[2] - b.x.tossZ) * k];
    if (k >= 1) {
      mark(p, "spent");
      reset(b);
    }
  },
  snap(w, b) {
    const k = clamp(b.t / b.dur, 0, 1);
    b.pos[1] = b.x.fromY * (1 - k * k);
    if (k < 1) return;
    if (b.x.demo) {
      b.x.demoEnd = 1;
      go(b, "track");
      return;
    }
    if (b.x.teach || w.state.phase !== "boss") {
      b.x.teach = 0;
      reset(b);
      return;
    }
    if (allCaught(b) && b.stage === 3) {
      go(b, "dizzy");
      say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
      tell(w, "full");
    } else if (allCaught(b)) {
      b.stage++;
      gotOn(b);
      setup(b);
      b.x.sleep = 0.62;
      go(b, "track");
    } else reset(b);
  },
  reset(w, b) {
    const k = clamp(b.t / b.dur, 0, 1);
    b.pos[1] = b.x.fromY + (GRABBY_HIGH - b.x.fromY) * k;
    if (k >= 1) {
      b.x.sleep = 0.58;
      cloth(b);
      // After two lessons the machine deals the plush on the child's side
      // of the table. Keep clear of walls and decoys. They still have to
      // lure the claw over it and get out of the way.
      if (b.stage === 1 && b.x.shows >= 2 && w.state.phase === "boss") {
        const [x, , z] = active(w).pos, scale = Math.min(1, 8.5 / Math.max(1, hyp(x, z)));
        const spot: V3 = [x * scale, 0, z * scale];
        if ([2, 3].every(i => flatDist(spot, part(b, i).pos) > 3.1)) part(b, 0).pos = spot;
      }
      go(b, "track");
      tell(w, "reset");
    }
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
function escape(b: Boss, p: V3): V3 {
  const dx = p[0] - b.x.lockX, dz = p[2] - b.x.lockZ, d = hyp(dx, dz);
  if (d < 0.25) return [b.x.lockX, 0, b.x.lockZ + RING + 1.15];
  return [b.x.lockX + dx / d * (RING + 1.15), 0, b.x.lockZ + dz / d * (RING + 1.15)];
}
export const grabby: BossRules = {
  intro: 5.76,
  progress: ["lock", "grip", "strain", "snap", "full"],
  create(w, stage) {
    const p = (id: string, pos: V3): Part => ({ id, pos: at(pos), heading: Math.PI, act: "", t: 0, dur: 0 });
    const b: Boss = {
      id: "grabby", pos: at(w.spec.bossStart), vel: [0, 0, 0], heading: Math.PI, stage, act: "enter", t: 0, dur: 0.65, size: 1, solid: 0,
      x: { demo: 0, m0: 0, ...aidX() },
      parts: [p("heavy-a", GRABBY_HOME), p("heavy-b", GRABBY_HOME), p("small-a", GRABBY_HOME), p("small-b", GRABBY_HOME),
        p("shadow", GRABBY_HOME), p("prize-chute", GRABBY_CHUTE)],
    };
    setup(b);
    mark(part(b, 5), "ready");
    return b;
  },
  begin(w) {
    const b = boss(w);
    b.x.demo = 0;
    setup(b);
    go(b, "track");
  },
  step(w) {
    const b = boss(w);
    b.t += STEP;
    b.x.sleep = Math.max(0, b.x.sleep - STEP);
    for (const p of b.parts!) p.t += STEP;
    if (!DONE.has(b.act)) stepAid(w, b);
    recover(w, b);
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
    if (!(b.x.demo || b.x.teach) || b.x.demoEnd) return null;
    if (b.act === "track") return part(b, nextHeavy(b)).pos;
    if (b.act === "aim" || b.act === "drop") return [b.x.lockX, 0, b.x.lockZ + 3.65];
    return null;
  },
  show(w) {
    const b = boss(w);
    return DONE.has(b.act) ? [b.pos] : [part(b, 4).pos, b.pos];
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
    if (w.state.phase !== "boss" || b.x.teach) return null;
    if (b.x.m0 && flatDist(ground(b), active(w).pos) < RING + 0.2) return { hint: "grabby-away", at: escape(b, active(w).pos), first: true };
    if (b.act === "track") return { hint: "grabby-bait", at: part(b, nextHeavy(b)).pos };
    return null;
  },
};
