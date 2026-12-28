import type { Fight } from "../fights.ts";

export const drizzle: Fight = ({ s, input, goTo, style, noticed }) => {
  const b = s.boss;
  if (!b || s.phase !== "boss") return;
  if (b.act === "dizzy") {
    if (noticed("drizzle-dizzy", true, style.react * 0.51)) goTo(b.pos, 0.56);
    return;
  }
  const g = b.parts![1];
  if (g.act !== "off") goTo(g.pos, 0.29);
  const reach = ["lamp", "rain"].includes(g.act) && s.grabs === "grab" && !b.x.hold;
  const grab = noticed("drizzle-grab", reach, Math.max(0.10, style.react * 0.44));
  input.grab = grab || (!!b.x.hold && g.act !== "release");
};
