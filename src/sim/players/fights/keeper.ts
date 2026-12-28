import { CUP_GATES } from "../../../worlds/cupnight.ts";
import { cupLine } from "../../cup-pass.ts";
import type { Fight } from "../fights.ts";

export const keeper: Fight = ({ s, a, style, goTo, noticed, knows, input, press, now, last }) => {
  const b = s.boss!;
  if (s.phase !== "boss") return;
  if (b.act === "dizzy") {
    if (noticed("bossDizzy", true, style.react * 0.5)) goTo(b.pos, 0.55);
    return;
  }
  if (b.x.ball !== 0 || b.act === "goal") return;
  if (b.x.armed) {
    if (noticed("cupNet", b.act === "open", style.react * 0.6)) press();
    return;
  }
  noticed("cupNet", false);
  const cue = s.hint === "cup-line" || s.hint === "cup-pass";
  if (b.x.passOK) {
    if (noticed("cupLane", true, style.react * 0.6) && now - (last.pass ?? -9) > 0.5) {
      input.swap = true;
      last.pass = now;
    }
    return;
  }
  noticed("cupLane", false);
  if (b.x.lined) return;
  if (!knows && !noticed("cupPlay", cue, style.react)) return;
  const p = s.units.find((u) => u.id === s.partner);
  if (!p) return;
  const gates = CUP_GATES[b.stage - 1], z = gates[Math.min(b.x.gates, gates.length - 1)];
  const line = cupLine([a.pos[0], 0, a.pos[2] - 0.72], [p.pos[0], 0, p.pos[2] - 0.72], z);
  line[2] += 0.72;
  goTo(line, 0.4);
};
