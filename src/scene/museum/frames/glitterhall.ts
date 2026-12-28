import { BoxGeometry, OctahedronGeometry, SphereGeometry, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

/** Mirrored dance floor tiles, pearls and the four stones on Madame Glitz's crown. */
export function frame(): BufferGeometry {
  const pieces: Piece[] = [], rail = new BoxGeometry(), gem = new OctahedronGeometry(1), pearl = new SphereGeometry(1, 8, 5);
  const colors = ["#ff70cd", "#8fedff", "#ffedba", "#bf9aff", "#fff5fc"];
  const X = OPEN.w / 2 + 0.15, Y = OPEN.h / 2 + 0.15;
  for (const vertical of [false, true]) for (const sign of [-1, 1]) {
    const span = vertical ? Y : X, count = vertical ? 10 : 16;
    const add = (along: number, out: number, z: number, item: Omit<Piece, "at">) => {
      const cross = sign * ((vertical ? X : Y) + out);
      pieces.push({ ...item, at: vertical ? [cross, along, z] : [along, cross, z] });
    };
    add(0, 0, 0.14, { shape: rail, size: vertical ? [0.3, 2*span, 0.26] : [2*span, 0.3, 0.26], color: "#54205e" });
    for (let i = 1; i < count; i++) {
      const x = span * (2*i/count - 1);
      add(x, 0, 0.29, { shape: rail, size: [0.14, 0.14, 0.06], turn: [0, 0, Math.PI/4], color: colors[(i + (sign+1)) % colors.length], glow: 0.24 });
      add(x, 0.135, 0.28, { shape: pearl, size: 0.047, color: "#fff5cf", glow: 0.34 });
    }
  }
  for (const x of [-X, X]) for (const y of [-Y, Y]) {
    pieces.push({ shape: gem, at: [x, y, 0.23], size: 0.28, color: "#ffc756" },
                { shape: gem, at: [x, y, 0.36], size: 0.18, color: "#ed278a", glow: 0.2 });
  }
  return frameOf(pieces);
}
