import type { CrookKind } from "../../contract.ts";

/** "Three sneaks and a grabber" as a list. */
export const crew = (...parts: [number, CrookKind][]): CrookKind[] => parts.flatMap(([n, kind]) => Array<CrookKind>(n).fill(kind));
