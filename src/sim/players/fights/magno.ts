import { magnoMagnet, magnoPole, magnoPosition, magnoTarget } from "../../bosses/magno.ts";
import type { Fight } from "../fights.ts";

export const magno: Fight = ({ s, a, style, goTo, noticed }) => {
  const b = s.boss;
  if (!b || s.phase !== "boss") return;
  if (b.act === "dizzy") {
    if (noticed("magno-dizzy", true, style.react * 0.46)) goTo(b.pos, 0.54);
    return;
  }
  if (!["steer", "stuck", "reverse"].includes(b.act) || !noticed("magno-field", true, style.react * 0.52)) return;
  const i = magnoTarget(b), pole = magnoPole(b, i);
  if (b.x.charge !== pole) {
    goTo(b.parts![pole === 1 ? 0 : 1].pos, 0.32);
    return;
  }
  const p = magnoMagnet(b, i).pos;
  const behind = magnoPosition(b, i, -1);
  const through = (a.pos[0] - p[0]) * (behind[0] - p[0]) + (a.pos[2] - p[2]) * (behind[2] - p[2]);
  if (through < -0.1 && Math.hypot(a.pos[0] - p[0], a.pos[2] - p[2]) < 3.3) {
    const x = behind[0] - p[0], z = behind[2] - p[2];
    const side = (a.pos[0] - p[0]) * -z + (a.pos[2] - p[2]) * x >= 0 ? 1 : -1;
    goTo([behind[0] - z * side, 0, behind[2] + x * side], 0.38);
  } else goTo(behind, 0.35);
};
