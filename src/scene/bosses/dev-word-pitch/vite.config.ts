// Test server of the Word and the Pitch: `PICTURES=<folder> npx vite --config src/scene/bosses/dev-word-pitch/vite.config.ts --host 127.0.0.1 --port 5307 --strictPort`.
import { tmpdir } from "node:os";
import { join } from "node:path";
import { mergeConfig } from "vite";
import cast from "../../../../art/cast/viewer.vite.ts";

export default mergeConfig(cast, { cacheDir: join(tmpdir(), "save-word-pitch-vite") });
