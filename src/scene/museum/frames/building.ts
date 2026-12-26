import { BoxGeometry, type BufferGeometry, CylinderGeometry, SphereGeometry, TorusGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

/** Big Dig: two painted planks and two warning bars with stripes, held by large bolts. The magnet holds it from below, a hard hat lies on one corner and a cone stands on the other. */
const W = OPEN.w / 2, H = OPEN.h / 2, YELLOW = "#e8b53c", PLUM = "#4a3a78", VIOLET = "#7d5cf0", STEEL = "#dfe5f2", CREAM = "#f7ecd2", TEAL = "#2fae9f";
/** A bar with slanted stripes, along x or along y. */
function bar(long: number, x: number, y: number, up: boolean): Piece[] {
  const all: Piece[] = [{ shape: new BoxGeometry(up ? 0.34 : long, up ? long : 0.34, 0.24), at: [x, y, 0.14], color: CREAM }], many = Math.floor(long / 0.42);
  for (let i = 0; i < many; i++) { const k = (i + 0.5) / many - 0.5; all.push({ shape: new BoxGeometry(0.15, 0.40, 0.25), at: [x + (up ? 0 : k * (long - 0.1)), y + (up ? k * (long - 0.1) : 0), 0.145], turn: [0, 0, up ? 1.05 : -0.5], size: [1, 0.82, 1], color: PLUM }); }
  return all;
}
const bolt = (x: number, y: number): Piece[] => [{ shape: new CylinderGeometry(0.21, 0.23, 0.12, 22), at: [x, y, 0.32], turn: [Math.PI / 2, 0, 0], color: TEAL }, { shape: new CylinderGeometry(0.11, 0.12, 0.12, 6), at: [x, y, 0.40], turn: [Math.PI / 2, 0, 0], color: STEEL }];
export function frame(): BufferGeometry {
  const all: Piece[] = [...bar(W * 2, 0, H + 0.17, false), ...bar(W * 2, 0, -H - 0.17, false), ...bar(H * 2, W + 0.17, 0, true), ...bar(H * 2, -W - 0.17, 0, true)];
  // A yellow edge inside and outside.
  for (const out of [0.02, 0.36]) for (const s of [1, -1]) all.push({ shape: new BoxGeometry(W * 2 + out * 2 + 0.05, 0.06, 0.30), at: [0, s * (H + out), 0.15], color: YELLOW }, { shape: new BoxGeometry(0.06, H * 2 + out * 2 + 0.05, 0.30), at: [s * (W + out), 0, 0.15], color: YELLOW });
  for (const x of [-1, 1]) for (const y of [-1, 1]) all.push(...bolt(x * (W + 0.18), y * (H + 0.18)));
  // The magnet holds the frame from below, clear of the lamp.
  const low = -H - 0.30; all.push({ shape: new TorusGeometry(0.27, 0.115, 12, 24, Math.PI), at: [0, low, 0.40], turn: [0, 0, Math.PI], color: VIOLET }); for (const x of [-0.27, 0.27]) all.push({ shape: new CylinderGeometry(0.115, 0.115, 0.14, 14), at: [x, low + 0.07, 0.40], color: VIOLET }, { shape: new CylinderGeometry(0.12, 0.12, 0.13, 14), at: [x, low + 0.20, 0.40], color: STEEL });
  // His hat lies on the left, a cone stands on the right.
  const y = H + 0.38; all.push({ shape: new SphereGeometry(0.27, 20, 9, 0, Math.PI * 2, 0, Math.PI / 2), at: [-W + 0.42, y, 0.28], size: [1, 0.92, 0.9], color: STEEL }, { shape: new CylinderGeometry(0.35, 0.36, 0.045, 24), at: [-W + 0.42, y + 0.01, 0.28], size: [1, 1, 0.72], color: STEEL }, { shape: new TorusGeometry(0.265, 0.035, 6, 18, Math.PI), at: [-W + 0.42, y, 0.28], size: [1, 0.95, 1], color: TEAL });
  all.push({ shape: new BoxGeometry(0.36, 0.05, 0.34), at: [W - 0.42, y, 0.26], color: PLUM }, { shape: new CylinderGeometry(0.035, 0.13, 0.42, 16), at: [W - 0.42, y + 0.23, 0.26], color: YELLOW }, { shape: new CylinderGeometry(0.075, 0.10, 0.10, 16), at: [W - 0.42, y + 0.22, 0.26], size: [1.04, 1, 1.04], color: CREAM });
  return frameOf(all);
}
