/** The small stories, films and powers of the bosses after the ninth, one file each in `art/`. Each comes with its level, or with the page of the team, and never at the start. */
import type { ReactNode } from "react";
import type { StarKind } from "../../contract.ts";

export type BossArt = {
  /** By name, as in `sign` of his hints and tips. The class around each is `s-<boss>-<name>`. */
  signs: Record<string, ReactNode>;
  /** The film at the start of his fight, 57 x 28 units. The class around it is `for-<boss>`. */
  film?: ReactNode;
  /** What flies in the film of his power, on the page of the team. The class around it is `p-<boss>`. */
  power?: ReactNode;
};
const files = import.meta.glob<{ art: BossArt }>("./art/*.tsx");
export const ART: Partial<Record<string, BossArt>> = {};
/** It never fails: without his art the words and the hand still say it. */
export const loadArt = (who: readonly (StarKind | undefined)[]): Promise<unknown> => Promise.all(who.map(async (k) => {
  if (!k || ART[k] || !files[`./art/${k}.tsx`]) return;
  try { ART[k] = (await files[`./art/${k}.tsx`]()).art; } catch (e) { console.warn("No signs for", k, e); }
}));
