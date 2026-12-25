/**
 * The way from the museum into a world, 1.6 s. In the room (museum/index.ts, `jump`) the heroes fly into the canvas and the camera
 * follows, until the canvas fills the whole view. It shows a still of the first view of the level, so the cut to the real level
 * cannot be seen. Then the heroes fly on from the camera to their places. It works for every world, because it only needs that still.
 */
import { FramebufferTexture, LinearFilter, Vector2, Vector3, type PerspectiveCamera, type WebGLRenderer } from "three";
import type { GameState } from "../contract.ts";

/** Seconds of the whole way. */
export const LONG = 1.6;

/** A copy of what was just drawn on the screen. */
export function createStill(renderer: WebGLRenderer): { view: FramebufferTexture; dispose(): void } {
  const size = renderer.getDrawingBufferSize(new Vector2()), view = new FramebufferTexture(size.x, size.y); view.minFilter = view.magFilter = LinearFilter;
  renderer.setRenderTarget(null); renderer.copyFramebufferToTexture(view); return { view, dispose() { view.dispose(); } };
}

const from = new Vector3(), ahead = new Vector3();
/** The state with the heroes on their way from the camera to their places. k: 0 to 1. Below 0 they are not there yet. */
export function arrive(state: GameState, camera: PerspectiveCamera, k: number): GameState {
  camera.getWorldDirection(ahead); let n = 0;
  return {
    ...state, units: state.units.map((u) => {
      if (u.side !== "hero") return u; const late = Math.min(n, 4) * 0.09, side = (n % 2 ? 1 : -1) * (0.9 + 0.3 * n); n++;
      const q = Math.max(0, Math.min(1, (k - late) / (1 - late))), go = 1 - (1 - q) ** 2.4; from.copy(camera.position).addScaledVector(ahead, k <= late ? -4 : -0.3); from.x -= ahead.z * side; from.z += ahead.x * side; from.y -= 1.2;
      return { ...u, act: q < 1 ? "move" : u.act, vel: q < 1 ? [ahead.x * 7 * (1 - q), 0, ahead.z * 7 * (1 - q)] : u.vel, pos: [from.x + (u.pos[0] - from.x) * go, from.y + (u.pos[1] - from.y) * go + Math.sin(go * Math.PI) * 0.9, from.z + (u.pos[2] - from.z) * go] };
    }),
  };
}
