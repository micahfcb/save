/** A tiled confectionery court with gilded runners and molded jelly at the walls. */
import {
  BoxGeometry, CircleGeometry, CylinderGeometry, Group, Mesh, RingGeometry,
  SphereGeometry, TorusGeometry,
} from "three";
import type { Solid, V3, WorldSpec } from "../../../contract.ts";
import { gelMaterial, mold, STILL } from "../../bosses/wobble/gel.ts";
import { matte, piecesOf, type Piece } from "../../bricks/pieces.ts";

const FLOOR = "#7777a5", EDGE = "#54445f", GOLD = "#e3b177", IVORY = "#f2d5a0";
const flat = [-Math.PI / 2, 0, 0] as const;

function tileFloor(radius: number, fine: boolean) {
  const n = fine ? 104 : 68, tiles = new BoxGeometry(1, 1, 1), plate = new CircleGeometry(1, n), wheel = new RingGeometry(0.989, 1, n);
  const p: Piece[] = [
    { shape: plate, at: [0, -0.033, 0], size: [64, 64, 1], color: EDGE, turn: flat },
    { shape: plate, at: [0, 0, 0], size: [radius + 0.48, radius + 0.48, 1], color: FLOOR, turn: flat },
    { shape: wheel, at: [0, 0.014, 0], size: [radius + 0.38, radius + 0.38, 1], color: GOLD, turn: flat },
    { shape: wheel, at: [0, 0.018, 0], size: [radius - 0.17, radius - 0.17, 1], color: "#a88bb6", turn: flat },
  ];
  const size = 1.97;
  for (let x = -10; x <= 10; x++) {
    for (let z = -10; z <= 10; z++) {
      const at: V3 = [x * size + (z % 2) * 0.23, 0.01, z * size];
      if (Math.hypot(at[0], at[2]) > radius - 1.1) continue;
      const bright = ((x * x + x * z + z * z + 81) % 7) / 7;
      const shades = ["#8e84ac", "#8f86b0", "#958bb1", "#8784ac", "#8b85ae", "#9188b3", "#9085ab"];
      p.push({ shape: tiles, at, size: [size - 0.065, 0.023, size - 0.058], color: shades[Math.floor(bright * shades.length)] });
    }
  }
  // A clear central runner leaves room for the green pad and the moving hero.
  p.push(
    { shape: tiles, at: [0, 0.030, -0.62], size: [6.15, 0.026, 14.6], color: "#5d6498" },
    { shape: plate, at: [0, 0.041, -6.03], size: [4.6, 4.6, 1], color: "#585b90", turn: flat },
    { shape: wheel, at: [0, 0.049, -6.03], size: [4.42, 4.42, 1], color: "#c4a28e", turn: flat },
    { shape: wheel, at: [0, 0.05, -6.03], size: [4.11, 4.11, 1], color: "#8280bb", turn: flat },
  );
  for (const side of [-1, 1]) {
    for (let i = 0; i < 10; i++) {
      const z = -6.88 + i * 1.4;
      p.push(
        { shape: tiles, at: [side * 3.01, 0.06, z], size: [0.077, 0.022, 1.35], color: GOLD },
        { shape: tiles, at: [side * 2.79, 0.06, z], size: [0.034, 0.022, 1.35], color: "#9ba1d5" },
        { shape: tiles, at: [side * 2.64, 0.061, z + 0.49], size: [0.115, 0.022, 0.115], turn: [0, Math.PI / 4, 0], color: GOLD },
      );
    }
  }
  const floor = new Mesh(piecesOf(p), matte({ rim: 0.11, gloss: 0.28, tight: 26 }));
  floor.name = "Gilded glazed-tile court";
  return floor;
}

function addSolids(spec: WorldSpec, fine: boolean) {
  const root = new Group(), p: Piece[] = [], glazes: Mesh[] = [];
  const n = fine ? 34 : 19, box = new BoxGeometry(), ball = new SphereGeometry(1, fine ? 14 : 8, fine ? 10 : 6);
  const round = new CylinderGeometry(1, 1, 1, n), moldShape = new CylinderGeometry(0.79, 1, 1, n);
  const rim = new TorusGeometry(1, 0.06, 7, n);
  const shape = (s: Solid, x: number, z: number): [number, number] => {
    const a = -s.turn, sin = Math.sin(a), cos = Math.cos(a);
    return [s.pos[0] + cos * x + sin * z, s.pos[2] + cos * z - sin * x];
  };
  for (const [i, s] of spec.solids.entries()) {
    if (s.shape.kind === "round") {
      const r = s.shape.r, [x, , z] = s.pos;
      const dye = i % 2 ? "#e88a9d" : "#b98cdb";
      p.push(
        { shape: round, at: [x, 0.085, z], size: [r, 0.17, r], color: GOLD },
        { shape: moldShape, at: [x, 0.49, z], size: [r * 0.96, 0.69, r * 0.96], color: i % 2 ? "#b75b82" : "#7c60a6" },
        { shape: round, at: [x, 0.69, z], size: [r * 0.91, 0.12, r * 0.91], color: IVORY },
        { shape: rim, at: [x, 0.31, z], size: [r * 0.925, r * 0.925, 0.72], turn: flat, color: "#ebbb97" },
      );
      const h = s.h - 0.69, gel = gelMaterial(h, dye), top = new Mesh(mold(fine, h, r * 0.935), gel.material);
      gel.shape(STILL, 0.92, 0.07);
      top.position.set(x, 0.69, z);
      top.renderOrder = 1;
      top.name = "Translucent jelly molding";
      glazes.push(top);
      continue;
    }

    const { w, d } = s.shape, [x, , z] = s.pos, tall = s.h;
    const turn = [0, -s.turn, 0] as const, dye = s.look === "wall" ? (i % 2 ? "#b47bb5" : "#6979be") : "#a36e9e";
    p.push(
      { shape: box, at: [x, 0.22, z], size: [w + 0.02, 0.44, d + 0.04], turn, color: "#5f4b7b" },
      { shape: box, at: [x, tall / 2, z], size: [w - 0.09, tall - 0.4, d * 0.92], turn, color: dye },
      { shape: box, at: [x, tall - 0.47, z], size: [w + 0.01, 0.16, d], turn, color: GOLD },
      { shape: box, at: [x, tall - 0.325, z], size: [w + 0.05, 0.17, d + 0.05], turn, color: IVORY },
      { shape: box, at: [x, 0.52, z], size: [w + 0.018, 0.15, d + 0.03], turn, color: "#cf9f9e" },
    );
    const [badgeX, badgeZ] = shape(s, 0, d / 2 + 0.076);
    p.push(
      { shape: ball, at: [badgeX, tall * 0.53, badgeZ], size: [0.34, 0.48, 0.14], turn, color: "#e5c1a4" },
      { shape: ball, at: [badgeX, tall * 0.53, badgeZ], size: [0.238, 0.348, 0.176], turn, color: "#8f72ac" },
      { shape: box, at: [badgeX, tall * 0.531, badgeZ], size: [0.19, 0.19, 0.386], turn: [0, -s.turn, Math.PI / 4], color: "#ffe4b8" },
    );
    const count = s.look === "wall" ? 5 : 3;
    for (let j = 0; j < count; j++) {
      const u = (j / (count - 1) - 0.5) * (w - 0.45), [wx, wz] = shape(s, u, d / 2 - 0.028);
      p.push(
        { shape: moldShape, at: [wx, tall * 0.51, wz], size: [0.16, tall - 0.96, 0.15], color: i % 2 ? "#db9fde" : "#a5abe3" },
        { shape: ball, at: [wx, tall - 0.13, wz], size: [0.22, 0.24, 0.25], color: i % 2 ? "#edafbf" : "#a5aee8" },
      );
    }
  }
  const base = new Mesh(piecesOf(p), matte({ rim: 0.29, gloss: 0.37, tight: 25, see: true }));
  base.name = "Fluted candy walls and dishes";
  root.add(base, ...glazes);
  return { root, clear() { base.geometry.dispose(); base.material.dispose(); for (const g of glazes) { g.geometry.dispose(); (g.material as typeof base.material).dispose(); } root.clear(); } };
}

function royalGarden(fine: boolean) {
  const p: Piece[] = [], n = fine ? 22 : 13, sphere = new SphereGeometry(1, n, Math.round(n * 0.7)), stalk = new CylinderGeometry(0.07, 0.095, 1, n);
  const dish = new CylinderGeometry(0.85, 1, 1, n);
  for (const side of [-1, 1]) {
    for (const [i, [x, z]] of [[6.9, -10.5], [10.8, -15.2], [7.5, -19.2], [14.6, -9.2]].entries()) {
      const cx = x * side, h = 1.75 + (i % 3) * 0.48, berry = ["#e984a8", "#f2b86f", "#9d95d7", "#bc85be"][i];
      p.push(
        { shape: dish, at: [cx, 0.23, z], size: [0.79, 0.46, 0.79], color: "#9e739d" },
        { shape: stalk, at: [cx, h * 0.51, z], size: [1.02, h, 1.02], color: "#b2b8d0" },
        { shape: sphere, at: [cx, h + 0.35, z], size: [0.52, 0.68, 0.18], turn: [0.15, -0.27 * side, -0.25 * side], color: "#e3dcdd" },
        { shape: sphere, at: [cx + side * 0.035, h + 0.41, z + 0.105], size: [0.406, 0.525, 0.098], turn: [0.15, -0.27 * side, -0.25 * side], color: berry },
        { shape: sphere, at: [cx - 0.13, h + 0.59, z + 0.222], size: [0.075, 0.146, 0.039], color: "#ffe9cc", glow: 0.3 },
      );
      for (let j = 0; j < 5; j++) {
        const a = j * Math.PI * 0.4 + i;
        p.push({ shape: sphere, at: [cx + 0.57 * Math.sin(a), 0.55, z + 0.57 * Math.cos(a)], size: [0.37, 0.32, 0.37], color: j % 2 ? berry : "#a991c8" });
      }
    }
  }
  const mesh = new Mesh(piecesOf(p), matte({ rim: 0.23, gloss: 0.28 }));
  mesh.name = "Spoon topiary";
  return mesh;
}

export function createCourt(spec: WorldSpec, fine: boolean) {
  const root = new Group(), floor = tileFloor(spec.radius, fine), furniture = addSolids(spec, fine), garden = royalGarden(fine);
  root.name = "Jelly Castle glazed court";
  root.add(floor, furniture.root, garden);
  return {
    root,
    clear() { furniture.clear(); floor.geometry.dispose(); floor.material.dispose(); garden.geometry.dispose(); garden.material.dispose(); root.clear(); },
  };
}
