/** What stands on the page and behind it: felt pens, a tin of water colours, a sharpener, round rubbers, a ring of pencils, and the drawn land with its hills, trees, a castle, clouds, a sun and a rainbow. */
import { BoxGeometry, ConeGeometry, CylinderGeometry, SphereGeometry, TorusGeometry, type BufferGeometry } from "three";
import type { Solid, WorldSpec } from "../../../contract.ts";
import { ALWAYS, BLACK, drawn, type Drawn } from "./ink.ts";
import { emblem } from "./shapes.ts";

type N3 = [number, number, number];
const PENS = ["#ff3b4e", "#ff9a1f", "#ffd21f", "#37c456", "#22b8e6", "#3d6bff", "#a652ff", "#ff63b4"];
/** Puts pieces of a thing to its place. `turn` as in the layout. */
function stand(list: Drawn[], s: { pos: readonly number[]; turn: number }, pieces: Drawn[]): void {
  const c = Math.cos(-s.turn), n = Math.sin(-s.turn);
  for (const p of pieces) {
    const [x, y, z] = p.at ?? [0, 0, 0], g = p.shape.clone(); if (p.turn) g.rotateZ(p.turn[2]).rotateX(p.turn[0]);
    list.push({ ...p, shape: g, at: [s.pos[0] + c * x + n * z, (s.pos[1] ?? 0) + y, s.pos[2] - n * x + c * z], turn: [0, -s.turn + (p.turn?.[1] ?? 0), 0] });
  }
}
export function buildThings(spec: WorldSpec, low: boolean): BufferGeometry {
  const list: Drawn[] = [], a = low ? 9 : 18, tube = (r1: number, r2: number, h: number, n = a) => new CylinderGeometry(r1, r2, h, n), ball = (n = a) => new SphereGeometry(1, n, Math.round(n * 0.65)), box = (w: number, h: number, d: number) => new BoxGeometry(w, h, d); let nth = 0;
  const make: Record<string, (s: Solid) => Drawn[]> = {
    // Four thick felt pens side by side. The cap has the colour of the ink.
    pens: () => [-1.42, -0.47, 0.48, 1.43].flatMap((x, i): Drawn[] => {
      const h = [3.2, 3.9, 3.5, 2.9][(i + nth) % 4], color = PENS[(nth * 3 + i) % PENS.length]; if (i === 3) nth++;
      return [{ shape: tube(0.45, 0.45, h), at: [x, h / 2, 0], color: "#fff6e2" }, { shape: tube(0.47, 0.47, h * 0.34, a), at: [x, h * 0.4, 0], color, line: 0.6 }, { shape: tube(0.4, 0.5, 1.05), at: [x, h + 0.52, 0], color }, { shape: tube(0.24, 0.4, 0.16), at: [x, h + 1.12, 0], color, line: 0.6 }, { shape: box(0.12, 0.75, 0.1), at: [x, h + 0.5, 0.5], color, line: 0.7 }];
    }),
    // The lid stands open, and in it are round cakes of colour.
    tin: () => [
      { shape: box(3.4, 0.7, 2.1), at: [0, 0.35, 0], color: "#4d7dff" }, { shape: box(3.0, 0.12, 1.7), at: [0, 0.72, 0], color: "#f4f7ff", line: 0.5 }, { shape: box(3.4, 2.0, 0.16), at: [0, 1.55, -1.12], turn: [-0.2, 0, 0], color: "#4d7dff" }, { shape: box(2.9, 1.55, 0.06), at: [0, 1.58, -1.0], turn: [-0.2, 0, 0], color: "#dfe9ff", line: 0.4 },
      ...PENS.slice(0, 6).map((color, i): Drawn => ({ shape: tube(0.36, 0.36, 0.16, a), at: [-0.98 + (i % 3) * 0.98, 0.83, -0.4 + Math.floor(i / 3) * 0.84], color, line: 0.6 })),
      { shape: tube(0.06, 0.09, 2.6, 6), at: [0.5, 1.0, 0.95], turn: [0, 0, 1.45], color: "#ffb13d", line: 0.6 }, { shape: new ConeGeometry(0.13, 0.5, 7), at: [-1.02, 0.82, 0.95], turn: [0, 0, 1.45], color: "#7a4a2a", line: 0.6 },
    ],
    // A sharpener with its blade, and shavings beside it.
    sharpener: () => [
      { shape: box(3.0, 1.7, 1.9), at: [0, 0.85, 0], color: "#ff7a3c" }, { shape: box(2.5, 0.1, 1.2), at: [0.1, 1.78, 0.1], turn: [0, 0.12, 0], color: "#e8eef7", line: 0.6 }, { shape: tube(0.18, 0.18, 0.12, 8), at: [0.1, 1.86, 0.1], color: "#9aa5b8", line: 0.5 }, { shape: tube(0.56, 0.56, 0.1, a), at: [0, 0.95, 0.96], turn: [Math.PI / 2, 0, 0], color: "#4a2030", line: 0.6 },
      { shape: new TorusGeometry(0.55, 0.13, 4, 12, 4.4), at: [-1.9, 0.2, 0.9], turn: [Math.PI / 2, 0, 0], color: "#ffcf8f", line: 0.6 }, { shape: new TorusGeometry(0.4, 0.11, 4, 10, 4.8), at: [1.95, 0.2, 1.0], turn: [Math.PI / 2, 1, 0], color: "#ff6fa8", line: 0.6 },
    ],
    rubber: (s) => { const r = s.shape.kind === "round" ? s.shape.r : 1.4; return [{ shape: tube(r, r * 0.96, s.h * 0.52, low ? 14 : 26), at: [0, s.h * 0.26, 0], color: "#3d8bff" }, { shape: tube(r * 0.92, r, s.h * 0.48, low ? 14 : 26), at: [0, s.h * 0.76, 0], color: "#ff6f86" }, { shape: emblem(2, 0.08, false).rotateX(-Math.PI / 2), at: [0, s.h + 0.03, 0], size: 1.25, color: "#fff3c4", line: 0.6 }]; },
  };
  for (const s of spec.solids) stand(list, s, make[s.look](s));
  // Pencils lie round the page, one behind the other.
  const many = 20, R = 24.9, long = (Math.PI * 2 * R) / many - 0.5;
  for (let i = 0; i < many; i++) {
    const t = ((i + 0.5) / many) * Math.PI * 2; if (Math.abs(Math.sin(t)) < 0.2 && Math.cos(t) > 0) continue;
    stand(list, { pos: [Math.sin(t) * R, 0.4, -Math.cos(t) * R], turn: t }, [
      { shape: new CylinderGeometry(0.42, 0.42, long * 0.72, 6).rotateZ(Math.PI / 2), at: [0, 0, 0], color: PENS[i % PENS.length] }, { shape: new CylinderGeometry(0.42, 0.14, long * 0.13, 6).rotateZ(Math.PI / 2), at: [long * 0.425, 0, 0], color: "#ffd9a0", line: 0.7 }, { shape: new ConeGeometry(0.15, long * 0.05, 6).rotateZ(-Math.PI / 2), at: [long * 0.51, 0, 0], color: PENS[i % PENS.length], line: 0.6 },
      { shape: new CylinderGeometry(0.43, 0.43, long * 0.06, 6).rotateZ(Math.PI / 2), at: [-long * 0.39, 0, 0], color: "#ffd21f", line: 0.7 }, { shape: new CylinderGeometry(0.4, 0.4, long * 0.07, 6).rotateZ(Math.PI / 2), at: [-long * 0.455, 0, 0], color: "#ff8fa8", line: 0.7 },
    ]);
  }
  void ball; return drawn(list);
}

/** The drawn land behind the pencils. */
export function buildLand(low: boolean): BufferGeometry {
  const list: Drawn[] = [], n = low ? 10 : 18, ball = (k = n) => new SphereGeometry(1, k, Math.round(k * 0.6)), half = () => new SphereGeometry(1, low ? 14 : 26, low ? 5 : 9, 0, Math.PI * 2, 0, Math.PI / 2);
  const on = (deg: number, far: number, y = 0): N3 => { const a = (deg * Math.PI) / 180; return [Math.sin(a) * far, y, -Math.cos(a) * far]; };
  const GREEN = ["#5fcf4a", "#9be04f", "#36b65a", "#c4e84f"];
  // Hills, the far ones first.
  [[-8, 92, 34, 19], [28, 88, 30, 15], [-44, 86, 32, 17], [62, 84, 30, 18], [-78, 80, 30, 14], [98, 80, 32, 15], [-116, 80, 34, 16], [134, 82, 34, 14], [178, 84, 40, 13], [-152, 82, 34, 15],
    [12, 58, 17, 7.5], [-24, 56, 18, 8.5], [46, 55, 17, 8], [-58, 54, 17, 7], [80, 54, 17, 7.5], [-94, 54, 18, 8], [116, 54, 17, 7], [-130, 55, 18, 7], [150, 56, 18, 7], [-166, 57, 18, 6.5]].forEach(([deg, far, wide, high], i) => list.push({ shape: half(), at: on(deg, far, -0.4), turn: [0, (-deg * Math.PI) / 180, 0], size: [wide, high, wide * 0.5], color: GREEN[(i * 3 + (i >> 2)) % 4] }));
  // Trees like lollipops, and fir trees.
  [[-33, 37, 1.1], [31, 38, 1.15], [-52, 35, 0.95], [55, 36, 1], [-71, 36, 1.1], [76, 35, 0.9], [-92, 36, 1], [97, 36, 1.1], [120, 36, 1], [-117, 37, 1.1], [146, 38, 1], [-143, 38, 1], [172, 40, 1.1], [-169, 38, 0.95], [-17, 40, 0.9], [19, 41, 0.95]].forEach(([deg, far, k], i) => {
    const [x, , z] = on(deg, far), crown = ["#2fae4e", "#ff8f4a", "#7ed957", "#ff7fb8", "#23b39a"][i % 5];
    list.push({ shape: new CylinderGeometry(0.42, 0.62, 4, low ? 6 : 9), at: [x, 2 * k, z], size: k, color: "#a5673a" });
    if (i % 3 === 2) for (const [y, r] of [[4.2, 2.6], [6.1, 2.0], [7.8, 1.35]]) list.push({ shape: new ConeGeometry(r, 2.7, low ? 8 : 14), at: [x, y * k, z], size: k, color: "#1f9a58" });
    else for (const [dx, y, r] of low ? [[0, 6, 2.7]] : [[0, 6.6, 2.4], [-1.5, 5.3, 1.8], [1.5, 5.2, 1.9]]) list.push({ shape: ball(), at: [x + dx * k, y * k, z], size: r * k, color: crown });
  });
  // The castle on its hill, left of the jail.
  { const [cx, , cz] = on(-13, 62), y = 7.4, tower = (dx: number, dz: number, r: number, h: number, roof: string) => { list.push({ shape: new CylinderGeometry(r, r * 1.06, h, low ? 8 : 14), at: [cx + dx, y + h / 2, cz + dz], color: "#ffe7c7" }, { shape: new ConeGeometry(r * 1.45, r * 2.7, low ? 8 : 14), at: [cx + dx, y + h + r * 1.35, cz + dz], color: roof }, { shape: new CylinderGeometry(0.42, 0.42, 0.3, 8), at: [cx + dx, y + h * 0.72, cz + dz + r], turn: [Math.PI / 2, 0, 0], color: "#5a4bd6", line: 0.5 }); };
    list.push({ shape: new BoxGeometry(11, 6, 4), at: [cx, y + 2.4, cz], color: "#ffd9ae" }, { shape: new CylinderGeometry(1.5, 1.5, 0.5, low ? 10 : 18), at: [cx, y + 2.1, cz + 2.1], turn: [Math.PI / 2, 0, 0], color: "#a5673a", line: 0.7 }, { shape: new BoxGeometry(3, 2.4, 0.5), at: [cx, y + 0.7, cz + 2.1], color: "#a5673a", line: 0.7 });
    tower(-5.6, 0.6, 1.7, 8.6, "#ff4f6d"); tower(5.6, 0.6, 1.7, 8.6, "#ff4f6d"); tower(0, -1, 2.1, 12.6, "#7a5cff"); if (!low) { tower(-2.9, 1.5, 1.05, 9, "#ffb01f"); tower(2.9, 1.5, 1.05, 9, "#ffb01f"); } }
  // Houses.
  for (const [deg, far, wall, roof] of [[26, 46, "#fff0b8", "#ff5a4a"], [-41, 45, "#cfe9ff", "#ff9a2e"], [66, 45, "#ffd4e4", "#4d7dff"], [-84, 46, "#e4ffd0", "#c052ff"]] as const) { const [x, , z] = on(deg, far), t = (-deg * Math.PI) / 180; list.push({ shape: new BoxGeometry(5, 3.6, 4), at: [x, 1.8, z], turn: [0, t, 0], color: wall }, { shape: new ConeGeometry(4.1, 2.8, 4, 1).rotateY(Math.PI / 4), at: [x, 5, z], turn: [0, t, 0], color: roof }); const f = (dx: number, dy: number, w: number, h: number, color: string) => list.push({ shape: new BoxGeometry(w, h, 0.2).translate(dx, dy, 2.05), at: [x, 0, z], turn: [0, t, 0], color, line: 0.6 }); f(-1, 1.1, 1.1, 2.2, "#a5673a"); f(1.1, 2, 1.2, 1.2, "#7ed3ff"); }
  // The rainbow behind the jail. It waits longest for its colours.
  ["#ff3b4e", "#ff9a1f", "#ffe02e", "#39c85a", "#2f9bff", "#8a55ff"].forEach((color, i) => list.push({ shape: new TorusGeometry(39 - i * 2.5, 1.25, low ? 4 : 6, low ? 26 : 52, Math.PI), at: [15, -3, -101], color, line: 0.8 }));
  // The sun with its rays.
  { const at: N3 = [44, 45, -92], face = (dx: number, dy: number, r: N3, color: string) => list.push({ shape: ball(8), at: [at[0] + dx, at[1] + dy, at[2] + 6.6], size: r, color, zone: BLACK }); list.push({ shape: ball(low ? 14 : 24), at, size: [9, 9, 6.5], color: "#ffd21f" }); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; list.push({ shape: new ConeGeometry(1.7, i % 2 ? 6.2 : 4.4, 5), at: [at[0] + Math.sin(a) * 13.4, at[1] + Math.cos(a) * 13.4, at[2]], turn: [0, 0, -a], color: i % 2 ? "#ff9a1f" : "#ffc21f" }); } face(-2.8, 1.6, [0.7, 1.2, 0.4], ""); face(2.8, 1.6, [0.7, 1.2, 0.4], ""); list.push({ shape: new TorusGeometry(3.4, 0.36, 5, 14, 2.2).rotateZ(Math.PI + 0.47), at: [at[0], at[1] - 0.4, at[2] + 6.4], color: "#000", zone: BLACK }); }
  // Clouds, and two balloons.
  for (const [deg, far, y, k] of [[-30, 88, 40, 1.5], [6, 96, 50, 1.35], [68, 86, 38, 1.4], [-70, 86, 36, 1.4], [112, 86, 40, 1.4], [-112, 88, 40, 1.4], [160, 88, 40, 1.5], [-158, 86, 36, 1.3]]) { const [x, , z] = on(deg, far), c = Math.cos((deg * Math.PI) / 180), s = Math.sin((deg * Math.PI) / 180); for (const [dx, dy, r] of [[-5, 0, 3], [-1.6, 1.5, 4], [2.6, 0.9, 3.5], [5.8, -0.3, 2.5]]) list.push({ shape: ball(low ? 9 : 14), at: [x + c * dx * k, y + dy * k, z + s * dx * k], size: [r * k, r * k * 0.86, r * k * 0.6], color: "#ffffff" }); }
  for (const [deg, far, y, one, two] of [[-54, 60, 22, "#ff4f6d", "#fff1d0"], [47, 64, 25, "#7a5cff", "#ffd21f"]] as const) { const [x, , z] = on(deg, far); for (let i = 0; i < 6; i++) list.push({ shape: new SphereGeometry(4.6, 3, low ? 6 : 10, (i / 6) * Math.PI * 2, Math.PI / 3), at: [x, y, z], size: [1, 1.14, 1], color: i % 2 ? one : two, line: i ? 0.5 : 1 }); list.push({ shape: new CylinderGeometry(1.0, 0.8, 1.5, 8), at: [x, y - 8.2, z], color: "#c98242" }); for (const s of [-1, 1]) list.push({ shape: new CylinderGeometry(0.07, 0.07, 3, 4), at: [x + s * 0.8, y - 6.1, z], zone: BLACK }); }
  void ALWAYS; return drawn(list);
}
