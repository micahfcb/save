import { HOP, leaves, NEWS as T, passes, wayFor } from "../scene/museum/news-times.ts";
import type { Stage } from "./ending.ts";

/** Later than this after its second a sound is left out: somebody pressed. */
const LATE = 0.15, WAY = wayFor(false);

/** The paper plane that brings new pictures. It follows the second of the picture like the ending does, and has only sounds that were there before. The music of the hall goes on. */
export class Delivery {
  private t = -1;
  private age = -1;
  private readonly on: Pick<Stage, "desk" | "step">;
  constructor(on: Pick<Stage, "desk" | "step">) { this.on = on; }

  /** Once in every frame. `t`: second of the flight, below 0 when none runs. `age`: seconds since the parcels were opened, below 0 not yet. `many`: new pictures. `space`: meters from picture to picture. */
  frame(t: number, age: number, many: number, space: number): void {
    const { desk, step } = this.on, was = this.t, old = this.age; this.t = t; this.age = age; if (t < 0) return;
    const now = (at: number) => was < at && t >= at && t - at < LATE, say = (name: string, gain = 1, delay = 0, pan = 0) => desk.say(name, "screen", { gain, delay, pan });
    if (now(T.in)) { say("join.whirl", 0.9, 0, -0.6); say("swell", 0.5); }
    if (now(T.pass)) say("join.whirl", 0.6, 0, 0.4);
    if (now(T.pass + 0.55)) say("lamine.hup", 0.8, 0, 0.3);
    // Close past the camera, from right to left.
    if (now((T.pass + T.back) / 2 - 0.25)) { say("join.whirl", 1.2); say("sprinkle.hup", 0.8, 0.25, -0.2); }
    HOP.at.forEach(([x], i) => { if (now(passes(x, WAY) + HOP.long)) say("join.land", 0.5, 0, i ? 0.3 : -0.3); });
    for (let i = 0; i < Math.min(many, T.tow); i++) { const off = leaves(i, i * space, WAY); if (now(off)) say("toss", 0.8, 0, i * 0.4); if (now(off + T.fall)) { say("plop", 1 - i * 0.25, 0, i * 0.4); step("kalimba", 2 + i * 2, 0.8 - i * 0.15); } }
    if (now(T.sign)) { step("kalimba", 4, 0.6, 0.12); step("kalimba", 7, 0.7, 0.22); }
    if (old < 0 && age >= 0) { say("ui.open", 1.2); say("plop", 1.1, 0.05); say("photo.shine", 1, 0.15); say("cymbal", 0.6, 0.08); for (const [k, n] of [2, 4, 6, 9].entries()) step("kalimba", n, 0.75, 0.1 + k * 0.07, 1); }
  }
}
