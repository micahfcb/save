/** What a file of one boss hero gives to the cast. How to write one: README.md here. */
import type { Object3D, ShaderMaterial, Texture } from "three";
import type { BossId, GameState, PowerShot, Tier, Unit } from "../../contract.ts";
import type { BodyInfo, Face } from "../cast/looks.ts";
import type { Bone, Model } from "../cast/pack.ts";
import type { Skeleton } from "../cast/skeleton.ts";

/** The hero as he stands in this frame. The same object is filled anew each time. */
export type Moment = {
  unit: Unit; act: string;
  /** Seconds in the act, and 0 to 1 of it (0 when it is open-ended). */
  t: number; k: number;
  /** Number of the pose of a twelfth of a second. `fresh`: it has just changed. */
  tick: number; fresh: boolean;
  /** Figure to world: three rows of four. Squash, flight, hands and slam are in it. */
  place: Float32Array;
  /** Rest pose to pose for one bone, in the space of the figure: three rows of four. */
  bone(name: string): Float32Array;
  carries: boolean; masked: boolean; cracked: boolean; carried: boolean;
  /** Metres a second: over the ground, and as he sees it, forward and to his left. */
  speed: number; ahead: number; aside: number;
  /** His first power that is in the world now. */
  shot: PowerShot | null;
  time: number;
  /** Middle between his palms in the space of the figure. A `pose` may move it: a crook is held there. */
  hand: [number, number, number];
  /** A place in the world: whom he carries hangs there and not over his head, such as in a mouth. It is asked in every frame. null: over his head. `pose` or the part sets it. */
  grip: (() => readonly [number, number, number] | null) | null;
};

/** His own drawing beside the shared one: an effect of his power, or his whole body. */
export type HeroPart = {
  root: Object3D;
  /** It must show something tiny once, so that everything is compiled and sent to the graphics card before play. */
  prepare(tier: Tier): Promise<void>;
  /** m: null while he is not in the picture. shots: his own powers. */
  frame(m: Moment | null, shots: readonly PowerShot[], state: GameState, dt: number, time: number): void;
  clear(): void;
};

export type HeroLook = {
  /** A clay model, or only the bones when `part` draws the whole body. */
  model: Model | { bones: Bone[] };
  /** Called in each level. Two materials: the first draws before the second, and `visible = false` leaves one out. */
  materials?(pose: Texture): ShaderMaterial[];
  part?: HeroPart;
  /** Changes the pose 12 times a second, before the bones are solved. */
  pose?(p: Float32Array, skeleton: Skeleton, m: Moment): void;
};

export type HeroFile = {
  id: BossId;
  /** `wide` in it is half the width of his shade on the ground. */
  body: BodyInfo;
  /** His 16 clays, and the ones that he gets when he is turned. */
  colors: Float32Array; turned: Float32Array;
  /** By act. The faces of the pals fill the gaps. */
  faces?: Partial<Record<string, Face>>;
  /** Only files. Nothing goes to the graphics card here. */
  load(tier: Tier): Promise<HeroLook>;
};
