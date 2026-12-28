/**
 * The photos in the frames. Only those near the camera are here, so a hundred levels cost no more than ten: first a tiny file for each (small-<world>.webp),
 * then the whole photo, which stays packed in memory, so that turning a page does not wait for the server. The three in the middle are unpacked in full size.
 */
import { LinearFilter, LinearMipmapLinearFilter, Texture } from "three";
import { asset, get } from "../../asset.ts";
import type { Tier } from "../../contract.ts";

/** So many photos are in full size: the one in the middle and its two neighbors. */
const NEAR = 3, /** A frame is at most 470 pixels wide on low and 620 on mid. */ FULL = { low: [640, 400], mid: [640, 400], high: [960, 600] } as const, SMALL = [192, 120] as const;
type Size = readonly [number, number];
/** `file` is null when the photo cannot be shown in full size: it is lost, or this browser cannot unpack it. Undefined: it was not asked for yet. */
type Photo = { file: Blob | null | undefined; small: Texture };
/** A place for one photo in full size. It is used again and again, so nothing new is allocated while pages turn. */
type Place = { name: string | null; texture: Texture };

/** Unpacks a photo beside the main thread. Not every browser can change the size meanwhile: some ignore the wish, and some refuse it with an error. */
async function unpack(file: Blob, [w, h]: Size): Promise<ImageBitmap | HTMLCanvasElement> {
  const whole = { premultiplyAlpha: "none", colorSpaceConversion: "none" } as const;
  const image = await createImageBitmap(file, { ...whole, resizeWidth: w, resizeHeight: h, resizeQuality: "high" }).catch(() => createImageBitmap(file, whole)).catch(() => createImageBitmap(file));
  if (image.width === w && image.height === h) return image;
  const c = canvas(w, h), g = c.getContext("2d")!; g.imageSmoothingQuality = "high"; g.drawImage(image, 0, 0, w, h); image.close(); return c;
}
const canvas = (w: number, h: number) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
/** Hangs in the frame of a photo that is lost: bare linen. */
function linen([w, h]: Size): HTMLCanvasElement { const c = canvas(w, h), g = c.getContext("2d")!; g.fillStyle = "#cdbf9f"; g.fillRect(0, 0, w, h); return c; }
const free = (t: Texture) => { if (t.image instanceof ImageBitmap) t.image.close(); };

export type Photos = {
  /** Brings a photo. It hangs there in small at once. `full`: in full size too, before the promise ends. It never fails: bare linen hangs in place of a lost photo, because the game does not need it. */
  load(name: string, full?: boolean): Promise<void>;
  /** Downloads the whole photo of one that hangs there in small. */
  whole(name: string): Promise<void>;
  /** All others go. */
  only(names: string[]): void;
  /** Call it in each frame with the photos that should be in full size, the most important first. It changes at most one of them. */
  near(names: string[]): void;
  /** Only the pictures of this room, all in full size before the camera starts to move. */
  party(names: string[]): Promise<void>;
  /** Afterwards: only as many as before. */
  few(): void;
  bytes: number;
  dispose(): void;
};

/** `show` hangs a picture into the frames of this photo, or takes it away. `count`: at most so many are here at once. `upload` brings it to the graphics card now. */
export function createPhotos(tier: Tier, count: number, show: (name: string, t: Texture | null) => void, upload: (t: Texture) => void): Photos {
  const full = FULL[tier], photos = new Map<string, Photo>(), places: Place[] = Array.from({ length: NEAR }, () => ({ name: null, texture: texture(true) }));
  let busy = false, gone = false, ready: { name: string; image: TexImageSource } | null = null;
  let party: Set<string> | null = null;
  function texture(mips: boolean): Texture {
    const t = new Texture(); t.flipY = false; t.magFilter = LinearFilter; t.minFilter = mips ? LinearMipmapLinearFilter : LinearFilter; t.generateMipmaps = mips; if (mips) t.anisotropy = tier === "high" ? 8 : tier === "mid" ? 4 : 2; return t;
  }
  const fill = (t: Texture, image: TexImageSource) => { free(t); t.image = image; t.needsUpdate = true; upload(t); };
  /** Puts a photo in full size where none of the wanted ones is. The one that was there goes on in small. */
  function put(name: string, image: TexImageSource, wanted: string[]): void {
    const place = places.find((p) => !p.name) ?? places.find((p) => !wanted.includes(p.name!)) ?? places[NEAR - 1];
    if (place.name) show(place.name, photos.get(place.name)!.small); fill(place.texture, image); place.name = name; show(name, place.texture);
  }
  const whole = async (name: string) => (await get(asset(`models/world/view-${name}.webp`))).blob();
  const self: Photos = {
    get bytes() { return places.length * full[0] * full[1] * 4 * 4 / 3 + count * SMALL[0] * SMALL[1] * 4; },
    async load(name, now = false) {
      if (photos.has(name)) return;
      let file: Blob | null | undefined, little: ImageBitmap | HTMLCanvasElement, image: ImageBitmap | HTMLCanvasElement | null = null;
      try { if (now) little = await unpack(file = await whole(name), SMALL); else little = await unpack(await (await get(asset(`models/world/small-${name}.webp`))).blob(), SMALL); }
      catch (e) { try { little = await unpack(file ??= await whole(name), SMALL); } catch { console.warn("A photo is lost", name, e); file = null; little = linen(SMALL); } }
      if (file && now) image = await unpack(file, full).catch((e) => { console.warn("A photo stays small", name, e); file = null; return null; });
      if (gone || photos.has(name) || (party && !party.has(name))) {
        if (little instanceof ImageBitmap) little.close(); if (image instanceof ImageBitmap) image.close(); return;
      }
      const small = texture(false); photos.set(name, { file, small }); fill(small, little); if (image) put(name, image, [name]); else show(name, small);
    },
    async whole(name) {
      const photo = photos.get(name); if (!photo || photo.file !== undefined) return;
      const file = await whole(name).catch((e) => { console.warn("A photo stays small", name, e); return null; }); if (photos.get(name) === photo) photo.file = file;
    },
    only(names) {
      for (const [name, photo] of photos) { if (names.includes(name)) continue; show(name, null); photos.delete(name); free(photo.small); photo.small.dispose(); for (const p of places) if (p.name === name) p.name = null; }
    },
    near(names) {
      if (party) return;
      const wanted = names.slice(0, NEAR);
      if (ready) { const { name, image } = ready; ready = null; if (wanted.includes(name)) { put(name, image, wanted); return; } if (image instanceof ImageBitmap) image.close(); }
      if (busy) return; const name = wanted.find((n) => photos.get(n)?.file && !places.some((p) => p.name === n)); if (!name) return;
      busy = true; const photo = photos.get(name)!;
      unpack(photo.file!, full).then((image) => { busy = false; if (gone || party || photos.get(name) !== photo) { if (image instanceof ImageBitmap) image.close(); } else ready = { name, image }; }, (e) => { busy = false; /* Not tried again in every frame. */ photo.file = null; console.warn("A photo stays small", name, e); });
    },
    async party(names) {
      // A late gallery request must not add a full-size texture to the party.
      party = new Set(names); self.only(names);
      if (ready?.image instanceof ImageBitmap) ready.image.close(); ready = null;
      await Promise.all(names.map(async (name) => { await self.load(name); if (!gone) await self.whole(name); }));
      for (const name of names) {
        if (gone) return;
        const photo = photos.get(name);
        if (!photo?.file || places.some((p) => p.name === name)) continue; const image = await unpack(photo.file, full).catch(() => null); if (gone) { if (image instanceof ImageBitmap) image.close(); return; }
        if (!image) continue; if (!places.some((p) => !p.name)) places.push({ name: null, texture: texture(true) }); put(name, image, []);
      }
    },
    few() { party = null; for (const p of places.splice(NEAR)) { if (p.name) show(p.name, photos.get(p.name)!.small); free(p.texture); p.texture.dispose(); } },
    dispose() { gone = true; for (const t of [...[...photos.values()].map((p) => p.small), ...places.map((p) => p.texture)]) { free(t); t.dispose(); } if (ready?.image instanceof ImageBitmap) ready.image.close(); },
  };
  return self;
}
