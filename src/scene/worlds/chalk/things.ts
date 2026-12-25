/** Everything that stands on the blackboard and around it. One mesh for the arena, one for the classroom around it. */
import { Matrix4, type BufferGeometry } from "three";
import type { Solid, WorldSpec } from "../../../contract.ts";
import { Sewing, dye, type P2, type Style } from "../felt/shape.ts";
import { CELLS, type Drawing } from "./drawings.ts";
import { EDGE } from "./floor.ts";
import { BOARD, PEG, SPONGE, STONE, WOOD, WOOL } from "./stuff.ts";

const ASH = dye("#b98f6b"), DARK = dye("#7d5a44"), WHITE = dye("#f4efe4"), PINK = dye("#f3a0bd"), SKY = dye("#93c4ee"), CREAM = dye("#f3dcc0"), MINT = dye("#b4e6b9"), TEAL = dye("#1fa79f"), /** Only the pegs have it. */ VIOLET = dye("#8146e4"), FELT_GRAY = dye("#6d6a78");
const wood: Style = { is: WOOD, dye: ASH }, dark: Style = { is: WOOD, dye: DARK }, chalk = (c: readonly number[]): Style => ({ is: STONE, dye: c });
const put = (x: number, y: number, z: number, turn = 0, lean = 0, roll = 0) => new Matrix4().makeRotationY(turn).multiply(new Matrix4().makeRotationX(lean)).multiply(new Matrix4().makeRotationZ(roll)).setPosition(x, y, z);

/** A drawing in a wooden frame. `at` is the middle of its lower edge, and it looks along +z. */
function slate(on: Sewing, at: Matrix4, wide: number, high: number, what: Drawing, beam = 0.42, both = false): void {
  const [x, y, w, h] = CELLS[what], e = 3, to = (u: number, v: number): P2 => [(x + e + u * (w - e * 2)) / 2048, (y + h - e - v * (h - e * 2)) / 2048];
  for (const s of both ? [1, -1] : [1]) on.place(at.clone().multiply(put(0, 0, 0, s > 0 ? 0 : Math.PI))).surface(1, 1, (u, v) => ({ p: [(u - 0.5) * wide, v * high, 0.05], m: to(u, v) }), { is: BOARD, dye: [1, 1, 1] }, [0, 0, -50]);
  for (const s of [-1, 1]) { on.place(at.clone().multiply(put(s * (wide / 2 + beam * 0.4), high / 2, 0, 0, 0, Math.PI / 2))).block(high + beam * 1.8, beam, beam * 0.8, beam * 0.16, wood); on.place(at.clone().multiply(put(0, high / 2 + s * (high / 2 + beam * 0.4), 0))).block(wide + beam * 0.4, beam, beam * 0.8, beam * 0.16, wood); }
}
/** One stick of chalk along y, worn round at its top. */
function stick(on: Sewing, r: number, high: number, color: readonly number[], sides = 14, style = chalk): void { on.lathe([[r * 0.93, 0], [r, high * 0.03], [r * 0.97, high * 0.55], [r * 0.95, high * 0.93], [r * 0.8, high * 0.985], [r * 0.45, high]], sides, style(color)).lathe([[r * 0.45, high], [0, high * 0.992]], sides, style(color)); }

/** In the order that the cord of the vacuum and `gone0`, `gone1`... count them. */
export const pegsOf = (spec: WorldSpec): Solid[] => spec.solids.filter((s) => s.look === "peg");
export const spongesOf = (spec: WorldSpec): Solid[] => spec.solids.filter((s) => s.bouncy);
export function buildThings(spec: WorldSpec): BufferGeometry {
  const on = new Sewing(), colors = [PINK, SKY, WHITE, CREAM, MINT], sponges = spongesOf(spec), pegs = pegsOf(spec); let k = 0;
  for (const s of spec.solids) {
    const [x, , z] = s.pos, turn = -s.turn; k++;
    if (s.look === "peg" && s.shape.kind === "round") {
      // One thick stick that stands in a ring of its own dust. A white band shows where the cord lies.
      const r = s.shape.r; const own = (c: readonly number[]): Style => ({ is: PEG, dye: c, extra: pegs.indexOf(s) + 1 }); on.place(put(x, 0, z, k)); stick(on, r, s.h, VIOLET, 20, own); on.place(put(x, 0, z)).lathe([[r * 1.0, 0.98], [r * 1.05, 1.0], [r * 1.05, 1.16], [r * 1.0, 1.18]], 20, own(WHITE)); for (let i = 0; i < 5; i++) { const a = i * 2.5 + k, d = r * (1.5 + (i % 3) * 0.3); on.place(put(x + Math.cos(a) * d, 0.05, z + Math.sin(a) * d, a)).block(0.16, 0.12, 0.13, 0.035, chalk(VIOLET)); }
    } else if (s.look === "sticks") {
      const r = s.shape.kind === "round" ? s.shape.r : 1, thick = r * 0.47;
      for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2 + k * 1.7, high = s.h * [1, 0.74, 0.52][i]; on.place(put(x + Math.cos(a) * r * 0.52, 0, z + Math.sin(a) * r * 0.52, a, (i - 1) * 0.035, 0.03)); stick(on, thick, high, colors[(k + i) % 5]); }
      // A stump and some crumbs at the foot.
      on.place(put(x + r * 1.05, thick * 0.42, z + r * 0.75, k, 0, Math.PI / 2)); stick(on, thick * 0.42, 0.9, colors[(k + 3) % 5], 10); for (let i = 0; i < 6; i++) { const a = i * 2.4 + k, d = r * (1.15 + (i % 3) * 0.2); on.place(put(x + Math.cos(a) * d, 0.05, z + Math.sin(a) * d, a)).block(0.16, 0.12, 0.13, 0.035, chalk(colors[(k + i) % 5])); }
    } else if (s.look === "slate" && s.shape.kind === "box") {
      // A folding slate: two boards that lean against each other.
      for (const f of [1, -1]) { const at = put(x, 0, z, turn).multiply(put(0, 0.32, f * (s.shape.d / 2 - 0.12), f > 0 ? 0 : Math.PI, -0.23)); slate(on, at, s.shape.w - 0.5, s.h - 0.62, (k + (f > 0 ? 0 : 1)) % 2 ? "star" : "bird", 0.26); for (const q of [-1, 1]) on.place(at.clone().multiply(put(q * (s.shape.w / 2 - 0.15), -0.17, 0))).block(0.24, 0.5, 0.2, 0.04, dark); }
    } else if (s.shape.kind === "box") {
      // Teal means bouncy, as in every world: a wet sponge with a felt side.
      const { w, d } = s.shape, fat = (u: number): P2 => { const a = u * Math.PI * 2, c = Math.cos(a), n = Math.sin(a), l = (c ** 4 + n ** 4) ** -0.25; return [c * l * w / 2, n * l * d / 2]; };
      on.place(put(x, 0, z, turn)); const line: P2[] = [[0.94, 0], [1, 0.12], [1.03, 0.5], [1, 0.86], [0.93, 1], [0, 1.03]], skin = (v: number): P2 => { const i = Math.min(4, Math.floor(v * 5)), k = v * 5 - i; return [line[i][0] + (line[i + 1][0] - line[i][0]) * k, line[i][1] + (line[i + 1][1] - line[i][1]) * k]; };
      on.surface(40, 5, (u, v) => { const [q, y] = skin(v), [a, b] = fat(u); return { p: [a * q, y * s.h, b * q], m: v > 0.7 ? [a * q, b * q] : [u * (w + d) * 2, y * s.h] }; }, { is: SPONGE, dye: TEAL, extra: sponges.indexOf(s) + 1 }, [0, s.h / 2, 0]);
    }
  }
  return on.done();
}

export function buildRoom(): BufferGeometry {
  const on = new Sewing(); let seed = 5; const roll = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, colors = [WHITE, PINK, SKY, WHITE, CREAM, MINT];
  // The wooden rim of the round board, and a tray outside of it where the chalk lies.
  on.place(new Matrix4(), false).lathe([[EDGE, 0], [EDGE + 0.05, 0.5], [EDGE + 0.2, 0.62], [EDGE + 0.75, 0.62], [EDGE + 0.9, 0.5], [EDGE + 0.95, 0.24], [EDGE + 2.2, 0.24], [EDGE + 2.3, 0.4], [EDGE + 2.55, 0.4], [EDGE + 2.6, 0]], 84, (i) => (i < 5 ? wood : dark), (t, run) => [t * 140, run]);
  for (let i = 0; i < 46; i++) { const a = (i + roll() * 0.6) / 46 * Math.PI * 2, r = EDGE + 1.55 + roll() * 0.25, thick = 0.17 + roll() * 0.13, gate = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); if (gate < 0.24) continue; on.place(put(Math.sin(a) * r, 0.24 + thick, -Math.cos(a) * r, -a + (roll() - 0.5) * 0.5, 0, Math.PI / 2)); if (i % 9 === 4) on.place(put(Math.sin(a) * r, 0.62, -Math.cos(a) * r, -a)).block(2, 0.55, 0.85, 0.12, { is: WOOL, dye: FELT_GRAY }).place(put(Math.sin(a) * r, 1.0, -Math.cos(a) * r, -a)).block(2, 0.3, 0.85, 0.06, wood); else stick(on, thick, 0.7 + roll() * 1.5, colors[i % 6], 9); }
  // Tall blackboards on their stands. The widest one is behind the jail, with its wings turned toward the middle.
  const stand = (angle: number, r: number, wide: number, high: number, low: number, what: Drawing, extra = 0) => {
    const x = Math.sin(angle) * r, z = -Math.cos(angle) * r, at = put(x, low, z, -angle + extra, -0.05); slate(on, at, wide, high, what, 0.62);
    // The tray below it, with a few pieces of chalk, and the legs.
    on.place(at.clone().multiply(put(0, -0.55, 0.45))).block(wide * 0.92, 0.16, 0.9, 0.05, wood); for (let i = 0; i < 3; i++) { on.place(at.clone().multiply(put((roll() - 0.5) * wide * 0.8, -0.32, 0.5, (roll() - 0.5) * 0.4, 0, Math.PI / 2))); stick(on, 0.14, 0.9 + roll() * 0.6, colors[Math.floor(roll() * 6)], 8); }
    for (const q of [-1, 1]) on.place(at.clone().multiply(put(q * wide * 0.42, -low / 2 - 0.3, -0.35))).block(0.55, low + 0.6, 0.5, 0.08, dark);
  };
  stand(0, 31, 25, 9.8, 2.2, "rainbow"); stand(0.86, 32, 15, 9.4, 1.8, "town", 0.1); stand(-0.86, 32, 15, 9.4, 1.8, "sea", -0.1);
  stand(1.45, 31, 11.4, 9, 1.6, "space"); stand(-1.5, 31, 11.4, 9, 1.6, "garden"); stand(2.02, 32, 15, 9.4, 1.8, "sea"); stand(-2.05, 32, 15, 9.4, 1.8, "town"); stand(2.6, 31, 11.4, 9, 1.6, "garden"); stand(-2.62, 31, 11.4, 9, 1.6, "space"); stand(Math.PI, 33, 15, 9, 1.8, "town");
  // Giant sticks of chalk stand between the boards.
  for (const [angle, r, high] of [[0.475, 29, 8], [0.54, 30.5, 11], [0.44, 31.5, 6.4], [-0.48, 29, 9.4], [-0.545, 30.5, 6.8], [-0.44, 31.5, 11.5], [1.17, 30, 9], [1.22, 31.5, 6.5], [-1.2, 30, 7], [-1.25, 31.5, 10], [1.74, 30, 8], [-1.78, 30, 9], [2.33, 30, 7], [-2.35, 30, 8.6], [2.87, 30, 9], [-2.9, 30, 7]] as const) { on.place(put(Math.sin(angle) * r, 0, -Math.cos(angle) * r, angle, (roll() - 0.5) * 0.06, (roll() - 0.5) * 0.06)); stick(on, 0.85 + roll() * 0.2, high, colors[Math.floor(roll() * 6)], 14); }
  return on.done();
}
