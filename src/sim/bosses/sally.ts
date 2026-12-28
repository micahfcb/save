/** Sally copies the actual route, and only a physical mouth-to-tail contact ties the scarf. */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { aidX, beginLesson, gotOn, stepAid, teacherOf } from "../aid.ts";
import { calmDown } from "../cheek.ts";
import { clamp, dirX, dirZ, headingOf, hyp, turnTo, wrap } from "../math.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, isFit, say, type Body, type World } from "../world.ts";
import type { BossRules } from "./boss.ts";

export const SALLY_TREES: V3[] = [[-3.6, 0, -2], [3.6, 0, -2]];
export const SALLY_CROSSING: V3 = [0, 0, -2];
const HEIGHT = 0.25, TIP_UP = 1.55, SMALL = 0.49, CROSS_R = 1.12, MOUTH_R = 0.86;
const LOOP = 5.54, SAMPLE = 0.25, GUIDE_R = 3.6, GAP = 2.28;
const JAW_FORTH = 0.64, JAW_UP = 1.43;
const ANGLES = [0.96, 1.94, 2.93, 3.92, 4.92, 5.85];
// Bulks test the body center. Leave room for a .58m trunk and a .36m body radius.
const TREE_RADIUS = 0.58, BODY_CLEARANCE = 0.36;
const TREE_BULKS = SALLY_TREES.map(([x, , z]) => ({
  x, z, heading: 0, half: 0, front: TREE_RADIUS + BODY_CLEARANCE, back: TREE_RADIUS + BODY_CLEARANCE,
}));
const DONE = new Set(["dizzy", "carried", "flying", "jailed"]);
const tell = (w: World, what: string, pos: V3 = w.state.boss!.pos) => say(w, { type: "boss", what, pos: at(pos), stage: w.state.boss!.stage });
const boss = (w: World) => w.state.boss!;

type Part = NonNullable<Boss["parts"]>[number];
type Point = { x: number; z: number; d: number };
type Trace = {
  path: Point[]; head: number; origin: V3; checkpoint: number; sweep: number; lastAngle: number; crossAngle: number; sectors: number;
  last: V3; still: number; closeAt: number; snagged: boolean; recovering: boolean;
};
const trails = new WeakMap<Boss, Trace>();
const point = (p: V3, d = 0): Point => ({ x: p[0], z: p[2], d });
const part = (id: string, pos: V3, act: string): Part => ({ id, pos: at(pos), heading: 0, act, t: 0, dur: 0 });
const tOf = (b: Boss) => trails.get(b)!;
const headPos = (p: Point): V3 => [p.x, HEIGHT, p.z];

function go(b: Boss, act: string, dur = 0): void {
  Object.assign(b, { act, t: 0, dur });
}

function mark(p: Part, act: string): void {
  if (p.act !== act) Object.assign(p, { act, t: 0, dur: 0 });
}

function setGuide(b: Boss, p: V3, act: string): void {
  const g = b.parts![2];
  g.pos = at(p);
  mark(g, act);
}

function angle(pos: V3, tree: number): number {
  const p = SALLY_TREES[tree];
  return Math.atan2(pos[2] - p[2], pos[0] - p[0]);
}

function orbit(tree: number, a: number, r = GUIDE_R): V3 {
  const p = SALLY_TREES[tree];
  return [p[0] + Math.cos(a) * r, 0, p[2] + Math.sin(a) * r];
}

function reset(w: World, b: Boss): void {
  const tree = b.stage === 2 ? 1 : 0;
  Object.assign(b.x, {
    demo: 0, actor: active(w).id, tree, dir: tree === 0 ? 1 : -1, laps: 0, need: b.stage === 3 ? 2 : 1,
    loops: b.stage - 1, progress: 0, slack: 0, raised: 0, biteReach: 0, armed: 0, recovering: 0,
    teach: 0,
  });
  const crossing = at(SALLY_CROSSING);
  trails.set(b, { path: [point(crossing)], head: 0, origin: crossing, checkpoint: 0, sweep: 0,
    lastAngle: angle(crossing, tree), crossAngle: angle(crossing, tree), sectors: 0, last: at(active(w).pos), still: 0, closeAt: -1, snagged: false, recovering: false });
  b.pos = headPos(point(crossing));
  b.heading = Math.PI;
  b.parts!.length = 3;
  for (let i = 0; i < 2; i++) mark(b.parts![i], i === tree || b.stage === 3 ? "open" : "off");
  setGuide(b, crossing, "waypoint");
  drawScarf(b, tOf(b));
  go(b, "follow");
}

function beginTrail(w: World, b: Boss, t: Trace, pos: V3): void {
  t.origin = [pos[0], 0, pos[2]];
  t.last = at(pos);
  t.path = [point(pos)];
  t.lastAngle = t.crossAngle = angle(pos, b.x.tree);
  b.x.armed = 1;
  tell(w, "thread", t.origin);
}

function record(t: Trace, pos: V3, exact = false): void {
  const last = t.path[t.path.length - 1];
  const d = hyp(pos[0] - last.x, pos[2] - last.z);
  if (d < (exact ? 0.025 : SAMPLE)) return;
  t.path.push(point(pos, last.d + d));
  // Preserve recent bends and checkpoints if somebody explores far beyond the trees.
  if (t.path.length > 740) {
    t.path = t.path.filter((p, i, nodes) => i === 0 || p.d === t.checkpoint || i >= nodes.length - 170 || i % 2 === 0);
  }
}

function position(nodes: Point[], d: number): Point {
  let lo = 0, hi = nodes.length - 1;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (nodes[mid].d < d) lo = mid + 1;
    else hi = mid;
  }
  const b = nodes[lo], a = nodes[lo - 1];
  if (!a || d >= b.d) return b;
  const k = (d - a.d) / (b.d - a.d);
  return { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k, d };
}

export function sallyMouth(b: Boss): V3 {
  return [b.pos[0] + dirX(b.heading) * JAW_FORTH, b.pos[1] + JAW_UP, b.pos[2] + dirZ(b.heading) * JAW_FORTH];
}

function drawScarf(b: Boss, t: Trace): void {
  const p = b.parts!;
  const tail = t.path[0], length = Math.max(0, t.head - tail.d);
  const count = clamp(Math.ceil(length / 0.81) + 1, 2, 48);
  const head = position(t.path, t.head), old = b.pos;
  b.pos = headPos(head);
  if (hyp(head.x - old[0], head.z - old[2]) > 0.015) b.heading = headingOf(head.x - old[0], head.z - old[2]);
  const mouth = sallyMouth(b);
  for (let i = 0; i < count; i++) {
    const f = i / (count - 1), sample = position(t.path, t.head - f * length);
    const reach = b.x.biteReach * Math.max(0, 1 - (1 - f) * length / 2.25) ** 2;
    const y = HEIGHT + TIP_UP * b.x.raised * f ** 7;
    const pos: V3 = [sample.x + (mouth[0] - sample.x) * reach, y + (mouth[1] - y) * reach, sample.z + (mouth[2] - sample.z) * reach];
    const act = i === 0 ? "head" : i === count - 1 ? b.x.raised > 0.12 ? "raised" : "tail" : "trail";
    const k = i + 3;
    if (!p[k]) p[k] = part("scarf", pos, act);
    p[k].pos = pos;
    mark(p[k], act);
    if (i > 0) p[k].heading = headingOf(p[k - 1].pos[0] - pos[0], p[k - 1].pos[2] - pos[2]);
    else p[k].heading = b.heading;
  }
  p.length = 3 + count;
}

function followHead(b: Boss, t: Trace): void {
  const end = t.path[t.path.length - 1].d;
  const lag = t.closeAt >= 0 ? 0 : GAP * Math.max(0, 1 - t.still / 0.57);
  const seek = Math.max(t.head, end - lag);
  if (!b.x.biteReach) t.head = Math.min(seek, t.head + STEP * (b.x.demo ? 11.7 : 8.95));
  b.x.slack = clamp(1 - (end - t.head) / GAP, 0, 1);
  b.x.raised = clamp(b.x.raised + STEP * (b.act === "snag" ? 3.55 : -4.9), 0, 1);
  drawScarf(b, t);
}

function learnTurn(b: Boss, t: Trace, pos: V3): void {
  const current = angle(pos, b.x.tree), delta = wrap(current - t.lastAngle);
  t.lastAngle = current;
  const r = flatDist(pos, SALLY_TREES[b.x.tree]);
  if (Math.abs(delta) > 0.38) return;
  if (r >= 1.33 && r <= (b.x.shows && b.stage === 1 ? 9.5 : 7.55)) {
    const quarter = Math.floor(((current + 2 * Math.PI) % (2 * Math.PI)) / (Math.PI / 2));
    t.sectors |= 1 << quarter;
  }
  t.sweep = clamp(t.sweep + delta, -7.8, 7.8);
  if (b.x.laps === 0) {
    if (Math.abs(t.sweep) > 0.2) b.x.dir = Math.sign(t.sweep);
    b.x.progress = Math.abs(t.sweep);
  } else {
    const p = Math.max(-0.74, t.sweep * b.x.dir);
    t.sweep = p * b.x.dir;
    b.x.progress = Math.max(0, p);
  }
}

function finishLoop(w: World, b: Boss, t: Trace, pos: V3): void {
  record(t, pos, true);
  const end = t.path[t.path.length - 1].d;
  if (b.x.laps + 1 < b.x.need) {
    b.x.laps++;
    mark(b.parts![b.x.tree], "loop");
    tell(w, "loop", SALLY_TREES[b.x.tree]);
    b.x.tree = 1 - b.x.tree;
    b.x.dir *= -1;
    t.sweep = t.sectors = b.x.progress = 0;
    t.checkpoint = end;
    t.lastAngle = t.crossAngle = angle(pos, b.x.tree);
    go(b, "snag");
    mark(b.parts![b.x.tree], "snag");
    tell(w, "snag", t.origin);
  } else if (t.closeAt < 0) {
    // The last turn only earns a bite when the moving head reaches its own tail.
    t.closeAt = end;
    tell(w, "loop", SALLY_TREES[b.x.tree]);
  }
}

function releaseSnag(w: World, b: Boss, t: Trace): void {
  if (b.x.slack < 0.87 || t.still < 0.32) return;
  mark(b.parts![b.x.tree], "open");
  go(b, "follow");
  tell(w, "slack", t.origin);
}

function restoreLoop(b: Boss, t: Trace, u: Body): void {
  const end = t.checkpoint;
  const p = position(t.path, end);
  t.path = t.path.filter((sample) => sample.d < end);
  t.path.push(p);
  t.head = end;
  t.last = at(u.pos);
  t.lastAngle = t.crossAngle = angle(u.pos, b.x.tree);
  t.sweep = t.sectors = b.x.progress = b.x.recovering = 0;
  t.recovering = false;
  drawScarf(b, t);
}

function showGuide(b: Boss, t: Trace, u: Body): void {
  if (!b.x.armed || t.recovering) return setGuide(b, t.origin, "waypoint");
  if (b.act === "snag") return setGuide(b, u.pos, "slack");
  if (t.closeAt >= 0) return setGuide(b, t.origin, "close");
  const advance = ANGLES.find((a) => b.x.progress < a - 0.22);
  if (advance === undefined) {
    const lastLoop = b.x.laps + 1 === b.x.need && t.sectors === 15;
    return setGuide(b, t.origin, lastLoop ? "close" : "waypoint");
  }
  const a = b.x.laps === 0 ? t.crossAngle + b.x.dir * advance : t.lastAngle + b.x.dir * advance - t.sweep;
  setGuide(b, orbit(b.x.tree, a, b.x.demo ? 3.48 : GUIDE_R), "waypoint");
}

function play(w: World, b: Boss, u: Body): void {
  const t = tOf(b), distance = flatDist(u.pos, t.last);
  if (!b.x.armed && flatDist(u.pos, t.origin) <= (b.x.demo ? 0.93 : CROSS_R)) beginTrail(w, b, t, u.pos);
  if (!b.x.armed) return;
  t.still = distance < STEP * 0.42 ? t.still + STEP : 0;
  t.last = at(u.pos);
  const accessible = flatDist(u.pos, t.origin) < 1.38;
  if (t.closeAt < 0) record(t, u.pos, t.still > 0.18 || accessible);
  followHead(b, t);
  if (t.recovering) {
    if (accessible && flatDist(b.pos, t.origin) < 1.5) restoreLoop(b, t, u);
    showGuide(b, t, u);
    return;
  }
  if (b.act === "snag") {
    releaseSnag(w, b, t);
    t.lastAngle = angle(u.pos, b.x.tree);
  } else if (t.closeAt < 0) {
    learnTurn(b, t, u.pos);
    if (b.stage === 2 && !t.snagged && b.x.progress >= 4.14) {
      t.snagged = true;
      go(b, "snag");
      mark(b.parts![b.x.tree], "snag");
      tell(w, "snag", t.origin);
    } else if (accessible && b.x.progress >= LOOP && t.sectors === 15 && (b.x.laps + 1 < b.x.need || flatDist(u.pos, t.origin) <= MOUTH_R * 0.91)) {
      finishLoop(w, b, t, u.pos);
    } else if (t.path[t.path.length - 1].d - t.checkpoint > (b.stage === 1 ? 43 : 48) ||
        (b.x.laps > 0 && accessible && t.sweep * b.x.dir < -0.42 && t.path[t.path.length - 1].d - t.checkpoint > 8)) {
      t.recovering = true;
      b.x.recovering = 1;
      tell(w, "teach", t.origin);
    }
  }
  const nearTail = t.closeAt >= 0 && t.head >= t.closeAt - 1.1 && b.x.raised < 0.14 && flatDist(b.pos, t.origin) <= MOUTH_R;
  if (nearTail || b.x.biteReach > 0) {
    b.heading = turnTo(b.heading, headingOf(t.origin[0] - b.pos[0], t.origin[2] - b.pos[2]), 12 * STEP);
    b.x.biteReach = Math.min(1, b.x.biteReach + STEP * 4.7);
    drawScarf(b, t);
    const tail = b.parts![b.parts!.length - 1].pos, jaw = sallyMouth(b);
    if (Math.hypot(jaw[0] - tail[0], jaw[1] - tail[1], jaw[2] - tail[2]) <= 0.14) {
      b.x.laps = b.x.need;
      if (!b.x.demo) {
        b.x.loops = b.stage;
        gotOn(b);
        calmDown(w);
      }
      mark(b.parts![b.x.tree], "loop");
      setGuide(b, t.origin, "off");
      go(b, "bite", b.x.demo ? 1.2 : b.stage === 3 ? 1.4 : 0.86);
      tell(w, "bite", tail);
      return;
    }
  }
  showGuide(b, t, u);
}

export const sally: BossRules = {
  intro: 6.6,
  progress: ["thread", "loop", "slack", "bite"],
  create(w, stage) {
    const b: Boss = {
      id: "sally", pos: at(SALLY_CROSSING), vel: [0, 0, 0], heading: Math.PI, stage, act: "enter", t: 0, dur: 0.76, size: 1, solid: 0,
      x: { ...aidX() }, parts: [part("tree", SALLY_TREES[0], "open"), part("tree", SALLY_TREES[1], "off"), part("guide", SALLY_CROSSING, "waypoint")],
    };
    reset(w, b);
    go(b, "enter", 0.76);
    return b;
  },
  begin(w) {
    reset(w, boss(w));
  },
  action: {
    active(w) {
      return !!w.state.boss && w.state.phase === "boss" && !DONE.has(boss(w).act);
    },
    button: "none",
    marked: () => null,
    press() {},
  },
  step(w) {
    const b = boss(w);
    b.t += STEP;
    for (const p of b.parts!) p.t += STEP;
    if (b.act === "jailed") {
      if (b.t >= b.dur && w.state.phase !== "won") win(w);
      return;
    }
    if (b.act === "carried") {
      b.size += (SMALL - b.size) * Math.min(1, STEP * 14);
      return;
    }
    if (DONE.has(b.act) || w.state.phase === "lost") return;
    if (b.act === "bite") {
      if (b.x.demo || b.t < b.dur) return;
      if (b.stage < 3) {
        b.stage++;
        reset(w, b);
      } else {
        go(b, "dizzy");
        say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
        tell(w, "full");
      }
      return;
    }
    if (w.state.phase === "bossIntro") {
      if (w.state.brief || b.stage !== 1) return;
      const mate = teacherOf(w);
      if (!mate) return;
      if (b.act === "enter") {
        if (b.t < b.dur) return;
        b.x.demo = 1;
        b.x.actor = mate.id;
        go(b, "follow");
        tell(w, "land");
      }
      play(w, b, mate);
      return;
    }
    stepAid(w, b);
    const u = active(w), trace = tOf(b);
    if (u.id !== b.x.actor) {
      b.x.actor = u.id;
      trace.last = at(u.pos);
      if (b.x.armed && trace.closeAt < 0 && flatDist(u.pos, b.pos) > 3.6) {
        trace.recovering = true;
        b.x.recovering = 1;
      }
    }
    if (b.stage === 1 && !b.x.shows && w.tune.aid > 0 && b.x.vain >= 22 && w.cheek.idle < 2) {
      beginLesson(b);
      tell(w, "teach", b.parts![2].pos);
    }
    if (isFit(u) && u.act !== "squashed" && u.carries === undefined) play(w, b, u);
  },
  spots: () => [],
  bulks(w) {
    const b = boss(w);
    return TREE_BULKS.filter((_tree, i) => b.parts![i].act !== "off");
  },
  ball: () => null,
  bomb: () => false,
  grab(x, z, reach, w) {
    const b = boss(w);
    return b.act === "dizzy" && hyp(b.pos[0] - x, b.pos[2] - z) < reach ? BOSS : null;
  },
  posOf: (w) => boss(w).pos,
  turn(w, _id, h) {
    boss(w).heading = h;
  },
  across(w) {
    const b = boss(w);
    return w.state.phase === "bossIntro" && !w.state.brief && b.stage === 1 ? b.parts![2].pos : null;
  },
  show(w) {
    const b = boss(w);
    return DONE.has(b.act) ? [b.pos] : [b.pos, b.parts![b.x.tree].pos, b.parts![2].pos];
  },
  carried(w) {
    const b = boss(w);
    b.parts!.length = 3;
    go(b, "carried");
  },
  thrown(w) {
    boss(w).size = SMALL;
    go(boss(w), "flying");
  },
  plopped(w) {
    boss(w).size = 1;
    go(boss(w), "dizzy");
  },
  jailed(w) {
    const b = boss(w), d = w.ground.door;
    b.pos = [d.x - d.nx * 2, 0, d.z - d.nz * 2];
    go(b, "jailed", 2.39);
    tell(w, "end");
  },
  hint(w) {
    const b = boss(w), p = b.parts![2];
    if (b.act === "dizzy") return { hint: "grab", at: b.pos };
    if (w.state.phase !== "boss" || p.act === "off") return null;
    const hint = p.act === "slack" ? "sally-slack" : p.act === "close" ? "sally-close" : "sally-guide";
    return { hint, at: p.pos, first: true };
  },
};
