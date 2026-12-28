/**
 * Captain Crease of Paper Sky: a plane as long as a bus, folded out of one airmail letter, with a leather cap, goggles, a moustache and a scarf. Two draw calls, one for the paper and one for what he wears.
 * Every fold is real: glider/folds.ts cuts the sheet along its creases, glider/sheet.ts turns them. Clothes: glider/shape.ts and wear.ts, bones: glider/rig.ts, poses: glider/moves.ts. It reads the state of the rules and changes nothing. Acts and numbers: sim/bosses/glider.ts.
 */
import { Group, Matrix4, Mesh, type DataTexture, type ShaderMaterial } from "three";
import type { ScenePart, V3, WorldSpec } from "../../contract.ts";
import { BOARDS } from "../../worlds/papersky.ts";
import { held, holderOf, turn } from "../cast/hold.ts";
import { centre, place } from "../cast/skeleton.ts";
import { share, type Shared } from "../share.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { drawWrinkles } from "../worlds/papersky/paper.ts";
import { FORMS, buildSheet } from "./glider/folds.ts";
import { SNAP, want } from "./glider/moves.ts";
import { BIG, createRig, toward } from "./glider/rig.ts";
import { buildCaptain } from "./glider/shape.ts";
import { sheetPaper, sheetUniforms } from "./glider/sheet.ts";
import { captainWear, wearUniforms } from "./glider/wear.ts";

const HELD = 1 / 12, STEP = 1 / 60, SMALL = 0.42, sin = Math.sin, clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
/** As a ball: half as high as he is. In jail: how far behind the door, how high, how large. */
const BALL = 1.16, JAIL = { in: 1.7, up: 0.25, size: 0.95 }, NOSE = [2.05, 2.06, 2.8], ROUND = new Set(["dizzy", "carried", "flying", "jailed"]);
bossSize.glider = { shade: 1.7, high: 2.9, wide: 1.1 };
export const gliderStats = { calls: 0, triangles: 0 };

export function createGlider(): ScenePart {
  const root = new Group(), him = new Group(), paper = sheetUniforms(), wear = wearUniforms(), rig = createRig(paper, wear), rows = new Float32Array(12), lifted: V3 = [0, 0, 0], m4 = new Matrix4(), up = new Matrix4(); root.name = "glider"; him.matrixAutoUpdate = false; root.add(him); rig.form(0);
  let sheets: Mesh[] = [], captain: Mesh | null = null, wrinkles: Shared<DataTexture> | null = null, jail: WorldSpec["jail"], act = "", beat = -1, last = 0, yaw = 0, liftedYaw = 0, spun = 0, x = 0, y = 0, z = 0, dx = 0, dy = 0, dz = 0, bank = 0, climb = 0, round = 0, worn = 0, back = 0; const wide = new Matrix4().makeScale(BIG, BIG, BIG);
  return {
    root,
    async prepare(_setup, world, tier) {
      jail = world.jail; act = ""; if (captain) return; const low = tier === "low"; wrinkles = share("wrinkles", () => drawWrinkles(low ? 2 : 6)); const material = sheetPaper(paper, wrinkles.value);
      sheets = FORMS.map((f) => new Mesh(buildSheet(f, low ? 8 : 12, low ? 10 : 16), material)); captain = new Mesh(buildCaptain(!low), captainWear(wear)); for (const s of [...sheets, captain]) { s.frustumCulled = false; s.name = "glider"; him.add(s); }
      gliderStats.calls = 2; gliderStats.triangles = captain.geometry.index!.count / 3 + sheets[0].geometry.index!.count / 3;
    },
    frame(dt, state, events, alpha, time) {
      const b = state.boss; if (!captain) return; him.visible = !!b && b.id === "glider"; if (!b || b.id !== "glider") { act = ""; return; }
      const run = Math.round((state.time - last) / STEP), rest = 1 - alpha, first = act === "", fresh = b.act !== act, aim = Math.PI - b.heading; last = state.time;
      if (first) { x = b.pos[0]; y = b.pos[1]; z = b.pos[2]; dx = dy = dz = bank = climb = 0; yaw = aim; round = ROUND.has(b.act) ? 1 : 0; }
      if (run > 0) { dx = (b.pos[0] - x) / run; dy = (b.pos[1] - y) / run; dz = (b.pos[2] - z) / run; if (Math.abs(dx) + Math.abs(dz) > 1.4) dx = dy = dz = 0; } x = b.pos[0]; y = b.pos[1]; z = b.pos[2];
      if (fresh) { if (b.act === "carried") { lifted[0] = x; lifted[1] = 0; lifted[2] = z; liftedYaw = yaw; } if (b.act === "stuck") rig.jolt(9, 6); if (b.act === "hit" || b.act === "crumple") rig.jolt(-9, 7); if (b.act === "blown") rig.jolt(6, 9); } act = b.act;
      const move = turn(aim - yaw) * (first ? 1 : 1 - Math.exp(-14 * dt)); yaw += move; spun = b.act === "flying" ? spun + 11 * dt : 0;
      // He lies into the curve, and his nose goes up and down with his way.
      const free = !ROUND.has(b.act) && b.act !== "stuck" && b.act !== "enter" && b.act !== "hit" && b.act !== "crumple", fast = Math.hypot(dx, dz) / STEP; bank += ((free && dt > 0 ? clamp(-(move / dt) * 0.42, -1, 1) : 0) - bank) * (1 - Math.exp(-7 * dt)); climb += ((free ? clamp(-Math.atan2(dy / STEP, Math.max(4, fast)), -0.8, 0.8) : 0) - climb) * (1 - Math.exp(-10 * dt));
      const caught = b.act === "jailed", won = state.phase === "won", size = caught ? JAIL.size : Math.max(SMALL, b.size), px = x - dx * rest, py = y - dy * rest, pz = z - dz * rest, holder = b.act === "carried" ? holderOf(-1) : null, small = SMALL * 1.25; round += ((ROUND.has(b.act) || (b.act === "crumple" && b.t > b.dur * 0.6) ? 1 : 0) - round) * (first ? 1 : Math.min(1, dt * 9));
      if (holder) held(rows, holder, state, lifted, liftedYaw, 2 * BALL * small, 0.9 * small, small, time);
      else if (b.act === "flying") { place(rows, px, py + BALL * size, pz, yaw + spun, -spun * 0.7, 0, small, small, small); centre(rows, BALL); }
      else if (caught) { const n = jail, out = n.d / 2 - JAIL.in; place(rows, n.pos[0] + sin(n.turn) * out, JAIL.up + 0.10 * Math.abs(sin(time * 2)), n.pos[2] - Math.cos(n.turn) * out, Math.PI - n.turn, 0, 0, size, size, size); }
      else place(rows, px, py, pz, yaw, climb, bank, size, size, size);
      /* His nose is a hand deep in the cork, whichever way he is folded. */ back += ((b.act === "stuck" ? 2.62 - NOSE[rig.shape] * BIG : 0) - back) * (first || (fresh && b.act === "stuck") ? 1 : Math.min(1, dt * 7)); const r = rows; m4.set(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11], 0, 0, 0, 1).multiply(up.makeTranslation(0, BALL * round, back)); him.matrix.copy(m4); him.matrixWorldNeedsUpdate = true;
      if (b.x.form !== undefined) rig.form(clamp(b.x.form, 0, 2)); sheets.forEach((s, i) => { s.visible = i === rig.shape; });
      const tick = Math.floor(time / HELD), goal = want(b, time, won), tx = b.x.tx, tz = b.x.tz; if (tx !== undefined && ["circle", "climb", "aim", "pop", "loopy", "dizzy"].includes(b.act)) { const a = turn(Math.atan2(tx - x, tz - z) - yaw); goal.gx += clamp(sin(a) * 0.9, -0.6, 0.6); goal.look += clamp(a, -0.9, 0.9) * 0.8; }
      if ((b.x.roll ?? 0) > 0) goal.roll += Math.PI * 2 * (1 - b.x.roll);
      // His face changes on every fifth picture, as all clay does. The paper folds in every single one.
      const snap = first || (fresh && SNAP.has(b.act)), step = tick !== beat || fresh; beat = tick; if (!step) { goal.lid = rig.now.lid; goal.gx = rig.now.gx; goal.gy = rig.now.gy; } const quick = 1 - Math.exp(-(b.act === "enter" || b.act === "hit" || b.act === "crumple" || b.act === "stuck" || b.act === "loopy" || b.act === "blown" ? 60 : 13) * dt);
      if (Math.abs(rig.now.twist) > 5.5) rig.now.twist = 0; if (Math.abs(rig.now.pitch) > 6 && b.act !== "loopy") rig.now.pitch = 0; if (Math.abs(rig.now.roll) > 6 && !b.x.roll) rig.now.roll = 0; toward(rig.now, goal, snap ? 1 : b.x.roll > 0 ? 1 : quick, snap ? 1 : Math.max(quick, 1 - Math.exp(-30 * dt)));
      worn += (clamp((3 - (b.x.left ?? 3)) / 2.4) - worn) * (first ? 1 : Math.min(1, dt * 3)); rig.frame(dt, time, worn); for (const s of sheets) { s.matrixAutoUpdate = false; s.matrix.multiplyMatrices(rig.body, wide); s.matrixWorldNeedsUpdate = true; }
      for (const e of events) if (e.type === "boss" && e.what === "dodge") rig.jolt(3, 8);
    },
    clear() { for (const s of sheets) s.geometry.dispose(); (sheets[0]?.material as ShaderMaterial | undefined)?.dispose(); captain?.geometry.dispose(); (captain?.material as ShaderMaterial | undefined)?.dispose(); wrinkles?.dispose(); him.clear(); root.clear(); root.add(him); sheets = []; captain = null; wrinkles = null; act = ""; },
  };
}

/** Fan, wind and board have to be read together, so the camera looks straight ahead and does not turn with the hero. */
export const view: BossView = {
  tall: true, slim: { back: 3, lean: 0.4 },
  stage: { at: [-3.2, 3.0, -1], headings: [0, 0.15, -0.15], keep: [[-3.4, 0, 1.4], [-7, 0, -8], [1, 0, -2]], climb: 0.02, fit: [17, 9.5], go: 0.9, back: 1.0, until: 5.0 },
  // On an upright screen it leans to the board that counts.
  sheet(b, _hero, upright) { if (["dizzy", "carried", "flying", "jailed", "enter"].includes(b.act) || b.x.demo) return null; const o = BOARDS[b.x.board ?? 0].pos, near = b.act === "stuck" || b.act === "hit"; return upright ? { turn: 0, back: near ? 9 : 12, climb: 0.10, at: [o[0] * (near ? 0.75 : 0.42), -3], lean: 0.72, most: 7 } : { turn: 0, back: 5.5, climb: 0.05, at: [o[0] * 0.25, -6], lean: 0.4, most: 5 }; },
};
