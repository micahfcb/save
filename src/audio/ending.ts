import { ENDING as E, landAt, leapAt, shineAt } from "../scene/museum/ending-times.ts";
import type { BossId } from "../contract.ts";
import type { Desk } from "./kinds.ts";

/** What the show needs beside the desk: a step of the ladder on an instrument, the end of all that sounds, and the music of the hall. */
export type Stage = { desk: Desk; step(inst: string, n: number, gain: number, delay?: number, length?: number): void; stop(): void; music(on: boolean): void };
/** Later than this after its second, a sound is left out: somebody pressed, and the show jumped. */
const LATE = 0.15;
/** Ticks of the camera before the flash. */
const TICKS = [0.9, 0.6, 0.3];
/** The more heroes, the closer they follow each other. So only every second or third one gets the sounds that all of them share: a beat never comes faster than this, and there are never too many voices. */
const thin = (gap: number, least: number) => Math.max(1, Math.round(least / gap));
/** Ten steps up the ladder, then again from a little higher. The last one is always near the top. */
const rung = (i: number) => (i % 10) + 2 * Math.floor(i / 10);

/**
 * The ending in the museum. The pictures shine one after the other, one step of the scale each, and out of each one leaps its hero with his own shout. Everybody squeezes together, and click!
 * It follows the second of the picture, and no clock of its own. So it stands still with it, and jumps with it.
 */
export class Show {
  private t = -1;
  private readonly on: Stage;
  constructor(on: Stage) { this.on = on; }
  get runs() { return this.t >= 0 && this.t < E.aside; }

  /** Once in every frame. `heroes` in the order of the hall. Below 0 no show runs. */
  frame(t: number, heroes: readonly BossId[]) {
    const { desk, step, stop, music } = this.on, was = this.t;
    if (was < 0 && t <= 0) return; // it still loads, and the hall keeps its music
    this.t = t;
    if (t < 0) { if (was >= 0 && was < E.aside) { stop(); music(true); } return; }
    if (was < 0 || t < was) music(false);
    if (t - was > 1 && was >= 0) stop();
    const now = (at: number) => was < at && t >= at && t - at < LATE, say = (name: string, gain = 1, delay = 0, pan = 0) => desk.say(name, "screen", { gain, delay, pan });
    /** The camera flies along with them, so they come from the middle, a little to and fro. */
    const side = (i: number) => (i % 2 ? 0.3 : -0.3);
    const beat = thin(E.each, 0.45), row = thin(E.next, 0.11), busy = beat > 1 ? 0.8 : 1, last = heroes.length - 1;
    heroes.forEach((kind, i) => {
      if (now(shineAt(i))) { say("photo.shine", (0.7 + (0.24 * i) / Math.max(1, last)) * busy); step("kalimba", rung(i), 0.8); step("pizz", rung(i), 0.6 * busy, 0, Math.min(0.4, E.each)); }
      if (now(leapAt(i))) { if (i % beat === 0) say("join.whirl", 0.5, 0, side(i / beat)); say(`${kind}.ha`, 0.8 * busy, 0.05, side(i)); say("tray", 0.8 * busy); }
      if (now(landAt(i)) && (last - i) % row === 0) { say("join.land", 0.55, 0, side(i)); step("kalimba", Math.min(10, Math.round((i + 2) / row)), 0.6, 0, 0.6); }
    });
    for (let i = 0; shineAt(i * beat) < E.gather; i++) if (now(shineAt(i * beat))) { say("pot", 0.8); step("pizz", (i % 2 ? 2 : 0) + (i % 8 > 3 ? 1 : 0), 0.7, 0, 0.3); say("tray", 0.7, (E.each * beat) / 2); } // the beat of their steps, until all are out
    if (now(E.gather)) { for (let i = 0; i < 9; i++) { say("pot", 0.45 + 0.06 * i, i * 0.1); step("pizz", 1 + i, 0.4 + 0.05 * i, i * 0.1, 0.25); } say("join.whirl", 1, 0.1); say("join.whirl", 0.8, 0.45, -0.3); } // and now all of them at once
    for (let i = 0; i < 3; i++) if (now(E.pals + i * E.pal)) { say("plop", 0.8, 0, (i - 1) * 0.4); say("pal.hup", 0.9, 0.04, (i - 1) * 0.4); }
    if (now(E.squeeze)) say("photo.squeeze");
    for (const [i, before] of TICKS.entries()) if (now(E.flash - before)) { say("tray", 1.3); step("pizz", 4, 0.5 + 0.1 * i, 0, 0.2); }
    if (now(E.flash)) {
      say("photo.click"); say("bigPot", 1, 0.14); say("cymbal", 1, 0.14);
      desk.notes("kalimba", [60, 64, 67, 72, 76, 79, 84], 0.035, { delay: 0.14, group: "screen" }); desk.notes("ocarina", [72, 76, 79], 0, { delay: 0.14, gain: 0.7, length: 1.1, group: "screen" }); desk.notes("pizz", [48, 55], 0, { delay: 0.14, group: "screen" });
      say("lamine.cheer", 1, 0.2, -0.15); say("sprinkle.cheer", 1, 0.32, 0.2); say("pal.cheer", 0.9, 0.26, -0.5); say("pal.cheer", 0.9, 0.42, 0.5);
      heroes.slice(-3).forEach((kind, i) => say(`${kind}.cheer`, 0.55, 0.5 + 0.12 * i, side(i)));
    }
    if (was < E.aside && t >= E.aside) music(true);
    if (now(E.still)) { step("kalimba", 5, 0.6); step("kalimba", 7, 0.6, 0.12); step("kalimba", 9, 0.7, 0.24, 1.2); } // there it hangs
  }
}
