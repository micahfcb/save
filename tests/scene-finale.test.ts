import assert from "node:assert/strict";
import { test } from "node:test";
import { Texture, type ShaderMaterial } from "three";
import { createServer } from "vite";
import type { BossId, WorldId } from "../src/contract.ts";
import { fresh, keyOf, type Progress } from "../src/game/progress.ts";
import { lastParty, partied, ROOMS, TEN } from "../src/game/rooms.ts";
import { createCanvas } from "../src/scene/museum/canvas.ts";
import { placesFor } from "../src/scene/museum/ending-places.ts";
import { ENDING, landAt, leapAt } from "../src/scene/museum/ending-times.ts";
import { pins } from "../src/scene/museum/finale.ts";
import { LEVELS, WORLDS, type Level } from "../src/worlds/index.ts";

const levels: Level[] = Array.from({ length: 100 }, (_, i) => LEVELS[i] ?? { world: `world${i}` as WorldId, round: 1 });
const rooms = Array.from({ length: ROOMS }, (_, i) => i);

test("the full team appears once, at the last party, whichever room finishes last", () => {
  for (const room of rooms) {
    const p: Progress = { ...fresh(), levels: Object.fromEntries(levels.map((l) => [keyOf(l), [true, false, false]])), parties: rooms.filter((n) => room !== n) };
    assert.ok(lastParty(p, room, levels));
    assert.ok(!lastParty(p, room, levels.slice(0, 90)));
    assert.ok(!lastParty({ ...p, parties: p.parties!.slice(1) }, room, levels));
    assert.ok(!lastParty(partied(p, room), room, levels));
    delete p.levels[keyOf(levels[room * TEN])];
    assert.ok(!lastParty(p, room, levels));
  }
});

test("ten heroes pose in the center and the other ninety have separate pins", () => {
  assert.ok(landAt(TEN - 1) < ENDING.flash && leapAt(TEN - 1) + ENDING.air < ENDING.flash);
  for (const room of rooms) {
    const here = Array.from({ length: TEN }, (_, i) => room * TEN + i);
    const heroes = here.map((i) => WORLDS[levels[i].world]?.boss ?? `hero${i}` as BossId);
    for (const places of Object.values(placesFor(heroes))) {
      assert.equal(new Set(heroes.map((id) => places.heroes[id]!.join())).size, TEN);
      assert.ok([...places.children, ...places.pals].flat().every(Number.isFinite));
    }
    const border = pins(room);
    assert.deepEqual([...here, ...border.map((p) => p.level)].sort((a, b) => a - b), levels.map((_, i) => i));
    for (const [i, { x, y }] of border.entries()) {
      assert.ok(x - 23 >= 0 && x + 23 <= 960 && y - 23 >= 0 && y + 23 <= 600);
      assert.ok(x + 23 <= 168 || x - 23 >= 792 || y + 23 <= 105 || y - 23 >= 495);
      for (const other of border.slice(i + 1)) assert.ok(Math.hypot(x - other.x, y - other.y) >= 46);
    }
  }
});

test("warming up the party never uploads a discarded gallery image", () => {
  const blank = new Texture(), photo = new Texture(), still = new Texture(), canvas = createCanvas(blank);
  const u = (canvas.mesh.material as ShaderMaterial).uniforms;
  canvas.photo(photo); canvas.photo(null); canvas.near(true);
  assert.equal(canvas.mesh.visible, false);
  assert.equal(u.uPhoto.value, blank); assert.equal(u.uStill.value, blank);
  canvas.photo(photo); canvas.still(still, 3, 2); canvas.photo(null);
  assert.equal(u.uPhoto.value, blank); assert.equal(u.uStill.value, still);
  canvas.still(null, 3, 2); assert.equal(u.uStill.value, blank);
  canvas.dispose();
});

test("late gallery images cannot grow the party beyond ten full-size photos", async (t) => {
  // Let Vite supply the asset base URL. All file reads and image decodes below are doubles.
  const vite = await createServer({ configFile: false, server: { middlewareMode: true, ws: false, watch: null }, optimizeDeps: { noDiscovery: true, include: [] } });
  t.after(() => vite.close());
  const { createPhotos } = await vite.ssrLoadModule("/src/scene/museum/photos.ts") as typeof import("../src/scene/museum/photos.ts");
  const page = globalThis as unknown as Record<string, unknown>, own = { fetch: page.fetch, ImageBitmap: page.ImageBitmap, createImageBitmap: page.createImageBitmap };
  t.after(() => { Object.assign(page, own); });
  let live = 0, high = 0;
  class Bitmap {
    width: number; height: number;
    constructor(size: ImageBitmapOptions) { this.width = size.resizeWidth!; this.height = size.resizeHeight!; live++; if (this.width === 960) high++; }
    close() { live--; if (this.width === 960) high--; }
  }
  let release!: () => void;
  const late = new Promise<void>((done) => { release = done; });
  page.ImageBitmap = Bitmap;
  page.createImageBitmap = async (_file: Blob, size: ImageBitmapOptions) => new Bitmap(size);
  page.fetch = async (url: string) => { if (url.includes("late")) await late; return new Response("photo"); };
  const shown = new Set<string>();
  const photos = createPhotos("high", 13, (name, texture) => { if (texture) shown.add(name); else shown.delete(name); }, () => {});
  const before = photos.bytes, old = photos.load("late");
  for (const room of rooms) {
    const names = levels.slice(room * TEN, room * TEN + TEN).map((l) => l.world);
    await photos.party(names);
    release(); await old;
    assert.deepEqual(shown, new Set(names));
    assert.equal(high, TEN);
    assert.equal(photos.bytes - before, 7 * 960 * 600 * 4 * 4 / 3);
    photos.few(); assert.equal(high, 3); assert.equal(photos.bytes, before);
  }
  photos.dispose(); assert.equal(live, 0);
});
