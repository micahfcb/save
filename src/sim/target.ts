import { thingsOf } from "./levels/idea.ts";
import { cast } from "./ground.ts";
import { headingOf, hyp, wrap } from "./math.ts";
import { pepperPays } from "./peppers.ts";
import { doorAhead } from "./props.ts";
import { BALL, CROOK_R, TARGET } from "./tuning.ts";
import type { Spot } from "./bosses/boss.ts";
import { shielded } from "./ball.ts";
import { isAwake, units, type Body, type World } from "./world.ts";

/**
 * Whom an attack means. The hero needs to look nowhere: it is the nearest one who can be hit, all around him.
 * The stick only decides between two, when it points clearly at one of them. What was meant in the last step stays until another one is clearly better,
 * so the mark never jumps to and fro. The picture shows it before the press: `target`, or `prop` for a thing.
 */

/** How somebody is reached: along the ground with a free way, and never through a lid, or over everything. */
export type Reach = { range: number; speed: number; ground: boolean; lids: boolean };

/**
 * Somebody who attacks right now comes first. Everything else is equal, also a boss who only laughs about it:
 * to find out what helps against him is his puzzle, and the aim does not solve it.
 */
/** `beside`: he has gone to a pepper plant, and it would hit the boss now. Then the plant is meant, and not the boss behind it. */
const ORDER = { attacker: 0, beside: 0.5, any: 1 };
const BESIDE = 3.2;
type Pick = { key: string; id: number | null; prop: string | null; at: "crook" | "boss" | "prop"; sure: boolean; order: number; d: number; h: number };
const best: Pick = { key: "", id: null, prop: null, at: "crook", sure: false, order: 9, d: 0, h: 0 };
const way = { h: 0, d: 0 };

/** The way to where he will be when it arrives, or false when he cannot be reached. `runs`: so long he keeps his way. */
function reaches(w: World, u: Body, how: Reach, x: number, z: number, vx: number, vz: number, r: number, runs = 9, turning: Spot | null = null, range = how.range): boolean {
  const x0 = x - u.pos[0];
  const z0 = z - u.pos[2];
  let dx = x0;
  let dz = z0;
  let d = hyp(dx, dz);
  if (d > range + r) return false;
  if (d < 1e-3) {
    way.h = u.heading;
    way.d = 0;
    return true;
  }
  if (how.ground && (vx !== 0 || vz !== 0))
    for (let i = 0; i < 4; i++) {
      const t = Math.min(runs, d / how.speed);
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
  if (how.ground && cast(w.ground, u.pos[0], u.pos[2], dx / d, dz / d, d - r, BALL.r, "ball") < d - r - 0.01) return false;
  way.h = headingOf(dx, dz);
  way.d = Math.max(0, d - r);
  return true;
}

/**
 * Several that look alike stand side by side (`pick`), nearer to each other than the cone is wide. Then only the direction of the thumb chooses, not who is near or
 * who had the mark. It stays the one for a moment after the thumb has let go, because the press often comes just then. "": he points at none of them.
 */
function picked(w: World, u: Body, things: readonly Spot[]): string {
  const { shot, stick, state } = w;
  if (stick === null) return state.time - shot.pickedAt < TARGET.picked && things.some((p) => p.pick && `b${p.id}` === shot.picked) ? shot.picked : "";
  let off = TARGET.cone;
  shot.picked = "";
  for (const p of things) {
    const o = p.pick ? Math.abs(wrap(headingOf(p.x - u.pos[0], p.z - u.pos[2]) - stick)) : Infinity;
    if (o >= off) continue;
    off = o;
    shot.picked = `b${p.id}`;
    shot.pickedAt = state.time;
  }
  return shot.picked;
}

/** Fills `target`, `prop` and `shot` for the played hero. */
export function findTarget(w: World, u: Body, how: Reach): void {
  const s = w.state;
  const shot = w.shot;
  best.key = "";
  best.order = 9;
  best.d = Infinity;
  const offer = (key: string, id: number | null, prop: string | null, at: Pick["at"], order: number, sure = true) => {
    const held = key === shot.key;
    // The stick points at him. He may be a little farther away then, and nobody keeps the mark from him.
    const meant = w.stick !== null && Math.abs(wrap(way.h - w.stick)) < (held ? TARGET.keepCone : TARGET.cone);
    let d = meant ? way.d / TARGET.farther : way.d;
    if (held || meant) d = d * TARGET.keep - TARGET.keepNear;
    if (held && s.time - shot.since < TARGET.stay) d = -9;
    if (order > best.order || (order === best.order && d >= best.d)) return;
    Object.assign(best, { key, id, prop, at, sure, order, d, h: way.h });
  };
  let lid: Body | undefined;
  let lidAt = Infinity;
  let lidWay = 0;
  for (const c of units(w)) {
    if (!isAwake(c)) continue;
    // A dasher starts at once and ends on time, so his way is known better than by his speed now.
    const m = c.mind;
    const dash = c.kind === "dasher" && c.act === "flee";
    if (!reaches(w, u, how, c.pos[0], c.pos[2], dash ? m.wx * m.speed : c.vel[0], dash ? m.wz * m.speed : c.vel[2], CROOK_R, dash ? m.a : 9)) continue;
    if (how.lids && shielded(c, c.pos[0] - u.pos[0], c.pos[2] - u.pos[2])) {
      if (way.d < lidAt) {
        lid = c;
        lidAt = way.d;
        lidWay = way.h;
      }
      continue;
    }
    offer(`c${c.id}`, c.id, null, "crook", (c.act === "windup" || c.act === "lunge") && way.d < TARGET.danger ? ORDER.attacker : ORDER.any);
  }
  const things = thingsOf(w)?.spots?.(w);
  if (things) {
    const pick = picked(w, u, things);
    for (const p of things) {
      // He has said which one. Then no other one of them is meant, also when his is too far away: better no kick than the wrong one.
      if (pick !== "" && p.pick && `b${p.id}` !== pick) continue;
      if (!reaches(w, u, how, p.x, p.z, p.vx, p.vz, how.ground ? p.r : 0, 9, p, how.ground ? how.range : Math.max(how.range, p.far ?? 0))) continue;
      // A bomb does not mind a boss who shows no soft place.
      offer(`b${p.id}`, p.id, null, "boss", ORDER.any, p.sure || !how.ground);
    }
  }
  if (how.ground) {
    for (let i = 0; i < w.spec.props.length; i++) {
      const p = w.spec.props[i];
      const lamp = p.kind === "lantern" && s.boss !== null && s.props[i].on <= 0;
      if (!lamp && !(p.kind === "pepper" && pepperPays(w, i, u.pos[0], u.pos[2]))) continue;
      if (reaches(w, u, how, p.pos[0], p.pos[2], 0, 0, 0.5)) offer(`p${i}`, null, p.id, "prop", !lamp && s.phase === "boss" && way.d < BESIDE ? ORDER.beside : ORDER.any);
    }
  }
  shot.at = null;
  shot.heading = u.heading;
  s.target = null;
  s.prop = null;
  // The door that he looks at. Its whole length counts, and the mark is what the ball would meet.
  const door = how.ground && !lid && (best.order === 9 || (!best.sure && Math.abs(wrap(best.h - u.heading)) >= TARGET.cone)) ? doorAhead(w, u.pos[0], u.pos[2], u.heading, how.range) : -1;
  if (door >= 0) {
    shot.key = "";
    shot.at = "prop";
    s.prop = w.spec.props[door].id;
    return;
  }
  if (best.order < 9) {
    if (best.key !== shot.key) shot.since = s.time;
    shot.key = best.key;
    shot.at = best.at;
    shot.heading = best.h;
    // No mark on somebody who would only laugh. The hero aims at him all the same.
    s.target = best.sure ? best.id : null;
    s.prop = best.prop;
    return;
  }
  shot.key = "";
  if (lid) {
    // Only somebody behind his lid. No mark, because it would not count, but the clang shows why.
    shot.at = "crook";
    shot.heading = lidWay;
  }
}
