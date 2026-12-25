/**
 * The camera behind the hero. It stores a heading, a distance and a focus, eases each of them by itself, and turns slowly
 * toward where the hero flies. It never follows the spin. While a crook is carried it comes round until the jail is in view,
 * and with a boss it keeps hero and boss in the picture. Where a house stands in its way it climbs until it looks over the roof.
 * A boss who shows his trick at one place gets a closer view of it (STAGE), and over a raised wall the camera climbs until the player can read him (SIGN).
 * For a wide boss it stands farther back (WIDE), for the goalie on the axis of his goal (rail.ts), and for the vacuum it keeps the chase in the picture (chase.ts). On an upright screen it makes room for the pepper that the hero can kick to the boss, and for its flight.
 */
import { PerspectiveCamera, Vector3 } from "three";
import { HERO_H, STEP, type Boss, type BossId, type GameEvent, type GameState, type Solid, type Unit, type V3, type WorldSpec } from "../contract.ts";
import { calm } from "./kit.ts";
import { chased, createChase } from "./chase.ts";
import { asideOf, createLesson } from "./lesson.ts";
import { createRail } from "./rail.ts";

const FOV = 50, HEIGHT = Math.PI / 10, FAR = 4.5 * HERO_H, NEAR = 4.1 * HERO_H, /** Room for hunters who come from behind the camera. */ WARY = 1.7, /** The hero stands a little below the middle. */ LIFT = 1.0;
export const turnTo = (from: number, to: number) => { const d = (to - from) % (Math.PI * 2); return d > Math.PI ? d - Math.PI * 2 : d < -Math.PI ? d + Math.PI * 2 : d; };
/** Heading from one place to another. */
export const headingTo = (a: V3 | Vector3, b: V3 | Vector3) => { const p = a instanceof Vector3 ? a.toArray() : a, q = b instanceof Vector3 ? b.toArray() : b; return Math.atan2(q[0] - p[0], -(q[2] - p[2])); };
const ease = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);

/** Is this place inside a house or the jail? Lower things do not reach up to the camera. */
function inside(w: WorldSpec, free: boolean, jailFree: boolean, x: number, y: number, z: number): boolean {
  const { jail } = w, box = (s: Pick<Solid, "pos" | "turn" | "shape" | "h">) => {
    const dx = x - s.pos[0], dz = z - s.pos[2], c = Math.cos(s.turn), n = Math.sin(s.turn), room = 0.7; if (s.h < 3.2 || y > s.h + 0.5) return false;
    return s.shape.kind === "round" ? Math.hypot(dx, dz) < s.shape.r + room : Math.abs(dx * c + dz * n) < s.shape.w / 2 + room && Math.abs(dz * c - dx * n) < s.shape.d / 2 + room;
  };
  return (!free && w.solids.some(box)) || (!jailFree && box({ ...jail, shape: { kind: "box", w: jail.w, d: jail.d } }));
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
/** The entrance of a boss whose trick happens beside him: the middle of it, the headings to choose from (the first with the fewest heroes in the way, and in a long show rather a near one), what of it nobody may hide, how much steeper than usual the camera looks, what must fit in (width and height in meters), the seconds of the way in and of the way back to the hero, and whether he looks at the hero, so that his face must be seen from there. A show that goes on over several acts is over after `until` seconds of the entrance, and when something comes toward the camera, the middle of the picture lies `near` meters nearer to it. */
type Stage = { at: V3; headings: number[]; keep: V3[]; climb: number; fit: [number, number]; go: number; back: number; face?: boolean; until?: number; near?: number };
const STAGE: Partial<Record<BossId, Stage>> = {
  robot: { at: [-6.9, 1.7, -4.3], headings: [0.12, -0.2, 0.4, -0.5, 0.65], keep: [[-7.45, 0, -2.6], [-7.45, 0, -2.6], [-4.8, 0, -6]], climb: 0.1, fit: [10, 5.8], go: 1.5, back: 1.7 },
  sock: { at: [4, 2.4, -6.2], headings: [1.45, 1.75, -1.45, -1.75], keep: [[4.2, 0, -4.8], [5.6, 0, -10.6]], climb: 0, fit: [7.5, 8.2], go: 1.5, back: 1.4, face: true },
  octopus: { at: [-0.7, 3.4, -5], headings: [0, 0.3, -0.3, 0.55, -0.55], keep: [[2, 0, -6], [2, 0, -6], [-3.3, 0, -4]], climb: 0.08, fit: [9.2, 8], go: 1.5, back: 1.2 },
  // He draws a small lion on the sheet. It stands up, walks toward the camera and falls.
  scribble: { at: [0, 1.3, -2], headings: [0, 0.35, -0.35, 0.7, -0.7], keep: [[0, 0, -3], [0, 0, -2], [0, 0, -1], [0, 0, 0.5]], climb: 0.24, fit: [8.4, 11.4], go: 2.2, back: 1.3, until: 11.3, near: 2 },
};
/** What the player has to read on a boss before he attacks: how far before him and how high it is. For the robot it is the window in his belly. */
const SIGN: Partial<Record<BossId, { out: number; high: number }>> = { robot: { out: 0.75, high: 1.05 } };
/** A wide boss with long lines needs a wider view: so many meters farther back in his fight. The Pitch is 9 m wide, and his flags reach 17 m. */
const WIDE: Partial<Record<BossId, number>> = { pitch: 2.4 }, /** So far from the edge of the arena the wider view ends, before the scenery stands in it. */ EDGE = 1.5;
/** On an upright screen a boss with wings does not fit in from near by: so many meters farther back, and so far (0 to 1) from the hero toward him lies the middle of the picture. */
const SLIM: Partial<Record<BossId, { back: number; lean: number }>> = { dragon: { back: 3.6, lean: 0.45 } };
/** After a switch to a friend on the other side of this boss, the camera turns to him fast, because he is there only for a moment: for so long (seconds), and how fast at most. */
const SWITCH: Partial<Record<BossId, { time: number; most: number }>> = { sock: { time: 0.6, most: 5 } };
/** A thrown boss who flies out of the picture: the camera turns after him so fast at most (radians in a second), and goes back so far (meters). */
const CHASE: Partial<Record<BossId, { most: number; back: number }>> = { octopus: { most: 3.6, back: 3 } };
/** Faster than the stick can move a hero (meters in a second): he darts to somebody by himself, also backward. The camera does not turn after him. */
const DART = 11;
/** How much the camera climbs at most to look over a raised wall, and in which steps it tries. Meanwhile it goes back a little, so that the hero stays in the picture. */
const PEEK = 0.24, PEEK_STEP = 0.04, PEEK_ROOM = 6;
/** While the Scribble draws, the picture on the floor has to be read: the camera looks along it and does not turn with the hero, so the stick keeps its direction too. So much farther back it stands (wide and upright screen; `two`: more for two pictures), so much steeper it looks, and so far it leans to the middle of the picture. Two pictures do not fit on an upright screen: there it leans to the one that is nearer to the hero. */
const SHEET = { back: [3.6, 8], two: [0.8, 2], climb: 0.3, lean: 0.55, most: 5 };
const drawn = (b: Boss | null) => b?.id === "scribble" && !b.x.demo && (b.act === "ready" || b.act === "draw" || (b.act === "admire" && b.t < 0.7));
/** On an upright screen: room beside a pepper and beside the hero, how far the camera goes back at most, and how long it waits when the mark goes (meters, seconds). */
const PEPPER = { room: 1.1, edge: 0.75, back: 5, wait: 0.5 };
const soft = (x: number) => { const k = Math.max(0, Math.min(1, x)); return k * k * (3 - 2 * k); };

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
  /** Houses make room for the camera by themselves. The jail does so only where `jailFree` is on. */
  free: boolean; jailFree: boolean;
  /** For staged pictures: the heading stays. */
  still: boolean;
};

export function createFollow(world: () => WorldSpec | null, limit: number): Follow {
  const camera = new PerspectiveCamera(FOV, 1.6, 0.25, 160), focus = new Vector3(), goal = new Vector3(), lead = new Vector3(), aim = new Vector3(), hero = new Vector3(), boss = new Vector3(), mid = new Vector3(), prey = new Vector3(), threat = new Vector3(), spot = new Vector3(), pepper = new Vector3(), rail = createRail(), pursuit = createChase(), lesson = createLesson();
  let /** The heading of the entrance that runs now. */ view: number | null = null, far = FAR, /** How much of `steep` is for the sign of the boss. */ over = 0, far2 = FAR, /** The distance and the middle (`mid`) of this picture. In an entrance they are between those of the hero and those of the stage. */ away = FAR, push = 9, fov = FOV, shake = 0, side = 0, time = 0, /** How much steeper than usual the camera looks down. */ steep = 0, /** The free part of a boss in pieces that the camera looks at. */ piece = "", alarm = false, /** The side of the picture where the jail stands while the hero carries. It keeps the jail clear of the crook over his head. */ lean = 0, /** Seconds since there was a pepper to make room for. */ since = 9, /** The hero in this picture, and the seconds since the player switched to him. */ who = -1, fresh = 9;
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
  const arm = (more: number, out: Vector3, d = away, k = 1) => {
    const up = HEIGHT + more, long = d * (1 - more * 0.35) * k, x = mid.x - Math.sin(self.heading) * Math.cos(up) * long, z = mid.z + Math.cos(self.heading) * Math.cos(up) * long;
    return out.set(Math.max(-limit, Math.min(limit, x)), mid.y + Math.sin(up) * long, Math.max(-limit, Math.min(limit, z)));
  };
  /** Would a big piece of the boss hide the hero from here? */
  const masked = (more: number, b: Boss) => {
    // The pieces of the robot are lumps of lava, those of the sock are yarn, and those of the octopus are his gloves, and those of the vacuum are a line on the floor. They hide nobody.
    if (b.id === "robot" || b.id === "sock" || b.id === "octopus" || b.id === "vacuum") return false;
    const eye = arm(more, spot), bx = eye.x - hero.x, bz = eye.z - hero.z, long = Math.hypot(bx, bz) || 1, chest = hero.y + 0.8;
    return (b.parts ?? []).some((p) => {
      if (GONE.has(p.act)) return false; const dx = p.pos[0] - hero.x, dz = p.pos[2] - hero.z, along = (dx * bx + dz * bz) / long;
      return along > 0.7 && along < long + 0.8 && Math.abs(dx * bz - dz * bx) / long < 1.2 && chest + (eye.y - chest) * along / long < p.pos[1] + PIECE;
    });
  };
  /** The flattest view that no house stands in, and no piece of the boss. */
  const clear = (w: WorldSpec, b: Boss | null) => STEEP.find((more) => !(b && masked(more, b)) && ![0.4, 0.55, 0.7, 0.85, 1].some((k) => { const p = arm(more, spot, away, k); return inside(w, self.free, self.jailFree, p.x, p.y, p.z); })) ?? STEEP[STEEP.length - 1];
  /** How much the camera climbs, so that no raised wall hides the sign of the boss. */
  const peek = (w: WorldSpec, s: GameState, b: Boss) => {
    const sign = SIGN[b.id]; if (!sign) return 0; const x = b.pos[0] + Math.sin(b.heading) * sign.out, z = b.pos[2] - Math.cos(b.heading) * sign.out;
    const hidden = (more: number) => { const eye = arm(more, spot); return w.props.some((p, i) => {
      const o = p.solid?.on; if (!o || s.props[i].on < 0.5 || (s.props[i].lava ?? 0) > 1) return false;
      // Where the line of sight goes through the wall: `k` along the line, `aside` from the middle of the wall.
      const c = Math.cos(o.turn), n = Math.sin(o.turn), from = (eye.z - o.pos[2]) * c - (eye.x - o.pos[0]) * n, to = (z - o.pos[2]) * c - (x - o.pos[0]) * n; if (from * to >= 0) return false;
      const k = from / (from - to), aside = (eye.x + (x - eye.x) * k - o.pos[0]) * c + (eye.z + (z - eye.z) * k - o.pos[2]) * n; return Math.abs(aside) < p.solid!.w / 2 + 0.3 && eye.y + (sign.high - eye.y) * k < p.solid!.h;
    }); };
    let more = 0; while (more < PEEK && hidden(more)) more += PEEK_STEP; return more;
  };
  /** How much of `most` the camera can go back until it is at the edge of the arena. */
  const behind = (w: WorldSpec, most: number) => {
    const x = -Math.sin(self.heading), z = Math.cos(self.heading), r = w.radius - EDGE, along = mid.x * x + mid.z * z, k = along * along + r * r - mid.x * mid.x - mid.z * mid.z;
    return k > 0 ? Math.max(0, Math.min(most, (Math.sqrt(k) - along) / Math.cos(HEIGHT) - FAR)) : 0;
  };
  /** Where the pepper is that the hero can kick to the boss, or that flies to him. Only on an upright screen: on a wide one it is in the picture anyway. */
  const pepperOf = (w: WorldSpec, s: GameState, dt: number): V3 | null => {
    since += dt; if (camera.aspect >= 1 || s.phase !== "boss") return null;
    const plant = w.props.find((p) => p.id === s.prop && p.kind === "pepper"), at = s.peppers?.[0]?.pos ?? plant?.pos; if (at) { since = 0; pepper.fromArray(at); }
    return since < PEPPER.wait ? [pepper.x - hero.x, 0, pepper.z - hero.z] : null;
  };
  /** 0 to 1: how much the picture belongs to the entrance of the boss. It is back at the hero before the fight begins. */
  const onStage = (s: GameState) => {
    const b = s.boss, stage = b && STAGE[b.id]; if (!stage || s.phase !== "bossIntro" || /* The short entrance ends with `rise`, so there is no time for the way back. */ s.brief) return 0;
    if (stage.until) return Math.min(soft((s.phaseT - 0.3) / stage.go), soft((stage.until - s.phaseT) / stage.back));
    return b.act === "rise" ? soft(b.t / stage.go) : b.act === "show" ? soft((b.dur - b.t) / stage.back) : 0;
  };
  /** How far the camera is from the stage, so that everything fits in. */
  const roomFor = ({ fit }: { fit: [number, number] }) => Math.max(fit[1] / 2, fit[0] / 2 / camera.aspect) / Math.tan(fov * Math.PI / 360);
  /** From which side the entrance is seen best: with the fewest heroes before it. */
  const sideOf = (s: GameState, stage: Stage) => {
    const d = roomFor(stage), count = (h: number) => { const ex = stage.at[0] - Math.sin(h) * d, ez = stage.at[2] + Math.cos(h) * d; let n = 0;
      for (const k of stage.keep) { const dx = k[0] - ex, dz = k[2] - ez, long = Math.hypot(dx, dz); for (const u of s.units) { if (u.side !== "hero") continue; const x = u.pos[0] - ex, z = u.pos[2] - ez, along = (x * dx + z * dz) / long; if (along > 0 && along < long && Math.abs(x * dz - z * dx) / long < 0.4 + 0.12 * (long - along)) n++; } }
      return n + (stage.face ? 2 * Math.cos(h - s.boss!.heading) : 0) + (stage.until ? 0.4 * Math.abs(turnTo(self.heading, h)) : 0); };
    return stage.headings.reduce((a, h) => (count(h) < count(a) ? h : a));
  };
  const place = () => {
    // A push of 0.3 s when the door slams: in fast, out soft. It never turns the view.
    const k = push < 0.3 ? Math.sin(Math.min(push / 0.08, 1) * 1.5708) * (1 - Math.max(0, (push - 0.08) / 0.22)) : 0;
    arm(steep, camera.position, away - k * 0.9);
    aim.copy(mid); aim.y += LIFT; camera.lookAt(aim);
    if (shake > 0.001) { camera.position.x += Math.sin(time * 71) * shake; camera.position.y += Math.sin(time * 83 + 1) * shake; }
    if (Math.abs(camera.fov - fov) > 0.01) { camera.fov = fov; camera.updateProjectionMatrix(); } camera.updateMatrixWorld();
  };
  const self: Follow = {
    camera, heading: 0, hero, show: new Vector3(), fight: 0, free: false, jailFree: false, still: false,
    cut(state) { const u = heroOf(state); if (u) self.look(u.pos); },
    look(at) {
      const w = world();
      self.heading = w ? headingTo(at, w.jail.pos) : 0; hero.fromArray(at); focus.set(at[0], at[1] + 0.75, at[2]); lead.set(0, 0, 0); mid.copy(focus); far = far2 = away = FAR; over = 0; side = 0; push = 9; shake = 0; steep = w ? clear(w, null) : 0; place();
    },
    frame(dt, state, events, alpha) {
      time += dt; push += dt; shake *= Math.exp(-14 * dt); const u = heroOf(state), w = world(); if (!u) { place(); return; }
      const back = (1 - alpha) * STEP; hero.set(u.pos[0] - u.vel[0] * back, u.pos[1] - u.vel[1] * back, u.pos[2] - u.vel[2] * back);
      const speed = Math.hypot(u.vel[0], u.vel[2]), carries = u.act === "carry" || u.act === "spin"; let turn = 0, quick = false; far2 = FAR; fresh += dt; if (u.id !== who) { who = u.id; fresh = 0; }
      const b = state.boss, goalie = rail.pick(state, u), hunter = chased(state, u), lid = lesson.look(state, w), fight = b && (state.phase === "boss" || state.phase === "bossIntro") && b.act !== "jailed" && b.act !== "carried" ? b : null;
      if (fight) findBoss(fight, dt); else if (self.fight < 0.01) { boss.copy(hero); self.show.copy(hero); } self.fight += ((fight ? 1 : 0) - self.fight) * ease(4, dt);
      if (!carries) lean = 0;
      if (carries && w) { const off = turnTo(self.heading, headingTo(hero, w.jail.pos)); far2 = NEAR; if (!lean || off * lean < -0.5) lean = off < 0 ? -1 : 1; const rest = off - lean * 0.15; if (Math.abs(rest) > 0.04) turn = Math.max(-1.5, Math.min(1.5, rest * 2.4)); }
      else if (fight) { const gap = Math.hypot(boss.x - hero.x, boss.z - hero.z); let off = turnTo(self.heading, headingTo(hero, boss));
        // Straight behind, left and right are equally far. It keeps to the side it began with.
        if (Math.abs(off) > 2 && off * side < 0) off = -off;
        // A boss right before the hero may stay where he is in the picture. One between the eye and the hero may not: the camera goes round fast.
        if (gap > (Math.cos(off) < 0.2 ? 0.6 : 2.5)) { const most = 0.95 + Math.max(0, Math.min(1, Math.abs(off) - 0.7)) * (alarm ? 1.9 : 0.95); turn = Math.max(-most, Math.min(most, off * 1.3)); }
        if (goalie) turn = Math.max(-1.8, Math.min(1.8, turnTo(self.heading, goalie.heading + Math.PI) * 2.4));
        if (hunter) turn = pursuit.turn(state, self.heading, off, gap, camera.aspect);
        const swift = SWITCH[fight.id]; if (swift && fresh < swift.time && Math.abs(off) > 0.5) { quick = true; turn = Math.max(-swift.most, Math.min(swift.most, off * 4)); }
        const chase = fight.act === "flying" ? CHASE[fight.id] : undefined; if (chase && Math.abs(off) > 0.3) { quick = true; turn = Math.max(-chase.most, Math.min(chase.most, off * 5)); }
        if (drawn(fight)) turn = Math.max(-1.1, Math.min(1.1, turnTo(self.heading, fight.x.turn0) * 1.6));
        far2 = FAR + (drawn(fight) ? SHEET.back[camera.aspect < 1 ? 1 : 0] + (fight.x.pic1 ? SHEET.two[camera.aspect < 1 ? 1 : 0] : 0) : 0) + (chase?.back ?? 0) + Math.min(3, Math.max(0, gap - 6) * 0.25) + (alarm ? WARY : 0) + (w ? behind(w, (camera.aspect < 1 && SLIM[fight.id]?.back) || (WIDE[fight.id] ?? 0)) : 0); }
      // The friend caught him and brings him to the jail: nobody may miss the door.
      else if (b && CHASE[b.id] && state.phase === "boss") { const off = turnTo(self.heading, headingTo(hero, b.pos)); if (Math.abs(off) > 0.3) turn = Math.max(-2, Math.min(2, off * 2)); }
      // In the lesson with the lid it looks from the side, from his left or from his right: the nearer way.
      else if (lid !== null) { const a = asideOf(camera.aspect), left = turnTo(self.heading, lid - a), right = turnTo(self.heading, lid + a); turn = Math.max(-1.8, Math.min(1.8, (Math.abs(left) < Math.abs(right) ? left : right) * 2.2)); }
      // Turning by the sine of the difference: flying toward the camera never flips the view.
      else if (speed > 0.8 && speed < DART && u.act !== "toss") turn = Math.sin(turnTo(self.heading, Math.atan2(u.vel[0], -u.vel[2]))) * Math.min(1, speed / 5) * 0.95;
      // A hunter who comes from behind is seen early, because the camera makes room for him.
      if (w && !carries) for (const x of state.units) if (x.side === "crook" && (x.act === "hunt" || x.act === "windup")) { const dx = x.pos[0] - hero.x, dz = x.pos[2] - hero.z; if (dx * dx + dz * dz < 64 && dx * Math.sin(self.heading) - dz * Math.cos(self.heading) < -1) { far2 = Math.max(far2, FAR + WARY); break; } }
      const show = onStage(state), stage = STAGE[b?.id ?? "ghost"]; if (!show) view = null; else if (stage && view === null) view = sideOf(state, stage); if (view !== null) turn += (Math.max(-1.2, Math.min(1.2, turnTo(self.heading, view) * 1.8)) - turn) * show;
      if (self.still) turn = side = 0; side += (turn - side) * ease(quick ? 14 : 5, dt); self.heading += side * dt;
      const reach = speed < DART ? Math.min(1.6, speed * 0.28) : 0; goal.set(speed > 0.3 ? u.vel[0] / speed * reach : 0, 0, speed > 0.3 ? u.vel[2] / speed * reach : 0); const aside = lean * 1.15 * Math.min(1, camera.aspect / 1.3); if (carries) goal.set(Math.cos(self.heading) * aside, 0, Math.sin(self.heading) * aside);
      // It leans toward the boss. Not on an upright screen while the hero carries a crook: the camera is near then, and the hero would leave the narrow picture.
      if (fight && !(carries && camera.aspect < 1)) { const k = (camera.aspect < 1 && SLIM[fight.id]?.lean) || 0.22; goal.set(Math.max(-3, Math.min(3, (boss.x - hero.x) * k)), 0, Math.max(-3, Math.min(3, (boss.z - hero.z) * k))); }
      if (fight && !carries && drawn(fight)) { const way = (n: 0 | 1) => Math.hypot(fight.x[`px${n}`] - hero.x, fight.x[`pz${n}`] - hero.z), i = !fight.x.pic1 ? 0 : camera.aspect < 1 ? soft((way(0) - way(1)) / 4 + 0.5) : 0.5, x = fight.x.px0 * (1 - i) + fight.x.px1 * i, z = fight.x.pz0 * (1 - i) + fight.x.pz1 * i, m = SHEET.most; goal.set(Math.max(-m, Math.min(m, (x - hero.x) * SHEET.lean)), 0, Math.max(-m, Math.min(m, (z - hero.z) * SHEET.lean))); }
      const near = fight && w && !carries ? pepperOf(w, state, dt) : null;
      if (near) {
        // Hero and pepper stand left and right of the middle, and the camera goes back until both fit in. If they are too far apart, the hero stays in the picture.
        const c = Math.cos(self.heading), n = Math.sin(self.heading), aside = near[0] * c + near[2] * n, ahead = near[0] * n - near[2] * c, wide = Math.tan(fov * Math.PI / 360) * camera.aspect, most = Math.max(0, far * wide - PEPPER.edge), more = Math.max(-most, Math.min(most, aside / 2)) - (goal.x * c + goal.z * n);
        goal.x += c * more; goal.z += n * more; far2 = Math.max(far2, Math.min(FAR + PEPPER.back, (Math.abs(aside) / 2 + PEPPER.room) / wide - Math.min(0, ahead)));
      }
      lead.lerp(goal, ease(near ? 4.5 : 3, dt)); far += (far2 - far) * ease(near ? 4.5 : 2.6, dt);
      const kx = ease(9, dt); focus.x += (hero.x + lead.x - focus.x) * kx; focus.z += (hero.z + lead.z - focus.z) * kx; focus.y += (hero.y + 0.75 - focus.y) * ease(4, dt);
      const tall = Math.tan(fov * Math.PI / 360); mid.copy(focus); away = pursuit.frame(dt, state, w, hunter, hero, self.heading, mid, far, tall, camera.aspect, steep); away = rail.frame(dt, state, goalie, hero, mid, away + over * PEEK_ROOM, FAR, Math.tan(fov * Math.PI / 360) * camera.aspect); away = lesson.frame(dt, self.heading, mid, away, FAR, Math.tan(fov * Math.PI / 360) * camera.aspect); mid.x -= lead.x * over * 1.6; mid.z -= lead.z * over * 1.6; if (show && stage) { const near = stage.near ?? 0, c = Math.cos(self.heading), n = Math.sin(self.heading); mid.lerp(prey.set(stage.at[0] - n * near, stage.at[1] - LIFT, stage.at[2] + c * near), show); away += (roomFor(stage) - away) * show; }
      if (w) { const house = clear(w, fight), sign = fight && !carries && !show ? peek(w, state, fight) : 0, climb = pursuit.climb(dt, state, hunter, hero, self.heading, camera.position, w), goal2 = Math.max(house, sign, climb, show && stage ? stage.climb : 0, drawn(fight) && !carries ? SHEET.climb : 0); steep += (goal2 - steep) * ease(house > steep ? 7 : climb > steep ? 5 : 2, dt); over += (sign - over) * ease(2, dt); }
      for (const e of events) if (e.type === "jailed" && !calm()) { push = 0; shake = 0.07; }
      place();
    },
    // On a long phone the same vertical angle would be very wide, so it gets a little smaller there.
    resize(width, height) { camera.aspect = width / height; fov = camera.aspect > 2 ? 47 : FOV; camera.fov = fov; camera.updateProjectionMatrix(); },
  };
  return self;
}
