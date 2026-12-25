/**
 * The printed sheet of the toy factory: house fronts, labels, stamps and marker drawings. It is drawn once while the level loads.
 * A second drawing in gray says how high the tin is pressed: seams, rivets, window frames. It becomes the alpha of the picture.
 */
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RGBAFormat, SRGBColorSpace } from "three";
import { dice } from "../painting/plan.ts";

/** The picture is 2048 points wide on every tier, drawn smaller on low. x, y, w, h from the upper left. */
const SHEET = 2048;
const PLACES = {
  garage: [0, 0, 2048, 416], house: [0, 416, 2048, 416], tank: [0, 832, 1024, 400], can: [1024, 832, 1024, 256], can2: [1024, 1088, 1024, 256], drum: [0, 1232, 1024, 160],
  lid: [0, 1400, 300, 300], top: [308, 1400, 300, 300], roof: [616, 1400, 512, 300], cover: [1140, 1400, 512, 300], window: [1664, 1400, 180, 220], door: [1850, 1400, 190, 300],
  up: [0, 1712, 200, 200], rain: [208, 1712, 200, 200], glass: [416, 1712, 200, 200], plain: [1000, 1780, 40, 40], tag: [1620, 1712, 150, 300],
} as const;
export type PrintName = keyof typeof PLACES;
/** Left, bottom, right, top in the picture, 0 to 1, a hair inside of the edge. */
export const PRINTS = Object.fromEntries(Object.entries(PLACES).map(([k, [x, y, w, h]]) => [k, [(x + 2) / SHEET, (y + h - 2) / SHEET, (x + w - 2) / SHEET, (y + 2) / SHEET]])) as unknown as Record<PrintName, readonly [number, number, number, number]>;

/** The robot is teal, tomato and orange, so the town is cream, dusty green, lilac, straw and navy lines. */
export const INKS = { cream: "#efe6cf", green: "#98a552", lilac: "#9386c4", navy: "#27325c", straw: "#dcb44f", rose: "#c98391", sky: "#c4d5dc", tin: "#c3c7cc", white: "#faf6ea" };
type Pen = CanvasRenderingContext2D;
/** Draws in both pictures: color, and height as a gray from 0 to 1 (0.5 is the sheet itself). */
type Both = { c: Pen; h: Pen };
const gray = (v: number) => `rgb(${Math.round(v * 255)},${Math.round(v * 255)},${Math.round(v * 255)})`;

function plate({ c, h }: Both, x: number, y: number, w: number, d: number, color: string, high = 0.5): void { c.fillStyle = color; c.fillRect(x, y, w, d); h.fillStyle = gray(high); h.fillRect(x, y, w, d); }
/** A pressed line: a ridge of tin with rivets beside it. */
function seam({ c, h }: Both, x: number, y: number, long: number, down = true): void {
  const g = h.createLinearGradient(x - 7, y, down ? x + 7 : x - 7, down ? y : y + 14); g.addColorStop(0, gray(0.5)); g.addColorStop(0.5, gray(0.74)); g.addColorStop(1, gray(0.5)); h.fillStyle = g; h.fillRect(x - 7, y, down ? 14 : long, down ? long : 14);
  c.fillStyle = "rgba(47,58,99,.35)"; c.fillRect(down ? x + 5 : x, down ? y : y + 11, down ? 3 : long, down ? long : 3);
}
function rivet({ c, h }: Both, x: number, y: number, r = 8): void {
  const g = h.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, gray(0.76)); g.addColorStop(0.6, gray(0.68)); g.addColorStop(1, gray(0.5)); h.fillStyle = g; h.beginPath(); h.arc(x, y, r, 0, 7); h.fill();
  c.fillStyle = "rgba(47,58,99,.4)"; c.beginPath(); c.arc(x + 1.5, y + 2, r, 0, 7); c.fill(); c.fillStyle = INKS.tin; c.beginPath(); c.arc(x, y, r - 1, 0, 7); c.fill();
}
/** Places where many hands have rubbed the print off: `count` big soft patches along an edge. The highest gray is bare metal (toy.ts). */
function worn({ c, h }: Both, x: number, y: number, w: number, d: number, count: number, r: () => number): void {
  const spot = (p: Pen, mx: number, my: number, s: number, rgb: string) => { const g = p.createRadialGradient(0, 0, 0, 0, 0, s); g.addColorStop(0, `rgba(${rgb},1)`); g.addColorStop(0.45, `rgba(${rgb},.95)`); g.addColorStop(1, `rgba(${rgb},0)`); p.save(); p.translate(mx, my); p.scale(w < d ? 0.6 : 1.7, w < d ? 1.7 : 0.6); p.fillStyle = g; p.beginPath(); p.arc(0, 0, s, 0, 7); p.fill(); p.restore(); };
  for (let i = 0; i < count; i++) { let mx = x + r() * w, my = y + r() * d; for (let k = 0; k < 3; k++) { const s = 16 + r() * 22; spot(c, mx, my, s, "201,204,208"); spot(h, mx, my, s, "255,255,255"); mx += (r() - 0.5) * (w < d ? 14 : 60); my += (r() - 0.5) * (w < d ? 60 : 14); } }
}
/** A printed window: frame, warm glass with a curtain, a sill. The navy ink sits a little beside the color, as in old tin toys. */
function pane(b: Both, x: number, y: number, w: number, d: number, round = false): void {
  const { c, h } = b, path = (p: Pen, o: number) => { p.beginPath(); if (round) { p.moveTo(x - o, y + d + o); p.lineTo(x - o, y + w / 2); p.arc(x + w / 2, y + w / 2, w / 2 + o, Math.PI, 0); p.lineTo(x + w + o, y + d + o); p.closePath(); } else p.rect(x - o, y - o, w + 2 * o, d + 2 * o); };
  h.fillStyle = gray(0.85); path(h, 12); h.fill(); h.fillStyle = gray(0.38); path(h, 0); h.fill(); c.fillStyle = INKS.white; path(c, 12); c.fill(); const g = c.createLinearGradient(x, y, x + w * 0.4, y + d); g.addColorStop(0, "#7f93b4"); g.addColorStop(0.45, "#b9cbd8"); g.addColorStop(0.5, "#8ea3c0"); g.addColorStop(1, "#d8dfd6"); c.fillStyle = g; path(c, 0); c.fill();
  c.save(); path(c, 0); c.clip(); c.fillStyle = INKS.rose; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w * 0.45, y + d * 0.2, x, y + d * 0.75); c.moveTo(x + w, y); c.quadraticCurveTo(x + w * 0.55, y + d * 0.2, x + w, y + d * 0.75); c.fill(); c.restore();
  c.strokeStyle = INKS.navy; c.lineWidth = 4; c.save(); c.translate(2.5, 2); path(c, 0); c.stroke(); path(c, 12); c.stroke(); c.beginPath(); c.moveTo(x + w / 2, y); c.lineTo(x + w / 2, y + d); c.moveTo(x, y + d * 0.55); c.lineTo(x + w, y + d * 0.55); c.stroke(); c.restore();
}
/** Rows of printed bricks, with a few in another tone. */
function bricks(b: Both, x: number, y: number, w: number, d: number, color: string, other: string, r: () => number): void {
  plate(b, x, y, w, d, color); const { c } = b; for (let j = 0; j * 26 < d; j++) for (let i = -1; i * 56 < w; i++) { const bx = x + i * 56 + (j % 2) * 28; c.save(); c.beginPath(); c.rect(x, y, w, d); c.clip(); if (r() < 0.22) { c.fillStyle = other; c.fillRect(bx + 3, y + j * 26 + 3, 50, 20); } c.strokeStyle = "rgba(47,58,99,.30)"; c.lineWidth = 2.5; c.strokeRect(bx + 2, y + j * 26 + 2, 53, 23); c.restore(); }
}
function star(p: Pen, x: number, y: number, r: number, points = 5, inner = 0.42): void { p.beginPath(); for (let i = 0; i < points * 2; i++) { const a = i / points * Math.PI - Math.PI / 2, q = i % 2 ? r * inner : r; p.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } p.closePath(); }

/** The four sides of a house around its corners, in the order back, left, front, right. */
function house(b: Both, [x, y, w, d]: readonly number[], share: number, look: { wall: string; brick: string; band: string; gate: boolean }, r: () => number): void {
  const { c, h } = b, long = w * share, short = w / 2 - long, sides = [[x, long], [x + long, short], [x + w / 2, long], [x + w / 2 + long, short]];
  bricks(b, x, y, w, d, look.wall, look.brick, r); plate(b, x, y + d - 46, w, 46, look.band, 0.56); plate(b, x, y, w, 34, look.band, 0.62); c.fillStyle = INKS.navy; c.fillRect(x, y + d - 48, w, 4); c.fillRect(x, y + 33, w, 4); seam(b, x, y + 30, w, false);
  worn(b, x, y + 30, w, 12, 9, r); worn(b, x, y + d - 40, w, 34, 11, r); for (const [sx] of sides) worn(b, sx - 8, y, 22, d, 3, r);
  sides.forEach(([sx, sw], i) => {
    seam(b, sx, y, d); for (let k = 0; k < 5; k++) { rivet(b, sx + 20, y + 62 + k * 74); rivet(b, sx + sw - 20, y + 62 + k * 74); }
    const mid = sx + sw / 2;
    if (i === 2 && look.gate) {
      // A gate with pressed ribs, and a round sign with a wheel above it.
      plate(b, mid - 170, y + 150, 340, d - 150, INKS.white, 0.7); for (let k = 0; k < 8; k++) { const gy = y + 162 + k * 32, g = h.createLinearGradient(0, gy, 0, gy + 30); g.addColorStop(0, gray(0.42)); g.addColorStop(0.5, gray(0.72)); g.addColorStop(1, gray(0.42)); h.fillStyle = g; h.fillRect(mid - 156, gy, 312, 30); c.fillStyle = k % 2 ? INKS.lilac : "#978cc0"; c.fillRect(mid - 156, gy, 312, 28); c.fillStyle = "rgba(255,255,255,.35)"; c.fillRect(mid - 156, gy + 4, 312, 5); }
      c.strokeStyle = INKS.navy; c.lineWidth = 5; c.strokeRect(mid - 168, y + 152, 340, d); c.fillStyle = INKS.straw; c.beginPath(); c.arc(mid, y + 96, 50, 0, 7); c.fill(); c.stroke(); c.fillStyle = INKS.navy; star(c, mid, y + 96, 36, 9, 0.72); c.fill(); c.fillStyle = INKS.cream; c.beginPath(); c.arc(mid, y + 96, 13, 0, 7); c.fill();
    } else if (i === 2) {
      pane(b, mid - 190, y + 110, 96, 150, true); pane(b, mid + 94, y + 110, 96, 150, true); plate(b, mid - 54, y + 130, 108, d - 130, INKS.white, 0.75); plate(b, mid - 42, y + 142, 84, d - 142, INKS.lilac, 0.46); c.strokeStyle = INKS.navy; c.lineWidth = 4; c.strokeRect(mid - 40, y + 144, 84, d); c.strokeRect(mid - 28, y + 160, 60, 80); rivet(b, mid + 28, y + 290, 7);
    } else for (let k = 0; k < (sw > 480 ? 3 : 2); k++) pane(b, sx + sw * (k + 0.5) / (sw > 480 ? 3 : 2) - 46, y + 110, 92, 140, !look.gate);
  });
}
/** A label with bands, a big round badge and a row of small signs. */
function label(b: Both, [x, y, w, d]: readonly number[], color: string, band: string, badge: string): void {
  plate(b, x, y, w, d, color); const { c, h } = b; for (const [o, k] of [[0.08, 0.05], [0.86, 0.05], [0.16, 0.015], [0.82, 0.015]]) { c.fillStyle = band; c.fillRect(x, y + d * o, w, d * k); }
  for (let i = 0; i < 6; i++) { const gy = y + (i < 3 ? 0.02 + i * 0.03 : 0.9 + (i - 3) * 0.03) * d, g = h.createLinearGradient(0, gy, 0, gy + d * 0.03); g.addColorStop(0, gray(0.35)); g.addColorStop(0.5, gray(0.8)); g.addColorStop(1, gray(0.35)); h.fillStyle = g; h.fillRect(x, gy, w, d * 0.03); }
  for (const k of [0.25, 0.75]) { const mx = x + w * k, my = y + d * 0.49; c.fillStyle = INKS.white; c.beginPath(); c.ellipse(mx, my, w * 0.15, d * 0.27, 0, 0, 7); c.fill(); c.strokeStyle = INKS.navy; c.lineWidth = 5; c.stroke(); c.fillStyle = badge; star(c, mx, my, d * 0.22, 8, 0.6); c.fill(); c.stroke(); c.fillStyle = INKS.navy; for (let i = -3; i <= 3; i++) if (Math.abs(i) > 0) { c.beginPath(); c.arc(mx + w * 0.25 + i * 16, my + Math.sin(i * 2) * 18, 6, 0, 7); c.fill(); } }
}

function draw(b: Both): void {
  const r = dice(9), { c, h } = b, at = (n: PrintName) => PLACES[n];
  plate(b, 0, 0, SHEET, SHEET, INKS.cream);
  house(b, at("garage"), 0.2755, { wall: INKS.green, brick: "#c8cd94", band: INKS.cream, gate: true }, r); house(b, at("house"), 0.275, { wall: INKS.cream, brick: "#e4d5ae", band: INKS.green, gate: false }, r);
  label(b, at("can"), INKS.lilac, INKS.cream, INKS.straw); label(b, at("can2"), INKS.green, INKS.navy, INKS.rose); for (const n of ["can", "can2"] as const) { const [x, y, w, d] = at(n); worn(b, x, y, w, 20, 5, r); worn(b, x, y + d - 20, w, 20, 5, r); }
  { const [x, y, w, d] = at("tank"); plate(b, x, y, w, d, INKS.cream); for (let i = 0; i < 8; i++) { seam(b, x + i * w / 8, y, d); for (let k = 0; k < 7; k++) { rivet(b, x + i * w / 8 + 18, y + 26 + k * 58, 7); } } plate(b, x, y + d * 0.36, w, d * 0.26, INKS.lilac, 0.6); c.fillStyle = INKS.navy; c.fillRect(x, y + d * 0.36, w, 5); c.fillRect(x, y + d * 0.62, w, 5); c.fillStyle = INKS.white; for (let i = 0; i < 8; i++) { c.beginPath(); c.ellipse(x + (i + 0.5) * w / 8, y + d * 0.5, 17, 26, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(x + (i + 0.5) * w / 8 - 17, y + d * 0.48); c.lineTo(x + (i + 0.5) * w / 8, y + d * 0.38); c.lineTo(x + (i + 0.5) * w / 8 + 17, y + d * 0.48); c.fill(); } worn(b, x, y + d - 30, w, 30, 6, r); worn(b, x, y + d * 0.34, w, 20, 4, r); }
  { const [x, y, w, d] = at("drum"); plate(b, x, y, w, d, INKS.rose); c.strokeStyle = INKS.cream; c.lineWidth = 12; c.beginPath(); for (let i = 0; i <= 16; i++) c.lineTo(x + i * w / 16, y + (i % 2 ? 22 : d - 22)); c.stroke(); c.strokeStyle = INKS.navy; c.lineWidth = 3; c.stroke(); for (let i = 0; i <= 16; i++) rivet(b, x + i * w / 16, y + (i % 2 ? 22 : d - 22), 9); worn(b, x, y, w, 14, 5, r); worn(b, x, y + d - 14, w, 14, 6, r); }
  { const [x, y, w, d] = at("lid"); plate(b, x, y, w, d, INKS.tin); for (let k = 5; k > 0; k--) { const g = k % 2 ? 0.8 : 0.4; h.fillStyle = gray(g); h.beginPath(); h.arc(x + w / 2, y + d / 2, w * 0.09 * k, 0, 7); h.fill(); } }
  { const [x, y, w, d] = at("top"); plate(b, x, y, w, d, INKS.white, 0.5); c.fillStyle = INKS.sky; c.beginPath(); c.arc(x + w / 2, y + d / 2, w * 0.42, 0, 7); c.fill(); c.fillStyle = INKS.lilac; star(c, x + w / 2, y + d / 2, w * 0.36); c.fill(); c.strokeStyle = INKS.navy; c.lineWidth = 5; c.stroke(); worn(b, x + w * 0.3, y + d * 0.3, w * 0.4, d * 0.4, 3, r); }
  { const [x, y, w, d] = at("roof"); plate(b, x, y, w, d, INKS.lilac); for (let i = 0; i <= 8; i++) seam(b, x + 4 + i * (w - 8) / 8, y, d); worn(b, x, y + d - 16, w, 16, 4, r); worn(b, x, y, w, 16, 4, r); }
  // The wall of card: broad stripes and a big shield, so that it reads as cover from far away.
  { const [x, y, w, d] = at("cover"), m = x + w / 2, shield = (p: Pen, k: number) => { p.beginPath(); p.moveTo(m, y + 150 - 104 * k); p.quadraticCurveTo(m + 44 * k, y + 150 - 78 * k, m + 84 * k, y + 150 - 82 * k); p.quadraticCurveTo(m + 92 * k, y + 150 + 50 * k, m, y + 150 + 108 * k); p.quadraticCurveTo(m - 92 * k, y + 150 + 50 * k, m - 84 * k, y + 150 - 82 * k); p.quadraticCurveTo(m - 44 * k, y + 150 - 78 * k, m, y + 150 - 104 * k); };
    plate(b, x, y, w, d, "#ffffff", 0.2); c.save(); c.beginPath(); c.rect(x, y, w, d); c.clip(); c.fillStyle = "#d9b95f"; c.fillRect(x, y, w, d); c.fillStyle = "#efe4c6"; for (let i = -1; i < 7; i++) { c.beginPath(); c.moveTo(x + i * 96 - 30, y + d); c.lineTo(x + i * 96 + 18, y + d); c.lineTo(x + i * 96 + 98, y); c.lineTo(x + i * 96 + 50, y); c.fill(); }
    // The shield stands below the gap in the upper edge. The wall is wider than its picture, so the shield is narrow here.
    c.translate(m, y + d - 112); c.scale(0.68, 0.86); c.translate(-m, -(y + 152)); c.fillStyle = INKS.white; shield(c, 1.14); c.fill(); c.fillStyle = INKS.navy; shield(c, 1); c.fill(); c.fillStyle = INKS.lilac; shield(c, 0.82); c.fill(); c.fillStyle = INKS.white; star(c, m, y + 146, 44); c.fill(); c.restore(); }
  { const [x, y, w, d] = at("window"); plate(b, x, y, w, d, "#ffffff", 0.2); c.fillStyle = "#4a4e78"; c.fillRect(x + 12, y + 12, w - 24, d - 24); c.strokeStyle = INKS.white; c.lineWidth = 9; c.strokeRect(x + 14, y + 14, w - 28, d - 28); c.beginPath(); c.moveTo(x + w / 2, y + 14); c.lineTo(x + w / 2 + 3, y + d - 14); c.moveTo(x + 14, y + d / 2); c.lineTo(x + w - 14, y + d / 2 - 4); c.stroke(); }
  { const [x, y, w, d] = at("door"); plate(b, x, y, w, d, "#ffffff", 0.2); c.fillStyle = INKS.green; c.fillRect(x + 8, y + 8, w - 16, d); c.strokeStyle = INKS.navy; c.lineWidth = 7; c.strokeRect(x + 12, y + 12, w - 24, d); c.beginPath(); c.arc(x + w - 42, y + d * 0.55, 10, 0, 7); c.stroke(); }
  // Stamps of the box, in one navy ink on paper: this side up, keep dry, handle with care.
  for (const n of ["up", "rain", "glass"] as const) { const [x, y, w, d] = at(n), m = x + w / 2; plate(b, x, y, w, d, "#ffffff", 0.2); c.strokeStyle = c.fillStyle = INKS.navy; c.lineWidth = 9; c.lineCap = "round"; c.strokeRect(x + 14, y + 14, w - 28, d - 28);
    if (n === "up") for (const o of [-34, 34]) { c.beginPath(); c.moveTo(m + o, y + 44); c.lineTo(m + o + 26, y + 84); c.lineTo(m + o - 26, y + 84); c.fill(); c.fillRect(m + o - 9, y + 80, 18, 70); }
    if (n === "rain") { c.beginPath(); c.arc(m, y + 100, 56, Math.PI, 0); c.fill(); c.beginPath(); c.moveTo(m, y + 100); c.lineTo(m, y + 146); c.arc(m + 12, y + 146, 12, Math.PI, 0, true); c.stroke(); }
    if (n === "glass") { c.beginPath(); c.moveTo(m - 36, y + 42); c.lineTo(m + 36, y + 42); c.quadraticCurveTo(m + 34, y + 104, m, y + 108); c.quadraticCurveTo(m - 34, y + 104, m - 36, y + 42); c.fill(); c.beginPath(); c.moveTo(m, y + 104); c.lineTo(m, y + 152); c.moveTo(m - 28, y + 154); c.lineTo(m + 28, y + 154); c.stroke(); } }
  // The tag at a ring: an arrow that says "up", and the hole for the string.
  { const [x, y, w, d] = at("tag"), m = x + w / 2; plate(b, x, y, w, d, "#fbf3dc", 0.2); c.strokeStyle = c.fillStyle = INKS.navy; c.lineWidth = 7; c.strokeRect(x + 11, y + 60, w - 22, d - 72); c.beginPath(); c.moveTo(m, y + 92); c.lineTo(m + 46, y + 160); c.lineTo(m - 46, y + 160); c.fill(); c.fillRect(m - 17, y + 155, 34, 100); c.beginPath(); c.arc(m, y + 34, 13, 0, 7); c.fill(); }
  plate(b, 980, 1760, 80, 80, "#ffffff");
}

/** Averages each point with its neighbours along one direction. `step` leads to the next point, `row` to the next line. A pressed edge is round, and a hard one would sparkle. */
function blur(h: Uint8ClampedArray, side: number, reach: number, step: number, row: number): void {
  const line = new Float32Array(side), n = reach * 2 + 1;
  for (let j = 0; j < side; j++) { const o = j * row; for (let i = 0; i < side; i++) line[i] = h[o + i * step]; let sum = 0; for (let i = -reach; i <= reach; i++) sum += line[Math.max(0, i)]; for (let i = 0; i < side; i++) { h[o + i * step] = sum / n; sum += line[Math.min(side - 1, i + reach + 1)] - line[Math.max(0, i - reach)]; } }
}
/** Two drawings as one picture with data in its alpha. A canvas alone cannot hold it, because it multiplies color by alpha. */
export function pictureOf(color: Pen, height: Pen, side: number, smooth: number, soft = 0): DataTexture {
  const c = color.getImageData(0, 0, side, side).data, h = height.getImageData(0, 0, side, side).data, out = new Uint8Array(side * side * 4);
  if (soft) { blur(h, side, soft, 4, side * 4); blur(h, side, soft, side * 4, 4); }
  for (let j = 0; j < side; j++) for (let i = 0; i < side; i++) { const k = (j * side + i) * 4; out[k] = c[k]; out[k + 1] = c[k + 1]; out[k + 2] = c[k + 2]; out[k + 3] = h[k]; }
  const t = new DataTexture(out, side, side, RGBAFormat); t.colorSpace = SRGBColorSpace; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.anisotropy = smooth; t.needsUpdate = true; return t;
}
export function canvases(side: number, whole: number): Both { const pen = () => { const x = document.createElement("canvas"); x.width = x.height = side; const p = x.getContext("2d", { willReadFrequently: true })!; p.scale(side / whole, side / whole); return p; }; return { c: pen(), h: pen() }; }
export function printSheet(side: number, smooth: number): DataTexture { const b = canvases(side, SHEET); draw(b); return pictureOf(b.c, b.h, side, smooth, side > 1200 ? 4 : 2); }
