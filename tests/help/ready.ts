import type { WorldId } from "../../src/contract.ts";
import { WORLDS } from "../../src/worlds/all.ts";

/** All worlds that have rules, also those that no level uses yet. `WORLD=bathroom node --test tests/sim-fair.test.ts` checks one of them. */
export const READY = (process.env.WORLD?.split(",") ?? Object.keys(WORLDS)) as WorldId[];
