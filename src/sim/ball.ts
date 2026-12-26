import { thingsOf } from "./levels/idea.ts";
import { HOVER, STEP, type HeroKind } from "../contract.ts";
import { blow, rests } from "./crooks/shield.ts";
import { makeDizzy } from "./crooks/state.ts";
import { cast, met } from "./ground.ts";
import { dirX, dirZ, distToLine, headingOf, turnTo, wrap, hyp } from "./math.ts";
import { lightLamp } from "./lamps.ts";
import { knock } from "./peppers.ts";
import { flip } from "./props.ts";
import { BALL, BOMB, CROOK_R, SHIELD } from "./tuning.ts";
import { active, at, isAwake, isFit, say, setAct, units, type Body, type World } from "./world.ts";

/** The ball: flight, bounces, hits, and the way back. Whom it is meant for: target.ts. */

const LOW = 0.45;
const kicks = (k: string) => k !== "sprinkle";
export const canKick = (u: Body) => kicks(u.kind as HeroKind);
export const rangeOf = (u: Body) => (u.kind === "pal" ? BALL.palRange : BALL.range);

/** True when the lid of this crook is between him and somebody who comes from direction (dx, dz). */
export const shielded = (u: Body, dx: number, dz: number) =>
  u.kind === "shield" && !rests(u) && Math.abs(wrap(headingOf(-dx, -dz) - u.heading)) < SHIELD.cover;

export function kick(w: World, u: Body): void {
  const b = w.state.ball;
  const h = w.shot.heading;
  u.heading = h;
  setAct(u, "kick", 0.25);
  b.state = "flying";
  w.juggle = 0;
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

/** Up and down once on his foot. He can kick it at any moment meanwhile. */
const JUGGLE = { time: 0.45, up: 1.5 };
export function juggle(w: World, u: Body): void {
  if (w.juggle > 0) return;
  w.juggle = JUGGLE.time;
  setAct(u, "kick", 0.25);
  say(w, { type: "juggle", unit: u.id });
}

/** Whose foot the ball waits at. */
function keeper(w: World): Body {
  const a = active(w);
  if (canKick(a)) return a;
  const l = units(w).find((u) => u.kind === "lamine" && isFit(u));
  return l ?? (w.state.setup.team && units(w).find((u) => u.mind.team && u.kind !== "pal" && canKick(u) && isFit(u))) ?? a;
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
    w.juggle = Math.max(0, w.juggle - STEP);
    const k = w.juggle / JUGGLE.time;
    b.pos[1] = LOW + (HOVER - LOW) * 0.3 + JUGGLE.up * 4 * k * (1 - k);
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
  const things = thingsOf(w);
  if (things?.ball) {
    const r = things.ball(w, x, z, tx, tz);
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
    if (!lightLamp(w, p.id, (w.state.phase === "boss" && w.boss?.burn?.(w)) || undefined)) continue;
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
