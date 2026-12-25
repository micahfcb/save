/** The stuffed things that throw everything back: a hit presses them in, then they wobble until they stand still. The shader does the bending (wool.ts). */
import type { ShaderMaterial, Vector2, Vector4 } from "three";
import type { GameEvent, WorldSpec } from "../../../contract.ts";

/** How fast the wobble fades, and how fast it goes to and fro. */
const FADE = 5, BEAT = 24;
export function createCushions(spec: WorldSpec, cloth: ShaderMaterial): { frame(dt: number, events: GameEvent[]): void } {
  const soft = spec.solids.filter((s) => s.bouncy), bump = cloth.uniforms.uBump.value as Vector4[], way = cloth.uniforms.uBumpWay.value as Vector2[], since = bump.map(() => 9); let next = 0;
  return {
    frame(dt, events) {
      since.forEach((t, i) => { since[i] = t + dt; });
      for (const e of events) if (e.type === "bounce" || e.type === "ballBounce") {
        const far = (s: (typeof soft)[number]) => Math.hypot(e.pos[0] - s.pos[0], e.pos[2] - s.pos[2]), hit = soft.reduce((a, b) => (far(b) < far(a) ? b : a)), reach = hit.shape.kind === "round" ? hit.shape.r * 1.2 : hit.shape.w / 2 + 0.2;
        if (far(hit) > reach + 1.2) continue; const l = far(hit) || 1; bump[next].set(hit.pos[0], hit.pos[2], reach, 0); way[next].set((hit.pos[0] - e.pos[0]) / l, (hit.pos[2] - e.pos[2]) / l); since[next] = 0; next = 1 - next;
      }
      since.forEach((t, i) => { bump[i].w = t > 1.4 ? 0 : 0.75 * Math.exp(-t * FADE) * Math.cos(t * BEAT); });
    },
  };
}
