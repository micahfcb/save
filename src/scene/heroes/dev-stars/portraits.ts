/** Portraits of the Word, the pitch and the robot for the interface, in the same light as those of the cast. `go("portraits")` */
import type { BossId } from "../../../contract.ts";
import { keep, studio } from "../../cast/dev/portraits.ts";
import { aim, fresh, runTo, state, unit } from "../../cast/dev/stage.ts";
import { BODY } from "../../cast/looks.ts";

/** Middle of the picture and its height, in metres, and how far he is turned. */
const WHO: [BossId, number, number, number][] = [["word", 0.92, 1.36, 0.32], ["pitch", 0.98, 1.36, 0.42], ["robot", 1.02, 1.10, 0.45]];
window.go = async (_job: string, only = "") => {
  window.done = null; const back = studio(), out: string[] = [];
  try {
    for (const [id, mid, high, a] of WHO) for (const act of ["idle", "turned"] as const) {
      if (only && id !== only) continue; await fresh(undefined, [id]); runTo(state([unit(3, "hero", id, [0, 0, 0], Math.PI, act, { look: 0, dur: 0 })], { active: 99 }), act === "idle" ? 0.4 : 0.6); const far = high / 2 / Math.tan((20 * Math.PI) / 360); aim([Math.sin(a) * far, mid + far * 0.1, Math.cos(a) * far], [0, mid, 0], 20); out.push(await keep(`hero-${id}${act === "idle" ? "" : "-turned"}`));
    }
    return (window.done = [out, BODY.word?.tall]);
  } catch (e) { return (window.done = String((e as Error).stack ?? e)); } finally { back(); }
};
window.ready = true;
export {};
