// The server of these test pages: `PICTURES=<folder> npx vite --config src/scene/heroes/dev-stars/vite.config.ts --host 127.0.0.1 --port 5307 --strictPort`. Its own cache lets it run beside the others.
import { tmpdir } from "node:os";
import { join } from "node:path";
import { mergeConfig } from "vite";
import base from "../../../../art/cast/viewer.vite.ts";

export default mergeConfig(base, { cacheDir: join(tmpdir(), "save-stars-vite") });
