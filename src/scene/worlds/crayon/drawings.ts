/** The crayon drawings on the sheets at the fridge and on the folded cards, on one canvas. */
import { CanvasTexture, LinearFilter, LinearMipmapLinearFilter } from "three";
import { Pen, type P2 } from "../chalk/pen.ts";
import { Crayon, cat, cloud, flower, house, rainbow, sun, type Color } from "./pen.ts";

const SIDE = 2048, { smooth, circle } = Pen;
type Cell = readonly [number, number, number, number];
/** Where each drawing is: left, top, width, height, in 2048ths. */
export const CELLS = { castle: [0, 0, 1024, 717], sea: [1024, 0, 1024, 717], cat: [0, 717, 680, 884], rocket: [680, 717, 680, 884], garden: [1360, 717, 680, 884], bug: [0, 1601, 592, 444], fish: [592, 1601, 592, 444] } as const satisfies Record<string, Cell>;
export type Drawing = keyof typeof CELLS;

const grass = (pen: Crayon, wide: number, y: number, high: number) => { pen.line(Array.from({ length: Math.round(wide / 11) }, (_, i): P2 => [12 + i * 11, y - (i % 2 ? high * (0.55 + pen.roll() * 0.6) : 0)]), "green", 9, 0.92, 2, 0.2); };
const star = (pen: Crayon, x: number, y: number, r: number, color: Color) => { const at = (i: number): P2 => { const a = -Math.PI / 2 + r + i * Math.PI * 0.8; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; }; pen.line([0, 1, 2, 3, 4, 5].map(at), color, 8, 0.95); };
const DRAW: Record<Drawing, (pen: Crayon) => void> = {
  castle(pen) {
    pen.fill([[20, 24], [1000, 24], [1000, 210], [20, 180]], "sky", 24, 0.42, 0.06, 1.25); sun(pen, 118, 122, 62, 13); rainbow(pen, 560, 600, 460, 30, 0.98); house(pen, 330, 610, 230, 13, "rose", "blue"); house(pen, 650, 610, 170, 12, "lemon", "pink"); cloud(pen, 840, 150, 62, 11, "blue"); cloud(pen, 420, 86, 40, 10, "blue");
    flower(pen, 90, 640, 52, 260, 10, "pink"); flower(pen, 905, 640, 64, 330, 11, "lilac"); flower(pen, 790, 640, 38, 170, 9, "blue"); pen.fill([[10, 612], [1012, 606], [1010, 700], [14, 700]], "leaf", 20, 0.66, 0.1, 0.95); grass(pen, 1010, 640, 46);
  },
  sea(pen) {
    sun(pen, 890, 130, 66, 13); cloud(pen, 230, 120, 58, 11, "blue"); pen.thing([[470, 90], [476, 400], [250, 400]], "pink", "pink", 13, 0.8).thing([[505, 150], [690, 400], [508, 400]], "lemon", "blue", 12, 0.8, 0.5).line([[490, 66], [490, 450]], "brown", 15); pen.thing(smooth([[230, 440], [740, 434], [650, 545], [320, 548]], true, 5), "lilac", "blue", 13, 0.8, 0.1); for (const x of [380, 490, 600]) pen.thing(circle(x, 488, 22, 22, 14), "lemon", "brown", 9, 0.9);
    for (const [y, c] of [[545, "sky"], [600, "blue"], [655, "sky"]] as const) { const wave = Array.from({ length: 80 }, (_, i): P2 => [i * 13, y - Math.abs(Math.sin(i * 0.27 + y)) * 36]); pen.line(wave, c, 15, 0.95); } pen.fill([[12, 580], [1012, 580], [1012, 704], [12, 704]], "sky", 24, 0.5, 0.08, 1.05); pen.thing(smooth([[800, 640], [850, 600], [920, 640], [850, 672]], true, 5), "leaf", "green", 10, 0.9).thing([[806, 640], [770, 612], [772, 668]], "leaf", "green", 9, 0.9);
  },
  cat(pen) { pen.fill([[24, 720], [656, 712], [650, 866], [26, 866]], "leaf", 26, 0.55, 0.12, 1.1); cat(pen, 330, 770, 500, 14); house(pen, 105, 800, 100, 8, "lemon", "blue"); cloud(pen, 540, 96, 44, 10, "blue"); star(pen, 90, 110, 34, "lemon"); flower(pen, 612, 820, 34, 130, 8, "pink"); grass(pen, 670, 846, 40); },
  rocket(pen) {
    pen.fill([[18, 18], [662, 18], [662, 866], [18, 866]], "blue", 30, 0.34, -0.9, 1.5); const g = pen.g; g.save(); g.translate(350, 430); g.rotate(0.2); for (const s of [-1, 1]) pen.thing([[s * 88, 60], [s * 190, 250], [s * 74, 200]], "pink", "pink", 14, 0.9, s); pen.thing(smooth([[0, -330], [92, -170], [104, 70], [66, 210], [-66, 210], [-104, 70], [-92, -170]], true, 6), "lemon", "black", 14, 0.8, 0.3); pen.thing(circle(0, -90, 52, 52, 22), "sky", "blue", 13, 0.9).thing(circle(4, 50, 32, 32, 18), "sky", "blue", 11, 0.9); for (const x of [-44, 0, 44]) pen.line([[x, 226], [x * 1.4 + 14, 290], [x * 1.3 - 12, 330], [x * 1.7, 390]], "pink", 17, 0.95); g.restore();
    for (const [x, y, r, c] of [[110, 130, 36, "lemon"], [560, 170, 28, "pink"], [90, 640, 30, "lemon"], [600, 610, 36, "lemon"], [540, 800, 26, "lilac"]] as const) star(pen, x, y, r, c); pen.thing(circle(130, 380, 62, 58, 22), "lilac", "lilac", 12, 0.85).line(circle(130, 380, 104, 26, 26), "pink", 10);
  },
  garden(pen) { sun(pen, 560, 118, 60, 13); cloud(pen, 190, 100, 50, 10, "blue"); flower(pen, 150, 800, 96, 440, 14, "pink"); flower(pen, 390, 810, 118, 560, 15, "lilac"); flower(pen, 580, 800, 78, 320, 13, "blue"); pen.fill([[14, 770], [664, 764], [664, 870], [14, 870]], "leaf", 24, 0.62, 0.1, 1); grass(pen, 670, 800, 60); for (const s of [-1, 1]) pen.thing(circle(110 + s * 34, 250, 32, 24, 14), "lilac", "blue", 8, 0.8).thing(circle(110 + s * 26, 288, 22, 18, 12), "rose", "blue", 7, 0.8); pen.line([[110, 228], [110, 314]], "black", 11); },
  bug(pen) { pen.fill([[16, 340], [576, 330], [576, 428], [16, 428]], "leaf", 22, 0.6, 0.1, 1); const body = smooth([[120, 340], [150, 190], [300, 120], [440, 190], [470, 340]], true, 6); pen.thing(body, "pink", "black", 13, 0.85, 0.5).line([[300, 124], [298, 338]], "black", 11); for (const [x, y] of [[215, 200], [225, 285], [375, 195], [385, 285]]) pen.thing(circle(x, y, 24, 24, 14), "black", "black", 9, 1); pen.thing(circle(500, 285, 56, 56, 20), "black", "black", 11, 0.85); for (const s of [0, 1]) pen.line(smooth([[510 + s * 20, 236], [520 + s * 30, 190], [545 + s * 24, 176]]), "black", 9); },
  fish(pen) { for (const y of [70, 390]) pen.line(Array.from({ length: 46 }, (_, i): P2 => [i * 13, y - Math.abs(Math.sin(i * 0.3)) * 30]), "sky", 14, 0.9); pen.thing(smooth([[90, 230], [200, 120], [360, 130], [460, 226], [360, 320], [200, 330]], true, 6), "sky", "blue", 14, 0.8).thing([[452, 226], [556, 140], [548, 316]], "lilac", "blue", 13, 0.85); pen.thing(circle(180, 200, 24, 24, 14), "lemon", "black", 9, 0.9); for (const x of [270, 330, 390]) pen.line(circle(x, 226, 26, 62, 12, -1.3, 1.3), "pink", 12, 0.95); },
};
export function drawSheets(even: number): CanvasTexture {
  const canvas = document.createElement("canvas"), g = canvas.getContext("2d")!; canvas.width = canvas.height = SIDE; g.fillStyle = "#fff"; g.fillRect(0, 0, SIDE, SIDE);
  const pen = new Crayon(g, 5); for (const [name, [x, y, w, h]] of Object.entries(CELLS) as [Drawing, Cell][]) { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y); DRAW[name](pen); g.restore(); }
  const t = new CanvasTexture(canvas); t.flipY = false; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.anisotropy = even; return t;
}
