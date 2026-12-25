/**
 * What the parts of the picture share. Cast, effects and bosses import from here and from no other file of the world.
 *
 * Light: `finish(new MeshLambertMaterial({ ... }), { rim: 1, gloss: .3 })` for models, `look` and `SHADE` for own shaders
 * (see shade.ts). All lamps, haze, grade and tone curve come with it. Never add a THREE light.
 *
 * Files: `loadPack("models/cast/hero")` for studio meshes, `loadPicture("models/cast/hero-color.webp", tier, true)`.
 *
 * Contact shade: the scene draws a soft shade under every unit, the ball, the bombs and the boss by itself, from the state.
 * Call `shadeUnder` in your frame only for more things, such as a dropped sack.
 *
 * Compile and upload: after `prepare` the scene makes everything below your `root` visible for one hidden frame, and so
 * compiles and uploads it. So everything you will ever draw must hang below `root` by then, also hidden things. After that,
 * create no material, texture or geometry.
 *
 * Never write `smoothstep(high, low, x)` with the larger edge first: GLSL leaves it undefined, and this Mac's chip returns 0.
 * Write `1. - smoothstep(low, high, x)`.
 *
 * Order of see-through things (renderOrder): 1 contact shade, 2 marks on the ground (patches, warnings, aim line),
 * 3 to 9 effects in the air, 10 signs over heads.
 */
import type { Tier, V3 } from "../contract.ts";

export { SHADE, SPOTS, TONE, finish, look, type Finish } from "./shade.ts";
export { loadPack, loadPicture, type BoneInfo, type Model, type Pack } from "./pack.ts";

/** How much a tier may show. `edge` is the longest side in pixels that it draws. */
export const TIERS: Record<Tier, { edge: number; ratio: number; /** Longest side of large pictures. */ picture: number; /** Decoration, particles, grass: share of the full amount. */ amount: number }> = {
  low: { edge: 1100, ratio: 1, picture: 1024, amount: 0.34 },
  mid: { edge: 1440, ratio: 1.5, picture: 2048, amount: 0.75 },
  high: { edge: 2560, ratio: 2, picture: 2048, amount: 1 },
};

/** The player asked his device for less motion: no push, no shake, no flight of the camera. */
export const calm = (): boolean => matchMedia("(prefers-reduced-motion: reduce)").matches;

type Shade = { x: number; z: number; r: number; high: number; power: number };
/** Shades that were asked for in this frame. The scene draws and empties them. */
export const shades = { list: Array.from({ length: 120 }, (): Shade => ({ x: 0, z: 0, r: 0, high: 0, power: 0 })), n: 0 };
/** A soft shade on the ground below a thing. `r`: half its width in metres. `pos[1]`: how high its lowest point is. */
export function shadeUnder(pos: V3, r: number, power = 1): void {
  if (shades.n >= shades.list.length) return;
  const s = shades.list[shades.n++]; s.x = pos[0]; s.z = pos[2]; s.high = Math.max(0, pos[1]); s.r = r; s.power = power;
}
