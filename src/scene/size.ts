/** A boss of an unusual size writes his own numbers here, in his own file. A boss who is not in the list, or a number that is missing, keeps the usual one. */
import type { BossId } from "../contract.ts";

/** shade: half the width of the shade below him at size 1. high, wide: height of the ring of footballs around his dizzy head, and its radius, in meters. */
export type BossSize = { shade?: number; high?: number; wide?: number };
export const bossSize: Partial<Record<BossId, BossSize>> = {};
