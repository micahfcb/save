/** The ground: the bottom of the box with lawns and streets of glued paper, tape, drawn lines, and a round tin plate in the middle. The shade of the lamp is painted in. */
import { BufferAttribute, BufferGeometry, Mesh, type DataTexture, type Texture } from "three";
import type { V3, WorldSpec } from "../../../contract.ts";
import { shaded } from "../painting/ground.ts";
import { dice } from "../painting/plan.ts";
import { canvases, INKS, pictureOf } from "./prints.ts";
import type { P2 } from "./shape.ts";
import { toy } from "./toy.ts";

/** Side of the square that the picture covers, in meters. */
const SIDE = 60, PLATE = 5.2;

export function paintGround(side: number, smooth: number, spec: WorldSpec, key: V3): DataTexture {
  const { c, h } = canvases(side, SIDE), r = dice(17); c.translate(SIDE / 2, SIDE / 2); h.translate(SIDE / 2, SIDE / 2); const all = [c, h];
  const outline = (p: CanvasRenderingContext2D, line: readonly P2[]) => { p.beginPath(); line.forEach(([x, z], i) => (i ? p.lineTo(x, z) : p.moveTo(x, z))); p.closePath(); };
  c.fillStyle = "#b98f5c"; c.fillRect(-30, -30, 60, 60); h.fillStyle = "rgb(90,90,90)"; h.fillRect(-30, -30, 60, 60);
  // The bottom of the box shows its waves as soft stripes.
  c.fillStyle = "rgba(92,58,28,.20)"; for (let x = -30; x < 30; x += 0.46) c.fillRect(x, -30, 0.2, 60);
  /** A sheet of paper that was cut out and glued on: a soft shadow, a pale edge where the paper is thick, and its color. */
  const glue = (line: readonly P2[], color: string, edge: string, high = 150) => {
    c.save(); c.shadowColor = "rgba(46,28,40,.62)"; c.shadowBlur = 0.34 * side / SIDE; c.shadowOffsetX = 0.13 * side / SIDE; c.shadowOffsetY = 0.10 * side / SIDE; c.fillStyle = edge; outline(c, line); c.fill(); c.restore();
    c.save(); outline(c, line); c.clip(); c.lineJoin = "round"; c.fillStyle = color; c.fill(); c.strokeStyle = edge; c.lineWidth = 0.14; c.stroke(); c.restore(); h.fillStyle = `rgb(${high},${high},${high})`; outline(h, line); h.fill();
  };
  /** A small round head of tin, `q` meters from the middle. */
  const rivet = (a: number, q: number, s: number) => { const x = Math.cos(a) * q, z = -1 + Math.sin(a) * q; c.fillStyle = "rgba(46,28,40,.55)"; c.beginPath(); c.arc(x + 0.05, z - 0.03, s * 1.15, 0, 7); c.fill(); const g = c.createLinearGradient(x - s, z + s, x + s, z - s); g.addColorStop(0, "#eceae4"); g.addColorStop(0.5, "#b9bcc4"); g.addColorStop(1, "#7f8290"); c.fillStyle = g; c.beginPath(); c.arc(x, z, s, 0, 7); c.fill(); h.fillStyle = "rgb(200,200,200)"; h.beginPath(); h.arc(x, z, s, 0, 7); h.fill(); };
  // Lawns are cut with a wavy pair of scissors. Grass is a few ticks of a marker.
  const lawn = (x: number, z: number, w: number, d: number, seed: number): P2[] => Array.from({ length: 72 }, (_, i) => { const a = i / 72 * Math.PI * 2, k = 1 + 0.07 * Math.sin(a * 3 + seed) + 0.018 * Math.sin(a * 24), box = 1 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))) ** 0.6; return [x + Math.cos(a) * w * k * box, z + Math.sin(a) * d * k * box]; });
  for (const [x, z, w, d, seed, color] of [[-15.6, 13.2, 9.2, 8.2, 1, "#87935a"], [15.8, 13.6, 9.0, 8.4, 2.4, "#909a60"], [-15.4, -13.2, 8.8, 7.6, 4, "#909a60"], [15.6, -13.4, 9.0, 7.4, 5.2, "#87935a"]] as const) {
    const line = lawn(x, z, w, d, seed); glue(line, color, "#c9cd94"); glue(lawn(x + 1.5, z + 0.8, w * 0.42, d * 0.36, seed + 2), "#9ea66e", "#d2d6a2", 165);
    c.save(); outline(c, line); c.clip(); c.strokeStyle = "rgba(62,78,40,.55)"; c.lineWidth = 0.06; c.lineCap = "round"; for (let i = 0; i < 70; i++) { const gx = x + (r() - 0.5) * w * 2, gz = z + (r() - 0.5) * d * 2; c.beginPath(); for (const o of [-0.16, 0, 0.16]) { c.moveTo(gx + o * 0.5, gz); c.lineTo(gx + o * 1.5, gz - 0.42 + Math.abs(o)); } c.stroke(); } c.restore();
  }
  // Streets are strips of gray-lilac card, laid over each other and round in the middle.
  const STREET = "#a29bb3", EDGE = "#d5cfdc", strip = (x: number, z: number, w: number, d: number, a: number): P2[] => [[-w / 2, -d / 2], [w / 2, -d / 2 + 0.1], [w / 2, d / 2], [-w / 2, d / 2 - 0.1]].map(([u, v]) => [x + u * Math.cos(a) - v * Math.sin(a), z + u * Math.sin(a) + v * Math.cos(a)]);
  glue(strip(0.1, 24, 6.6, 13.5, 0.03), STREET, EDGE); glue(strip(-0.1, 13, 6.8, 11.5, -0.02), "#a8a1b8", EDGE); glue(strip(19, -1, 25, 5.6, 0.04), STREET, EDGE); glue(strip(-19, -1, 25, 5.6, -0.03), "#a8a1b8", EDGE); glue(strip(0, -12.4, 10.4, 8, 0.01), STREET, EDGE);
  glue(Array.from({ length: 90 }, (_, i): P2 => { const a = i / 90 * Math.PI * 2; return [Math.cos(a) * 10, -1 + Math.sin(a) * 10]; }), "#ada6bc", EDGE, 170);
  // Lines from a marker: dashes in the middle of the streets, and arrows as on a box.
  c.lineCap = "round"; c.lineJoin = "round"; c.strokeStyle = c.fillStyle = "#f1e9d3"; c.lineWidth = 0.22; c.setLineDash([1.2, 1]);
  for (const [x0, z0, x1, z1] of [[0, 11.5, 0.2, 30], [11.2, -0.9, 30, -0.4], [-11.2, -0.9, -30, -0.4]]) { c.beginPath(); c.moveTo(x0, z0); c.lineTo(x1, z1); c.stroke(); } c.setLineDash([]);
  c.strokeStyle = INKS.navy; c.lineWidth = 0.1; c.beginPath(); for (let i = 0; i <= 120; i++) { const a = i / 120 * Math.PI * 2; c.lineTo(Math.cos(a) * 9.3 + Math.sin(i * 0.7) * 0.05, -1 + Math.sin(a) * 9.3); } c.stroke();
  // Stamps of the box where its bottom shows.
  c.strokeStyle = c.fillStyle = "rgba(47,58,99,.72)"; c.lineWidth = 0.16;
  for (const [x, z, a] of [[-6, 11.4, 0.1], [7.2, -12.8, -0.15], [6.1, 21, 0.05], [-6.3, 22, -0.1]]) { c.save(); c.translate(x, z); c.rotate(a); c.strokeRect(-1.2, -1.2, 2.4, 2.4); for (const o of [-0.5, 0.5]) { c.beginPath(); c.moveTo(o, -0.85); c.lineTo(o + 0.38, -0.25); c.lineTo(o - 0.38, -0.25); c.fill(); c.fillRect(o - 0.13, -0.3, 0.26, 1.1); } c.restore(); }
  // Traces of the hands that made it, all quiet: pencil lines that run past their corners, a small game to hop on, and glue at the seams.
  const pencil = (line: readonly P2[], wide = 0.045) => { c.strokeStyle = "rgba(58,48,74,.30)"; c.lineWidth = wide; c.beginPath(); line.forEach(([x, z], i) => (i ? c.lineTo(x, z) : c.moveTo(x, z))); c.stroke(); };
  for (const [x0, z0, x1, z1] of [[-3.7, 8, -3.5, 19], [3.2, 7.4, 3.0, 19.5], [-9.6, 1.4, -20, 1.9], [9.4, 1.3, 20, 1.9], [-9, -3.4, -20, -3.6], [9.2, -3.5, 20, -3.2], [-7.2, -7.4, 7.6, -7.0], [-6.9, 5.7, 7.1, 6.1], [-7.4, -8, -6.8, 6.6], [7.2, -7.9, 7.0, 7]]) { pencil([[x0, z0], [x1, z1]]); pencil([[x0 + 0.05, z0 + 0.09], [x0 + (x1 - x0) * 0.7, z0 + (z1 - z0) * 0.7 + 0.05]], 0.03); }
  for (let i = 0; i < 7; i++) { const w = i % 3 === 2 ? 1.5 : 0.78, z = 17.4 - i * 0.92; for (const o of i % 3 === 2 ? [-1, 0] : [-0.5]) pencil([[1.9 + o * w, z], [1.9 + o * w + w, z + 0.03], [1.9 + o * w + w, z + 0.86], [1.9 + o * w - 0.02, z + 0.84], [1.9 + o * w, z - 0.06]], 0.06); }
  for (const q of [3.3, 6.9, 7.05]) { const from = r() * 6; pencil(Array.from({ length: 50 }, (_, i): P2 => { const a = from + i / 49 * 4.6; return [Math.cos(a) * q, -1 + Math.sin(a) * q]; })); }
  for (let i = 0; i < 44; i++) { const a = r() * 6.283, q = i % 3 ? 10 + r() * 0.22 : 8 + r() * 14, x = Math.cos(a) * q, z = -1 + Math.sin(a) * q, s = 0.05 + r() * 0.1; c.fillStyle = "rgba(240,226,190,.55)"; c.beginPath(); c.ellipse(x, z, s * 1.4, s, r() * 3, 0, 7); c.fill(); h.fillStyle = "rgb(205,205,205)"; h.beginPath(); h.ellipse(x, z, s * 1.4, s, 0, 0, 7); h.fill(); }
  // Round scraps from the hole punch, and the shade below each pull ring.
  for (let i = 0; i < 34; i++) { const a = r() * 6.283, q = 10.6 + r() * 12, x = Math.cos(a) * q, z = -1 + Math.sin(a) * q, s = 0.09 + r() * 0.05; glue(Array.from({ length: 12 }, (_, k): P2 => [x + Math.cos(k * 0.5236) * s, z + Math.sin(k * 0.5236) * s]), ["#d8cfb8", "#9f95bd", "#cdb57a", "#a3a878"][i % 4], "#d8cfb8", 160); }
  for (const p of spec.props) { const g = c.createRadialGradient(p.pos[0] + 0.25, p.pos[2] + 0.4, 0.2, p.pos[0] + 0.25, p.pos[2] + 0.4, 1.25); g.addColorStop(0, "rgba(44,28,70,.5)"); g.addColorStop(1, "rgba(44,28,70,0)"); c.fillStyle = g; c.fillRect(p.pos[0] - 2, p.pos[2] - 2, 4, 4); }
  // Paper fasteners of tin hold the round place down.
  for (let i = 0; i < 12; i++) rivet((i + 0.5) / 12 * 6.283, 9.65, 0.15);
  // Strips of tape over the joints of the sheet.
  for (const [x, z, a, l] of [[-7.5, 14.5, 0.1, 9], [9, 16, -0.2, 7], [-15, -1.5, 1.4, 8], [13.5, 2, 1.7, 9], [-3, -11.3, 0.05, 6], [18, -12, 0.6, 8]]) for (const p of all) { p.save(); p.translate(x, z); p.rotate(a); p.fillStyle = p === c ? "rgba(206,170,108,.93)" : "rgb(200,200,200)"; p.beginPath(); p.moveTo(-l / 2, -0.55); p.lineTo(l / 2, -0.5); for (let i = 0; i < 6; i++) p.lineTo(l / 2 + (i % 2 ? 0.12 : -0.05), -0.5 + (i + 0.5) * 0.17); p.lineTo(l / 2, 0.52); p.lineTo(-l / 2, 0.55); for (let i = 0; i < 6; i++) p.lineTo(-l / 2 + (i % 2 ? 0.12 : -0.06), 0.5 - (i + 0.5) * 0.17); p.fill(); p.restore(); }
  // The plate: rings and a star, pressed into tin, with rivets around it.
  const round = (p: CanvasRenderingContext2D, q: number) => { p.beginPath(); p.arc(0, -1, q, 0, 7); };
  for (const [q, color, high] of [[PLATE, INKS.navy, 200], [PLATE - 0.18, INKS.tin, 235], [PLATE - 0.95, INKS.navy, 150], [PLATE - 1.05, "#cfc3a4", 120], [PLATE - 2.4, INKS.lilac, 150], [PLATE - 2.5, "#cfc3a4", 120]] as const) { c.fillStyle = color; round(c, q); c.fill(); h.fillStyle = `rgb(${high},${high},${high})`; round(h, q); h.fill(); }
  for (const [p, color] of [[c, INKS.lilac], [h, "rgb(185,185,185)"]] as const) { p.fillStyle = color; p.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, q = i % 2 ? 0.95 : 2.25; p.lineTo(Math.sin(a) * q, -1 - Math.cos(a) * q); } p.fill(); }
  for (let i = 0; i < 24; i++) rivet(i / 24 * Math.PI * 2, PLATE - 0.55, 0.15);
  // Shade of the houses, soft at the edge, and the dark line where things stand on the card.
  // Five points of the lamp instead of one: the shade is sharp at a wall and soft far away from it.
  const n = 150, small = document.createElement("canvas"); small.width = small.height = n; const s = small.getContext("2d")!, data = s.createImageData(n, n), jail = { id: "jail", look: "", pos: spec.jail.pos, turn: spec.jail.turn, shape: { kind: "box" as const, w: spec.jail.w, d: spec.jail.d }, h: spec.jail.h }, solids = [...spec.solids, jail];
  const lamps = [[0, 0], [0.05, 0.03], [-0.05, 0.03], [0.03, -0.04], [-0.03, -0.04]].map(([turn, up]): V3 => [key[0] * Math.cos(turn) - key[2] * Math.sin(turn), key[1] + up, key[0] * Math.sin(turn) + key[2] * Math.cos(turn)]);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = (i + 0.5) / n * SIDE - SIDE / 2, z = (j + 0.5) / n * SIDE - SIDE / 2, k = (j * n + i) * 4; let near = 9, dark = 0; for (const o of solids) { const e = o.shape.kind === "round" ? o.shape.r : Math.hypot(o.shape.w, o.shape.d) * 0.42; near = Math.min(near, Math.hypot(x - o.pos[0], z - o.pos[2]) - e); } for (const l of lamps) dark += shaded(x, z, solids, l) / lamps.length;
    data.data[k] = 44; data.data[k + 1] = 28; data.data[k + 2] = 70; data.data[k + 3] = 255 * Math.min(0.82, dark * 0.76 + 0.32 * Math.max(0, 1 - Math.max(0, near) / 1.1));
  }
  s.putImageData(data, 0, 0); c.imageSmoothingEnabled = true; c.drawImage(small, -30, -30, 60, 60);
  return pictureOf(c, h, side, smooth);
}
export function createGround(picture: Texture, grain: Texture, reach: number): { mesh: Mesh; dispose(): void } {
  const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array([-reach, 0, -reach, -reach, 0, reach, reach, 0, reach, reach, 0, -reach]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const m = toy(picture, grain, { GROUND: SIDE.toFixed(1), PLATE: PLATE.toFixed(2) }), mesh = new Mesh(g, m); mesh.name = "ground"; mesh.frustumCulled = false; return { mesh, dispose() { g.dispose(); m.dispose(); } };
}
