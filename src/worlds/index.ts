import type { WorldId } from "../contract.ts";
import { ORDER } from "./order.ts";

export { WORLDS } from "./all.ts";
export type Level = { world: WorldId; round: 1 | 2 | 3 };
/** Finished levels in playing order (order.ts). Every level has its own boss, and nobody meets a boss twice. */
export const LEVELS: Level[] = ORDER.map((world) => ({ world, round: 1 }));
/** Artworks that hang covered with a cloth in the museum: the last one of all, until it is there. As long as it hangs so, there is no ending. */
export const COMING: WorldId[] = (["bang"] as WorldId[]).filter((w) => !ORDER.includes(w));
