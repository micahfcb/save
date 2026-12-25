/**
 * The photos in the frames. All of them hang there in small, and only those near the camera in full size, so that a new level costs
 * almost no memory. The files stay packed in memory: turning a page never waits for the server.
 */
import { LinearFilter, LinearMipmapLinearFilter, Texture } from "three";
import { asset, get } from "../../asset.ts";
import type { Tier } from "../../contract.ts";

/** So many photos are in full size: the one in the middle and its two neighbors. */
const NEAR = 3, /** A frame is at most 470 pixels wide on low and 620 on mid. */ FULL = { low: [640, 400], mid: [640, 400], high: [960, 600] } as const, SMALL = [192, 120] as const;
type Size = readonly [number, number];
type Photo = { file: Blob; small: Texture };
/** A place for one photo in full size. It is used again and again, so nothing new is allocated while pages turn. */
type Place = { name: string | null; texture: Texture };

/** Unpacks a photo beside the main thread. */
async function unpack(file: Blob, [w, h]: Size): Promise<ImageBitmap | HTMLCanvasElement> {
  const image = await createImageBitmap(file, { resizeWidth: w, resizeHeight: h, resizeQuality: "high", premultiplyAlpha: "none", colorSpaceConversion: "none" });
  if (image.width === w) return image;
  // This browser cannot change the size while it unpacks.
  const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d")!; g.imageSmoothingQuality = "high"; g.drawImage(image, 0, 0, w, h); image.close(); return c;
}
const free = (t: Texture) => { if (t.image instanceof ImageBitmap) t.image.close(); };

export type Photos = {
  /** Brings a photo. It hangs there in small at once. `full`: in full size too, before the promise ends. */
  load(name: string, full?: boolean): Promise<void>;
  /** Call it in each frame with the photos that should be in full size, the most important first. It changes at most one of them. */
  near(names: string[]): void;
  bytes: number;
  dispose(): void;
};

/** `show` hangs a picture into the frames of this photo. `upload` brings it to the graphics card now. */
export function createPhotos(tier: Tier, count: number, show: (name: string, t: Texture) => void, upload: (t: Texture) => void): Photos {
  const full = FULL[tier], photos = new Map<string, Photo>(), places: Place[] = Array.from({ length: NEAR }, () => ({ name: null, texture: texture(true) }));
  let busy = false, gone = false, ready: { name: string; image: TexImageSource } | null = null;
  function texture(mips: boolean): Texture {
    const t = new Texture(); t.flipY = false; t.magFilter = LinearFilter; t.minFilter = mips ? LinearMipmapLinearFilter : LinearFilter; t.generateMipmaps = mips; if (mips) t.anisotropy = tier === "high" ? 8 : tier === "mid" ? 4 : 2; return t;
  }
  const fill = (t: Texture, image: TexImageSource) => { free(t); t.image = image; t.needsUpdate = true; upload(t); };
  /** Puts a photo in full size where none of the wanted ones is. The one that was there goes on in small. */
  function put(name: string, image: TexImageSource, wanted: string[]): void {
    const place = places.find((p) => !p.name) ?? places.find((p) => !wanted.includes(p.name!)) ?? places[NEAR - 1];
    if (place.name) show(place.name, photos.get(place.name)!.small); fill(place.texture, image); place.name = name; show(name, place.texture);
  }
  return {
    bytes: NEAR * full[0] * full[1] * 4 * 4 / 3 + count * SMALL[0] * SMALL[1] * 4,
    async load(name, now = false) {
      if (photos.has(name)) return;
      const file = await (await get(asset(`models/world/view-${name}.webp`))).blob(), [little, image] = await Promise.all([unpack(file, SMALL), now ? unpack(file, full) : null]); if (gone) return;
      const small = texture(false); photos.set(name, { file, small }); fill(small, little); if (image) put(name, image, [name]); else show(name, small);
    },
    near(names) {
      const wanted = names.slice(0, NEAR);
      if (ready) { const { name, image } = ready; ready = null; if (wanted.includes(name)) { put(name, image, wanted); return; } if (image instanceof ImageBitmap) image.close(); }
      if (busy) return; const name = wanted.find((n) => photos.has(n) && !places.some((p) => p.name === n)); if (!name) return;
      busy = true;
      unpack(photos.get(name)!.file, full).then((image) => { busy = false; if (gone) { if (image instanceof ImageBitmap) image.close(); } else ready = { name, image }; }, /* `busy` stays on, so that it is not tried in every frame. */ (e) => console.warn("The photos stay small", e));
    },
    dispose() { gone = true; for (const t of [...[...photos.values()].map((p) => p.small), ...places.map((p) => p.texture)]) { free(t); t.dispose(); } if (ready?.image instanceof ImageBitmap) ready.image.close(); },
  };
}
