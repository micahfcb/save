import { bookApproach } from "../../bosses/bookworm.ts";
import type { Fight } from "../fights.ts";

export const bookworm: Fight = ({ a, s, style, goTo, noticed }) => {
  const b = s.boss;
  if (!b || s.phase !== "boss") return;
  if (b.act === "dizzy") {
    if (noticed("book-dizzy", true, style.react * 0.45)) goTo(b.pos, 0.54);
    return;
  }
  if (!noticed("book-guide", true, style.react * 0.58)) return;
  if (b.act === "climb" || s.hint === "book-gap" || s.hint === "book-pull") {
    if (s.hintAt) goTo(s.hintAt, 0.29);
    return;
  }
  if (b.act !== "build" || b.x.slide >= 0) return;
  const available = b.parts!.slice(0, b.x.need);
  const book = available.findIndex((p) => p.act !== "placed");
  if (book < 0 || !["ready", "asleep", "wake"].includes(available[book].act)) return;
  const p = available[book].pos;
  const side = Math.sign(p[0]) || 1;
  const ready = (a.pos[0] - p[0]) * side > 0.67 && Math.abs(a.pos[2] - p[2]) < 1.1;
  goTo(ready ? p : bookApproach(b, book), 0.21);
};
