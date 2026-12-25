/** The knitted rim of a hole trembles before the sock comes up there. The shader does the shaking (wool.ts). */
import type { ShaderMaterial, Vector4 } from "three";
import type { GameState } from "../../../contract.ts";
import { HOLES, RIM } from "../../../worlds/felt.ts";

export function createRims(cloth: ShaderMaterial): { frame(state: GameState): void } {
  const shake = cloth.uniforms.uShake.value as Vector4;
  return {
    frame(state) {
      const b = state.boss, on = b?.act === "shake" || (b?.act === "rise" && b.t < b.dur * 0.55), hole = HOLES[b?.x.hole ?? 0]; if (!b || !on || !hole) { shake.w = 0; return; }
      // It gets stronger until he shoots out.
      shake.set(hole[0], hole[1], RIM + 0.1, 0.45 + 0.55 * Math.min(1, b.t / Math.max(b.dur, 0.01)));
    },
  };
}
