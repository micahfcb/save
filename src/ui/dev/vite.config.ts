// A dev server with its own cache, so that it can run beside another one, and without reloads while files change.
//   npx vite --config src/ui/dev/vite.config.ts --host 127.0.0.1 --port 5304 --strictPort
import { tmpdir } from "node:os";
import { join } from "node:path";
import { mergeConfig } from "vite";
import base from "../../../vite.config.ts";

export default mergeConfig(base, { root: join(import.meta.dirname, "../../.."), cacheDir: join(tmpdir(), "save-interface-vite"), server: { hmr: false } });
