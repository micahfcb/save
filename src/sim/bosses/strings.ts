/** Walk up to a handle, step back to pull its joint, then let the pose settle. */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { aidX, beginLesson, gotOn, stepAid, teacherOf, wantsLesson } from "../aid.ts";
import { calmDown } from "../cheek.ts";
import { clamp, dirZ, headingOf } from "../math.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, isFit, say, setAct, type Body, type World } from "../world.ts";
import type { BossRules } from "./boss.ts";

export const STRING_HANDLES: V3[] = [[-3.65, 0.78, 5.35], [0, 0.78, 4.95], [3.65, 0.78, 5.35]];
const MASTER: V3 = [0, 0, -3.35], CARD_POS: V3 = [-5.6, 1.15, -1.1];
const MAP = [[0, 1, 2], [2, 0, 1], [1, 0, 2]];
const POSES = ["sit", "bow", "hat"];
const TENSIONS = ["p0", "p1", "p2"];
const JOINTS = ["joint0", "joint1", "joint2"];
const CARD = 3, LEFT = 4, RIGHT = 5, GUIDE = 6;
const CLOSE = 1.13, BACK = 1.94, SMALL = 0.47;
const CLOSED = new Set(["dizzy", "carried", "flying", "jailed"]);

type Part = NonNullable<Boss["parts"]>[number];
const boss = (w: World) => w.state.boss!;
const part = (b: Boss, i: number) => b.parts![i];
const pulled = (b: Boss, i: number) => b.x[TENSIONS[i]];
const tell = (w: World, what: string, p: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(p), stage: boss(w).stage });

function go(b: Boss, act: string, dur = 0): void {
  if (b.act !== act || dur !== b.dur) Object.assign(b, { act, t: 0, dur });
}

function mark(p: Part, act: string, dur = 0): void {
  if (p.act !== act) Object.assign(p, { act, t: 0, dur });
}

function back(i: number, farther = BACK): V3 {
  const [x, y, z] = STRING_HANDLES[i];
  return [x, y, z + farther];
}

function allowed(b: Boss, i: number): boolean {
  if (i < 0) return false;
  const joint = b.x[JOINTS[i]];
  return joint === b.x.target || (b.stage === 3 && joint === 1);
}

const coached = (b: Boss) => b.stage === 1 && b.x.shows > 0 && !b.x.demo;

function choose(b: Boss): number {
  return MAP[b.stage - 1].indexOf(b.x.target);
}

function setup(w: World, b: Boss): void {
  b.x.actor = active(w).id;
  b.x.helper = 0;
  b.x.handle = b.x.mate = -1;
  b.x.target = b.stage - 1;
  b.x.match = b.x.settle = b.x.lock = b.x.curtain = b.x.teach = b.x.partnerGrip = b.x.didPull = 0;
  b.x.last = -1;
  b.x.lessonFor = 0;
  b.x.tether = 0;
  if (b.stage === 1 && !b.x.shows) b.x.due = 22;
  b.pos = at(MASTER);
  b.heading = Math.PI;
  for (let i = 0; i < 3; i++) {
    const p = part(b, i);
    p.pos = at(STRING_HANDLES[i]);
    p.heading = Math.PI;
    b.x[JOINTS[i]] = MAP[b.stage - 1][i];
    b.x[TENSIONS[i]] = 0;
    mark(p, "idle");
  }
  part(b, CARD).pos = at(CARD_POS);
  mark(part(b, CARD), POSES[b.x.target]);
  part(b, LEFT).pos = [-7.4, 0, -0.5];
  part(b, RIGHT).pos = [7.4, 0, -0.5];
  mark(part(b, LEFT), "open");
  mark(part(b, RIGHT), "open");
  mark(part(b, GUIDE), "off");
  go(b, "wait");
}

function release(w: World, b: Boss): void {
  if (b.x.handle >= 0) {
    tell(w, "release", part(b, b.x.handle).pos);
    b.x.last = b.x.handle;
  }
  b.x.handle = b.x.mate = -1;
  b.x.helper = b.x.partnerGrip = 0;
  b.x.match = b.x.settle = b.x.tether = b.x.didPull = 0;
}

function grabHandle(w: World, b: Boss, u: Body): void {
  if (b.x.last >= 0 && flatDist(u.pos, STRING_HANDLES[b.x.last]) > 1.38) b.x.last = -1;
  if (b.x.handle >= 0) return;
  let i = STRING_HANDLES.findIndex((p, j) => j !== b.x.last && flatDist(u.pos, p) <= CLOSE);
  const lesson = choose(b), p = STRING_HANDLES[lesson];
  const margin = b.x.shows > 2 ? 2.84 : 2.35;
  if (i < 0 && lesson !== b.x.last && coached(b) && Math.abs(u.pos[0] - p[0]) <= margin &&
      u.pos[2] >= p[2] - 1.14 && u.pos[2] <= p[2] + 1.59) i = lesson;
  if (i < 0) return;
  b.x.handle = i;
  b.x.takeZ = u.pos[2];
  b.x.match = b.x.settle = b.x.didPull = 0;
  tell(w, "grip", part(b, i).pos);
}

function tension(u: Body, i: number): number {
  return clamp((u.pos[2] - STRING_HANDLES[i][2] - 0.22) / 1.64, 0, 1);
}

function present(w: World, b: Boss, i: number, amount: number, u: Body | null): void {
  const p = part(b, i), old = pulled(b, i), held = b.x.handle === i || (b.x.mate === i && b.x.partnerGrip);
  const strength = held ? amount : Math.max(0, old - STEP * 5.4);
  b.x[TENSIONS[i]] = strength;
  const oldX = p.pos[0], next = back(i, 1.75 * strength);
  if (u && coached(b) && i === choose(b)) next[0] += clamp(u.pos[0] - next[0], -1.9, 1.9) * 0.87;
  next[0] = oldX + clamp(next[0] - oldX, -STEP * 7.8, STEP * 7.8);
  p.pos = next;
  const act = strength > 0.16 ? "pulling" : held ? "gripped" : "idle";
  if (act === "pulling" && p.act !== act && held) tell(w, "pull", p.pos);
  mark(p, act);
}

function helper(w: World, b: Boss): Body | null {
  if (b.stage !== 3 || !allowed(b, b.x.handle)) {
    b.x.mate = -1;
    b.x.helper = b.x.partnerGrip = 0;
    return null;
  }
  const u = teacherOf(w);
  if (!u || u.carries !== undefined) {
    b.x.partnerGrip = 0;
    return null;
  }
  const i = b.x.handle === 2 ? 0 : 2;
  if (b.x.helper !== u.id || b.x.mate !== i) {
    b.x.helper = u.id;
    b.x.mate = i;
    b.x.partnerGrip = 0;
  }
  if (!b.x.partnerGrip && flatDist(u.pos, STRING_HANDLES[i]) < 0.85) {
    b.x.partnerGrip = 1;
    tell(w, "join", part(b, i).pos);
  }
  if (Math.abs(u.pos[0] - STRING_HANDLES[i][0]) > 1.5) b.x.partnerGrip = 0;
  return u;
}

function finishPose(w: World, b: Boss): void {
  b.x.lock = 0.98;
  b.x.match = 1;
  mark(part(b, CARD), "matched");
  for (const i of [b.x.handle, b.x.mate]) if (i >= 0) mark(part(b, i), "matched");
  mark(part(b, GUIDE), "off");
  go(b, POSES[b.x.target]);
  tell(w, "pose");
  if (!b.x.demo) {
    gotOn(b);
    calmDown(w);
  }
}

function guide(b: Boss, u: Body): void {
  const g = part(b, GUIDE), held = b.x.handle;
  if (held < 0 || !allowed(b, held)) {
    const target = choose(b);
    g.pos = at(STRING_HANDLES[target]);
    g.heading = headingOf(g.pos[0] - u.pos[0], g.pos[2] - u.pos[2]);
    mark(g, "handle");
  } else if (b.x.match >= 1) {
    g.pos = at(u.pos);
    g.heading = 0;
    mark(g, "release");
  } else {
    g.pos = back(held);
    g.heading = Math.PI;
    mark(g, "pull");
  }
}

function play(w: World, b: Boss, u: Body): void {
  if (!isFit(u) || ["squashed", "spin", "bounce", "catchAndSlam"].includes(u.act) || u.carries !== undefined) {
    release(w, b);
    return;
  }
  const i = b.x.handle;
  const shown = coached(b), gentle = shown && b.x.shows >= 5;
  if (i >= 0) {
    const p = STRING_HANDLES[i], edge = shown && allowed(b, i) ? 3.11 : 1.35;
    if (Math.abs(p[0] - u.pos[0]) > edge || u.pos[2] < p[2] - 1.44 || u.pos[2] > p[2] + 3.55) {
      if (shown && allowed(b, i) && b.x.match === 1) {
        finishPose(w, b);
        return;
      }
      release(w, b);
    } else if (u.pos[2] >= p[2] + 2.72) {
      b.x.tether = w.stick !== null && dirZ(w.stick) > 0.45 ? b.x.tether + STEP : 0;
      if (b.x.tether >= 2.9) release(w, b);
      else u.pos[2] = p[2] + 2.72;
    } else b.x.tether = 0;
  }
  if (!b.x.demo || b.x.handle < 0) grabHandle(w, b, u);
  const held = b.x.handle, mate = helper(w, b);
  if (held >= 0 && u.pos[2] - b.x.takeZ >= 0.39) b.x.didPull = 1;
  for (let j = 0; j < 3; j++) {
    const amount = j === held ? tension(u, j) : mate && b.x.partnerGrip && j === b.x.mate ? tension(mate, j) : 0;
    present(w, b, j, amount, j === held ? u : null);
  }
  if (held >= 0 && pulled(b, held) > 0.11) u.heading = headingOf(b.pos[0] - u.pos[0], b.pos[2] - u.pos[2]);
  const strongest = [0, 1, 2].reduce((best, j) => pulled(b, j) > pulled(b, best) ? j : best, 0);
  const threshold = gentle ? 0.43 : shown ? 0.57 : 0.77;
  const ready = b.x.didPull && allowed(b, held) && pulled(b, held) >= threshold &&
    (b.stage < 3 || !!(mate && b.x.mate >= 0 && b.x.partnerGrip && pulled(b, b.x.mate) >= 0.77));
  go(b, ready ? POSES[b.x.target] : pulled(b, strongest) > 0.26 ? POSES[b.x[JOINTS[strongest]]] : "wait");
  if (ready) {
    const before = b.x.match;
    b.x.match = Math.min(1, b.x.match + STEP / (gentle ? 0.15 : shown ? 0.23 : 0.52));
    if (before < 1 && b.x.match === 1) tell(w, "match");
    const rest = b.x.demo || (w.stick === null ? u.act !== "move" : dirZ(w.stick) < (shown ? 0.42 : 0.25));
    b.x.settle = b.x.match === 1 && rest ? b.x.settle + STEP : 0;
    if (b.x.settle >= (shown ? 0.08 : 0.13)) {
      finishPose(w, b);
      return;
    }
  } else b.x.match = b.x.settle = 0;
  guide(b, u);
}

function curtain(w: World, b: Boss): void {
  b.x.curtain = clamp(Math.min(b.t / 0.82, (b.dur - b.t) / 0.83), 0, 1);
  mark(part(b, LEFT), b.x.curtain < 1 ? (b.t < 0.83 ? "closing" : "opening") : "closed");
  mark(part(b, RIGHT), part(b, LEFT).act);
  if (b.t < b.dur) return;
  b.x.curtain = 0;
  mark(part(b, LEFT), "open");
  mark(part(b, RIGHT), "open");
  const mate = teacherOf(w);
  setAct(active(w), "cheer", 0.75);
  if (mate) setAct(mate, "cheer", 0.75);
  go(b, "bows", 1.12);
  tell(w, "bows");
}

export const strings: BossRules = {
  intro: 5.7,
  progress: ["grip", "pull", "match", "pose"],
  create(w, stage) {
    const p = (id: string): Part => ({ id, pos: [0, 0, 0], heading: 0, act: "off", t: 0, dur: 0 });
    const b: Boss = {
      id: "strings", pos: at(MASTER), vel: [0, 0, 0], heading: Math.PI, stage, act: "enter", t: 0, dur: 0.66, size: 1, solid: 0,
      x: { ...aidX(), demo: 0 }, parts: [p("handle"), p("handle"), p("handle"), p("pose-card"), p("curtain"), p("curtain"), p("guide")],
    };
    setup(w, b);
    go(b, "enter", 0.66);
    return b;
  },
  begin(w) {
    const b = boss(w);
    b.x.demo = 0;
    setup(w, b);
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
    if (CLOSED.has(b.act)) return;
    if (b.act === "curtain") {
      curtain(w, b);
      return;
    }
    if (b.act === "bows") {
      if (b.t < b.dur) return;
      go(b, "dizzy");
      say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
      return;
    }
    if (b.act === "enter") {
      const mate = teacherOf(w);
      if (b.t < b.dur || w.state.brief || b.stage !== 1 || !mate) return;
      b.x.demo = 1;
      b.x.actor = mate.id;
      go(b, "wait");
      tell(w, "land");
    }
    if (b.x.lock > 0) {
      if (b.x.demo || (b.x.lock -= STEP) > 0) return;
      if (b.stage < 3) {
        b.stage++;
        setup(w, b);
      } else {
        go(b, "curtain", 2.26);
        tell(w, "curtain");
      }
      return;
    }
    const u = b.x.demo ? w.byId.get(b.x.actor) : active(w);
    if (!u) return;
    if (b.x.actor !== u.id) {
      release(w, b);
      b.x.actor = u.id;
      b.x.last = -1;
    }
    if (!b.x.demo) {
      stepAid(w, b);
      if (b.x.teach && (b.x.lessonFor -= STEP) <= 0) b.x.teach = 0;
      if (!b.x.teach && wantsLesson(w, b)) {
        beginLesson(b);
        b.x.lessonFor = 3.2;
        tell(w, "teach", part(b, choose(b)).pos);
      }
    }
    play(w, b, u);
  },
  spots: () => [],
  bulks: () => [],
  ball: () => null,
  bomb: () => false,
  grab(x, z, reach, w) {
    const b = boss(w);
    return b.act === "dizzy" && Math.hypot(x - b.pos[0], z - b.pos[2]) < reach ? BOSS : null;
  },
  posOf: (w) => boss(w).pos,
  turn(w, _id, h) {
    boss(w).heading = h;
  },
  across(w, u) {
    const b = boss(w);
    if (b.x.demo && b.x.actor === u.id) return b.x.handle < 0 ? STRING_HANDLES[choose(b)] : back(b.x.handle, 2.32);
    if (b.x.helper === u.id && b.x.mate >= 0) return b.x.partnerGrip ? back(b.x.mate, 2.32) : STRING_HANDLES[b.x.mate];
    if (b.x.teach && b.x.handle < 0) return back(choose(b), -1.03);
    return null;
  },
  show(w) {
    const b = boss(w);
    return CLOSED.has(b.act) ? [b.pos] : [b.pos, part(b, CARD).pos, part(b, 0).pos, part(b, 2).pos];
  },
  carried(w) {
    go(boss(w), "carried");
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
    go(b, "jailed", 2.37);
    tell(w, "end");
  },
  hint(w) {
    const b = boss(w), g = part(b, GUIDE);
    if (b.act === "dizzy") return { hint: "grab", at: b.pos };
    if (w.state.phase !== "boss" || g.act === "off") return null;
    return { hint: "strings-" + g.act, at: g.pos, first: true };
  },
};
