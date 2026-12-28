/**
 * A face with moods out of ten joints, for figures made with `jointed` (pieces.ts). Size, distance, colors and form are yours, so no two bosses look alike; the moods work for all.
 *   const face = createFace({ first: 7, at: [0, 1.8, 0.42], eye: 0.17, apart: 0.22, skin: "#8ac" });
 *   first: number of its first joint. at: the point between the eyes, in the metres of the figure as it stands there
 *   piecesOf([...body, ...face.pieces]);  jointed(7 + FACE, ...);
 *   face.frame(bones, bones[HEAD], "smug", tick, [lookX, lookY]);     bones[HEAD]: how the head has moved away from there
 */
import { CapsuleGeometry, Matrix4, SphereGeometry, TorusGeometry } from "three";
import { blink } from "./motion.ts";
import type { Piece } from "./pieces.ts";

export const FACE = 10;
/** lid: 0 open, 1 shut. slant: the lids, plus is angry. brow: metres up, tilt: plus is angry. pupil: size. smile: 1 up, -1 down, 0 no line. open: how far the mouth stands open, wide: its width. */
type Mood = { lid: number; slant: number; brow: number; tilt: number; pupil: number; smile: number; open: number; wide: number };
const MOODS = {
  glad: { lid: 0.1, slant: 0, brow: 0.3, tilt: -0.1, pupil: 1, smile: 1, open: 0.25, wide: 1 }, smug: { lid: 0.45, slant: 0.25, brow: 0.1, tilt: 0.25, pupil: 0.8, smile: 0.8, open: 0, wide: 0.8 }, angry: { lid: 0.3, slant: 0.5, brow: -0.2, tilt: 0.6, pupil: 0.7, smile: -0.7, open: 0.15, wide: 1.1 },
  scared: { lid: 0, slant: -0.2, brow: 0.6, tilt: -0.5, pupil: 0.5, smile: 0, open: 0.55, wide: 0.6 }, shout: { lid: 0.05, slant: 0.2, brow: 0.3, tilt: 0.3, pupil: 0.8, smile: 0, open: 1, wide: 1.1 }, sad: { lid: 0.35, slant: -0.45, brow: 0.2, tilt: -0.6, pupil: 1.15, smile: -0.8, open: 0, wide: 0.7 },
  dizzy: { lid: 0.2, slant: 0, brow: 0.4, tilt: -0.3, pupil: 0.55, smile: 0, open: 0.4, wide: 0.7 }, asleep: { lid: 1, slant: 0, brow: 0, tilt: 0, pupil: 1, smile: 0.3, open: 0.1, wide: 0.4 }, proud: { lid: 0.6, slant: 0, brow: 0.5, tilt: 0, pupil: 0.9, smile: 1, open: 0, wide: 1.1 },
} satisfies Record<string, Mood>;
export type MoodName = keyof typeof MOODS;
type Options = { first: number; at: readonly [number, number, number]; /** Radius of an eye, and half the distance between both. */ eye: number; apart: number; /** Higher than wide: above 1. */ long?: number; skin: string; white?: string; dark?: string; brow?: string; /** Its middle below the eyes, its width. */ mouth?: { down?: number; wide?: number; out?: number; color?: string }; fine?: boolean };
export function createFace(o: Options) {
  const { eye, apart, long = 1.15, first, at } = o, n = o.fine === false ? 10 : 18, dark = o.dark ?? "#1b1424", mouth = { down: eye * 2, wide: eye * 1.7, out: 0, color: "#5a1530", ...o.mouth }, ball = () => new SphereGeometry(1, n, Math.round(n * 0.7)), pieces: Piece[] = [];
  // The joints: 0 1 whites, 2 3 pupils, 4 5 lids, 6 7 brows, 8 the open mouth, 9 its line while it is shut.
  for (const s of [0, 1]) {
    pieces.push({ shape: ball(), size: [eye, eye * long, eye * 0.62], color: o.white ?? "#ffffff", bone: first + s, glow: 0.05 }, { shape: ball(), size: [eye * 0.46, eye * 0.52, eye * 0.2], color: dark, bone: first + 2 + s }, { shape: ball(), at: [eye * 0.14, eye * 0.2, eye * 0.17], size: eye * 0.13, color: "#ffffff", glow: 0.4, bone: first + 2 + s });
    pieces.push({ shape: new SphereGeometry(1, n, Math.round(n * 0.4), 0, Math.PI * 2, 0, Math.PI / 2), color: o.skin, bone: first + 4 + s }, { shape: new CapsuleGeometry(eye * 0.17, eye * 1.15, 3, 8), turn: [0, 0, Math.PI / 2], color: o.brow ?? dark, bone: first + 6 + s });
  }
  pieces.push({ shape: ball(), size: [mouth.wide, mouth.wide, mouth.wide * 0.22], color: mouth.color, bone: first + 8 });
  pieces.push({ shape: new TorusGeometry(1, 0.11, 6, n, Math.PI * 0.72), turn: [0, 0, Math.PI * 1.14], size: [mouth.wide, mouth.wide * 0.8, mouth.wide], color: mouth.color, bone: first + 9 });
  const now: Mood = { ...MOODS.glad }, m = new Matrix4(), q = new Matrix4(), put = (i: number, head: Matrix4, bones: Matrix4[], x: number, y: number, z: number) => bones[first + i].copy(head).multiply(m.makeTranslation(at[0] + x, at[1] + y, at[2] + z));
  return {
    pieces, now,
    /** Call it once for each new pose. `look`: where he looks, -1 to 1. `quick`: 1 at once. */
    frame(bones: Matrix4[], head: Matrix4, mood: MoodName, tick: number, look: readonly [number, number] = [0, 0], quick = 0.6) {
      const to = MOODS[mood], shut = mood === "asleep" ? 1 : blink(tick), spin = mood === "dizzy" ? tick * 0.9 : 0; for (const k of Object.keys(now) as (keyof Mood)[]) now[k] += (to[k] - now[k]) * quick;
      for (const s of [0, 1]) {
        const side = s ? -1 : 1, x = apart * side, lx = spin ? Math.cos(spin) * 0.4 : look[0] * 0.42, ly = spin ? Math.sin(spin) * 0.4 : look[1] * 0.42, lid = Math.max(now.lid, shut); put(s, head, bones, x, 0, 0);
        put(2 + s, head, bones, x + lx * eye, ly * eye * long, eye * 0.56 * Math.sqrt(Math.max(0, 1 - lx * lx - ly * ly))).multiply(q.makeScale(now.pupil, now.pupil, 1));
        // The lid is half a ball that turns over the eye from above. It turns before it is made as flat as the eye, so the eye never shows through.
        put(4 + s, head, bones, x, 0, 0).multiply(q.makeScale(eye * 1.07, eye * long * 1.07, eye * 0.68)).multiply(q.makeRotationZ(-now.slant * side)).multiply(q.makeRotationX(-0.95 + lid * 1.5));
        put(6 + s, head, bones, x, eye * (long + 0.32 + now.brow * 0.5), eye * 0.42).multiply(q.makeRotationZ(now.tilt * side));
      }
      const open = now.open, flat = Math.abs(now.smile) * Math.max(0, 1 - open * 1.6); put(8, head, bones, 0, -mouth.down, mouth.out).multiply(q.makeScale(Math.max(1e-3, now.wide * (0.55 + 0.45 * open)), Math.max(1e-3, open * 0.8), open > 0.03 ? 1 : 1e-3));
      put(9, head, bones, 0, -mouth.down + (now.smile > 0 ? mouth.wide * 0.55 : -mouth.wide * 0.75), mouth.out).multiply(q.makeRotationZ(now.smile > 0 ? 0 : Math.PI)).multiply(q.makeScale(now.wide, Math.max(1e-3, flat), flat > 0.05 ? 1 : 1e-3));
    },
  };
}
