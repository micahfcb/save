/** The lower bunk's quilt, ladder and planet lamps surround the picture. */
import { BoxGeometry, CylinderGeometry, ExtrudeGeometry, Shape, SphereGeometry, TorusGeometry, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

const W = OPEN.w / 2, H = OPEN.h / 2;
const WOOD = "#bb7644", END = "#884b37", STITCH = "#c8bdff", INK = "#202455";
const PATCHES = ["#465aab", "#6556a9", "#447eae", "#7161b6", "#355388"];

export function frame(): BufferGeometry {
  const pieces: Piece[] = [];
  const box = new BoxGeometry(1, 1, 1);
  const bead = new SphereGeometry(1, 12, 8);
  const peg = new CylinderGeometry(1, 1, 1, 10);
  const orbit = new TorusGeometry(1, 0.085, 6, 22);
  const star = new Shape();
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 5, r = i % 2 ? 0.46 : 1;
    star[i === 0 ? "moveTo" : "lineTo"](Math.sin(a) * r, Math.cos(a) * r);
  }
  const charm = new ExtrudeGeometry(star, { depth: 0.22, bevelEnabled: false });
  const put = (shape: BufferGeometry, color: string, at: Piece["at"], size: Piece["size"], more: Pick<Piece, "turn" | "glow"> = {}) => pieces.push({ shape, at, color, size, ...more });

  for (const side of [-1, 1]) {
    const y = side * (H + 0.17);
    const x = side * (W + 0.19);
    put(box, INK, [0, y, 0.13], [OPEN.w + 0.02, 0.34, 0.22]);
    put(box, INK, [x, 0, 0.13], [0.38, OPEN.h + 0.68, 0.22]);
    put(box, END, [0, side * (H + 0.34), 0.2], [OPEN.w + 0.96, 0.10, 0.22]);
    put(box, WOOD, [0, side * (H + 0.39), 0.28], [OPEN.w + 0.90, 0.08, 0.20]);
    put(box, WOOD, [side * (W + 0.42), 0, 0.22], [0.15, OPEN.h + 0.98, 0.31]);
    put(box, "#e4a05f", [side * (W + 0.42), 0, 0.395], [0.042, OPEN.h + 0.84, 0.035]);
    put(bead, "#efa363", [side * (W + 0.42), H + 0.49, 0.23], [0.117, 0.14, 0.117]);
    put(peg, END, [side * (W + 0.42), -H - 0.41, 0.23], [0.106, 0.15, 0.106]);
    for (let i = 0; i < 8; i++) {
      const patchX = (i - 3.5) * 0.4;
      put(box, PATCHES[(i + (side === 1 ? 2 : 0)) % PATCHES.length], [patchX, y, 0.255], [0.39, 0.295, 0.07]);
      for (const dx of [-0.125, 0, 0.125]) put(box, STITCH, [patchX + dx, y - side * 0.108, 0.293], [0.057, 0.011, 0.008]);
      if (i % 2 === 0) put(charm, "#fdd785", [patchX, y + side * 0.01, 0.295], 0.073, { turn: [0, 0, i * 0.32], glow: 0.18 });
    }
  }

  for (const y of [-0.79, -0.41, -0.03, 0.35, 0.73]) {
    put(box, "#744938", [W + 0.17, y, 0.38], [0.35, 0.091, 0.15]);
    put(box, "#63c6b8", [W + 0.17, y + 0.017, 0.465], [0.31, 0.054, 0.035]);
  }
  put(box, WOOD, [W + 0.05, 0, 0.389], [0.085, 1.91, 0.12], { turn: [0, 0, -0.015] });

  const planets = [[-W - 0.2, H + 0.25, "#53c7be"], [0, H + 0.45, "#fbd36c"], [-W - 0.18, -H - 0.22, "#da96c7"]] as const;
  for (const [i, [x, y, color]] of planets.entries()) {
    put(peg, "#f4d79b", [x, y + 0.135, 0.31], [0.016, 0.14, 0.016]);
    put(bead, color, [x, y, 0.355], [0.135, 0.135, 0.125], { glow: 0.28 });
    if (i !== 1) put(orbit, i ? "#ca8df4" : "#ffc374", [x, y, 0.393], [0.184, 0.093, 0.081], { turn: [0.12, 0, i ? 0.36 : -0.44], glow: 0.25 });
  }
  for (const y of [-0.64, -0.26, 0.16, 0.58]) {
    put(charm, "#ecd896", [-W - 0.205, y, 0.288], 0.109, { turn: [0, 0, y], glow: 0.29 });
    put(box, "#6979c7", [-W - 0.2, y - 0.17, 0.245], [0.31, 0.009, 0.025]);
  }

  const result = frameOf(pieces);
  for (const shape of [box, bead, peg, orbit, charm]) shape.dispose();
  return result;
}
