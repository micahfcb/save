/** The quilt: patches of pale felt with sewn-on leaves and dots, all quiet, so that people stand out. The shade of the sun is painted in. */
import { BufferAttribute, BufferGeometry, DataTexture, LinearFilter, LinearMipmapLinearFilter, Mesh, RGBAFormat, ShapeUtils, SRGBColorSpace, Vector2, type Texture } from "three";
import type { Solid, V3, WorldSpec } from "../../../contract.ts";
import { HOLE, HOLES } from "../../../worlds/felt.ts";
import { dice } from "../painting/plan.ts";
import { shaded } from "../painting/ground.ts";
import { wool } from "./wool.ts";

/** Side of the square that the picture covers, side of one patch, and radius of the cloth inside the hoop, all in meters. */
const SIDE = 48, PATCH = 4.4; export const CLOTH = 23.4;
const MINT = "#86bfab", SEA = "#68ab99", OAT = "#d8bf93", MILK = "#e6d3ae", MIST = "#97c9bb";

export function paintQuilt(side: number, smooth: number, spec: WorldSpec, key: V3): DataTexture {
  const canvas = document.createElement("canvas"); canvas.width = canvas.height = side; const c = canvas.getContext("2d", { willReadFrequently: true })!, r = dice(23); c.scale(side / SIDE, side / SIDE); c.translate(SIDE / 2, SIDE / 2);
  /** A felt shape that is sewn on: a soft shade below it, and a paler edge. */
  const sew = (path: () => void, color: string, edge: string) => { c.save(); c.shadowColor = "rgba(40,70,80,.45)"; c.shadowBlur = 0.16 * side / SIDE; c.shadowOffsetY = 0.05 * side / SIDE; c.fillStyle = color; c.beginPath(); path(); c.fill(); c.restore(); c.strokeStyle = edge; c.lineWidth = 0.05; c.setLineDash([0.16, 0.12]); c.stroke(); c.setLineDash([]); };
  const half = Math.ceil(SIDE / 2 / PATCH);
  for (let j = -half; j < half; j++) for (let i = -half; i <= half; i++) {
    // The way from the start to the jail is pale, as wide as its door. The rest changes between two greens that are close to each other.
    const lane = i === 0, way = lane ? (j & 1 ? OAT : MILK) : ((i + j) & 1 ? MINT : r() < 0.35 ? MIST : SEA), x = i * PATCH, z = (j + 0.5) * PATCH; c.fillStyle = way; c.fillRect((i - 0.5) * PATCH - 0.01, j * PATCH - 0.01, PATCH + 0.02, PATCH + 0.02);
    if (lane) continue; const kind = Math.floor(r() * 5), turn = Math.floor(r() * 4) * Math.PI / 2 + Math.PI / 4;
    c.save(); c.beginPath(); c.rect((i - 0.5) * PATCH, j * PATCH, PATCH, PATCH); c.clip(); c.translate(x, z); c.rotate(turn);
    if (kind === 0) for (let k = 0; k < 4; k++) { c.save(); c.rotate(k * Math.PI / 2); sew(() => { c.moveTo(0.18, 0); c.quadraticCurveTo(0.8, -0.62, 1.5, 0); c.quadraticCurveTo(0.8, 0.62, 0.18, 0); }, "#a4d0bf", "#5f9d8b"); c.restore(); }
    else if (kind === 1) sew(() => { for (let a = 0; a <= 60; a++) { const q = a / 60 * Math.PI * 2, k = 0.8 + 0.42 * Math.abs(Math.sin(q * 2.5)); c.lineTo(Math.cos(q) * k, Math.sin(q) * k); } }, "#a9d2c2", "#5f9d8b");
    else if (kind === 2) { c.fillStyle = "rgba(240,236,220,.40)"; for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) { c.beginPath(); c.arc(a * 0.8, b * 0.8, 0.13, 0, 7); c.fill(); } }
    else if (kind === 3) { c.fillStyle = "rgba(240,236,220,.15)"; for (let a = -4; a <= 4; a++) { c.fillRect(a * 0.8, -4, 0.36, 8); c.fillRect(-4, a * 0.8, 8, 0.36); } }
    c.restore();
  }
  const picture = c.getImageData(0, 0, side, side).data, out = new Uint8Array(side * side * 4);
  // The shade: five points of the sun instead of one, so it is sharp at a thing and soft far from it. It is computed small and spread smoothly.
  const n = 160, jail: Solid = { id: "jail", look: "", pos: spec.jail.pos, turn: spec.jail.turn, shape: { kind: "box", w: spec.jail.w, d: spec.jail.d }, h: spec.jail.h }, solids = [...spec.solids, jail], open = new Float32Array(n * n);
  const suns = [[0, 0], [0.05, 0.03], [-0.05, 0.03], [0.03, -0.04], [-0.03, -0.04]].map(([turn, up]): V3 => [key[0] * Math.cos(turn) - key[2] * Math.sin(turn), key[1] + up, key[0] * Math.sin(turn) + key[2] * Math.cos(turn)]);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) / n - 0.5) * SIDE, z = ((j + 0.5) / n - 0.5) * SIDE; if (Math.hypot(x, z) > CLOTH + 1) { open[j * n + i] = 1; continue; } let near = 9, dark = 0; for (const o of solids) { const e = o.shape.kind === "round" ? o.shape.r : Math.hypot(o.shape.w, o.shape.d) * 0.42; near = Math.min(near, Math.hypot(x - o.pos[0], z - o.pos[2]) - e); } for (const s of suns) dark += shaded(x, z, solids, s) / suns.length;
    for (const [hx, hz] of HOLES) near = Math.min(near, Math.abs(Math.hypot(x - hx, z - hz) - 1.6) + 0.4); open[j * n + i] = 1 - Math.min(0.92, dark * 0.85 + 0.8 * Math.max(0, 1 - Math.max(0, near) / 0.9) ** 1.3);
  }
  const M = (v: number) => Math.max(0, Math.min(n - 1, v));
  for (let j = 0; j < side; j++) for (let i = 0; i < side; i++) {
    const u = (i + 0.5) / side * n - 0.5, v = (j + 0.5) / side * n - 0.5, a = Math.floor(u), b = Math.floor(v), p = u - a, q = v - b, g = (x: number, y: number) => open[M(y) * n + M(x)], k = (j * side + i) * 4;
    out[k] = picture[k]; out[k + 1] = picture[k + 1]; out[k + 2] = picture[k + 2]; out[k + 3] = 255 * ((g(a, b) * (1 - p) + g(a + 1, b) * p) * (1 - q) + (g(a, b + 1) * (1 - p) + g(a + 1, b + 1) * p) * q);
  }
  const t = new DataTexture(out, side, side, RGBAFormat); t.colorSpace = SRGBColorSpace; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.anisotropy = smooth; t.needsUpdate = true; return t;
}

export function createGround(quilt: Texture, fibers: Texture, defines: Record<string, string>): { mesh: Mesh; dispose(): void } {
  // One round cloth with real holes in it, so that the sock can come up through them.
  const ring = (x: number, z: number, r: number, n: number) => Array.from({ length: n }, (_, i) => new Vector2(x + Math.cos(i / n * 6.28319) * r, z + Math.sin(i / n * 6.28319) * r)), outer = ring(0, 0, CLOTH, 64), holes = HOLES.map(([x, z]) => ring(x, z, HOLE + 0.12, 20).reverse()), all = [outer, ...holes].flat();
  const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(all.flatMap((q) => [q.x, 0, q.y])), 3)); g.setIndex(ShapeUtils.triangulateShape(outer, holes).flat());
  const m = wool(fibers, { ...defines, GROUND: SIDE.toFixed(1), PATCH: PATCH.toFixed(2) }, quilt), mesh = new Mesh(g, m); mesh.name = "quilt"; mesh.frustumCulled = false; return { mesh, dispose() { g.dispose(); m.dispose(); } };
}
