/** The chalk drawings on all blackboards, on one canvas. */
import { CanvasTexture, LinearFilter, LinearMipmapLinearFilter } from "three";
import { Pen, type Color, type P2 } from "./pen.ts";

const SIDE = 2048;
type Cell = readonly [number, number, number, number];
/** Where each drawing is: left, top, width, height, in 2048ths. */
export const CELLS = { rainbow: [0, 0, 2048, 800], town: [0, 800, 1024, 640], sea: [1024, 800, 1024, 640], garden: [0, 1440, 768, 608], space: [768, 1440, 768, 608], star: [1536, 1440, 512, 304], bird: [1536, 1744, 512, 304] } as const satisfies Record<string, Cell>;
export type Drawing = keyof typeof CELLS;

const box = (x: number, y: number, w: number, h: number): P2[] => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], shut = (p: readonly P2[]): P2[] => [...p, p[0]];
/** A shape with bare slate below, rubbed color in it and a line around it. */
function piece(pen: Pen, shape: readonly P2[], fill: Color, line: Color = "white", wide = 9, hard = 0.6, turn = -0.7): void { pen.clear(shape).rub(shape, fill, hard, turn).line(shut(shape), line, wide); }
function cloud(pen: Pen, x: number, y: number, r: number, color: Color = "white"): void { const line = Pen.smooth([[x - r * 1.6, y + r * 0.35], [x - r * 1.5, y - r * 0.3], [x - r * 0.8, y - r * 0.5], [x - r * 0.2, y - r], [x + r * 0.6, y - r * 0.65], [x + r * 1.2, y - r * 0.5], [x + r * 1.6, y + r * 0.1], [x + r * 1.3, y + r * 0.4]], true, 6); pen.clear(line).rub(line, color, 0.62, -0.25).line(line, "white", 8); }
function house(pen: Pen, x: number, y: number, w: number, h: number, wall: Color, roof: Color): void {
  piece(pen, box(x, y - h, w, h), wall, "white", 8, 0.5); piece(pen, [[x - w * 0.12, y - h], [x + w * 0.5, y - h - w * 0.55], [x + w * 1.12, y - h]], roof, "white", 8, 0.7, 0.5);
  piece(pen, box(x + w * 0.38, y - h * 0.42, w * 0.26, h * 0.42), "cream", "white", 6, 0.75);
  for (const k of [0.12, 0.66]) { const s = w * 0.2, a = x + w * k, b = y - h * 0.82; piece(pen, box(a, b, s, s), "white", "white", 5, 0.8); pen.line([[a + s / 2, b], [a + s / 2, b + s]], "white", 4).line([[a, b + s / 2], [a + s, b + s / 2]], "white", 4); }
}
function tree(pen: Pen, x: number, y: number, r: number, color: Color): void { pen.line([[x, y], [x + r * 0.06, y - r * 1.3]], "cream", r * 0.17, 0.85); const top = Pen.circle(x, y - r * 2, r, r * 1.05, 22); pen.clear(top).rub(top, color, 0.5, 0.6); const n = 90; pen.line(Array.from({ length: n }, (_, i): P2 => { const a = i * 0.62, k = r * (0.25 + 0.75 * i / n); return [x + Math.cos(a) * k * (0.9 + pen.roll() * 0.2), y - r * 2 + Math.sin(a) * k * (0.9 + pen.roll() * 0.2)]; }), color, 7, 0.9, 1); }
function flower(pen: Pen, x: number, y: number, r: number, high: number, color: Color): void {
  pen.line(Pen.smooth([[x + r * 0.3, y], [x - r * 0.15, y - high * 0.5], [x, y - high]]), "mint", 9); for (const s of [-1, 1]) { const leaf = Pen.smooth([[x, y - high * 0.3], [x + s * r * 0.7, y - high * 0.52], [x + s * r * 1.15, y - high * 0.5], [x + s * r * 0.6, y - high * 0.32]], true, 4); piece(pen, leaf, "mint", "mint", 5); }
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.3; piece(pen, Pen.circle(x + Math.cos(a) * r * 0.68, y - high + Math.sin(a) * r * 0.68, r * 0.4, r * 0.4, 14), color, "white", 5, 0.75); } piece(pen, Pen.circle(x, y - high, r * 0.36, r * 0.36, 14), "cream", "white", 6, 0.95);
}
const DRAW: Record<Drawing, (pen: Pen) => void> = {
  rainbow(pen) {
    pen.wipe([[0, 170], [2048, 90]], 260, 0.10).wipe([[0, 520], [2048, 600]], 240, 0.08);
    const bands: Color[] = ["pink", "cream", "mint", "sky", "lilac"]; bands.forEach((color, i) => { const r = 690 - i * 62; for (let k = 0; k < 3; k++) pen.line(Pen.circle(1024, 830, r - k * 17, (r - k * 17) * 1.02, 70, Math.PI, Math.PI * 2), color, 21, 0.62 + 0.1 * k, 2, 0.16); });
    const hill = (y: number, high: number, k: number): P2[] => [[-20, 820], ...Array.from({ length: 42 }, (_, i): P2 => [i * 52 - 20, y - high * (0.5 + 0.5 * Math.sin(i * 0.31 + k)) - high * 0.3 * Math.sin(i * 0.13 + k * 2)]), [2090, 820]]; piece(pen, hill(690, 90, 1.2), "lilac", "white", 9, 0.42); piece(pen, hill(775, 80, 3.4), "mint", "white", 10, 0.5);
    cloud(pen, 300, 205, 82); cloud(pen, 1730, 160, 92, "sky"); cloud(pen, 1470, 90, 40);
    // A balloon in stripes, and a rocket.
    const b: P2 = [175, 430], skin = Pen.smooth([[b[0], b[1] - 118], [b[0] + 100, b[1] - 60], [b[0] + 92, b[1] + 26], [b[0] + 28, b[1] + 104], [b[0] - 28, b[1] + 104], [b[0] - 92, b[1] + 26], [b[0] - 100, b[1] - 60]], true, 6); pen.clear(skin).rub(skin, "white", 0.55); pen.g.save(); pen.g.beginPath(); skin.forEach(([x, y]) => pen.g.lineTo(x, y)); pen.g.clip(); for (const k of [-1, 0, 1]) pen.rub(box(b[0] + k * 74 - 20, b[1] - 130, 40, 250), "pink", 0.95, 1.5); pen.g.restore(); pen.line(skin, "white", 9).line([[b[0] - 26, b[1] + 106], [b[0] - 18, b[1] + 150]], "white", 5).line([[b[0] + 26, b[1] + 106], [b[0] + 18, b[1] + 150]], "white", 5); piece(pen, box(b[0] - 24, b[1] + 150, 48, 34), "cream", "white", 6, 0.8);
    const g = pen.g; g.save(); g.translate(1880, 430); g.rotate(0.42); const body = Pen.smooth([[0, -130], [44, -60], [48, 40], [30, 92], [-30, 92], [-48, 40], [-44, -60]], true, 6); for (const s of [-1, 1]) piece(pen, [[s * 40, 30], [s * 92, 110], [s * 34, 88]], "pink", "white", 8, 0.8); piece(pen, body, "white", "white", 9, 0.72); piece(pen, Pen.circle(0, -30, 22, 22, 18), "sky", "white", 7, 0.9); g.restore(); for (const [x, y, r] of [[1808, 566, 30], [1772, 620, 40], [1716, 668, 48]] as const) pen.spiral(x, y, r, 2.2, "white", 8, 1);
    for (const [x, y, r, c] of [[470, 90, 26, "cream"], [600, 210, 18, "white"], [90, 110, 24, "pink"], [1960, 90, 26, "cream"], [1600, 270, 20, "white"], [420, 330, 16, "sky"], [1985, 250, 16, "pink"], [760, 80, 16, "sky"], [1290, 60, 18, "pink"]] as const) pen.star(x, y, r, c, 7, r);
  },
  town(pen) {
    pen.wipe([[0, 120], [1024, 210]], 200, 0.1); const ground = Pen.smooth([[-10, 560], [260, 535], [520, 560], [800, 530], [1034, 556]]); cloud(pen, 210, 130, 62); cloud(pen, 770, 95, 50, "lilac"); house(pen, 90, 565, 190, 190, "sky", "pink"); house(pen, 700, 560, 210, 215, "pink", "lilac"); house(pen, 330, 575, 150, 300, "cream", "sky"); tree(pen, 595, 570, 66, "mint"); tree(pen, 960, 570, 44, "mint");
    for (const [x, y, r] of [[430, 150, 16], [462, 112, 24], [512, 72, 32]] as const) pen.spiral(x, y, r, 2, "white", 7); pen.line(ground, "white", 11).rub([...ground, [1034, 650], [-10, 650]], "mint", 0.4, 0.1); pen.star(560, 200, 22, "cream", 7).star(950, 230, 18, "white", 6).star(60, 260, 18, "white", 6);
  },
  sea(pen) {
    pen.wipe([[0, 200], [1024, 120]], 220, 0.1); pen.spiral(820, 150, 80, 3.4, "cream", 12); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; pen.line([[820 + Math.cos(a) * 100, 150 + Math.sin(a) * 100], [820 + Math.cos(a) * 138, 150 + Math.sin(a) * 138]], "cream", 9); }
    piece(pen, [[330, 90], [335, 380], [130, 380]], "pink", "white", 10, 0.7); piece(pen, [[360, 140], [510, 380], [362, 380]], "white", "white", 10, 0.7, 0.6); pen.line([[347, 70], [347, 430]], "cream", 12); piece(pen, Pen.smooth([[110, 412], [560, 412], [470, 505], [200, 505]], true, 5), "lilac", "white", 10, 0.7);
    for (const [y, color] of [[490, "sky"], [545, "white"], [600, "sky"]] as const) { const wave = Array.from({ length: 86 }, (_, i): P2 => [i * 12.2 - 6, y - Math.abs(Math.sin(i * 0.262 + y)) * 34]); pen.rub([...wave, [1034, y + 40], [-10, y + 40]], "sky", 0.36, 0.05).line(wave, color, 10); }
    piece(pen, Pen.smooth([[640, 470], [690, 400], [790, 385], [880, 430], [935, 385], [975, 392], [960, 450], [900, 500], [760, 512]], true, 6), "white", "white", 9, 0.6); pen.line(Pen.circle(712, 446, 8, 8, 8), "white", 8); pen.line(Pen.smooth([[735, 380], [735, 335], [700, 318]]), "sky", 8).line(Pen.smooth([[735, 335], [770, 318]]), "sky", 8);
  },
  garden(pen) {
    pen.wipe([[0, 120], [768, 60]], 190, 0.1); cloud(pen, 600, 110, 52); flower(pen, 150, 590, 72, 330, "pink"); flower(pen, 380, 590, 88, 420, "lilac"); flower(pen, 620, 590, 66, 270, "sky"); for (let i = 0; i < 26; i++) { const x = 12 + i * 30, h = 34 + pen.roll() * 44; pen.line([[x, 604], [x + (pen.roll() - 0.5) * 30, 604 - h]], "mint", 8); }
    for (const s of [-1, 1]) { piece(pen, Pen.circle(236 + s * 34, 120, 34, 26, 16), "cream", "white", 6, 0.8); piece(pen, Pen.circle(236 + s * 26, 158, 24, 20, 14), "pink", "white", 6, 0.8); } pen.line([[236, 98], [236, 180]], "white", 9);
  },
  space(pen) {
    pen.wipe([[0, 420], [768, 520]], 220, 0.1); const p = Pen.circle(300, 300, 130, 130, 34); piece(pen, p, "lilac", "white", 11, 0.62); pen.line(Pen.circle(300, 300, 225, 58, 44, 0.12, Math.PI - 0.12), "cream", 17).line(Pen.circle(300, 300, 225, 58, 20, Math.PI + 0.62 - 0.6, Math.PI + 0.62), "cream", 17); piece(pen, Pen.circle(625, 150, 58, 58, 24), "sky", "white", 9, 0.6); piece(pen, Pen.circle(600, 470, 40, 40, 20), "pink", "white", 8, 0.7);
    for (const [x, y, r, c] of [[90, 90, 26, "cream"], [460, 90, 20, "white"], [700, 320, 24, "white"], [120, 520, 24, "pink"], [430, 540, 18, "white"], [700, 560, 18, "cream"]] as const) pen.star(x, y, r, c, 7, r);
  },
  star(pen) { pen.wipe([[0, 200], [512, 130]], 160, 0.12); const at = (i: number): P2 => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 52 : 116; return [256 + Math.cos(a) * r, 160 + Math.sin(a) * r]; }; piece(pen, Array.from({ length: 10 }, (_, i) => at(i)), "pink", "white", 11, 0.8); pen.spiral(75, 215, 42, 2.4, "sky", 8).spiral(437, 95, 42, 2.4, "sky", 8, 2); },
  bird(pen) { pen.wipe([[0, 120], [512, 190]], 170, 0.12); const body = Pen.smooth([[130, 150], [190, 90], [300, 96], [400, 170], [330, 226], [210, 226]], true, 6); piece(pen, body, "sky", "white", 10, 0.75); piece(pen, Pen.smooth([[232, 150], [310, 130], [330, 180], [250, 200]], true, 5), "white", "white", 8, 0.8); piece(pen, [[132, 138], [84, 156], [136, 172]], "pink", "white", 7, 0.9); pen.line(Pen.circle(190, 136, 7, 7, 8), "white", 9).line([[240, 228], [236, 270]], "cream", 8).line([[290, 228], [294, 270]], "cream", 8); cloud(pen, 440, 66, 30); },
};

export function drawBoards(smooth: number): CanvasTexture {
  const canvas = document.createElement("canvas"), g = canvas.getContext("2d")!; canvas.width = canvas.height = SIDE; g.fillStyle = "#000"; g.fillRect(0, 0, SIDE, SIDE);
  const pen = new Pen(g, 5); for (const [name, [x, y, w, h]] of Object.entries(CELLS) as [Drawing, Cell][]) { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y); DRAW[name](pen); g.restore(); }
  pen.dust(8, 0.22); const t = new CanvasTexture(canvas); t.flipY = false; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.anisotropy = smooth; return t;
}
