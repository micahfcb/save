/** The frame of Laca Land: glazed tiles with a cobalt rim, the four words of the song on enamel signs in the corners, and a trumpet and a cow bell in the middle. */
import { type BufferGeometry, CylinderGeometry, ExtrudeGeometry, LatheGeometry, Shape, SphereGeometry, TorusGeometry, Vector2 } from "three";
import { WORDS } from "../../worlds/songland/kiln.ts";
import { frameOf, OPEN, type Piece } from "./kit.ts";

const CREAM = "#f6ead0", BLUE = "#2350b8", GOLD = "#e0a92e", TEAL = "#17a39b", GREEN = "#5cc08a", PINK = "#ee6fa3";
const lathe = (way: [number, number][], n = 16) => new LatheGeometry(way.map(([r, y]) => new Vector2(r, y)), n);
/** A plate with soft edges. */
const plate = (w: number, h: number, d: number, soft = 0.035) => { const s = new Shape(), x = w / 2 - soft, y = h / 2 - soft; s.moveTo(-x, -y).lineTo(x, -y).lineTo(x, y).lineTo(-x, y).closePath(); return new ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: soft, bevelThickness: soft, bevelSegments: 1 }); };
export function frame(): BufferGeometry {
  const W = OPEN.w / 2, H = OPEN.h / 2, B = 0.34, all: Piece[] = [], tiles = 9, rows = 5;
  // A cobalt rail inside and a teal one outside, and tiles between them.
  for (const s of [1, -1]) {
    all.push({ shape: plate(OPEN.w + 0.16, 0.09, 0.2), at: [0, s * (H + 0.035), 0.08], color: BLUE }, { shape: plate(0.09, OPEN.h + 0.16, 0.2), at: [s * (W + 0.035), 0, 0.08], color: BLUE });
    all.push({ shape: plate(OPEN.w + 2 * B + 0.2, 0.1, 0.13), at: [0, s * (H + B + 0.05), 0.03], color: TEAL }, { shape: plate(0.1, OPEN.h + 2 * B + 0.2, 0.13), at: [s * (W + B + 0.05), 0, 0.03], color: TEAL });
    for (let i = 0; i < tiles; i++) { const x = ((i + 0.5) / tiles - 0.5) * OPEN.w; all.push({ shape: plate(OPEN.w / tiles - 0.02, B - 0.07, 0.1), at: [x, s * (H + 0.1 + (B - 0.07) / 2), 0.05], color: i % 2 ? GREEN : CREAM }); if (i % 2 === 0) all.push({ shape: new SphereGeometry(0.055, 8, 5), size: [1, 1, 0.45], at: [x, s * (H + 0.24), 0.19], color: i % 4 ? BLUE : PINK }); }
    for (let i = 0; i < rows; i++) { const y = ((i + 0.5) / rows - 0.5) * OPEN.h; all.push({ shape: plate(B - 0.07, OPEN.h / rows - 0.02, 0.1), at: [s * (W + 0.1 + (B - 0.07) / 2), y, 0.05], color: i % 2 ? GREEN : CREAM }); if (i % 2 === 0) all.push({ shape: new SphereGeometry(0.055, 8, 5), size: [1, 1, 0.45], at: [s * (W + 0.24), y, 0.19], color: i % 4 ? BLUE : PINK }); }
  }
  // The four words, one in each corner, on enamel.
  WORDS.forEach((w, i) => {
    const x = (i % 3 ? 1 : -1) * (W + 0.2), y = (i < 2 ? 1 : -1) * (H + 0.2), s = new Shape(w.cut.map(([u, v]) => new Vector2(u * 0.5, v * 0.5)));
    all.push({ shape: new CylinderGeometry(0.42, 0.44, 0.14, 24), at: [x, y, 0.24], turn: [Math.PI / 2, 0, 0], color: CREAM }, { shape: new CylinderGeometry(0.345, 0.345, 0.17, 24), at: [x, y, 0.25], turn: [Math.PI / 2, 0, 0], color: w.color }, { shape: new ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.015, bevelSegments: 1 }), at: [x, y, 0.33], color: "#fffaf0" });
    for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; all.push({ shape: new SphereGeometry(0.032, 6, 4), at: [x + Math.sin(a) * 0.385, y + Math.cos(a) * 0.385, 0.32], color: "#fff3cf", glow: 0.5 }); }
  });
  // Above a trumpet that toots, between two leaves, and below his bell.
  const horn = lathe([[0.05, 0], [0.04, 0.1], [0.045, 0.4], [0.09, 0.62], [0.19, 0.76], [0.21, 0.8], [0.19, 0.8], [0.05, 0.6], [0.001, 0.55]], 18);
  all.push({ shape: horn, at: [-0.4, H + 0.3, 0.3], turn: [0, 0, -Math.PI / 2 + 0.16], color: GOLD }, { shape: new TorusGeometry(0.13, 0.032, 7, 18), size: [1.35, 1, 1], at: [-0.12, H + 0.27, 0.3], turn: [0, 0, 0.16], color: GOLD });
  for (const s of [1, -1]) all.push({ shape: new SphereGeometry(0.2, 10, 6), size: [1, 0.36, 0.3], at: [s * 0.66, H + 0.3, 0.2], turn: [0, 0, s * 0.35], color: TEAL });
  all.push({ shape: lathe([[0.27, 0], [0.28, 0.03], [0.24, 0.08], [0.2, 0.28], [0.11, 0.38], [0.001, 0.4]], 18), size: [1, 1, 0.62], at: [0, -H - 0.46, 0.34], color: GOLD }, { shape: new TorusGeometry(0.075, 0.028, 6, 12), at: [0, -H - 0.04, 0.34], color: BLUE }, { shape: new SphereGeometry(0.06, 8, 6), at: [0, -H - 0.47, 0.36], color: BLUE });
  return frameOf(all);
}
