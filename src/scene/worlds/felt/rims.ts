/** The knitted rim of a hole trembles before the sock comes up there. The shader does the shaking (wool.ts). */
import type { ShaderMaterial, Vector4 } from "three";
import type { GameState } from "../../../contract.ts";
import { HOLES, RIM } from "../../../worlds/felt.ts";

export function createRims(cloth: ShaderMaterial): { frame(state: GameState): void } {
  const [real, fake] = cloth.uniforms.uShake.value as [Vector4, Vector4];
  /** It gets stronger until he shoots out. */
  const tremble = (shake: Vector4, at: number, done: number): void => { const hole = HOLES[at]; if (hole) shake.set(hole[0], hole[1], RIM + 0.1, 0.45 + 0.55 * Math.min(1, done)); };
  return {
    frame(state) {
      real.w = fake.w = 0;
      const b = state.boss; if (!b || (b.act !== "shake" && !(b.act === "rise" && b.t < b.dur * 0.55))) return;
      const done = b.t / Math.max(b.dur, 0.01); tremble(real, b.x.hole ?? 0, done);
      // Both holes tremble in the same way, or the rim gives the answer away. Only the ball of yarn may tell.
      if (b.act === "shake") tremble(fake, b.x.fake ?? -1, done);
    },
  };
}
