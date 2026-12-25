/**
 * Stained glass: panes of colored glass between lead lines, drawn once on a canvas of four fields: the great window, a coral,
 * a sea fan, and below them kelp and a small fan. The same canvas is the light that falls through the window on the floor.
 * No red: it belongs to the warnings. Amber only in small panes, so that its light on the floor stays a glimmer.
 * The goalie is violet and cobalt and stands before the window, so these two are only in its small panes too.
 */
import { CanvasTexture, LinearFilter, LinearMipmapLinearFilter, SRGBColorSpace } from "three";

/** Where each piece lies on the canvas: x, y, width, height, from 0 to 1, y down. */
export const PIECES = { window: [0, 0, 0.5, 0.5], coral: [0.5, 0, 0.5, 0.5], fan: [0, 0.5, 0.5, 0.5], kelp: [0.5, 0.5, 0.25, 0.5], leaf: [0.75, 0.5, 0.25, 0.5] } as const;
export type Piece = keyof typeof PIECES;

const LEAD = "#0c1226", SAPPHIRE = ["#1546c8", "#1f63e6", "#10329c", "#2b7fee"], TEAL = ["#0a9fb4", "#18bcc4", "#077a98", "#3fd2cc"], AMETHYST = ["#7a35d8", "#9550ee", "#5a26bc", "#ac6cf4"], ROSE = ["#e23fae", "#ee66c4", "#bd2590", "#f58ad4"], EMERALD = ["#08a05e", "#1cbc74", "#057a4c", "#48d694"], AMBER = ["#b8690c", "#a95a08", "#c77d1c"], MILK = ["#58cdb4", "#6fd8bd", "#8be0cb"];
type Pen = CanvasRenderingContext2D;

export function drawGlass(side: number, smooth: number): CanvasTexture {
  const canvas = document.createElement("canvas"), g = canvas.getContext("2d")!; canvas.width = canvas.height = side; let seed = 5; const roll = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, pick = (row: string[]) => row[Math.floor(roll() * row.length)];
  const field = (piece: Piece, draw: (wide: number, high: number) => void) => { const [x, y, w, h] = PIECES[piece].map((v) => v * side); g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y); g.scale(w / (w > h * 0.9 ? 512 : 256), h / 512); draw(w > h * 0.9 ? 512 : 256, 512); g.restore(); };
  /** One pane: colour, streaks as in hand made glass, a light middle, and lead around it. */
  const pane = (line: () => void, color: string, lead = 7) => {
    g.save(); g.beginPath(); line(); g.closePath(); g.fillStyle = color; g.fill(); g.clip(); g.globalCompositeOperation = "soft-light"; g.lineWidth = 5;
    for (let i = 0; i < 9; i++) { g.strokeStyle = roll() < 0.6 ? "rgba(255,255,255,.34)" : "rgba(10,20,90,.4)"; const x = roll() * 512, y = roll() * 512, a = roll() * 3; g.beginPath(); g.moveTo(x - 300, y - 300 * a); g.quadraticCurveTo(x + 40, y - 50, x + 300, y + 300 * a); g.stroke(); }
    g.restore(); g.beginPath(); line(); g.closePath(); g.lineWidth = lead; g.strokeStyle = LEAD; g.lineJoin = "round"; g.stroke();
  };
  const ring = (cx: number, cy: number, r0: number, r1: number, a0: number, a1: number) => () => { g.arc(cx, cy, r1, a0, a1); g.arc(cx, cy, r0, a1, a0, true); }, turn = Math.PI * 2;
  field("window", () => {
    // A flower of waves: a milky heart, two rows of petals, and drops between them, in a ring of small panes.
    const c = 256; g.fillStyle = LEAD; g.beginPath(); g.arc(c, c, 254, 0, turn); g.fill();
    for (let i = 0; i < 32; i++) pane(ring(c, c, 218, 249, i / 32 * turn, (i + 1) / 32 * turn), pick([SAPPHIRE, AMBER, SAPPHIRE, TEAL][i % 4]));
    for (let i = 0; i < 16; i++) pane(ring(c, c, 150, 218, i / 16 * turn, (i + 1) / 16 * turn), pick(i % 2 ? TEAL.slice(0, 3) : EMERALD.slice(0, 3)));
    const petal = (a: number, near: number, far: number, wide: number) => () => { const p = (r: number, d: number): [number, number] => [c + Math.cos(a + d) * r, c + Math.sin(a + d) * r], m = (near + far) / 2; g.moveTo(...p(near, 0)); g.bezierCurveTo(...p(m - 10, -wide), ...p(far - 12, -wide), ...p(far, 0)); g.bezierCurveTo(...p(far - 12, wide), ...p(m - 10, wide), ...p(near, 0)); };
    for (let i = 0; i < 8; i++) pane(petal((i + 0.5) / 8 * turn, 60, 214, 0.36), pick(i % 2 ? EMERALD : ROSE), 8);
    for (let i = 0; i < 8; i++) pane(petal(i / 8 * turn, 40, 160, 0.42), pick(i % 2 ? TEAL : MILK), 8);
    for (let i = 0; i < 8; i++) pane(ring(c, c, 20, 56, i / 8 * turn, (i + 1) / 8 * turn), pick(i % 2 ? AMETHYST : ROSE)); pane(() => g.arc(c, c, 22, 0, turn), MILK[2]);
  });
  /** Branches: first the lead around them all, then the glass, then the lead across. */
  field("coral", () => {
    type Twig = { x: number; y: number; to: [number, number]; w: number; color: string }; const twigs: Twig[] = [];
    const grow = (x: number, y: number, a: number, w: number, left: number) => { const n = left > 3 ? 2 : 1, long = 34 + left * 7; for (let i = 0; i < n; i++) { a += (roll() - 0.5) * 0.35; const to: [number, number] = [x + Math.sin(a) * long, y - Math.cos(a) * long]; twigs.push({ x, y, to, w, color: pick(left > 3 ? TEAL.slice(0, 3) : left > 2 ? [ROSE[0], ROSE[2]] : left ? ROSE : [ROSE[3], ROSE[1], AMBER[2]]) }); [x, y] = to; w *= 0.93; } if (left > 0) { const wide = 0.42 + roll() * 0.18; grow(x, y, a * 0.72 - wide, w * 0.8, left - 1); grow(x, y, a * 0.72 + wide, w * 0.8, left - 1); if (left === 4) grow(x, y, a * 0.3, w * 0.8, left - 1); } };
    grow(256, 506, 0, 58, 5); const strokes = (more: number, color: (t: Twig) => string) => { g.lineCap = "round"; for (const t of twigs) { g.strokeStyle = color(t); g.lineWidth = Math.max(16, t.w) + more; g.beginPath(); g.moveTo(t.x, t.y); g.lineTo(...t.to); g.stroke(); } };
    strokes(12, () => LEAD); strokes(0, (t) => t.color); g.globalAlpha = 0.4; g.lineCap = "round"; for (const t of twigs) { g.strokeStyle = "#ffffff"; g.lineWidth = Math.max(16, t.w) * 0.22; g.beginPath(); g.moveTo(t.x - 3, t.y); g.lineTo(t.to[0] - 3, t.to[1]); g.stroke(); } g.globalAlpha = 1;
    g.lineCap = "butt"; g.strokeStyle = LEAD; g.lineWidth = 6; for (const t of twigs) { const dx = t.to[0] - t.x, dy = t.to[1] - t.y, l = Math.hypot(dx, dy), w = Math.max(16, t.w) / 2 + 4; g.beginPath(); g.moveTo(t.to[0] - dy / l * w, t.to[1] + dx / l * w); g.quadraticCurveTo(t.to[0] + dx / l * w * 0.5, t.to[1] + dy / l * w * 0.5, t.to[0] + dy / l * w, t.to[1] - dx / l * w); g.stroke(); }
  });
  const fan = (cx: number, foot: number, rows: number, reach: number, open: number, colors: string[][]) => {
    pane(() => { g.moveTo(cx - 16, 510); g.quadraticCurveTo(cx - 6, foot + 20, cx - 12, foot - 20); g.lineTo(cx + 12, foot - 20); g.quadraticCurveTo(cx + 6, foot + 20, cx + 16, 510); }, colors[0][2], 9);
    let r = 26; for (let k = 0; k < rows; k++) { const high = reach / rows * (0.75 + k / rows * 0.5), n = 3 + k * 2; for (let i = 0; i < n; i++) { const a0 = -Math.PI / 2 - open + i / n * open * 2, a1 = a0 + open * 2 / n, edge = k === rows - 1 ? 14 : 0, rim = r + high + (roll() - 0.5) * 6; pane(() => { const m = (a0 + a1) / 2; g.moveTo(cx + Math.cos(a0) * r, foot + Math.sin(a0) * r); g.lineTo(cx + Math.cos(a0) * (rim - edge), foot + Math.sin(a0) * (rim - edge)); g.quadraticCurveTo(cx + Math.cos(m) * (rim + edge * 2), foot + Math.sin(m) * (rim + edge * 2), cx + Math.cos(a1) * (rim - edge), foot + Math.sin(a1) * (rim - edge)); g.lineTo(cx + Math.cos(a1) * r, foot + Math.sin(a1) * r); }, pick(colors[Math.min(colors.length - 1, Math.floor(k / rows * colors.length + roll() * 0.6))]), 8); } r += high; }
  };
  field("fan", () => fan(256, 440, 7, 370, 1.02, [AMBER, EMERALD, EMERALD, TEAL, MILK]));
  field("leaf", () => fan(128, 330, 5, 205, 0.6, [AMETHYST, AMETHYST, SAPPHIRE, SAPPHIRE, TEAL]));
  field("kelp", () => { for (let k = 0; k < 9; k++) { const y = 500 - k * 54, s = k % 2 ? 1 : -1, long = 100 * (1 - k * 0.045); pane(() => { g.moveTo(128, y); g.bezierCurveTo(128 + s * 30, y - 60, 128 + s * long * 0.8, y - 70, 128 + s * long, y - 92); g.bezierCurveTo(128 + s * long * 0.9, y - 30, 128 + s * 50, y + 4, 128, y); }, pick(k % 3 ? EMERALD : TEAL), 8); } g.strokeStyle = LEAD; g.lineWidth = 22; g.beginPath(); g.moveTo(128, 511); g.lineTo(128, 46); g.stroke(); g.strokeStyle = EMERALD[2]; g.lineWidth = 10; g.stroke(); });
  const t = new CanvasTexture(canvas); t.colorSpace = SRGBColorSpace; t.flipY = false; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.anisotropy = smooth; return t;
}
