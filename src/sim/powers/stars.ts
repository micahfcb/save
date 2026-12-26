import type { BossId, StarKind } from "../../contract.ts";
import { POWERS } from "./all.ts";

/** Every kind that can be in a team now. In a file of its own, so that the rules of one level do not depend on which other levels there are. */
export const STARS: StarKind[] = ["lamine", "sprinkle", ...(Object.keys(POWERS) as BossId[])];
