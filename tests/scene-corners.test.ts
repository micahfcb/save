/**
 * No figure has a corner that is not a number. One of them is enough: three.js writes an error in every level with him in it, and the light on him can go black.
 * All bosses and heroes are built here as in the game, coarse and fine, by the modules of Vite: node alone cannot read the files with models.
 */
import assert from "node:assert/strict";
import { existsSync, globSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { after, before, test } from "node:test";
import type { Mesh, Object3D } from "three";
import { createServer, type ViteDevServer } from "vite";
import type { BossId, LevelSetup, ScenePart, Tier } from "../src/contract.ts";
import { WORLDS } from "../src/worlds/index.ts";

const ROOT = join(import.meta.dirname, ".."), TIERS: Tier[] = ["low", "high"], page = globalThis as unknown as Record<string, unknown>, own = { Path2D: page.Path2D, fetch: page.fetch, document: page.document, createImageBitmap: page.createImageBitmap };
let vite: ViteDevServer;
before(async () => {
  vite = await createServer({ root: ROOT, configFile: false, logLevel: "error", appType: "custom", server: { middlewareMode: true, ws: false, watch: null }, optimizeDeps: { noDiscovery: true, include: [] } });
  // Vite reads the files, and the tool that keeps passes does not see them all. A look outside of the project tells it to run this every time.
  existsSync(tmpdir());
  // The first figures come as files. Their pictures and canvases are empty here: only the shapes count.
  // One figure is cut out along a picture that it draws first: it gets a round spot.
  const spot = (_x: number, _y: number, w: number, h: number) => { const data = new Uint8ClampedArray(w * h * 4); for (let i = 0; i < w * h; i++) if (Math.hypot((i % w) / w - 0.5, Math.floor(i / w) / h - 0.5) < 0.35) data.fill(255, i * 4, i * 4 + 4); return { width: w, height: h, data }; };
  const pen: unknown = new Proxy(() => pen, { get: (_, key) => (key === Symbol.toPrimitive ? () => 0 : key === "getImageData" ? spot : pen), apply: () => pen, set: () => true });
  page.createImageBitmap = async () => ({ width: 1, height: 1, close() {} });
  page.Path2D ??= class {}; // Only the browser renders the porcelain patterns.
  page.document = { createElement: () => ({ width: 1, height: 1, style: {}, getContext: () => pen }), createElementNS: () => ({ style: {} }) };
  page.fetch = (async (at: string | URL | Request) => { const path = join(ROOT, "public", decodeURIComponent(new URL(at instanceof Request ? at.url : at, "http://here/").pathname)); return existsSync(path) ? new Response(readFileSync(path)) : new Response(null, { status: 404 }); });
});
after(async () => { Object.assign(globalThis, own); await vite.close(); });

/** Names of the meshes and of their lists with broken numbers in them. */
function broken(root: Object3D): string[] {
  const out: string[] = []; let meshes = 0;
  root.traverse((o) => { const g = (o as Mesh).geometry; if (!g) return; meshes++; for (const [name, list] of Object.entries(g.attributes)) { let many = 0; for (const v of list.array) if (!Number.isFinite(v)) many++; if (many) out.push(`${o.name} ${name}: ${many}`); } });
  assert.ok(meshes, "nothing was built"); return out;
}
const names = (folder: string) => globSync(`${folder}/*.ts`, { cwd: join(ROOT, "src/scene") }).map((f) => basename(f, ".ts")).sort();
for (const w of Object.values(WORLDS)) test(`boss ${w.boss}: every corner is a number`, async () => {
  const id = w.boss as BossId, file = await vite.ssrLoadModule(`/src/scene/bosses/${id}.ts`);
  for (const tier of TIERS) { const part = file[`create${id[0].toUpperCase()}${id.slice(1)}`]() as ScenePart; await part.prepare({ world: w.id, round: 1, seed: 1, pals: 3, losses: 0, help: 0 } as LevelSetup, w, tier); assert.deepEqual(broken(part.root as Object3D), [], tier); }
});
for (const id of names("heroes").filter((n) => n in Object.fromEntries(Object.values(WORLDS).map((w) => [w.boss, 1])))) test(`hero ${id}: every corner is a number`, async () => {
  const { hero } = await vite.ssrLoadModule(`/src/scene/heroes/${id}.ts`);
  for (const tier of TIERS) { const { part } = await hero.load(tier); if (!part) continue; await part.prepare(tier); assert.deepEqual(broken(part.root), [], tier); }
});
