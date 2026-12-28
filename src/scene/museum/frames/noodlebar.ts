/** The frame of Noodle Street: red lacquer with brass corners, a small tiled roof with lanterns above, and below a bowl of noodles with two chopsticks. */
import { type BufferGeometry, CylinderGeometry, ExtrudeGeometry, LatheGeometry, Shape, SphereGeometry, TorusGeometry, Vector2 } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

const RED = "#b3231d", DARK = "#3a1512", GOLD = "#e3a63a", CREAM = "#fbf0d8", BLUE = "#2b56b0", JADE = "#1f7a62", NOODLE = "#ffd97a";
const lathe = (way: [number, number][], n = 16) => new LatheGeometry(way.map(([r, y]) => new Vector2(r, y)), n);
/** A plate with soft edges. */
const plate = (w: number, h: number, d: number, soft = 0.03) => { const s = new Shape(), x = w / 2 - soft, y = h / 2 - soft; s.moveTo(-x, -y).lineTo(x, -y).lineTo(x, y).lineTo(-x, y).closePath(); return new ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: soft, bevelThickness: soft, bevelSegments: 1 }); };
export function frame(): BufferGeometry {
  const W = OPEN.w / 2, H = OPEN.h / 2, B = 0.3, all: Piece[] = [];
  for (const s of [1, -1]) {
    // A brass line at the picture, then red lacquer, then dark wood.
    all.push({ shape: plate(OPEN.w + 0.12, 0.06, 0.2), at: [0, s * (H + 0.03), 0.08], color: GOLD }, { shape: plate(0.06, OPEN.h + 0.12, 0.2), at: [s * (W + 0.03), 0, 0.08], color: GOLD });
    all.push({ shape: plate(OPEN.w + 2 * B, B - 0.08, 0.17), at: [0, s * (H + 0.07 + (B - 0.08) / 2), 0.05], color: RED }, { shape: plate(B - 0.08, OPEN.h + 0.1, 0.17), at: [s * (W + 0.07 + (B - 0.08) / 2), 0, 0.05], color: RED });
    all.push({ shape: plate(OPEN.w + 2 * B + 0.16, 0.1, 0.11), at: [0, s * (H + B + 0.04), 0.02], color: DARK }, { shape: plate(0.1, OPEN.h + 2 * B + 0.16, 0.11), at: [s * (W + B + 0.04), 0, 0.02], color: DARK });
    // Lattice on the sides, and brass studs.
    for (let i = 0; i < 5; i++) all.push({ shape: plate(B - 0.12, 0.045, 0.05, 0.012), at: [s * (W + B / 2 + 0.03), (i - 2) * 0.36, 0.24], color: GOLD });
    for (let i = 0; i < 4; i++) all.push({ shape: plate(0.045, 0.32, 0.05, 0.012), at: [s * (W + B / 2 + 0.03 + (i % 2 ? 0.05 : -0.05)), (i - 1.5) * 0.36, 0.24], color: GOLD });
    for (let i = 0; i < 9; i++) if (Math.abs(i - 4) > 1 || s > 0) all.push({ shape: new SphereGeometry(0.05, 8, 5), size: [1, 1, 0.6], at: [(i - 4) * 0.37, s * (H + 0.17), 0.25], color: GOLD });
    for (const y of [1, -1]) { all.push({ shape: plate(0.4, 0.4, 0.09, 0.04), at: [s * (W + 0.17), y * (H + 0.17), 0.22], color: GOLD }); if (y < 0) all.push({ shape: new CylinderGeometry(0.13, 0.13, 0.05, 16), at: [s * (W + 0.17), y * (H + 0.17), 0.37], turn: [Math.PI / 2, 0, 0], color: CREAM }, { shape: new TorusGeometry(0.06, 0.02, 5, 14, 4.6), at: [s * (W + 0.17), y * (H + 0.17), 0.4], color: "#f0679a" }); }
    // A lantern hangs from each end of the roof.
    const x = s * (W + 0.17), y = H - 0.02; all.push({ shape: new CylinderGeometry(0.012, 0.012, 0.4, 5), at: [x, y + 0.1, 0.42], color: DARK }, { shape: new SphereGeometry(0.17, 14, 9), size: [1, 1.12, 0.75], at: [x, y - 0.18, 0.42], color: "#ff6a3c", glow: 0.8 });
    for (const k of [1, -1]) all.push({ shape: new CylinderGeometry(0.09, 0.09, 0.05, 12), size: [1, 1, 0.75], at: [x, y - 0.18 + k * 0.19, 0.42], color: DARK }); all.push({ shape: new CylinderGeometry(0.03, 0.05, 0.16, 7), at: [x, y - 0.5, 0.42], color: GOLD });
  }
  // The roof: a row of round tiles that bends up at its ends.
  const many = 15; for (let i = 0; i < many; i++) { const u = (i / (many - 1)) * 2 - 1, x = u * (W + 0.42), up = 0.2 * u * u * u * u; all.push({ shape: new CylinderGeometry(0.115, 0.135, 0.5, 9), at: [x, H + 0.52 + up, 0.24], turn: [0.55, 0, -u * 0.16], color: i % 2 ? JADE : "#28957a" }, { shape: new CylinderGeometry(0.1, 0.1, 0.04, 10), at: [x + u * 0.03, H + 0.3 + up, 0.38], turn: [Math.PI / 2 + 0.55 - 1.2, 0, 0], color: GOLD }); }
  all.push({ shape: plate(2 * W + 0.3, 0.12, 0.14), at: [0, H + 0.76, 0.06], color: RED }, { shape: new SphereGeometry(0.12, 12, 8), at: [0, H + 0.88, 0.13], color: GOLD });
  // The bowl below, with noodles, an egg and two chopsticks.
  const y = -H - 0.62; all.push({ shape: lathe([[0.16, 0], [0.18, 0.02], [0.17, 0.07], [0.3, 0.13], [0.43, 0.29], [0.47, 0.46], [0.45, 0.47], [0.4, 0.42]], 26), size: [1, 1, 0.58], at: [0, y, 0.24], color: CREAM }, { shape: lathe([[0.452, 0.34], [0.482, 0.36], [0.486, 0.42], [0.47, 0.43]], 26), size: [1, 1, 0.58], at: [0, y, 0.24], color: BLUE });
  for (let i = 0; i < 9; i++) { const u = (i - 4) / 4; all.push({ shape: new TorusGeometry(0.1, 0.028, 6, 12), size: [1, 1.2, 1], at: [u * 0.34, y + 0.46, 0.27 + 0.06 * (1 - u * u)], turn: [0.3, i * 1.3, 0], color: i % 2 ? NOODLE : "#ffeab4" }); }
  all.push({ shape: new SphereGeometry(0.13, 12, 8), size: [1, 1.1, 0.6], at: [0.17, y + 0.55, 0.36], color: "#fffaf0" }, { shape: new SphereGeometry(0.065, 10, 6), at: [0.17, y + 0.54, 0.42], color: "#ffa51f" });
  for (const [x, turn] of [[-0.28, 0.75], [-0.2, 0.6]]) all.push({ shape: new CylinderGeometry(0.026, 0.014, 0.85, 7), at: [x - 0.2, y + 0.7, 0.4], turn: [0.1, 0, turn], color: RED });
  return frameOf(all);
}
