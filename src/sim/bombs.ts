import { STEP, type Bomb } from "../contract.ts";
import { makeStuck, tough } from "./crooks/state.ts";
import { pushOut } from "./ground.ts";
import { clamp, dirX, dirZ, headingOf, wrap, hyp } from "./math.ts";
import { BOMB } from "./tuning.ts";
import { at, isAwake, say, setAct, units, type Body, type World } from "./world.ts";

/** Sprinkle bombs: a short lob, and a sticky patch that also catches whoever walks into it later. */

type Lob = Bomb & { t: number; dur: number; aimed?: number };
const spot: [number, number, number] = [0, 0, 0];

/** Whom the bomb would reach now. The lob lands on him when he is near the way the hero looks. */
export function aimBomb(w: World, u: Body): number | null {
  let best = Infinity;
  let found: number | null = null;
  const try1 = (id: number, x: number, z: number, far = BOMB.reach) => {
    const d = hyp(x - u.pos[0], z - u.pos[2]);
    if (d > far + BOMB.r * 0.8) return;
    const off = Math.abs(wrap(headingOf(x - u.pos[0], z - u.pos[2]) - u.heading));
    if (off > 0.75) return;
    const v = d + off * 3;
    if (v < best) {
      best = v;
      found = id;
      w.shot.heading = headingOf(x - u.pos[0], z - u.pos[2]);
      w.shot.at = id < 0 ? "boss" : "crook";
    }
  };
  w.shot.heading = u.heading;
  w.shot.at = null;
  for (const c of units(w)) if (isAwake(c)) try1(c.id, c.pos[0], c.pos[2]);
  if (w.state.boss && w.boss) for (const s of w.boss.spots(w)) try1(s.id, s.x, s.z, s.far);
  return found;
}

export function throwBomb(w: World, u: Body): void {
  let d = BOMB.reach * 0.8;
  const id = w.state.target;
  if (id !== null) {
    const c = id < 0 ? undefined : w.byId.get(id);
    const s = id < 0 ? w.boss!.spots(w).find((p) => p.id === id) : undefined;
    if (c || s) {
      const x = (c ? c.pos[0] + c.vel[0] * BOMB.flight : s!.x + s!.vx * BOMB.flight) - u.pos[0];
      const z = (c ? c.pos[2] + c.vel[2] * BOMB.flight : s!.z + s!.vz * BOMB.flight) - u.pos[2];
      d = clamp(hyp(x, z), BOMB.near, s?.far ?? BOMB.reach);
      w.shot.heading = headingOf(x, z);
    }
  }
  const h = w.shot.heading;
  u.heading = h;
  setAct(u, "throwBomb", 0.3);
  spot[0] = u.pos[0] + dirX(h) * d;
  spot[2] = u.pos[2] + dirZ(h) * d;
  pushOut(w.ground, spot, 0.3);
  // A long throw takes longer and goes higher.
  const dur = BOMB.flight * Math.max(1, d / BOMB.reach);
  const bomb: Lob = {
    id: w.nextId++, pos: [u.pos[0], u.pos[1] + 1.2, u.pos[2]], t: 0, dur, aimed: id !== null && id < 0 ? id : undefined,
    vel: [(spot[0] - u.pos[0]) / dur, 3 + 12 * (dur - BOMB.flight), (spot[2] - u.pos[2]) / dur],
  };
  w.state.bombs.push(bomb);
  w.state.bombBack = 0;
  say(w, { type: "bombThrown", unit: u.id });
}

export function stepBombs(w: World): void {
  const s = w.state;
  if (s.bombBack < 1) s.bombBack = Math.min(1, s.bombBack + STEP / BOMB.back);
  for (let i = s.bombs.length - 1; i >= 0; i--) {
    const b = s.bombs[i] as Lob;
    b.t += STEP;
    b.pos[0] += b.vel[0] * STEP;
    b.pos[2] += b.vel[2] * STEP;
    b.vel[1] -= 24 * STEP;
    b.pos[1] = Math.max(0.1, b.pos[1] + b.vel[1] * STEP);
    if (b.t < b.dur) continue;
    s.bombs.splice(i, 1);
    s.patches.push({ id: b.id, pos: [b.pos[0], 0, b.pos[2]], r: BOMB.r, t: 0, dur: BOMB.stick });
    let caught = 0;
    for (const u of units(w)) {
      if (isAwake(u) && hyp(u.pos[0] - b.pos[0], u.pos[2] - b.pos[2]) < BOMB.r + 0.3) {
        makeStuck(w, u, BOMB.stick);
        caught++;
      }
    }
    if (w.boss && w.state.boss && w.boss.bomb(w, b.pos[0], b.pos[2], BOMB.r, b.aimed)) caught++;
    say(w, { type: "bombBurst", pos: at(b.pos), caught });
  }
  for (let i = s.patches.length - 1; i >= 0; i--) {
    const p = s.patches[i];
    p.t += STEP;
    if (p.t >= p.dur) {
      s.patches.splice(i, 1);
      continue;
    }
    for (const u of units(w)) {
      // Nobody caught them for very long, and he has just got up: he tears himself loose (see tough in crooks/state.ts).
      if (u.act === "flee" && tough(w) < 1) continue;
      if (isAwake(u) && hyp(u.pos[0] - p.pos[0], u.pos[2] - p.pos[2]) < p.r) makeStuck(w, u, Math.max(1.6, p.dur - p.t));
    }
  }
}
