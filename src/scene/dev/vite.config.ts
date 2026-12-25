// The test page's own dev server: `PICTURES=<folder> npx vite --config src/scene/dev/vite.config.ts --host 127.0.0.1 --port 5302 --strictPort`.
// `LAB=<folder>` lets a page also load code from there: import("/@fs/<folder>/...").
// It has a separate cache, so that several servers can run side by side, and it writes the pictures that the page sends into the folder.
import { mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { mergeConfig, type Plugin } from "vite";
import base from "../../../vite.config.ts";

const folder = process.env.PICTURES;
const savePictures = (): Plugin => ({
  name: "save-pictures",
  configureServer(server) {
    server.middlewares.use((req, _res, next) => { if (req.headers.accept?.includes("text/html")) server.moduleGraph.invalidateAll(); next(); });
    server.middlewares.use("/__save/", (req, res) => {
      const name = /^\/([a-z0-9-]+\.(?:jpg|png|webp|json))$/.exec(req.url ?? "")?.[1], parts: Buffer[] = [];
      if (!folder || !name || req.method !== "POST") { res.statusCode = 400; res.end("Start the server with PICTURES=<folder>."); return; }
      req.on("data", (d: Buffer) => parts.push(d));
      req.on("end", () => { mkdirSync(folder, { recursive: true }); writeFileSync(join(folder, name), Buffer.concat(parts)); res.end("saved"); });
    });
  },
});
export default mergeConfig(base, { root: join(import.meta.dirname, "../../.."), cacheDir: join(tmpdir(), "save-world-vite"), server: { hmr: false, fs: { allow: [join(import.meta.dirname, "../../.."), ...(process.env.LAB ? [process.env.LAB] : [])] } }, plugins: [savePictures()] });
