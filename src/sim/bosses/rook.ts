/** Select a square and make Sir Straightline take one straight turn. */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { ROOK_FINAL, ROOK_HOOF, ROOK_LEAF, rookSquare } from "../../worlds/chessgarden.ts";
import { teacherOf } from "../aid.ts";
import { clamp, headingOf } from "../math.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, isFit, say, type Body, type World } from "../world.ts";
import type { BossRules } from "./boss.ts";
import { FOUNTAINS, HEDGE, KNIGHT, ROOK_STARTS, cleared, otherBlocker, rookCell, rookDirection, rookHint, rookRoute, type Board, type Route } from "./rook-board.ts";

type Part = NonNullable<Boss["parts"]>[number];
const DONE = new Set(["dizzy", "carried", "flying", "jailed"]);
const PREVIEW = 4, HOOF = 5, LEAF = 6, DOT = 7;
const PICK = 1.65, SMALL = 0.45, END = 1.03;
const boss = (w: World) => w.state.boss!;
const part = (b: Boss, i: number) => b.parts![i];
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: boss(w).stage });
const board = (b: Boss): Board => ({ stage: b.stage, cell: b.x.cell, mode: b.stage === 2 ? b.x.knight : b.x.hedge, splashed: b.x.splashed });
const usable = (u: Body) => isFit(u) && u.act !== "squashed" && u.carries === undefined;
const blocker = (b: Boss) => part(b, b.stage === 2 ? 2 : 3);

function go(b: Boss, act: string, dur = 0): void {
  b.act = act;
  b.t = 0;
  b.dur = dur;
}
function mark(p: Part, act: string, dur = 0): void {
  if (p.act === act) return;
  Object.assign(p, { act, t: 0, dur });
}
function reset(b: Boss): void {
  b.x.cell = ROOK_STARTS[b.stage - 1];
  b.pos = rookSquare(b.x.cell);
  b.x.splashed = b.x.wet = b.x.speed = b.x.side = b.x.knight = b.x.hedge = b.x.blocking = 0;
  b.x.hit = b.x.pick = b.x.to = b.x.dir = -1;
  b.x.demoEnd = b.x.demoWait = 0;
  for (let i = 0; i < 2; i++) {
    const f = (FOUNTAINS[b.stage - 1] as readonly number[])[i];
    const p = part(b, i);
    p.pos = f === undefined ? rookSquare(0) : rookSquare(f, 0.05);
    mark(p, f === undefined ? "off" : "ready");
  }
  part(b, 2).pos = rookSquare(KNIGHT[0], 0.02);
  part(b, 3).pos = rookSquare(HEDGE[0], 0.02);
  mark(part(b, 2), b.stage === 2 ? "parked" : "off");
  mark(part(b, 3), b.stage === 3 ? "parked" : "off");
  mark(part(b, HOOF), b.stage === 2 ? "ready" : "off");
  mark(part(b, LEAF), b.stage === 3 ? "ready" : "off");
  part(b, PREVIEW).pos = rookSquare(0);
  mark(part(b, PREVIEW), "off");
  for (let i = 0; i < 4; i++) {
    const dot = part(b, DOT + i);
    dot.pos = rookSquare(0);
    mark(dot, "off");
  }
}
function pathFrom(b: Boss, pick: number): Route | null {
  const dir = rookDirection(b.x.cell, pick);
  return dir < 0 ? null : rookRoute(board(b), dir);
}
function dots(b: Boss, r: Route | null, moving: boolean): void {
  for (let i = 0; i < 4; i++) {
    const d = part(b, DOT + i), cell = r?.cells[i];
    if (cell === undefined) {
      mark(d, "off");
      continue;
    }
    d.pos = rookSquare(cell, 0.055);
    const last = i === r!.cells.length - 1;
    mark(d, moving ? "run" : last ? r!.hit < 0 ? "stop" : "splash" : "path");
  }
}
function preview(b: Boss, u: Body): void {
  b.x.pick = rookCell(u.pos[0], u.pos[2]);
  const r = pathFrom(b, b.x.pick), p = part(b, PREVIEW);
  b.x.to = r?.cells.at(-1) ?? -1;
  b.x.hit = r?.hit ?? -1;
  if (b.x.pick >= 0 && r) {
    p.pos = rookSquare(b.x.pick, 0.075);
    mark(p, r.hit >= 0 ? "splash" : r.blocked ? "blocked" : "open");
  } else mark(p, "off");
  dots(b, r, false);
}
function roll(w: World, b: Boss, pick: number): void {
  const r = pathFrom(b, pick);
  if (!r?.cells.length) return;
  b.x.dir = rookDirection(b.x.cell, pick);
  b.x.to = r.cells[r.cells.length - 1];
  b.x.hit = r.hit;
  const q = rookSquare(b.x.to);
  b.x.side = Math.sign(q[0] - b.pos[0]);
  b.heading = headingOf(q[0] - b.pos[0], q[2] - b.pos[2]);
  go(b, "slide", 0.34 + 0.14 * r.cells.length);
  mark(part(b, PREVIEW), "off");
  dots(b, r, true);
  tell(w, "roll");
}
function toggle(w: World, b: Boss): void {
  const bb = board(b), target = otherBlocker(bb);
  if (target === b.x.cell || b.x.blocking) return;
  b.x.blocking = 1;
  b.x.switchTo = target;
  b.x.switchFrom = b.stage === 2 ? KNIGHT[bb.mode] : HEDGE[bb.mode];
  const p = blocker(b), knight = b.stage === 2;
  mark(p, knight ? "hop" : "slide", knight ? 0.62 : 0.55);
  mark(part(b, knight ? HOOF : LEAF), "used");
  tell(w, knight ? "hop" : "hedge", p.pos);
}
function shift(b: Boss): void {
  const p = blocker(b), from = rookSquare(b.x.switchFrom), to = rookSquare(b.x.switchTo);
  const k = clamp(p.t / p.dur, 0, 1), t = k * k * (3 - 2 * k);
  p.pos = [from[0] + (to[0] - from[0]) * t, 0.02 + (b.stage === 2 ? 1.38 * Math.sin(Math.PI * t) : 0), from[2] + (to[2] - from[2]) * t];
  p.heading = headingOf(to[0] - from[0], to[2] - from[2]);
  if (k < 1) return;
  if (b.stage === 2) b.x.knight = 1 - b.x.knight;
  else b.x.hedge = 1 - b.x.hedge;
  b.x.blocking = 0;
  p.pos = rookSquare(b.x.switchTo, 0.02);
  mark(p, "parked");
  mark(part(b, b.stage === 2 ? HOOF : LEAF), "ready");
}
function recover(w: World, b: Boss): void {
  const origin = ROOK_STARTS[b.stage - 1], bb = board(b);
  if (rookHint(bb)) return;
  const next = [origin, ...Array.from({ length: 25 }, (_, i) => i)].find((cell) =>
    cell !== (bb.stage === 1 ? -1 : (bb.stage === 2 ? KNIGHT : HEDGE)[bb.mode]) && rookHint({ ...bb, cell }));
  if (next === undefined) return;
  b.x.undo = next;
  go(b, "reset", 0.65);
  tell(w, "reset");
}
function think(w: World, b: Boss): void {
  if (b.x.demoEnd) return;
  if (b.x.blocking) {
    mark(part(b, PREVIEW), "off");
    dots(b, null, false);
    return;
  }
  const u = b.x.demo ? teacherOf(w) : active(w);
  if (!u) return;
  preview(b, u);
  if (!b.x.demo || flatDist(u.pos, rookSquare(12)) > 1.2) return;
  b.x.demoWait += STEP;
  if (b.x.demoWait > 0.3) roll(w, b, 12);
}
function slid(w: World, b: Boss): void {
  const a = rookSquare(b.x.cell), q = rookSquare(b.x.to), k = clamp(b.t / b.dur, 0, 1);
  const t = k * k * (3 - 2 * k);
  b.x.speed = Math.sin(Math.PI * k);
  b.pos = [a[0] + (q[0] - a[0]) * t, 0, a[2] + (q[2] - a[2]) * t];
  if (k < 1) return;
  b.pos = q;
  b.x.cell = b.x.to;
  b.x.speed = 0;
  dots(b, null, false);
  if (b.x.hit >= 0) {
    b.x.splashed |= 1 << b.x.hit;
    mark(part(b, b.x.hit), "splash", END);
    go(b, "splash", END);
    tell(w, "splash", q);
    return;
  }
  go(b, "think");
  tell(w, "stop", q);
  recover(w, b);
}
function splash(w: World, b: Boss): void {
  const from = rookSquare(b.x.cell), final = b.stage === 3 && cleared(b.stage, b.x.splashed);
  const to = final ? ROOK_FINAL : from, k = clamp(b.t / b.dur, 0, 1);
  const t = k * k * (3 - 2 * k);
  b.pos = [from[0] + (to[0] - from[0]) * t, (final ? 1.9 : 0.82) * Math.sin(Math.PI * t), from[2] + (to[2] - from[2]) * t];
  b.x.wet = 1;
  if (k < 1) return;
  b.pos = at(to);
  mark(part(b, b.x.hit), "spent");
  if (b.x.demo) {
    b.x.demoEnd = 1;
    go(b, "think");
  } else if (final) {
    go(b, "dizzy");
    say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
    tell(w, "full");
  } else if (b.stage < 3 && cleared(b.stage, b.x.splashed)) {
    b.stage++;
    reset(b);
    go(b, "think");
  } else {
    go(b, "think");
    recover(w, b);
  }
}
const ACTS: Record<string, (w: World, b: Boss) => void> = {
  enter(w, b) {
    if (b.t < b.dur || w.state.brief) return;
    b.x.demo = b.stage === 1 ? 1 : 0;
    go(b, "think");
    tell(w, "land");
  },
  think,
  slide: slid,
  splash,
  reset(_w, b) {
    const p = rookSquare(b.x.cell), q = rookSquare(b.x.undo), k = clamp(b.t / b.dur, 0, 1);
    b.pos = [p[0] + (q[0] - p[0]) * k, 0.45 * Math.sin(k * Math.PI), p[2] + (q[2] - p[2]) * k];
    if (k >= 1) {
      b.pos = q;
      b.x.cell = b.x.undo;
      go(b, "think");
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
function select(w: World, x: number, z: number): number {
  const b = boss(w), p: V3 = [x, 0, z];
  if (w.state.phase !== "boss" || b.act !== "think" || b.x.blocking || !usable(active(w))) return -1;
  if (b.stage > 1 && otherBlocker(board(b)) !== b.x.cell) {
    const plate = b.stage === 2 ? HOOF : LEAF;
    if (flatDist(p, part(b, plate).pos) <= PICK) return plate;
  }
  if (w.stick !== null) return -1;
  const r = pathFrom(b, rookCell(x, z));
  return r?.cells.length ? PREVIEW : -1;
}

export const rook: BossRules = {
  intro: 5.75,
  progress: ["roll", "splash", "hop", "hedge", "full"],
  create(w, stage) {
    const make = (id: string, pos: V3): Part => ({ id, pos: at(pos), heading: Math.PI, act: "", t: 0, dur: 0 });
    const b: Boss = {
      id: "rook", pos: at(w.spec.bossStart), vel: [0, 0, 0], heading: Math.PI, stage, act: "enter", t: 0, dur: 0.72, size: 1, solid: 0,
      x: { demo: 0 },
      parts: [make("fountain-a", rookSquare(0)), make("fountain-b", rookSquare(0)), make("knight", rookSquare(0)), make("hedge", rookSquare(0)),
        make("preview", rookSquare(0)), make("hoof-plate", ROOK_HOOF), make("leaf-plate", ROOK_LEAF),
        ...Array.from({ length: 4 }, (_, i) => make("dot-" + i, rookSquare(0)))],
    };
    reset(b);
    return b;
  },
  begin(w) {
    const b = boss(w);
    b.x.demo = 0;
    reset(b);
    go(b, "think");
  },
  step(w) {
    const b = boss(w);
    b.t += STEP;
    b.x.wet = Math.max(0, b.x.wet - 0.45 * STEP);
    for (const p of b.parts!) p.t += STEP;
    if (b.x.blocking) shift(b);
    ACTS[b.act](w, b);
  },
  spots: () => [],
  bulks: () => [],
  ball: () => null,
  bomb: () => false,
  grab(x, z, reach, w) {
    const b = boss(w);
    if (b.act === "dizzy") return flatDist([x, 0, z], b.pos) < reach ? BOSS : null;
    const selected = select(w, x, z);
    return selected < 0 ? null : -2 - selected;
  },
  pull(w, id) {
    const b = boss(w), u = active(w), i = -2 - id;
    if (i < 0 || i !== select(w, u.pos[0], u.pos[2])) return false;
    if (i === PREVIEW) roll(w, b, rookCell(u.pos[0], u.pos[2]));
    else toggle(w, b);
    return true;
  },
  posOf(w, id) {
    if (id === BOSS) return boss(w).pos;
    return id === -2 - PREVIEW ? active(w).pos : part(boss(w), -2 - id).pos;
  },
  turn(w, _id, heading) {
    boss(w).heading = heading;
  },
  across(w) {
    const b = boss(w);
    return b.x.demo && !b.x.demoEnd ? rookSquare(12) : null;
  },
  show(w) {
    const b = boss(w);
    if (b.act === "slide" && b.x.to >= 0) return [b.pos, rookSquare(b.x.to)];
    if (b.act === "think" && b.x.to >= 0) return [b.pos, rookSquare(b.x.to)];
    return [b.pos];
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
    if (w.state.phase !== "boss" || b.act !== "think" || b.x.blocking) return null;
    const next = rookHint(board(b));
    if (next?.kind === "toggle") return b.stage === 2 ? { hint: "rook-knight", at: ROOK_HOOF } : { hint: "rook-hedge", at: ROOK_LEAF };
    if (next?.kind === "line") {
      const current = rookCell(active(w).pos[0], active(w).pos[2]);
      const aim = rookDirection(b.x.cell, current) === next.dir ? current : rookRoute(board(b), next.dir).cells[0];
      return { hint: "rook-line", at: rookSquare(aim) };
    }
    return null;
  },
};
