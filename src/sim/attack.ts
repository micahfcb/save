import { STEP, type V3 } from "../contract.ts";
import { covers } from "./danger.ts";
import { cast } from "./ground.ts";
import { dirX, dirZ, headingOf, wrap, hyp } from "./math.ts";
import { ATTACK } from "./tuning.ts";
import { active, flatDist, isFit, partnerOf, units, type Body, type World } from "./world.ts";

/**
 * Whose turn it is to attack. Grabbers, and heroes who play for the bad guys, share one queue, so that a beginner meets
 * one danger after the other: from different sides, from outside 5 m, always in view.
 * The one whose turn it is comes closer. All others wait farther out.
 */

/** A turned hero who creeps, winds up, or jumps: mind.b (see turned.ts). */
export const CREEP = 0;
export const WINDUP = 1;
export const JUMP = 2;
const attacks = (u: Body) => u.act === "windup" || u.act === "lunge" || (u.act === "turned" && u.mind.b !== CREEP);
const waits = (u: Body) => (u.kind === "grabber" && u.act === "hunt") || (u.act === "turned" && u.mind.b === CREEP && u.mind.a <= 0);

/** So many may attack at once now. In round 1 it is one, and two late in the last wave. */
function most(w: World): number {
  const s = w.state;
  if (s.setup.round > 1) return w.tune.attackers;
  return s.phase === "wave" && s.wave >= 3 && s.phaseT > ATTACK.late && w.tune.ease < 0.25 ? 2 : 1;
}

export function stepQueue(w: World): void {
  const q = w.attack;
  let running = 0;
  let masks = 0;
  let fit = 0;
  for (const u of units(w)) {
    if (attacks(u)) running++;
    if (u.act === "turned") masks++;
    else if (u.mind.team) fit++;
  }
  // They are more than the heroes now.
  q.bold = masks > fit;
  // Nobody comes while the boss announces something. In round 3 they do.
  const busy = w.state.phase === "boss" && w.state.setup.round < 3 && w.state.warnings.length > running;
  if (running < q.running || busy) q.gap = Math.max(q.gap, w.tune.attackGap);
  q.running = running;
  if (q.gap > 0) q.gap -= STEP;
  const now = w.byId.get(q.next);
  q.left -= STEP;
  const prey = w.byId.get(q.prey);
  if (now && waits(now) && q.left > 0 && !busy && prey && isFit(prey) && prey.mind.safe <= 0) return;
  q.next = 0;
  if (running >= most(w) || q.gap > 0 || busy) return;
  const p = choosePrey(w);
  if (!p) return;
  let best = Infinity;
  for (const u of units(w)) {
    if (!waits(u) || u.id === (now?.id ?? 0)) continue;
    // Somebody near, and not from where the last one came.
    const v = flatDist(u.pos, p.pos) + (sideOf(w, u, p) === q.side ? 5 : 0) + (u.act === "turned" ? 2 : 0);
    if (v < best) {
      best = v;
      q.next = u.id;
    }
  }
  if (!q.next && now && waits(now)) q.next = now.id;
  q.prey = p.id;
  q.left = 5;
}

/** 1 right, -1 left, seen by the camera. */
const sideOf = (w: World, u: Body, p: Body) => ((u.pos[0] - p.pos[0]) * Math.cos(w.camera) + (u.pos[2] - p.pos[2]) * Math.sin(w.camera) >= 0 ? 1 : -1);

/** The played hero and the partner in turn, and seldom one of the pals. Never somebody who is in danger already. */
function choosePrey(w: World): Body | undefined {
  const a = active(w);
  const p = partnerOf(w);
  const ok = (u: Body | undefined): u is Body =>
    !!u && isFit(u) && u.mind.safe <= 0 && u.act !== "squashed" && u.act !== "catchAndSlam" && !w.state.warnings.some((d) => covers(d, u.pos[0], u.pos[2], 1.5));
  // At a boss the others leave a hero with a crack alone.
  const mercy = w.state.phase === "boss" && a.cracked;
  const pals = units(w).filter((u) => u.mind.team && u.kind === "pal" && u !== a && u !== p && ok(u));
  if (pals.length && w.rnd() < ATTACK.pals) return w.rnd.pick(pals);
  const list = mercy ? [p] : w.attack.last === a.id ? [p, a] : [a, p];
  return list.find(ok);
}

/** True when this one shall begin now. Then his prey is `w.attack.prey`. Until then he walks to the place that `post` gives. */
export function mayStrike(w: World, u: Body): boolean {
  const q = w.attack;
  if (q.next !== u.id) return false;
  const p = w.byId.get(q.prey)!;
  const d = flatDist(p.pos, u.pos);
  if (d < ATTACK.near || d > ATTACK.far || !inView(w, u)) return false;
  if (q.first) {
    // The first one of all: in the open, before the camera.
    if (Math.abs(wrap(headingOf(u.pos[0] - p.pos[0], u.pos[2] - p.pos[2]) - w.camera)) > 0.6) return false;
    if (cast(w.ground, u.pos[0], u.pos[2], (p.pos[0] - u.pos[0]) / d, (p.pos[2] - u.pos[2]) / d, d, 1, "walk") < d) return false;
  }
  q.side = sideOf(w, u, p);
  q.last = p.id;
  q.next = 0;
  return true;
}
export const warnTime = (w: World) => (w.attack.first ? ATTACK.firstWarn : w.tune.grabberWarn);

export const spot = { x: 0, z: 0 };
/** Where to stand until then: before the camera, the next one at striking distance, the others farther out and spread. */
export function post(w: World, u: Body): void {
  const q = w.attack;
  const mine = q.next === u.id;
  const p = (mine && w.byId.get(q.prey)) || active(w);
  const c = w.camera;
  const first = q.first && mine;
  const off = first ? 0 : mine ? -q.side * 0.38 : ((u.id % 5) - 2) * 0.3;
  const far = mine ? (ATTACK.near + ATTACK.far) / 2 : ATTACK.wait + (u.id % 3);
  spot.x = p.pos[0] + dirX(c + off) * far;
  spot.z = p.pos[2] + dirZ(c + off) * far;
}

/** Nobody attacks from outside the picture. The camera is about 10 m behind the played hero. */
export function inView(w: World, u: { pos: V3 }): boolean {
  const a = active(w);
  const x = u.pos[0] - a.pos[0] + dirX(w.camera) * 10;
  const z = u.pos[2] - a.pos[2] + dirZ(w.camera) * 10;
  return hyp(x, z) > 4 && Math.abs(wrap(headingOf(x, z) - w.camera)) < 0.55;
}

/** Whom a boss goes for: the played hero, or the partner while the hero has a crack. That is his time to heal. */
export function bossPrey(w: World): Body {
  const a = active(w);
  const p = partnerOf(w);
  return a.cracked && p && isFit(p) ? p : a;
}
