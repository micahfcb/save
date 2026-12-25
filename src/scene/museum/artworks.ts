/**
 * What hangs around the picture of each world. A world without an entry hangs in the gilded clay frame.
 * An entry needs `public/models/world/art-<world>.bin` with one shape "frame": its opening is 3.2 x 2.0, the middle 2.15 above the
 * floor, and the picture 0.2 before the wall. See art/world/artcomic.py.
 */
import { BufferAttribute, BufferGeometry, type ShaderMaterial } from "three";
import type { WorldId } from "../../contract.ts";
import type { Level } from "../../worlds/index.ts";
import { clay } from "../cast/clay.ts";
import { loadShapes } from "../home/models.ts";

export type Artwork = {
  /** 1: the picture is an open book, with a fold in its middle and no varnish. */
  book: number;
};
const OWN: Partial<Record<WorldId, Artwork>> = { comic: { book: 1 }, popup: { book: 0 }, tin: { book: 0 }, felt: { book: 0 }, mosaic: { book: 0 } };

export const artworkOf = (world: WorldId): Artwork => OWN[world] ?? { book: 0 };
export const hasFrame = (world: WorldId): boolean => !!OWN[world];
/** Rounds with a photo of their own, so that no picture hangs there twice. */
const AGAIN = new Set(["painting-2", "painting-3", "comic-2", "comic-3", "popup-2", "popup-3", "felt-2", "felt-3"]);
/** The photo of a level: `public/models/world/view-<name>.webp`. */
export const viewOf = (l: Level): string => (AGAIN.has(`${l.world}-${l.round}`) ? `${l.world}-${l.round}` : l.world);
/** The own frame of a world. The caller disposes it. */
export const loadFrame = async (world: WorldId): Promise<BufferGeometry> => (await loadShapes(`art-${world}`)).geometry("frame");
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
