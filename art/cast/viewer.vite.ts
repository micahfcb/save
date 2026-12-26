// The cast's own test server: `PICTURES=<folder> npx vite --config art/cast/viewer.vite.ts --host 127.0.0.1 --port 5303 --strictPort`.
// Open /src/scene/cast/dev/index.html, or /src/scene/dev/world.html for the real light. The page sends pictures: test sheets go to PICTURES, portraits to public/pictures/cast.
import { mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { mergeConfig, type Plugin } from "vite";
import base from "../../vite.config.ts";

const root = join(import.meta.dirname, "../.."), folders: Record<string, string | undefined> = { sheet: process.env.PICTURES, portrait: join(root, "public/pictures/cast"), ui: join(root, "public/pictures/ui") };
const savePictures = (): Plugin => ({
  name: "save-pictures",
  configureServer(server) {
    server.middlewares.use((req, _res, next) => { if (req.headers.accept?.includes("text/html")) server.moduleGraph.invalidateAll(); next(); });
    server.middlewares.use("/__save/", (req, res) => {
      const m = /^\/(?:(sheet|portrait|ui)\/)?([a-z0-9-]+\.(?:jpg|webp|json))$/.exec(req.url ?? ""), folder = m && folders[m[1] ?? "sheet"], parts: Buffer[] = [];
      if (!folder || req.method !== "POST") { res.statusCode = 400; res.end("Start the server with PICTURES=<folder>."); return; }
      req.on("data", (d: Buffer) => parts.push(d));
      req.on("end", () => { mkdirSync(folder, { recursive: true }); writeFileSync(join(folder, m[2]), Buffer.concat(parts)); res.end("saved"); });
    });
  },
});
export default mergeConfig(base, { root, cacheDir: join(tmpdir(), "save-cast-vite"), server: { hmr: false }, plugins: [savePictures()] });
