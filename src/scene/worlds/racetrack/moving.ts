/**
 * What moves on the track, as one mesh: two switches, two ramps, the brushes of the car wash and toy cars on the great track in the air. It only reads the state of the boss (see sim/bosses/turbo.ts).
 * A switch is a round drum with a big yellow arrow on it. Its lamps are dark when a kick is of no use, and burn when it counts. When it is set, the arrows on his new road light up one after the other.
 */
import { Matrix4, Mesh, Vector3 } from "three";
import type { GameEvent, GameState } from "../../../contract.ts";
import { FORKS, onLoop, onRoad } from "../../../sim/bosses/turbo-track.ts";
import { BRUSH, CHECK, CHROME, FLAKE, Forge, LAMP, RUBBER, STRIPE, spot } from "./forge.ts";
import { sky } from "./things.ts";
import { toy } from "./toy.ts";
import { KINDS, vehicle } from "./vehicles.ts";

/** Numbers of the parts. 1, 2 arrows. 3, 4 lamps. 5, 6 drums. 7, 8 covers. 9, 10 ramps. 11 to 16 lights on the side roads. 17 to 19 brushes. 20 to 25 cars. 26 the wind-up cart of the waves, 27 its key. */
const ARROW = 1, LAMPS = 3, DRUM = 5, COVER = 7, RAMP = 9, ROW = 11, BRUSHES = 17, CARS = 20, CART = 26, PARTS = 28;
const GONE = new Matrix4().makeScale(0, 0, 0).setPosition(0, -50, 0);
const ARROWS = [[0, 1.55], [0.92, 0.42], [0.36, 0.42], [0.36, -1.15], [-0.36, -1.15], [-0.36, 0.42], [-0.92, 0.42]] as const;

/** The arrows lean toward the camera, which looks to the far straight. So their shape is read from afar. */
const LEAN = FORKS.map(({ at: [x, z] }) => new Matrix4().makeTranslation(x, 1.18, z).multiply(new Matrix4().makeRotationX(0.34)).multiply(new Matrix4().makeTranslation(-x, -1.1, -z)));

export function createMoving(low: boolean): { mesh: Mesh; frame(dt: number, state: GameState, events: GameEvent[], time: number): void; dispose(): void } {
  const f = new Forge(0, low), at = { x: 0, z: 0, heading: 0 }, n = low ? 14 : 22;
  for (const i of [0, 1]) {
    f.lathe([[1.08, 0], [1.08, 0.1], [0.92, 0.16], [0.84, 0.5], [0.92, 0.56], [0.92, 0.66], [0.8, 0.72], [0, 0.72]], n, (k) => (k === 3 ? { c: "#f6e8c8", k: CHECK, m: 0.27, b: DRUM + i } : { c: k < 2 ? "#2a2036" : "#6a4bc4", b: DRUM + i })).lathe([[0.2, 0.72], [0.17, 1.02], [0.3, 1.06]], 10, { c: "#eeeaf2", k: CHROME, b: DRUM + i });
    for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; f.egg([Math.sin(a) * 0.98, 0.17, Math.cos(a) * 0.98], [0.11, 0.09, 0.11], { c: "#ffd75e", k: LAMP, b: LAMPS + i }, 7, 4); }
    // The arrow lies flat and points along +z: a dark rim below, the yellow blade on it.
    const lie = new Matrix4().makeRotationX(Math.PI / 2), grown = ARROWS.map(([x, y]): [number, number] => [x * 1.17, y > 1 ? y + 0.24 : y < 0 ? y - 0.13 : y - 0.13]); f.place(lie.clone().premultiply(new Matrix4().makeTranslation(0, 1.17, 0))).press(grown.map(([x, y]): [number, number] => [x, y]), 0.14, { c: "#2a2036", b: ARROW + i }, { c: "#2a2036", b: ARROW + i }, true);
    f.place(lie.clone().premultiply(new Matrix4().makeTranslation(0, 1.13, 0))); f.place(new Matrix4().makeRotationX(-Math.PI / 2).premultiply(new Matrix4().makeTranslation(0, 1.12, 0))).press(ARROWS.map(([x, y]): [number, number] => [x, -y]), 0.2, { c: "#ffc93c", k: LAMP, b: ARROW + i }); f.place().egg([0, 1.34, 0], [0.24, 0.13, 0.24], { c: "#c92c62", k: FLAKE, b: ARROW + i }, 10, 6);
    // A soft cover hides the second switch until the second round.
    f.lathe([[1.25, 0.02], [1.2, 0.3], [1.02, 0.95], [0.7, 1.35], [0, 1.5]], n, { c: "#8a7fb8", k: STRIPE, m: 0.7, b: COVER + i });
    // Ramp: a wedge. He drives along +z.
    const st = { c: "#ffc93c", k: STRIPE, m: 0.6, b: RAMP + i }, dark = { c: "#2a2036", k: RUBBER, b: RAMP + i }, w = 1.32; f.quad([-w, 0.03, -1.3], [-w, 1, 1.1], [w, 1, 1.1], [w, 0.03, -1.3], st).quad([-w, 0, 1.1], [w, 0, 1.1], [w, 1, 1.1], [-w, 1, 1.1], dark); for (const s of [1, -1]) { const a = [s * w, 0, -1.3] as const, b = [s * w, 0, 1.1] as const, c = [s * w, 1, 1.1] as const, d = [s * w, 0.03, -1.3] as const; if (s > 0) f.quad([...b], [...a], [...d], [...c], dark); else f.quad([...a], [...b], [...c], [...d], dark); f.tube([[s * w, 0.06, -1.3], [s * w, 1.02, 1.1]], 0.09, 6, { c: "#f6e8c8", b: RAMP + i }); }
    // Lights on his new road.
    for (let k = 0; k < 3; k++) for (const q of [0, 1]) { const u = i ? 0.02 + (k + q * 0.45) * 0.2 : 0.26 + (k + q * 0.5) * 0.2; onRoad(FORKS[i], u, at); f.place(spot(at.x, 0.035, at.z, Math.PI - at.heading)); const s = 0.95; f.quad([-s, 0, -0.5], [0, 0, 0.2], [0, 0, 0.62], [-s, 0, -0.08], { c: "#ffe07a", k: LAMP, b: ROW + i * 3 + k }).quad([0, 0, 0.2], [s, 0, -0.5], [s, 0, -0.08], [0, 0, 0.62], { c: "#ffe07a", k: LAMP, b: ROW + i * 3 + k }); } f.place();
  }
  for (let k = 0; k < 3; k++) f.lathe(Array.from({ length: 7 }, (_, j) => [0.62 + (j % 2) * 0.1, 0.2 + j * 0.42] as const), low ? 9 : 14, (j) => ({ c: j % 2 ? "#f283b0" : "#4fb8e8", k: BRUSH, b: BRUSHES + k }));
  const cars = low ? 4 : 6; for (let k = 0; k < cars; k++) vehicle(f, KINDS[[0, 6, 3, 1, 5, 7][k]], ["#ffc93c", "#2f7fe0", "#a5cf3c", "#f283b0", "#e8604c", "#6a4bc4"][k], new Matrix4(), low ? 7 : 9, CARS + k);
  // The cart of the waves: a small coupe with a big key in its back.
  vehicle(f, "coupe", "#4fd0c0", new Matrix4(), low ? 8 : 11, CART); f.brick([0, 0.62, -0.05], [1.56, 0.13, 3.14], 0.04, { c: "#f6e8c8", k: CHECK, m: 0.26, b: CART }).egg([0, 1.3, -0.2], [0.42, 0.1, 0.42], { c: "#ffc93c", k: FLAKE, b: CART }, 14, 5);
  const key = { c: "#ffc93c", k: FLAKE, b: CART + 1 }; f.tube([[0, 0, 0], [0, 0, -0.62]], 0.1, 7, key); for (const s of [1, -1]) f.tube(Array.from({ length: 10 }, (_, i): [number, number, number] => { const a = (i / 10) * Math.PI * 2; return [s * (0.4 + Math.cos(a) * 0.32), Math.sin(a) * 0.3, -0.68]; }), 0.1, 6, key, true);
  const g = f.done(), m = toy({ parts: PARTS }), mesh = new Mesh(g, m), part = m.uniforms.uPart.value as Matrix4[], lit = m.uniforms.uLit.value as number[], up = [0, 0], cover = [0, 1], pop = [9, 9], spin = new Vector3(), v = { p: [0, 0, 0] as [number, number, number], yaw: 0, pitch: 0 }; mesh.name = "moving"; mesh.frustumCulled = false; let dizzy = 9;
  return {
    mesh, dispose() { g.dispose(); m.dispose(); },
    frame(dt, state, events, time) {
      const b = state.boss?.id === "turbo" ? state.boss : null; dizzy += dt;
      for (const e of events) if (e.type === "boss") { const i = FORKS.findIndex((o) => e.pos && Math.hypot(o.at[0] - e.pos[0], o.at[1] - e.pos[2]) < 0.6); if (["set", "teach", "early", "whirl", "guard"].includes(e.what) && i >= 0) pop[i] = 0; if (e.what === "wash") dizzy = 0; }
      const idea = b ? undefined : state.idea?.parts, c = idea?.[1];
      for (const i of [0, 1]) {
        const s = b ? b.parts?.[i] : i ? undefined : idea?.[0], [x, z] = FORKS[i].at, act = s?.act ?? "wait"; pop[i] += dt; const hop = Math.exp(-pop[i] * 7) * Math.sin(pop[i] * 26), now = act === "now", set = act === "set", beat = 0.5 + 0.5 * Math.sin(time * 9), off = b ? (act === "off" ? 1 : 0) : i; cover[i] += (off - cover[i]) * Math.min(1, dt * 7);
        part[DRUM + i].makeScale(1 + hop * 0.12, 1 - hop * 0.2, 1 + hop * 0.12).setPosition(x, 0, z); part[LAMPS + i].copy(part[DRUM + i]); part[ARROW + i].copy(spot(x, now ? 0.07 + 0.09 * beat : hop * 0.2, z, Math.PI - (s?.heading ?? Math.PI / 2), now ? 1.05 + 0.07 * beat : 1)); part[ARROW + i].premultiply(LEAN[i]); lit[LAMPS + i] = now ? 0.6 + 0.6 * beat : set ? 1.2 : 0; lit[ARROW + i] = now ? 0.20 + 0.32 * beat : set ? 0.32 : 0; const k = cover[i]; if (k > 0.98) { part[ARROW + i].copy(GONE); } if (k < 0.02) part[COVER + i].copy(GONE); else part[COVER + i].copy(spot(x + (1 - k) * 0.6, (1 - k) * 5, z, (1 - k) * 3, Math.min(1, k * 1.6)));
        const want = b && b.x.ramp === i + 1 ? 1 : 0; up[i] += (want - up[i]) * Math.min(1, dt * 6); onLoop(FORKS[i].ramp[0] - 1.05, at); if (up[i] < 0.02) part[RAMP + i].copy(GONE); else part[RAMP + i].copy(spot(at.x, 0, at.z, Math.PI - at.heading, [1, up[i] * (1 + 0.12 * Math.sin(up[i] * 3.1)), 1]));
        for (let j = 0; j < 3; j++) lit[ROW + i * 3 + j] = set || (b?.act === "turnoff" && b.x.way === i + 1) ? 0.25 + 0.9 * Math.max(0, Math.sin(time * 10 - j * 1.5)) : -0.05;
      }
      if (!c || c.id !== "cart") { part[CART].copy(GONE); part[CART + 1].copy(GONE); }
      else {
        const high = state.idea!.x.y, air = c.act === "boing" ? Math.min(1, c.t / 0.9) : 0, fast = c.act === "side" ? 1 : 0;
        part[CART].copy(spot(c.pos[0], high + 0.03 * Math.abs(Math.sin(time * 17)), c.pos[2], Math.PI - c.heading, [1, 1, 1 + 0.1 * fast], -air * Math.PI * 2 - 0.09 * fast));
        part[CART + 1].multiplyMatrices(part[CART], spot(0, 0.72, -1.5, 0, 1, 0, time * (fast ? 16 : 5)));
      }
      const wild = dizzy < 2.2 ? 1 : 0.12; spin.x += dt * wild * 9; for (let k = 0; k < 3; k++) part[BRUSHES + k].copy(spot(k === 2 ? 18.7 : 16.2 + k * 0.9, k === 2 ? 0.3 : 0, k === 2 ? -8.5 : k ? -7.1 : -9.9, spin.x * (k === 1 ? -1 : 1) + k, [wild > 0.5 ? 1.15 : 1, 1, wild > 0.5 ? 1.15 : 1]));
      for (let k = 0; k < cars; k++) { sky((time * (0.012 + 0.0016 * (k % 3)) + k / cars) % 1, v); part[CARS + k].copy(spot(v.p[0], v.p[1] + 0.02, v.p[2], v.yaw, 0.95, v.pitch)); }
    },
  };
}
