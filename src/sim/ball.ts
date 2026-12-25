import { HOVER, STEP, type HeroKind } from "../contract.ts";
import { blow, rests } from "./crooks/shield.ts";
import { makeDizzy } from "./crooks/state.ts";
import { cast, met } from "./ground.ts";
import { dirX, dirZ, distToLine, headingOf, turnTo, wrap, hyp } from "./math.ts";
import type { Spot } from "./bosses/boss.ts";
import { lightLamp } from "./lamps.ts";
import { knock, pepperPays } from "./peppers.ts";
import { doorAhead, flip } from "./props.ts";
import { BALL, BOMB, CROOK_R, SHIELD } from "./tuning.ts";
import { active, at, isAwake, isFit, say, setAct, units, type Body, type World } from "./world.ts";

/** The ball: aim help, flight, bounces, hits, and the way back. */

const LOW = 0.45;
const kicks = (k: string) => k !== "sprinkle";
export const canKick = (u: Body) => kicks(u.kind as HeroKind);
const rangeOf = (u: Body) => (u.kind === "pal" ? BALL.palRange : BALL.range);

/** True when the lid of this crook is between him and somebody who comes from direction (dx, dz). */
export const shielded = (u: Body, dx: number, dz: number) =>
  u.kind === "shield" && !rests(u) && Math.abs(wrap(headingOf(-dx, -dz) - u.heading)) < SHIELD.cover;

const CLOSE = 1.2;
/**
 * Finds what a kick would hit now, a little to each side of where the hero looks.
 * The picture marks `target`, so the child sees before the kick whom it will reach.
 */
export function aimKick(w: World, u: Body): number | null {
  const range = rangeOf(u);
  const shot = w.shot;
  shot.heading = u.heading;
  shot.at = null;
  let best = 1;
  let found: number | null = null;
  const look = (x: number, z: number, vx: number, vz: number, r: number, penalty: number, runs = 9, turning: Spot | null = null): boolean => {
    const x0 = x - u.pos[0];
    const z0 = z - u.pos[2];
    let dx = x0;
    let dz = z0;
    let d = hyp(dx, dz);
    if (d > range + r || d < 1e-3) return false;
    // Where he is when the ball arrives. `runs` is how long he keeps this way.
    if (vx !== 0 || vz !== 0)
      for (let i = 0; i < 4; i++) {
        const t = Math.min(runs, d / BALL.speed);
        if (turning?.spin) {
          const c = Math.cos(turning.spin * t);
          const s = Math.sin(turning.spin * t);
          dx = turning.cx + (x - turning.cx) * c - (z - turning.cz) * s - u.pos[0];
          dz = turning.cz + (x - turning.cx) * s + (z - turning.cz) * c - u.pos[2];
        } else {
          dx = x0 + vx * t;
          dz = z0 + vz * t;
        }
        d = hyp(dx, dz) || 1e-3;
      }
    // Out of reach by then, so he is not marked.
    if (d > range + r) return false;
    const h = headingOf(dx, dz);
    const off = Math.abs(wrap(h - u.heading));
    // Near things are wide, so the help grows there.
    const help = w.tune.kick + Math.atan2(r + BALL.r * 0.5, d);
    // Whoever stands right beside him is reached in any direction.
    if (off > help && d > r + CLOSE) return false;
    const value = Math.min(1.2, off / help) * 0.7 + (d / range) * 0.3 + penalty;
    if (value >= best) return false;
    if (cast(w.ground, u.pos[0], u.pos[2], dx / d, dz / d, d - r, BALL.r, "ball") < d - r - 0.01) return false;
    best = value;
    shot.heading = h;
    return true;
  };
  for (const c of units(w)) {
    // The mark is a promise, so nobody behind his lid gets it.
    if (!isAwake(c) || shielded(c, c.pos[0] - u.pos[0], c.pos[2] - u.pos[2])) continue;
    // A dasher starts at once and ends on time, so his way is known better than by his speed now.
    const m = c.mind;
    const dash = c.kind === "dasher" && c.act === "flee";
    if (look(c.pos[0], c.pos[2], dash ? m.wx * m.speed : c.vel[0], dash ? m.wz * m.speed : c.vel[2], CROOK_R, 0, dash ? m.a : 9)) {
      found = c.id;
      shot.at = "crook";
    }
  }
  if (w.state.boss && w.boss) {
    for (const p of w.boss.spots(w)) {
      if (!look(p.x, p.z, p.vx, p.vz, p.r, p.sure ? 0 : 0.35, 9, p)) continue;
      found = p.sure ? p.id : null;
      shot.at = "boss";
    }
    for (let i = 0; i < w.spec.props.length; i++) {
      const p = w.spec.props[i];
      if (p.kind !== "lantern" || w.state.props[i].on > 0) continue;
      if (look(p.pos[0], p.pos[2], 0, 0, 0.5, 0.1)) {
        found = null;
        shot.at = "prop";
        w.state.prop = p.id;
      }
    }
  }
  for (let i = 0; i < w.spec.props.length; i++) {
    const p = w.spec.props[i];
    if (p.kind !== "pepper" || !pepperPays(w, i, u.pos[0], u.pos[2]) || !look(p.pos[0], p.pos[2], 0, 0, 0.5, 0.1)) continue;
    found = null;
    shot.at = "prop";
    w.state.prop = p.id;
  }
  if (shot.at === null) {
    // Nobody to hit, so perhaps a door. Its whole length counts, and the mark is what the ball would meet.
    const door = doorAhead(w, u.pos[0], u.pos[2], u.heading, range);
    if (door >= 0) {
      shot.at = "prop";
      w.state.prop = w.spec.props[door].id;
    }
  }
  return found;
}

export function kick(w: World, u: Body): void {
  const b = w.state.ball;
  const h = w.shot.heading;
  u.heading = h;
  setAct(u, "kick", 0.25);
  b.state = "flying";
  b.back = 0;
  b.pos[0] = u.pos[0];
  b.pos[1] = LOW;
  b.pos[2] = u.pos[2];
  b.vel[0] = dirX(h) * BALL.speed;
  b.vel[1] = 0;
  b.vel[2] = dirZ(h) * BALL.speed;
  w.kick = { id: w.kick.id + 1, range: rangeOf(u), gone: 0, row: 0, hit: false, t: 0, dur: 0, by: u.id, at: w.state.target ?? 0 };
  say(w, { type: "kick", unit: u.id });
}

/** Whose foot the ball waits at. */
function keeper(w: World): Body {
  const a = active(w);
  if (canKick(a)) return a;
  const l = units(w).find((u) => u.kind === "lamine" && isFit(u));
  return l ?? a;
}

function goBack(w: World): void {
  const b = w.state.ball;
  b.state = "returning";
  w.kick.t = 0;
  w.kick.dur = w.kick.hit ? BALL.back : BALL.backMiss;
}

export function stepBall(w: World): void {
  const b = w.state.ball;
  const k = w.kick;
  if (b.state === "flying") {
    fly(w);
    return;
  }
  const u = keeper(w);
  // At the foot, a little ahead of the hero.
  const gx = u.pos[0] + dirX(u.heading) * 0.75;
  const gz = u.pos[2] + dirZ(u.heading) * 0.75;
  const ox = b.pos[0];
  const oy = b.pos[1];
  const oz = b.pos[2];
  if (b.state === "returning") {
    k.t += STEP;
    b.back = Math.min(1, k.t / k.dur);
    const left = Math.max(STEP, k.dur - k.t);
    const part = Math.min(1, STEP / left);
    b.pos[0] += (gx - b.pos[0]) * part;
    b.pos[2] += (gz - b.pos[2]) * part;
    b.pos[1] = LOW + Math.sin(b.back * Math.PI) * 1.6;
    if (k.t >= k.dur) {
      b.state = "ready";
      b.back = 1;
      say(w, { type: "ballBack" });
    }
  } else {
    b.pos[0] = gx;
    b.pos[1] = LOW + (HOVER - LOW) * 0.3;
    b.pos[2] = gz;
  }
  b.vel[0] = (b.pos[0] - ox) / STEP;
  b.vel[1] = (b.pos[1] - oy) / STEP;
  b.vel[2] = (b.pos[2] - oz) / STEP;
}

/** Whoever stands close to one who falls goes down too, lid or not. So a group is worth waiting for. */
const DOMINO = 1.7;
function domino(w: World, first: Body): void {
  const k = w.kick;
  for (const u of units(w)) {
    if (u.mind.kick === k.id || !isAwake(u) || hyp(u.pos[0] - first.pos[0], u.pos[2] - first.pos[2]) > DOMINO) continue;
    u.mind.kick = k.id;
    k.row++;
    say(w, { type: "ballHit", unit: u.id, pos: at(u.pos), row: k.row });
    makeDizzy(w, u);
  }
}

/** The ball bends a little towards the marked one, radians per second. */
const BEND = 1;
function bend(w: World): void {
  const c = w.kick.at > 0 && w.byId.get(w.kick.at);
  if (!c || !isAwake(c)) return;
  const b = w.state.ball;
  let x = c.pos[0] - b.pos[0];
  let z = c.pos[2] - b.pos[2];
  // To where he will be. A dasher stops when his dash is over.
  const t = Math.min(hyp(x, z) / BALL.speed, c.kind === "dasher" && c.act === "flee" ? Math.max(0, c.mind.a) : 9);
  x += c.vel[0] * t;
  z += c.vel[2] * t;
  const h = headingOf(b.vel[0], b.vel[2]);
  if (hyp(x, z) < 1 || Math.abs(wrap(headingOf(x, z) - h)) > 1) return;
  const to = turnTo(h, headingOf(x, z), BEND * STEP);
  b.vel[0] = dirX(to) * BALL.speed;
  b.vel[2] = dirZ(to) * BALL.speed;
}
/** The ball flies at him and he sees it: for this moment he does not start anything new. */
export const stares = (w: World, u: Body) => w.kick.at === u.id && w.state.ball.state === "flying";

function fly(w: World): void {
  const b = w.state.ball;
  const k = w.kick;
  bend(w);
  const x = b.pos[0];
  const z = b.pos[2];
  const dx = b.vel[0] / BALL.speed;
  const dz = b.vel[2] / BALL.speed;
  const want = Math.min(BALL.speed * STEP, k.range - k.gone);
  const go = cast(w.ground, x, z, dx, dz, want, BALL.r, "ball");
  const wall = go < want - 1e-9;
  const nx = met.nx;
  const nz = met.nz;
  const springy = met.block !== null && met.block.bouncy;
  const prop = wall && met.block !== null ? met.block.prop : -1;
  const tx = x + dx * go;
  const tz = z + dz * go;
  k.gone += go;
  b.pos[0] = tx;
  b.pos[2] = tz;

  for (const u of units(w)) {
    if (u.mind.kick === k.id || !(isAwake(u) || u.act === "dizzy")) continue;
    if (distToLine(u.pos[0], u.pos[2], x, z, tx, tz) > CROOK_R + BALL.r) continue;
    u.mind.kick = k.id;
    if (u.act !== "dizzy" && shielded(u, dx, dz)) {
      say(w, { type: "ballBlocked", pos: at(b.pos), why: "shield" });
      blow(w, u);
      goBack(w);
      // The lid has just come down: ball and bomb are ready at once, so there is time to use it.
      if (rests(u)) {
        k.dur = BALL.quick;
        w.state.bombBack = Math.max(w.state.bombBack, 1 - BALL.quick / BOMB.back);
      }
      return;
    }
    k.hit = true;
    k.row++;
    say(w, { type: "ballHit", unit: u.id, pos: at(u.pos), row: k.row });
    makeDizzy(w, u);
    domino(w, u);
  }
  if (w.boss && w.state.boss) {
    const r = w.boss.ball(w, x, z, tx, tz);
    if (r === "hit" || r === "pass") k.hit = true;
    if (r === "hit" || r === "blocked" || r === "swallowed") {
      goBack(w);
      if (r === "swallowed") k.dur = BALL.swallowed;
      return;
    }
  }
  if (prop >= 0 && w.spec.props[prop].kind === "door") {
    flip(w, prop);
    k.hit = true;
    goBack(w);
    return;
  }
  for (let i = 0; i < w.spec.props.length; i++) {
    const p = w.spec.props[i];
    if (p.kind !== "pepper" || distToLine(p.pos[0], p.pos[2], x, z, tx, tz) > 0.5 + BALL.r || !knock(w, i, dx, dz)) continue;
    k.hit = true;
    goBack(w);
    return;
  }
  for (const p of w.spec.props) {
    if (p.kind !== "lantern" || distToLine(p.pos[0], p.pos[2], x, z, tx, tz) > 0.5 + BALL.r) continue;
    // A lantern that burns already lets the ball pass, so it never protects the boss.
    if (!lightLamp(w, p.id)) continue;
    k.hit = true;
    goBack(w);
    return;
  }
  if (wall && springy) {
    const into = b.vel[0] * nx + b.vel[2] * nz;
    b.vel[0] -= 2 * into * nx;
    b.vel[2] -= 2 * into * nz;
    b.pos[0] += nx * 0.02;
    b.pos[2] += nz * 0.02;

    say(w, { type: "ballBounce", pos: at(b.pos) });
  } else if (wall) {
    say(w, { type: "ballBlocked", pos: at(b.pos), why: "wall" });
    goBack(w);
  } else if (k.gone >= k.range - 1e-6) goBack(w);
}
