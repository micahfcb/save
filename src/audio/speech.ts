/** Spoken hints come from the browser, outside of the mixer, so the music steps back for them. Every line only holds it down for a moment and has to ask again: a line that is cut off frees the music at once. */
import type { Mixer } from "./mixer.ts";

/** Some browsers forget to say that a line is over. After so many asks in a row nobody believes them. */
const LONGEST = 80;
/** Call it ten times per second with `speechSynthesis.speaking`. */
export function listener(): (mixer: Mixer, speaking: boolean) => void {
  let asked = 0;
  return (mixer, speaking) => {
    asked = speaking ? asked + 1 : 0;
    if (asked && asked < LONGEST) { mixer.duck("music", 6, 0.3); mixer.duck("world", 3, 0.3); }
  };
}
