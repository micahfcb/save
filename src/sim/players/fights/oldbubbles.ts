import type { Fight } from "../fights.ts";

/** Hold while the line is slack, then let go after seeing it straighten. */
export const oldbubbles: Fight = ({ s, input, goTo, style, noticed }) => {
  if (s.phase !== "boss" || !s.boss) return;
  const fish = s.boss;
  if (fish.act === "dizzy") {
    if (noticed("fishDizzy", true, style.react * 0.5)) goTo(fish.pos, 0.54);
    return;
  }
  noticed("fishDizzy", false);
  const reel = s.hint === "fish-reel";
  const release = s.hint === "fish-loose";
  const shouldHold = noticed("fishHold", reel, style.react * 0.78);
  const sawRelease = noticed("fishLift", release, Math.max(0.55, style.react * 0.7));
  input.grab = shouldHold || (release && !sawRelease);
};
