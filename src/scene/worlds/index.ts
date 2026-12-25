/** Every folder beside this file that has an `index.ts` with `createWorld` is a world. Nothing has to be registered. */
import type { WorldId } from "../../contract.ts";
import type { WorldModule } from "./types.ts";

const files = import.meta.glob<WorldModule>("./*/index.ts");
export function loadWorld(id: WorldId): Promise<WorldModule> {
  const file = files[`./${id}/index.ts`]; if (!file) throw new Error(`There is no picture for the world ${id}`); return file();
}
