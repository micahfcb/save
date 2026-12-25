import { STEP, type TrailDot, type V3 } from "../contract.ts";
import { goTo } from "./steer.ts";
import { hyp, wrap } from "./math.ts";
import { makeDizzy } from "./crooks/state.ts";
import { active, setAct, type Body, type World } from "./world.ts";

/**
 * World 7: the played hero draws a line of yellow chalk on the floor. In the first wave the sneaks toddle after it, and whoever is led round a peg gets dizzy.
 * At the boss the same line is in `boss.parts`, and the vacuum follows it.
 */

/** One dot for each GAP metres. If somebody else is played now and he is FAR away, his line is a new one. */
export const GAP = 0.8;
const FAR = 3;
/** So many dots the picture draws. */
export const MOST = 24;

const dot = (p: V3, dur: number): TrailDot => ({ id: "line", pos: [p[0], 0, p[2]], heading: 0, act: "none", t: 0, dur });
/** One step: `p` draws. The oldest dot is the first, and the last one is always where he is now. */
export function draw(line: TrailDot[], p: V3, life: number, most = MOST): void {
  let last = line[line.length - 1];
  if (last && hyp(last.pos[0] - p[0], last.pos[2] - p[2]) > FAR) {
    line.length = 0;
    last = undefined as never;
  }
  for (const d of line) if (d !== last) d.t += STEP;
  while (line.length > 1 && line[0].t > line[0].dur) line.shift();
  if (!last) {
    line.push(dot(p, life));
    return;
  }
  last.pos[0] = p[0];
  last.pos[2] = p[2];
  const before = line[line.length - 2];
  if (!before || hyp(before.pos[0] - p[0], before.pos[2] - p[2]) >= GAP) line.push(dot(p, life));
  while (line.length > most) line.shift();
}

/** The line in the waves. */
const LIFE = 7;
export function stepTrail(w: World): void {
  const s = w.state;
  if (!w.spec.trail) return;
  if (s.setup.round !== 1 || s.phase !== "wave" || s.wave !== 1) {
    if (s.trail) s.trail = undefined;
    return;
  }
  s.trail ??= [];
  draw(s.trail, active(w).pos, LIFE);
}

/** `behind`: so many dots they stay behind the hero. `see`: so far away they see the line. `turn`: so far round a peg makes dizzy, in radians, and `near` is close to it. */
const DUCK = { speed: 4.6, behind: 4, see: 14, turn: 4.4, near: 5.5 };
export const FOLLOWS = 5;
/** A sneak who has seen the line. mind.reach: how far round the peg `mind.prey` he has come. True while he does nothing else. */
export function toddles(w: World, u: Body, slow: number): boolean {
  const line = w.state.trail;
  const m = u.mind;
  if (!line || w.cheeky > 0.5 || (u.act === "flee" && m.b !== FOLLOWS)) return false;
  let at = -1;
  let best = DUCK.see;
  for (let i = 0; i < line.length; i++) {
    const d = hyp(line[i].pos[0] - u.pos[0], line[i].pos[2] - u.pos[2]);
    // Of two that are nearly as near, the fresher one.
    if (d > best + 0.3) continue;
    best = Math.min(best, d);
    at = i;
  }
  if (at < 0) return false;
  m.b = FOLLOWS;
  winds(w, u);
  if (u.act === "dizzy") return true;
  const to = Math.min(at + 2, line.length - 1 - DUCK.behind);
  if (to <= at && best < 1.2) {
    m.wx = m.wz = 0;
    if (u.act !== "idle") setAct(u, "idle");
    return true;
  }
  const p = line[Math.max(0, to)].pos;
  if (goTo(w, u, p[0], p[2], DUCK.speed * slow, 0.4)) {
    if (u.act !== "idle") setAct(u, "idle");
  } else if (u.act !== "flee") setAct(u, "flee");
  return true;
}
function winds(w: World, u: Body): void {
  const m = u.mind;
  let peg = -1;
  let near = DUCK.near;
  w.ground.blocks.forEach((b, i) => {
    const d = hyp(b.x - u.pos[0], b.z - u.pos[2]);
    if (!b.id.startsWith("peg") || d >= near) return;
    near = d;
    peg = i;
  });
  const b = w.ground.blocks[peg];
  const now = b ? Math.atan2(u.pos[2] - b.z, u.pos[0] - b.x) : 0;
  if (peg !== m.prey) {
    m.prey = peg;
    m.gz = now;
    m.reach = 0;
  }
  if (!b) return;
  // mind.gz: his direction from the peg in the last step.
  m.reach += wrap(now - m.gz);
  m.gz = now;
  if (Math.abs(m.reach) < DUCK.turn) return;
  m.reach = 0;
  makeDizzy(w, u);
}
