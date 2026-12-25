/** Where somebody lies who is lifted, swung or slammed. The cast and the bosses share it, so a small ghost is held like a crook. */
import type { GameState, Unit, V3 } from "../../contract.ts";
import { BODY, type BodyName } from "./looks.ts";
import { centre, place } from "./skeleton.ts";

/** The holder as he is shown in this frame. */
export type Holder = { x: number; y: number; z: number; yaw: number; /** Middle between his palms, seen from himself. */ hand: readonly number[]; /** Where a boss hero holds him in the world when it is not in his hands, such as in a mouth. */ grip: Readonly<V3> | null; body: BodyName; unit: Unit; /** Seconds since he began to spin, below 0 when he does not. */ spun: number };
/** Everybody who holds somebody in this frame. The cast writes it before the boss is drawn. */
export const holding: { list: Holder[]; n: number } = { list: Array.from({ length: 4 }, (): Holder => ({ x: 0, y: 0, z: 0, yaw: 0, hand: [0, 1.5, 0], grip: null, body: "lamine", unit: null!, spun: -1 })), n: 0 };
/** Whoever holds the boss or one of his parts now, for `held`. id: -1 the boss, -2 and so on his parts. */
export function holderOf(id: number): Holder | null { for (let i = 0; i < holding.n; i++) if (holding.list[i].unit.carries === id) return holding.list[i]; return null; }
const soft = (k: number) => { const x = Math.max(0, Math.min(1, k)); return x * x * (3 - 2 * x); };
const blend = (a: number, b: number, k: number) => a + (b - a) * k;

/** In the spin he points outward and up, 38 degrees over the ground, so that he shows above the hero's head from every side. */
const SWING = -Math.PI / 2 - 0.66;

/**
 * from: where he stood when he was lifted, with his yaw. tall and thick: his size in metres now.
 * Overhead he lies across the two hands with his face to the camera. In the spin he is held by the feet and gets longer.
 */
export function held(out: Float32Array, h: Holder, state: GameState, from: V3, fromYaw: number, tall: number, thick: number, size: number, time: number, grip: Readonly<V3> | null = null): void {
  const b = BODY[h.body], u = h.unit, dx = Math.sin(h.yaw), dz = Math.cos(h.yaw), hx = h.x + h.hand[0] * dz + h.hand[2] * dx, hz = h.z - h.hand[0] * dx + h.hand[2] * dz, top = h.y + Math.max(b.top * 0.92, h.hand[1]) + thick * 0.9;
  // Across the mouth, so that arms and legs show on both sides of a head.
  if (grip) { place(out, grip[0], grip[1], grip[2], h.yaw + Math.PI, -0.3, 1.45 + 0.2 * Math.sin(time * 22), size, size, size); centre(out, tall / 2 / size); return; }
  if (u.act === "spin") {
    const power = state.aim?.power ?? 1, k = soft(h.spun / 0.16), long = 1 + 0.25 * k + 0.45 * power * k, slim = 1 / Math.sqrt(long), wave = Math.sin(time * 19) * 0.05 * power;
    place(out, blend(h.x, hx, k), blend(top, h.y + h.hand[1], k), blend(h.z, hz, k), h.yaw + (1 - k) * Math.PI, blend(-0.7, SWING + 0.45 * (1 - power) + wave, k), blend(1.4, Math.PI, k), size * slim, size * long, size * slim);
    if (k < 1) centre(out, (tall / 2 / size) * (1 - k)); return;
  }
  if (u.act === "catchAndSlam") {
    const t = u.t / Math.max(0.01, u.dur), back = soft((t - 0.6) / 0.14) * (1 - soft((t - 0.74) / 0.08)), away = Math.max(0, Math.min(1, (t - 0.78) / 0.2));
    const far = -0.55 * back + 2.6 * away; place(out, h.x + dx * far, blend(top - 0.25 * back, 0.7, away * away), h.z + dz * far, h.yaw + Math.PI, -0.7 - away * 5, 1.4, size, size * (1 + 0.3 * Math.sin(away * Math.PI)), size);
    centre(out, tall / 2 / size); return;
  }
  const k = u.act === "grab" ? soft(u.t / Math.max(0.01, u.dur)) : 1, sway = Math.sin(time * 9) * 0.05 * k;
  place(out, blend(from[0], h.x, k), blend(from[1] + tall / 2, top, k), blend(from[2], h.z, k), blend(fromYaw, fromYaw + turn(h.yaw + Math.PI - fromYaw), k), -0.7 * k, (1.4 + sway) * k, size, size * (1 + 0.25 * Math.sin(k * Math.PI)), size);
  centre(out, tall / 2 / size);
}
export const turn = (a: number) => a - Math.PI * 2 * Math.round(a / (Math.PI * 2));
