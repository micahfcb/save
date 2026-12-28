import { BoxGeometry, type BufferGeometry, CylinderGeometry, SphereGeometry, TorusGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

/** The Print Lab: a frame that is still being printed. Its strings lie side by side round the picture, the last one is not finished, and the nozzle on its rail lays it down. A spool hangs on each lower corner, and a printed duck looks on. */
const W = OPEN.w / 2, H = OPEN.h / 2, LILAC = "#a58bf0", GRAPE = "#5f45c8", WHITE = "#f4f0fb", GOLD = "#dcb050", MINT = "#35d6b4", STRINGS = [WHITE, LILAC, WHITE, "#2f7df2", WHITE];
const FAT = 0.044, STEP = 0.078;
/** One string round the picture at this distance, with round corners. `end`: so far along the top it goes. */
function string(out: number, color: string, z: number, end = 1): Piece[] {
  const round = 0.05 + out, all: Piece[] = [], turn = Math.PI / 2, long = W * 2 * end;
  for (const s of [1, -1]) all.push({ shape: new CylinderGeometry(FAT, FAT, H * 2, 8, 1, true), at: [s * (W + round), 0, z], color });
  all.push({ shape: new CylinderGeometry(FAT, FAT, W * 2, 8, 1, true), at: [0, -H - round, z], turn: [0, 0, turn], color }, { shape: new CylinderGeometry(FAT, FAT, long, 8), at: [-W + long / 2, H + round, z], turn: [0, 0, turn], color });
  for (const [x, y, a] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) if (end === 1 || a !== 0) all.push({ shape: new TorusGeometry(round, FAT, 8, 9, turn), at: [x * W, y * H, z], turn: [0, 0, a * turn], color });
  return all;
}
const spool = (x: number, y: number, color: string): Piece[] => {
  const turn: [number, number, number] = [Math.PI / 2, 0, 0], all: Piece[] = [0.10, 0.42].map((z) => ({ shape: new CylinderGeometry(0.34, 0.34, 0.045, 28), at: [x, y, z], turn, color: WHITE }));
  for (let i = 0; i < 4; i++) all.push({ shape: new TorusGeometry(0.215, 0.05, 8, 22), at: [x, y, 0.16 + i * 0.066], color });
  all.push({ shape: new TorusGeometry(0.19, 0.032, 8, 24), at: [x, y, 0.445], color }, { shape: new CylinderGeometry(0.07, 0.07, 0.05, 16), at: [x, y, 0.455], turn, color: GRAPE }); return all;
};
export function frame(): BufferGeometry {
  const all: Piece[] = STRINGS.flatMap((c, i) => string(i * STEP, c, i === 2 ? 0.27 : i % 4 ? 0.22 : 0.14)); all.push(...string(5 * STEP, MINT, 0.10, 0.82));
  // The rail with the head on it. The nozzle stands at the end of the last string.
  const top = H + 0.05 + 5 * STEP, x = -W + W * 2 * 0.82, rail = top + 0.42;
  for (const y of [0, 0.10]) all.push({ shape: new CylinderGeometry(0.022, 0.022, W * 2 + 0.3, 10), at: [0, rail + y, 0.16], turn: [0, 0, Math.PI / 2], color: "#d8dcf0" }); for (const s of [1, -1]) all.push({ shape: new BoxGeometry(0.13, 0.56, 0.20), at: [s * (W + 0.18), rail - 0.13, 0.14], color: GRAPE });
  all.push({ shape: new BoxGeometry(0.34, 0.26, 0.26), at: [x, rail + 0.05, 0.22], color: GRAPE }, { shape: new CylinderGeometry(0.085, 0.085, 0.13, 16), at: [x, rail - 0.14, 0.18], color: GOLD }, { shape: new CylinderGeometry(0.08, 0.022, 0.13, 16), at: [x, rail - 0.27, 0.18], color: GOLD }, { shape: new SphereGeometry(0.045, 12, 8), at: [x, top + 0.03, 0.14], color: MINT, glow: 0.5 });
  // An eye on the head, as the professor has it.
  all.push({ shape: new SphereGeometry(0.10, 18, 12), at: [x, rail + 0.06, 0.33], size: [1, 1, 0.5], color: WHITE }, { shape: new SphereGeometry(0.055, 14, 10), at: [x - 0.02, rail + 0.03, 0.375], size: [1, 1, 0.4], color: "#2b1f55" }, { shape: new TorusGeometry(0.105, 0.02, 8, 20), at: [x, rail + 0.06, 0.345], color: GOLD });
  all.push(...spool(-W - 0.16, -H - 0.18, "#ee4fa6"), ...spool(W + 0.16, -H - 0.18, "#f2c22e"));
  // The duck sits on the finished end, in layers.
  const dx = -W + 0.55, y = top + 0.05; for (let i = 0; i < 4; i++) all.push({ shape: new TorusGeometry([0.15, 0.17, 0.16, 0.12][i], 0.036, 8, 18), at: [dx, y + 0.03 + i * 0.055, 0.22], turn: [Math.PI / 2, 0, 0], size: [1.2, 0.85, 1], color: "#f2c22e" });
  all.push({ shape: new SphereGeometry(0.12, 16, 10), at: [dx + 0.08, y + 0.30, 0.22], color: "#f2c22e" }, { shape: new SphereGeometry(0.05, 10, 8), at: [dx + 0.20, y + 0.28, 0.24], size: [1.2, 0.5, 1], color: "#f08a3c" }, { shape: new SphereGeometry(0.02, 8, 6), at: [dx + 0.13, y + 0.33, 0.32], color: "#2b1f55" });
  return frameOf(all);
}
