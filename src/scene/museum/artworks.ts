/**
 * What hangs around the picture of each world. A world without an own frame hangs in the gilded clay frame.
 * An own frame is `public/models/world/art-<world>.bin` with one shape "frame" (see art/world/artcomic.py), or `frames/<world>.ts` with
 * `export function frame(): BufferGeometry`. Its opening is 3.2 x 2.0, the middle 2.15 above the floor, and the picture 0.2 before the wall.
 * A frame in code has the attributes position, normal, uv, color and aGlow, and an index: `frameOf` in `frames/kit.ts` makes them from boxes and tubes.
 */
import { BufferAttribute, BufferGeometry, type ShaderMaterial } from "three";
import type { WorldId } from "../../contract.ts";
import { clay } from "../cast/clay.ts";
import { loadShapes } from "../home/models.ts";
import { BIN_FRAMES } from "./all.ts";

export type Artwork = {
  /** 1: the picture is an open book, with a fold in its middle and no varnish. */
  book: number;
};
const BOOKS: WorldId[] = ["comic"];
/** Frames in code come with the museum, one small file each. */
const CODED = import.meta.glob<{ frame(): BufferGeometry }>("./frames/*.ts"), coded = (world: WorldId) => CODED[`./frames/${world}.ts`];

export const artworkOf = (world: WorldId): Artwork => ({ book: BOOKS.includes(world) ? 1 : 0 });
export const hasFrame = (world: WorldId): boolean => BIN_FRAMES.includes(world) || !!coded(world);
/** The own frame of a world. The caller disposes it. */
export const loadFrame = async (world: WorldId): Promise<BufferGeometry> => (coded(world) ? (await coded(world)()).frame() : (await loadShapes(`art-${world}`)).geometry("frame"));
/** Hangs there until the frame comes: one triangle without size, with the same attributes. */
export function emptyFrame(): BufferGeometry {
  const g = new BufferGeometry(); for (const [name, size] of [["position", 3], ["normal", 3], ["uv", 2], ["color", 3], ["aGlow", 1]] as const) g.setAttribute(name, new BufferAttribute(new Float32Array(3 * size), size));
  g.setIndex(new BufferAttribute(new Uint16Array([0, 1, 2]), 1)); return g;
}
/** Lacquer, paper and brass in the light of the lamps. `end`: the light per pixel of the museum. */
export function lacquer(end: string): ShaderMaterial {
  const m = clay({ vertexColors: true, grain: "box", grainScale: 0.6, grainDepth: 0.12, gloss: 0.7, rim: 0.2, side: 2, fragmentEnd: end });
  m.vertexColors = true; return m;
}
