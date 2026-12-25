/**
 * The camera behind the hero. It stores a heading, a distance and a focus, eases each of them by itself, and turns slowly
 * toward where the hero flies. It never follows the spin. While a crook is carried it comes round until the jail is in view,
 * and with a boss it keeps hero and boss in the picture. Where a house stands in its way it climbs until it looks over the roof.
 */
import { PerspectiveCamera, Vector3 } from "three";
import { HERO_H, STEP, type Boss, type GameEvent, type GameState, type Solid, type Unit, type V3, type WorldSpec } from "../contract.ts";
import { calm } from "./kit.ts";

const FOV = 50, HEIGHT = Math.PI / 10, FAR = 4.5 * HERO_H, NEAR = 4.1 * HERO_H, /** Room for hunters who come from behind the camera. */ WARY = 1.7, /** The hero stands a little below the middle. */ LIFT = 1.0;
export const turnTo = (from: number, to: number) => { const d = (to - from) % (Math.PI * 2); return d > Math.PI ? d - Math.PI * 2 : d < -Math.PI ? d + Math.PI * 2 : d; };
/** Heading from one place to another. */
export const headingTo = (a: V3 | Vector3, b: V3 | Vector3) => { const p = a instanceof Vector3 ? a.toArray() : a, q = b instanceof Vector3 ? b.toArray() : b; return Math.atan2(q[0] - p[0], -(q[2] - p[2])); };
const ease = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);

/** Is this place inside a house or the jail? Lower things do not reach up to the camera. */
function inside(w: WorldSpec, free: boolean, x: number, y: number, z: number): boolean {
  const { jail } = w, box = (s: Pick<Solid, "pos" | "turn" | "shape" | "h">) => {
    const dx = x - s.pos[0], dz = z - s.pos[2], c = Math.cos(s.turn), n = Math.sin(s.turn), room = 0.7; if (s.h < 3.2 || y > s.h + 0.5) return false;
    return s.shape.kind === "round" ? Math.hypot(dx, dz) < s.shape.r + room : Math.abs(dx * c + dz * n) < s.shape.w / 2 + room && Math.abs(dz * c - dx * n) < s.shape.d / 2 + room;
  };
  return (!free && w.solids.some(box)) || box({ ...jail, shape: { kind: "box", w: jail.w, d: jail.d } });
}
/** A piece of a boss that is not on the ground. */
const GONE = new Set(["jailed", "carried", "flying"]), /** How high a piece is, with room above it. */ PIECE = 3;
/** What a piece of a boss does shortly before and while it hurts. */
export const HOT = new Set(["puff", "charge", "curl", "whip"]);
/** What a piece of a boss does while it can be grabbed. */
export const EASY = new Set(["dizzy", "glued", "wedged", "tangled"]);
/** From how far away an attacking piece counts, in meters. */
const NEARBY = 10;
const STEEP = [0, 0.15, 0.3, 0.45, 0.6];

export type Follow = {
  camera: PerspectiveCamera; heading: number;
  /** Stands behind a place and looks to the jail. The cast must be in view in the hidden frame before play. */
  look(at: V3): void;
  /** Jumps behind the hero at once, for the start of a level. */
  cut(state: GameState): void;
  frame(dt: number, state: GameState, events: GameEvent[], alpha: number): void;
  resize(w: number, h: number): void;
  /** Where the hero is in this frame. */
  hero: Vector3;
  /** The place of the boss that walls must not hide, first of all a piece that attacks. And how much: 0 without a boss, 1 in the fight. */
  show: Vector3; fight: number;
  /** Houses make room for the camera by themselves. Only the jail never does. */
  free: boolean;
  /** For staged pictures: the heading stays. */
  still: boolean;
};

export function createFollow(world: () => WorldSpec | null, limit: number): Follow {
  const camera = new PerspectiveCamera(FOV, 1.6, 0.25, 160), focus = new Vector3(), goal = new Vector3(), lead = new Vector3(), aim = new Vector3(), hero = new Vector3(), boss = new Vector3(), prey = new Vector3(), threat = new Vector3(), spot = new Vector3();
  let far = FAR, far2 = FAR, push = 9, fov = FOV, shake = 0, side = 0, time = 0, /** How much steeper than usual the camera looks down. */ steep = 0, /** The free part of a boss in pieces that the camera looks at. */ piece = "", alarm = false, /** The side of the picture where the jail stands while the hero carries. It keeps the jail clear of the crook over his head. */ lean = 0;
  const heroOf = (s: GameState): Unit | undefined => s.units.find((u) => u.id === s.active);
  /** Where the boss is. When he fell into pieces, it is the piece the hero most likely goes for: the nearest, and a dizzy one first. It keeps to it for a while. */
  const findBoss = (b: Boss, dt: number) => {
    prey.fromArray(b.pos); let best = Infinity, next = "", danger: V3 | null = null;
    if (b.act === "apart") for (const p of b.parts ?? []) {
      if (GONE.has(p.act)) continue;
      if (HOT.has(p.act) && Math.hypot(p.pos[0] - hero.x, p.pos[2] - hero.z) < NEARBY) danger ??= p.pos;
      const way = Math.hypot(p.pos[0] - hero.x, p.pos[2] - hero.z) - (EASY.has(p.act) ? 6 : 0) - (p.id === piece ? 2.5 : 0); if (way < best) { best = way; next = p.id; prey.fromArray(p.pos); }
    }
    // A piece that is about to hurt comes first. The camera turns to it and makes room, so that nobody is hit from behind.
    piece = next; if (danger) threat.fromArray(danger); else threat.copy(prey); alarm = !!danger; boss.lerp(threat, ease(danger ? 12 : 6, dt)); self.show.lerp(threat, ease(12, dt));
  };
  /** Where the camera stands behind the focus, or a part `k` of the way there. */
  const arm = (more: number, out: Vector3, d = far, k = 1) => {
    const up = HEIGHT + more, long = d * (1 - more * 0.35) * k, x = focus.x - Math.sin(self.heading) * Math.cos(up) * long, z = focus.z + Math.cos(self.heading) * Math.cos(up) * long;
    return out.set(Math.max(-limit, Math.min(limit, x)), focus.y + Math.sin(up) * long, Math.max(-limit, Math.min(limit, z)));
  };
  /** Would a big piece of the boss hide the hero from here? */
  const masked = (more: number, b: Boss) => {
    const eye = arm(more, spot), bx = eye.x - hero.x, bz = eye.z - hero.z, long = Math.hypot(bx, bz) || 1, chest = hero.y + 0.8;
    return (b.parts ?? []).some((p) => {
      if (GONE.has(p.act)) return false; const dx = p.pos[0] - hero.x, dz = p.pos[2] - hero.z, along = (dx * bx + dz * bz) / long;
      return along > 0.7 && along < long + 0.8 && Math.abs(dx * bz - dz * bx) / long < 1.2 && chest + (eye.y - chest) * along / long < p.pos[1] + PIECE;
    });
  };
  /** The flattest view that no house stands in, and no piece of the boss. */
  const clear = (w: WorldSpec, b: Boss | null) => STEEP.find((more) => !(b && masked(more, b)) && ![0.4, 0.55, 0.7, 0.85, 1].some((k) => { const p = arm(more, spot, far, k); return inside(w, self.free, p.x, p.y, p.z); })) ?? STEEP[STEEP.length - 1];
  const place = () => {
    // A push of 0.3 s when the door slams: in fast, out soft. It never turns the view.
    const k = push < 0.3 ? Math.sin(Math.min(push / 0.08, 1) * 1.5708) * (1 - Math.max(0, (push - 0.08) / 0.22)) : 0;
    arm(steep, camera.position, far - k * 0.9);
    aim.copy(focus); aim.y += LIFT; camera.lookAt(aim);
    if (shake > 0.001) { camera.position.x += Math.sin(time * 71) * shake; camera.position.y += Math.sin(time * 83 + 1) * shake; }
    if (Math.abs(camera.fov - fov) > 0.01) { camera.fov = fov; camera.updateProjectionMatrix(); } camera.updateMatrixWorld();
  };
  const self: Follow = {
    camera, heading: 0, hero, show: new Vector3(), fight: 0, free: false, still: false,
    cut(state) { const u = heroOf(state); if (u) self.look(u.pos); },
    look(at) {
      const w = world();
      self.heading = w ? headingTo(at, w.jail.pos) : 0; hero.fromArray(at); focus.set(at[0], at[1] + 0.75, at[2]); lead.set(0, 0, 0); far = far2 = FAR; side = 0; push = 9; shake = 0; steep = w ? clear(w, null) : 0; place();
    },
    frame(dt, state, events, alpha) {
      time += dt; push += dt; shake *= Math.exp(-14 * dt); const u = heroOf(state), w = world(); if (!u) { place(); return; }
      const back = (1 - alpha) * STEP; hero.set(u.pos[0] - u.vel[0] * back, u.pos[1] - u.vel[1] * back, u.pos[2] - u.vel[2] * back);
      const speed = Math.hypot(u.vel[0], u.vel[2]), carries = u.act === "carry" || u.act === "spin"; let turn = 0; far2 = FAR;
      const b = state.boss, fight = b && (state.phase === "boss" || state.phase === "bossIntro") && b.act !== "jailed" && b.act !== "carried" ? b : null;
      if (fight) findBoss(fight, dt); else if (self.fight < 0.01) { boss.copy(hero); self.show.copy(hero); } self.fight += ((fight ? 1 : 0) - self.fight) * ease(4, dt);
      if (!carries) lean = 0;
      if (carries && w) { const off = turnTo(self.heading, headingTo(hero, w.jail.pos)); far2 = NEAR; if (!lean || off * lean < -0.5) lean = off < 0 ? -1 : 1; const rest = off - lean * 0.15; if (Math.abs(rest) > 0.04) turn = Math.max(-1.5, Math.min(1.5, rest * 2.4)); }
      else if (fight) { const gap = Math.hypot(boss.x - hero.x, boss.z - hero.z); let off = turnTo(self.heading, headingTo(hero, boss));
        // Straight behind, left and right are equally far. It keeps to the side it began with.
        if (Math.abs(off) > 2 && off * side < 0) off = -off;
        // A boss right before the hero may stay where he is in the picture. One between the eye and the hero may not: the camera goes round fast.
        if (gap > (Math.cos(off) < 0.2 ? 0.6 : 2.5)) { const most = 0.95 + Math.max(0, Math.min(1, Math.abs(off) - 0.7)) * (alarm ? 1.9 : 0.95); turn = Math.max(-most, Math.min(most, off * 1.3)); }
        far2 = FAR + Math.min(3, Math.max(0, gap - 6) * 0.25) + (alarm ? WARY : 0); }
      // Turning by the sine of the difference: flying toward the camera never flips the view.
      else if (speed > 0.8 && u.act !== "toss") turn = Math.sin(turnTo(self.heading, Math.atan2(u.vel[0], -u.vel[2]))) * Math.min(1, speed / 5) * 0.95;
      // A hunter who comes from behind is seen early, because the camera makes room for him.
      if (w && !carries) for (const x of state.units) if (x.side === "crook" && (x.act === "hunt" || x.act === "windup")) { const dx = x.pos[0] - hero.x, dz = x.pos[2] - hero.z; if (dx * dx + dz * dz < 64 && dx * Math.sin(self.heading) - dz * Math.cos(self.heading) < -1) { far2 = Math.max(far2, FAR + WARY); break; } }
      if (self.still) turn = side = 0; side += (turn - side) * ease(5, dt); self.heading += side * dt;
      const reach = Math.min(1.6, speed * 0.28); goal.set(speed > 0.3 ? u.vel[0] / speed * reach : 0, 0, speed > 0.3 ? u.vel[2] / speed * reach : 0); const aside = lean * 1.15 * Math.min(1, camera.aspect / 1.3); if (carries) goal.set(Math.cos(self.heading) * aside, 0, Math.sin(self.heading) * aside);
      if (fight) { const k = 0.22; goal.set(Math.max(-3, Math.min(3, (boss.x - hero.x) * k)), 0, Math.max(-3, Math.min(3, (boss.z - hero.z) * k))); }
      lead.lerp(goal, ease(3, dt)); far += (far2 - far) * ease(2.6, dt);
      const kx = ease(9, dt); focus.x += (hero.x + lead.x - focus.x) * kx; focus.z += (hero.z + lead.z - focus.z) * kx; focus.y += (hero.y + 0.75 - focus.y) * ease(4, dt);
      if (w) { const goal2 = clear(w, fight); steep += (goal2 - steep) * ease(goal2 > steep ? 7 : 2, dt); }
      for (const e of events) if (e.type === "jailed" && !calm()) { push = 0; shake = 0.07; }
      place();
    },
    // On a long phone the same vertical angle would be very wide, so it gets a little smaller there.
    resize(width, height) { camera.aspect = width / height; fov = camera.aspect > 2 ? 47 : FOV; camera.fov = fov; camera.updateProjectionMatrix(); },
  };
  return self;
}
