import { STEP } from "../../contract.ts";
import { headingOf, turnTo, hyp } from "../math.ts";
import { goTo } from "../steer.ts";
import { SHIELD } from "../tuning.ts";
import { active, flatDist, isAwake, setAct, units, type Body, type World } from "../world.ts";

/**
 * Holds a lid towards whoever is nearest and stands before his friends. He turns slowly:
 * go round him, kick while a pal keeps him busy, bounce the ball off a wall, use a bomb, or bonk somebody into him.
 */
/**
 * His arms get tired: after `blows` balls at the lid, with less than `memory` seconds between them, he lets it hang (act "rest").
 * So also a player who only knows the ball gets him. mind.prey: balls so far. mind.reach: seconds that he remembers them.
 */
const TIRED = { blows: 4, memory: 15, rest: 2.6 };
export const rests = (u: Body) => u.act === "rest";
export function blow(w: World, u: Body): void {
  const m = u.mind;
  m.reach = TIRED.memory;
  if (++m.prey < (lesson(w) ? LESSON.blows : TIRED.blows)) return;
  m.prey = 0;
  setAct(u, "rest", TIRED.rest);
}
/**
 * World 6 begins with one of them alone, and he teaches the switch as the boss asks for it: he stays where he is (from farther out than `edge`
 * he walks in first, away from the pals who cheer there and from the wall, so there is room behind him), and holds the lid to the
 * hero who is played, faster than anybody can fly round him. After a switch he goes on looking at the old one for `fooled` seconds.
 * After `time` seconds he is like all the others, so nobody is ever stuck. mind.mark: whom he watches. mind.a: seconds that he is still fooled.
 */
const LESSON = { time: 60, turn: 7, fooled: 5, blows: 12, edge: 12.5, pace: 2.5 };
export const lesson = (w: World) => !!w.spec.across && w.state.phase === "wave" && w.state.wave === 1 && w.state.phaseT < LESSON.time && w.level.waves[0].length === 1;
/** The first lid crook, while he teaches and is on his feet. */
export const teacher = (w: World) => (lesson(w) ? units(w).find((u) => u.kind === "shield" && isAwake(u)) : undefined);
function teach(w: World, u: Body): void {
  const m = u.mind;
  const a = active(w);
  if (m.mark !== a.id) {
    m.a = m.mark ? LESSON.fooled : 0;
    m.mark = a.id;
  }
  m.a = Math.max(0, m.a - STEP);
  if (m.a === 0) u.heading = turnTo(u.heading, headingOf(a.pos[0] - u.pos[0], a.pos[2] - u.pos[2]), LESSON.turn * STEP);
  m.wx = m.wz = 0;
  if (hyp(u.pos[0], u.pos[2]) > LESSON.edge) goTo(w, u, 0, 0, LESSON.pace);
  u.act = m.wx || m.wz ? "hunt" : "idle";
}
const CLOSE = 4.5;
const BUSY = 2.2;
export function shield(w: World, u: Body, slow: number): void {
  const m = u.mind;
  const a = active(w);
  if (rests(u)) {
    m.wx = 0;
    m.wz = 0;
    if (u.t >= u.dur) setAct(u, "idle");
    return;
  }
  m.reach = Math.max(0, m.reach - STEP);
  if (m.reach === 0) m.prey = 0;
  if (lesson(w)) return teach(w, u);
  let face = a;
  if (flatDist(a.pos, u.pos) > CLOSE) {
    let near = BUSY;
    for (const p of units(w)) {
      if (p.kind !== "pal" || p.act === "turned" ) continue;
      const d = flatDist(p.pos, u.pos);
      if (d < near) {
        near = d;
        face = p;
      }
    }
  }
  u.heading = turnTo(u.heading, headingOf(face.pos[0] - u.pos[0], face.pos[2] - u.pos[2]), SHIELD.turn * (1 - 0.3 * w.tune.ease) * STEP);
  m.think -= STEP;
  if (m.think > 0) return;
  m.think = 0.15;
  let friend: Body | undefined;
  let best = Infinity;
  for (const c of units(w)) {
    if (c.id === u.id || c.kind === "shield" || !isAwake(c)) continue;
    const d = flatDist(c.pos, u.pos);
    if (d < best) {
      best = d;
      friend = c;
    }
  }
  // Between the hero and a friend. Alone, he keeps his distance.
  const p = friend ?? u;
  const dx = p.pos[0] - a.pos[0];
  const dz = p.pos[2] - a.pos[2];
  const d = hyp(dx, dz) || 1;
  const stand = friend ? Math.min(SHIELD.stand, d * 0.6) : 6;
  goTo(w, u, a.pos[0] + (dx / d) * stand, a.pos[2] + (dz / d) * stand, SHIELD.speed * slow, 0.6);
  u.act = m.wx || m.wz ? "hunt" : "idle";
}
