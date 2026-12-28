import type { Fight } from "../fights.ts";

export const giantfoot: Fight = ({ s, input, goTo, style, noticed }) => {
  const b = s.boss;
  if (!b || s.phase !== "boss") return;
  if (b.act === "dizzy") {
    if (noticed("biggy-dizzy", true, style.react * 0.52)) goTo(b.pos, 0.52);
    return;
  }
  const guide = b.parts![1];
  if (guide.act !== "off") goTo(guide.pos, guide.act === "cross" ? 0.25 : 0.32);
  const take = noticed("biggy-take", !b.x.hold && guide.act === "take" && s.grabs === "grab", Math.max(0.09, style.react * 0.46));
  input.grab = take || (!!b.x.hold && guide.act !== "tie");
};
