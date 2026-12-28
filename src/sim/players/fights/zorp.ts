import { LAMP, LEVER } from "../../bosses/zorp-places.ts";
import type { Fight } from "../fights.ts";

/** Once he has understood, he waits beside the lever of the lamp to which Zorp goes, and pulls when he stands in the light. Before that he kicks at him in vain. The hand on the lever is in hands.ts. */
export const zorp: Fight = (k) => {
  const { s, a, style, dist, goTo, noticed, shootAt } = k;
  const b = s.boss!;
  if (b.act === "dizzy") {
    if (noticed("bossDizzy", true, style.react * 0.5)) goTo(b.pos, 0.5);
    return;
  }
  noticed("bossDizzy", false);
  const kick = (key: string) => {
    if (a.kind === "sprinkle" && s.bombBack < 1) k.swap("ball", 0.3);
    else shootAt(b.pos, s.target === -1, key);
  };
  if (noticed("open", b.act === "stun", style.react * (k.knows ? 0.5 : 1))) return kick("stun");
  if (noticed("boots", b.act === "bask" && b.x.boots > 0, style.react * (k.knows ? 1 : 2.5))) return kick("boots");
  if (!k.knows && !noticed("sign", s.hint === "lever", style.react * 2)) {
    shootAt(b.pos, dist(b.pos) < 10, "vain");
    return;
  }
  const lever = b.parts![LEVER + b.x.lamp];
  if (b.parts![LAMP + b.x.lamp].act === "up") return;
  if (noticed("light", b.act === "bask", style.react)) goTo(lever.pos, 0.8);
  // Not so near that his hand goes to it too early.
  else goTo([lever.pos[0], 0, lever.pos[2] + 6], 1.2);
};
