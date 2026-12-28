import type { GameState } from "../../contract.ts";
import { act, catchOne, tells, warn, type Demo, type Item } from "../lab/script.ts";
import type { ReactiveLevel } from "./reactive.ts";

/** Scripted playback of the cues for listening in the audio lab. */
export function reactiveDemo(c: ReactiveLevel): Demo {
  return {
    boss: c.id, parts: [], intro: ["enter", c.demo.brief, "still"], silent: c.demo.silent,
    stage(t, n, last) {
      let at = t + 0.1;
      const steps: Item[] = [act(at, "still", { stage: n })];
      c.demo.sequence.forEach((cue, i) => {
        at += 1;
        const entry = c.warnings.find((a) => a.name === cue.warning);
        if (entry) {
          steps.push(warn(at, n * 100 + 900 + i, cue.act ?? cue.what, !!entry.ring, entry.seconds, entry.marks[0]));
          at += entry.seconds;
          return;
        }
        if (cue.act) steps.push(act(at, cue.act));
        steps.push(tells(at, cue.what));
      });
      if (last) steps.push(act(t + 14.8, "dizzy", {}, [{ type: "dizzy", unit: -1, pos: [0, 0, 0] }]), tells(t + 14.8, "full"),
        ...catchOne(t + 15.3, -1, "jail", false, -1).filter((i) => i.t >= t + 17.1));
      else steps.push(act(t + 16.3, "still", { stage: n + 1 }));
      return steps;
    },
    contacts: [`${c.id}.bounce`],
    moments: Object.fromEntries(Object.keys(c.events).map((what) => [what, (s: GameState) => [
      { type: "boss", what, pos: s.boss?.pos ?? [0, 0, 0], stage: s.boss?.stage ?? 1 },
    ]])),
  };
}
