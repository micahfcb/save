/** What one world of the museum delivers to the scene. The README in src/scene tells how to add one. */
import type { Object3D, Vector3, WebGLRenderer } from "three";
import type { GameEvent, GameState, LevelSetup, Tier, WorldSpec } from "../../contract.ts";

export type WorldSetting = {
  renderer: WebGLRenderer; tier: Tier; spec: WorldSpec; setup: LevelSetup;
  /** Call it between two pieces of work of at most about 10 ms, with how much of the whole is done, 0 to 1. */
  rest(done: number): Promise<void>;
};
export type WorldPicture = {
  root: Object3D;
  /** Writes the key, the fill, the haze and the grade of this world into `look`. Called when the world comes into view. */
  light(): void;
  /** How far the heroes have come in, for a world that builds itself up before their eyes. 0: the still on the canvas. 1: the jump is over. It runs before `frame`. */
  arrive?(k: number): void;
  /** `eye`: where the camera stands in this frame. */
  frame(dt: number, state: GameState, events: GameEvent[], alpha: number, time: number, eye: Vector3): void;
  /** Houses and trees vanish by themselves when they come close to the camera, so it need not climb over them. */
  opens?: boolean;
  /** The jail vanishes too when the camera would stand in it. Without this the camera climbs there. */
  jailOpens?: boolean;
  /** Every texture that is not reached through a material, and the bytes that the world holds on the graphics card. */
  bytes: number;
  /** Strength of the glow around bright things on the high tier. 0.12 when it is not given. Print does not glow. */
  glow?: number;
  /** Fewer or more decorations, without building anything new. */
  setTier(tier: Tier): void;
  dispose(): void;
};
export type WorldModule = { createWorld(setting: WorldSetting): Promise<WorldPicture> };
