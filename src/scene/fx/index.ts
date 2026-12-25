/** All effects. They read the state and the events, and are made of clay and paint. How to add one: README.md in ../cast. */
import { Group, Matrix4, Vector3 } from "three";
import { STEP, type GameEvent, type GameState, type ScenePart, type Unit, type V3, type WorldSpec } from "../../contract.ts";
import { BODY, bodyOf } from "../cast/looks.ts";
import { bossSize } from "../size.ts";
import { Bits, SPRINKLES } from "./bits.ts";
import { Bursts } from "./bursts.ts";
import { Danger } from "./danger.ts";
import { MARK, Marks, TINT } from "./marks.ts";
import { createPlayed } from "./played.ts";

const TURNS = Math.PI * 2;
/** Seconds that a mark needs to fade when nobody is aimed at any more. */
const HOLD = 0.35, /** Whoever is hit loses the mark at once. */ HIT = new Set<Unit["act"]>(["dizzy", "flying", "carried", "jailed"]);
/** A fixed random number for thing i of owner id, so that nothing has to be stored. */
const dice = (id: number, i: number) => { const x = Math.sin(id * 127.1 + i * 311.7) * 43758.5453; return x - Math.floor(x); };

export function createFx(): ScenePart {
  const root = new Group(), bits = new Bits(), bursts = new Bursts(bits), played = createPlayed(bits); let marks: Marks | undefined, danger: Danger | undefined, spec: WorldSpec | undefined, slow = 0, shown = 0, taken = 0, high = 0, lit = 0, roll = 0; const trail = Array.from({ length: 10 }, (): V3 => [0, -9, 0]); let trailT = 0, beside = 1; const /** The last one aimed at, and the seconds since then. */ held = { id: null as number | null, thing: undefined as string | null | undefined, t: HOLD }, /** From the world to the last picture. */ view = new Matrix4(), spot = new Vector3();

  /** Dangers on the ground. */
  function warnings(s: GameState, m: Marks): void {
    for (const w of s.warnings) {
      const k = Math.min(1, w.t / Math.max(0.01, w.dur)), show = Math.min(1, w.t * 9);
      if (w.shape.kind === "line") m.add(MARK.line, TINT.danger, w.pos[0], w.pos[2], w.shape.to[0], w.shape.to[2], w.shape.w / 2, k, show);
      // A ring that is as small as a post marks the lantern that will be blown out.
      else if (w.shape.r < 0.8) m.add(MARK.lamp, TINT.cream, w.pos[0], w.pos[2], w.pos[0], w.pos[2], 1.5, k, show);
      else m.add(MARK.ring, TINT.danger, w.pos[0], w.pos[2], w.pos[0], w.pos[2], w.shape.r, k, show);
    }
  }
  /** The display has its own arrow over somebody whom a hint is about. While a friend waits for help, only that one shows. */
  const told = (s: GameState, u: Unit): boolean => s.hint === "kick" || s.hint === "grab" || s.hint === "rescue" || (!!s.hint && !!s.hintAt && Math.hypot(s.hintAt[0] - u.pos[0], s.hintAt[2] - u.pos[2]) < 1);
  /** Is he in the picture? Whoever has the arrow already keeps it a little longer, so that it does not flicker at the edge. */
  const inside = (u: Unit): boolean => { spot.set(u.pos[0], u.pos[1] + BODY[bodyOf(u)].tall / 2, u.pos[2]).applyMatrix4(view); const edge = high > 0 ? 1 : 0.92; return spot.z < 1 && Math.abs(spot.x) < edge && Math.abs(spot.y) < edge; };
  /** Where a target is, and how wide the hooks around it are. id: a crook, -1 the boss, below it a part of him. */
  function placeOf(s: GameState, id: number | null | undefined, thing: string | null | undefined): { x: number; z: number; r: number; unit?: Unit } | null {
    const u = id != null ? s.units.find((v) => v.id === id) : undefined; if (u) return { x: u.pos[0], z: u.pos[2], r: 0.78, unit: u };
    const b = id != null && id < 0 ? s.boss : null, part = b?.parts?.[-2 - id!]; if (part) return { x: part.pos[0], z: part.pos[2], r: 1.3 }; if (b) return { x: b.pos[0], z: b.pos[2], r: 1.45 * b.size + 0.3 };
    const p = thing && spec?.props.find((v) => v.id === thing); return p ? { x: p.pos[0], z: p.pos[2], r: 1 } : null;
  }
  /**
   * Whom the attack would reach: gold hooks on the ground, and an arrow of clay that hops over the head. The hero finds his target by himself, also behind him:
   * when it is not in the picture, a smaller arrow beside the hero points there. Whom GRAB would take has blue hooks.
   * The arrow over the head is only for a crook. Beside the hero it would cover his face, and at bosses and things the display has its signs.
   */
  function target(s: GameState, m: Marks, dt: number, time: number): void {
    const take = placeOf(s, s.grabTarget, s.grabProp); taken = take ? Math.min(1, taken + dt * 8) : 0; if (take) m.add(MARK.target, TINT.blue, take.x, take.z, take.x, take.z, take.r * (1 + (1 - taken) * 0.9), 0, taken);
    // A target that is gone for a moment, such as behind a corner, only fades. So the marks never blink.
    if (s.target !== null || s.prop) { held.id = s.target; held.thing = s.prop; held.t = 0; } else held.t += dt;
    const at = held.t < HOLD ? placeOf(s, held.id, held.thing) : null; if (!at || (held.t > 0 && at.unit && HIT.has(at.unit.act))) { shown = high = 0; held.t = HOLD; return; } const { x, z, unit: u } = at;
    // When both buttons mean the same one, the gold hooks stand around the blue ones.
    shown = held.t > 0 ? Math.max(0, shown - dt / HOLD) : Math.min(1, shown + dt * 8); m.add(MARK.target, TINT.gold, x, z, x, z, (at.r + (take && take.x === x && take.z === z ? 0.26 : 0)) * (1 + (1 - shown) * 0.9), 0, shown);
    const hero = s.units.find((v) => v.id === s.active); if (!u || !hero || told(s, u)) { high = 0; return; } const dx = x - hero.pos[0], dz = z - hero.pos[2], far = Math.hypot(dx, dz);
    if (!inside(u)) {
      high = 0; if (far > 0.5) bits.compass(hero.pos[0], hero.pos[1] + 0.75, hero.pos[2], dx, dz, 1.35 + 0.1 * Math.sin(time * 8), 0.62 * shown); return;
    }
    if (far < 2.4) { high = 0; return; }
    // Far away it is larger, so that it can still be seen.
    high = held.t > 0 ? Math.max(0, high - dt / HOLD) : Math.min(1, high + dt * 8); const size = 0.87 * high * (1 + 0.7 * Math.min(1, Math.max(0, far - 5) / 10));
    bits.pointer(x, BODY[bodyOf(u)].tall + 0.3 + size * 0.58 + Math.abs(Math.sin(time * 5.2)) * 0.16, z, size);
  }
  /** The way that a throw would take. Each goal has its own sign at the end: door, wall, partner. */
  function aim(s: GameState, m: Marks, dt: number, time: number): void {
    const a = s.aim; if (!a || a.path.length < 2 || !s.units.some((u) => u.id === s.active && u.act === "spin")) { lit = 0; return; }
    const on = a.lock !== null; lit = on ? Math.min(1, lit + dt * 9) : 0; const tint = a.lock === "jail" ? TINT.gold : a.lock === "bounce" ? TINT.orange : a.lock === "partner" ? TINT.blue : TINT.cream, clay = a.lock === "jail" ? "gold" : a.lock === "bounce" ? "orange" : a.lock === "partner" ? "mint" : "cream", wide = on ? 0.42 + 0.14 * (1 - lit) : 0.2;
    let gone = 0; const step = on ? 1.35 : 1.6, move = (time * (on ? 5 : 2.4)) % step;
    for (let i = 1; i < a.path.length; i++) {
      const p = a.path[i - 1], q = a.path[i], l = Math.hypot(q[0] - p[0], q[2] - p[2]); if (l < 0.05) continue; const dx = (q[0] - p[0]) / l, dz = (q[2] - p[2]) / l, yaw = Math.atan2(-dx, -dz), from = i === 1 ? Math.min(1, l * 0.3) : 0; m.add(MARK.path, tint, p[0] + dx * from, p[2] + dz * from, q[0], q[2], wide, on ? 1 : 0, 0.4 + 0.6 * a.power);
      for (let d = step - ((gone - move + step * 40) % step); d < l; d += step) if (d > from) { const x = p[0] + dx * d, z = p[2] + dz * d; if (on) bits.put("arrow", clay, x, 0.09, z, yaw, 0, 0, 0.72, 2.2, 0.72); else bits.put("chunk", clay, x, 0.1, z, yaw, 0, 0, 0.2, 0.16, 0.2); }
      gone += l;
      // The wall answers with a star of paint where he will bounce.
      if (a.lock === "bounce" && i < a.path.length - 1) { const beat = 1 + Math.sin(time * 9) * 0.12; bits.put("star", "orange", q[0] - dx * 0.35, 1.3, q[2] - dz * 0.35, bits.eye, -bits.lift, time * 1.5, 1.5 * beat); }
    }
    const e = a.path[a.path.length - 1]; if (a.lock === "partner") { bits.put("hand", "own", e[0], 3.2 + Math.sin(time * 7) * 0.12, e[2], bits.eye, -bits.lift, Math.sin(time * 9) * 0.25, 1.9 * lit); m.add(MARK.target, TINT.blue, e[0], e[2], e[0], e[2], 1.15, 0, lit); }
    if (a.lock === "jail") { const beat = 1.3 + Math.sin(time * 9) * 0.14; bits.put("star", "gold", e[0], 3.6, e[2], bits.eye, -bits.lift, Math.sin(time * 4) * 0.3, beat * lit); m.add(MARK.target, TINT.gold, e[0], e[2], e[0], e[2], 1.3, 0, lit); }
  }
  /** The ball rolls beside the foot, and gets long when it flies. Behind it hang crumbs that get smaller. */
  function ball(s: GameState, dt: number, back: number): void {
    const b = s.ball, v = Math.hypot(b.vel[0], b.vel[2]), hero = s.units.find((u) => u.id === s.active), away = b.state !== "ready", h = hero?.heading ?? 0;
    // At rest it floats beside the toes of his right foot. The rules keep it three quarters of a metre before him.
    beside += ((away ? 0 : 1) - beside) * (1 - Math.exp(-(away ? 40 : 12) * dt)); const x = b.pos[0] - b.vel[0] * back + (Math.cos(h) * 0.44 - Math.sin(h) * 0.5) * beside, y = b.pos[1] - b.vel[1] * back + 0.2 * beside, z = b.pos[2] - b.vel[2] * back + (Math.sin(h) * 0.44 + Math.cos(h) * 0.5) * beside;
    roll += dt * (away ? 16 : 3 + v * 2);
    if (!hero || (hero.act === "carry" || hero.act === "spin" || hero.act === "grab" || hero.act === "catchAndSlam") && !away) return;
    const long = away ? 1 + Math.min(0.75, v / 26) : 1, thin = 1 / Math.sqrt(long); if (long > 1.1) bits.put("ball", "own", x, y, z, Math.atan2(b.vel[0], b.vel[2]), 0, roll, 1.15 * thin, 1.15 * thin, 1.15 * long); else bits.put("ball", "own", x, y, z, Math.atan2(b.vel[0], b.vel[2]), roll, 0, 1);
    trailT += dt; if (trailT > 0.022) { trailT = 0; for (let i = trail.length - 1; i > 0; i--) { trail[i][0] = trail[i - 1][0]; trail[i][1] = trail[i - 1][1]; trail[i][2] = trail[i - 1][2]; } trail[0][0] = x; trail[0][1] = away ? y : -9; trail[0][2] = z; }
    trail.forEach((p, i) => { if (p[1] > -5 && i) { const k = 0.26 * (1 - i / trail.length); bits.put("chunk", b.state === "returning" ? "mint" : i % 2 ? "cream" : "gold", p[0], p[1], p[2], i, i * 2, 0, k); } });
  }
  function bombs(s: GameState, time: number, back: number): void {
    for (const b of s.bombs) { const x = b.pos[0] - b.vel[0] * back, y = b.pos[1] - b.vel[1] * back, z = b.pos[2] - b.vel[2] * back; bits.put("bomb", "own", x, y, z, time * 9, time * 13, 0, 1.7); m2.add(MARK.shock, TINT.pink, x, z, x, z, 1, 0.55, 0.7); }
    const n = Math.round(26 * bits.amount);
    for (const p of s.patches) {
      const open = Math.min(1, p.t * 7), end = Math.min(1, (p.dur - p.t) * 3), over = open < 1 ? open * (1.25 - 0.25 * open) : 1, size = (p.r / 0.95) * over * Math.max(0.02, end); bits.put("splat", "own", p.pos[0], 0.03, p.pos[2], p.id, 0, 0, size, 2.4, size);
      for (let i = 0; i < n; i++) { const a = dice(p.id, i) * TURNS, r = Math.sqrt(dice(p.id, i + 99)) * p.r * 0.88 * over * end; bits.put("rod", SPRINKLES[i % 6], p.pos[0] + Math.sin(a) * r, 0.1, p.pos[2] + Math.cos(a) * r, dice(p.id, i + 7) * TURNS, Math.PI / 2, 0, 0.17 * end, 0.3 * end, 0.17 * end); }
    }
  }
  /** Four little footballs run around the head of somebody dizzy. One drops when his time gets short, so everybody can count. */
  function dizzy(s: GameState, time: number): void {
    const ring = (x: number, y: number, z: number, wide: number, left: number, size = 0.42) => { const n = Math.max(1, Math.min(4, Math.ceil(left))); for (let i = 0; i < n; i++) { const a = time * 4.4 + (i / 4) * TURNS; bits.put("ball", "own", x + Math.sin(a) * wide, y + Math.sin(a * 2) * 0.06, z + Math.cos(a) * wide, a, time * 6, 0, size); } };
    for (const u of s.units) if (u.act === "dizzy") ring(u.pos[0], u.pos[1] + BODY[bodyOf(u)].tall + 0.2, u.pos[2], 0.42, u.dur - u.t); if (s.boss?.act === "dizzy") ring(s.boss.pos[0], bossSize[s.boss.id]?.high ?? (s.boss.id === "pitch" ? 1.9 : 2.62 * s.boss.size), s.boss.pos[2], bossSize[s.boss.id]?.wide ?? 0.72, s.boss.dur - s.boss.t, 0.7);
    // Loose letters of the Word count down in the same way. Two letters in one knot share one ring.
    for (const p of s.boss?.parts ?? []) { const knot = p.act === "tangled"; if ((p.act === "dizzy" || p.act === "wedged" || knot) && !(knot && p.id === "s2")) ring(p.pos[0] + (knot ? 0.35 : 0), 3.35, p.pos[2], 0.62, p.dur - p.t, 0.6); }
  }
  /** Drops of sweat hop off a crook who rests, until he reaches for his lid. They are small balls, because the ball is drawn anyway. */
  function sweat(s: GameState): void {
    for (const u of s.units) if (u.act === "rest" && u.t > 0.25 && u.dur - u.t > 0.65) for (let i = 0; i < 3; i++) {
      const k = (u.t * 1.5 + i / 3) % 1, a = u.heading + [2.3, -2.2, 0.6][i], out = 0.14 + 0.6 * k, size = 0.32 * (1 - k ** 4);
      bits.put("ball", "silver", u.pos[0] + Math.sin(a) * out, u.pos[1] + 0.62 + 1.25 * k - 1.7 * k * k, u.pos[2] - Math.cos(a) * out, 0, 0, 0, size, size * 1.5, size);
    }
  }
  let m2: Marks;

  return {
    root,
    async prepare(_setup, world, tier) { spec = world; await bits.prepare(tier); marks = m2 = new Marks(); marks.add(MARK.ring, 0, 0, -99, 0, -99, 1, 0); marks.done(); bursts.begin(marks, world, tier); danger = new Danger(bits); root.add(marks.mesh, bits.root, danger.mesh); marks.mesh.onBeforeRender = (_r, _s, camera) => { const e = camera.matrixWorld.elements; bits.eye = Math.atan2(e[8], e[10]); bits.lift = Math.asin(Math.max(-1, Math.min(1, e[9]))); view.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); }; },
    frame(dt, s: GameState, events: GameEvent[], alpha, time) {
      if (!marks) return; const back = STEP * (1 - alpha); for (const e of events) slow = Math.max(slow, bursts.on(e, s));
      // The weight of a hit: the effects stand still for a moment. Only the picture waits, never the rules.
      let step = dt; if (slow > 0) { slow -= dt; step = dt * 0.12; }
      marks.clear(); bits.clear(); warnings(s, marks); played(s, spec, marks, dt, back); bursts.frame(step, s); aim(s, marks, dt, time); target(s, marks, dt, time); bombs(s, time, back); ball(s, dt, back); dizzy(s, time); sweat(s); danger?.frame(dt, s, events, back, time); bits.frame(step); bits.done(); marks.done();
    },
    clear() { bits.dispose(); marks?.dispose(); danger?.dispose(); marks = danger = undefined; root.clear(); slow = shown = taken = lit = 0; held.t = HOLD; for (const p of trail) p[1] = -9; },
  };
}
