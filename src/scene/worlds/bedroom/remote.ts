/** What moves on the rug: the four arrows of the remote control, the truck, and the walls of rolled socks. */
import { InstancedBufferAttribute, InstancedMesh, Matrix4, Vector3, type BufferGeometry, type ShaderMaterial } from "three";
import type { GameState, WorldSpec } from "../../../contract.ts";
import { REMOTE, SOCKS, WAYS, type Way } from "../../../worlds/bedroom.ts";
import { Sewing, dye, type P2, type Style } from "../felt/shape.ts";
import { GLOW, KNIT, PLASTIC, STEEL } from "./stuff.ts";
import { INK, LEMON, LILAC, LIME, MILK, MINT, NAVY, ROSE, SKY, egg, of, on2, put } from "./things.ts";

const RISE = 0.2;
/** A fat arrow with round corners that points along -z, on a round button. The arrow glows in the dark. */
export function arrow(round = 1): BufferGeometry {
  const on = new Sewing(), n = Math.round(30 * round), r = REMOTE.r; on.place(put(0, 0, 0), false).lathe([[r, -0.25], [r, RISE * 0.55], [r * 0.95, RISE * 0.9], [r * 0.88, RISE], [0, RISE * 1.05]], n, of(PLASTIC, INK));
  const line: P2[] = [[0, -1.18], [0.98, -0.1], [0.44, -0.1], [0.44, 0.98], [-0.44, 0.98], [-0.44, -0.1], [-0.98, -0.1]], long = line.map((p, i) => Math.hypot(line[(i + 1) % 7][0] - p[0], line[(i + 1) % 7][1] - p[1])), all = long.reduce((a, b) => a + b, 0);
  const at = (u: number): P2 => { let d = ((u % 1) + 1) % 1 * all; for (let i = 0; i < 7; i++) { if (d <= long[i]) { const a = line[i], b = line[(i + 1) % 7], k = d / long[i]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; } d -= long[i]; } return line[0]; };
  // Round corners: the mean of the outline near each place.
  const soft = (u: number): P2 => { let x = 0, z = 0; for (let i = -3; i <= 3; i++) { const p = at(u + i * 0.006); x += p[0] / 7; z += p[1] / 7; } return [x * 1.02, z * 1.02]; }, light = of(GLOW, LIME, 1);
  on.surface(Math.round(56 * round), 3, (u, v) => { const [x, z] = soft(u), k = [1.04, 1, 0.9, 0][Math.round(v * 3)] ?? 0, y = [RISE, RISE + 0.09, RISE + 0.15, RISE + 0.17][Math.round(v * 3)] ?? RISE; return { p: [x * k, y, z * k + (1 - k) * 0.1], m: [0, 0] }; }, light, [0, -9, 0]);
  return on.done();
}
/** A small tipper truck, its nose along -z. */
export function truck(round: number): BufferGeometry {
  const on = new Sewing(), n = Math.round(14 * round), body = of(PLASTIC, SKY); on.place(put(0, 0.75, 0.1)).block(1.7, 0.5, 3.1, 0.12, of(PLASTIC, NAVY)).place(put(0, 1.4, -0.95)).block(1.66, 1.3, 1.05, 0.2, body).place(put(0, 1.58, -1.44, 0, -0.1)).block(1.3, 0.55, 0.12, 0.05, of(STEEL, [0.6, 0.75, 1])).place(put(0, 1.42, 0.65, 0, -0.06)).block(1.9, 0.95, 2.05, 0.12, of(PLASTIC, LEMON)).place(put(0, 1.98, 0.65, 0, -0.06)).block(1.6, 0.06, 1.7, 0.02, of(PLASTIC, dye("#8c7a3a")));
  for (const x of [-0.82, 0.82]) for (const z of [-0.95, 0.95]) on.place(put(x, 0.55, z, 0, 0, Math.PI / 2)).lathe([[0, -0.24], [0.5, -0.24], [0.56, -0.12], [0.56, 0.12], [0.5, 0.24], [0, 0.24]], n, of(PLASTIC, INK)).lathe([[0, -0.27], [0.24, -0.27], [0.24, 0.27], [0, 0.27]], 10, of(PLASTIC, MILK));
  on.place(put(0, 0, 0)); for (const s of [-1, 1]) egg(on, [s * 0.52, 0.95, -1.5], [0.17, 0.17, 0.1], of(GLOW, dye("#fff0c0"), 1.4), 9, 6);
  // The rod of the antenna, with a green light: he belongs to the remote control.
  on.tube([[0.6, 2, -0.7], [0.62, 3.1, -0.6]], 0.035, 4, of(STEEL, [1, 1, 1])); egg(on, [0.62, 3.2, -0.6], [0.13, 0.13, 0.13], of(GLOW, LIME, 1), 8, 6); return on.done();
}
/** One pair of rolled socks: a fat bundle with stripes, and the cuff turned over it. */
function rolled(on: Sewing, at: Matrix4, r: number, long: number, a: readonly number[], b: readonly number[], sides: number): void {
  const wool = (c: readonly number[]): Style => of(KNIT, c), line: P2[] = [[0, -long / 2], [r * 0.62, -long / 2 + 0.03], [r * 0.96, -long * 0.38], [r, -long * 0.24], [r, -long * 0.05], [r, long * 0.10]], cuff: P2[] = [[r * 0.98, long * 0.05], [r * 1.1, long * 0.09], [r * 1.1, long * 0.34], [r * 0.9, long * 0.47], [r * 0.45, long / 2], [r * 0.2, long * 0.42], [0, long * 0.4]], cloth = (t: number, run: number): P2 => [t * 26 * r, run * 5.2];
  on.place(at).lathe(line, sides, (i) => wool(i % 2 ? b : a), cloth).lathe(cuff, sides, wool(a), cloth);
}
/** A heap of them as long as the wall is, two high. Meters along z. */
export function wall(long: number, round: number): BufferGeometry {
  const on = new Sewing(), many = Math.round(long / 1.32), colors = [[ROSE, MILK], [SKY, NAVY], [LEMON, MILK], [LILAC, MINT], [MILK, ROSE], [MINT, NAVY]] as const, n = Math.max(8, Math.round(15 * round)); let k = 0;
  for (const [row, y] of [[0, 0.62], [1, 1.62]] as const) for (let i = 0; i < many - row; i++) { const z = (i - (many - row - 1) / 2) * 1.32, [a, b] = colors[(k * 5 + row) % 6]; k++; rolled(on, put(0.12 * Math.sin(k * 2.3), y, z, Math.sin(k * 1.7) * 0.3, 0.12 * Math.sin(k * 3.1), Math.PI / 2 * (k % 2 ? 1 : -1)), 0.66, 1.75, a, b, n); }
  return on.done();
}

const FALL = 0.42;
export function createMovers(spec: WorldSpec, material: ShaderMaterial, round: number): { meshes: InstancedMesh[]; frame(dt: number, state: GameState, time: number): void; dispose(): void } {
  const ways = Object.keys(WAYS) as Way[], light = (g: BufferGeometry, n: number) => { const a = new InstancedBufferAttribute(new Float32Array(n * 2), 2); g.setAttribute("aMove", a); return a; };
  const make = (name: string, g: BufferGeometry, n: number) => { const move = light(g, n), mesh = new InstancedMesh(g, material, n); mesh.name = name; mesh.frustumCulled = false; return { mesh, move }; };
  const pads = make("arrows", arrow(round), 4), car = make("truck", truck(round), 1), walls = [SOCKS.back.long, SOCKS.front.long].map((l, i) => make(`socks ${i}`, wall(l, round), 2)), down = ways.map(() => 0), lit = ways.map(() => 0), hop = spec.props.map(() => 0), m = new Matrix4(), one = new Vector3(), hidden = new Matrix4().makeScale(0, 0, 0); let roll = 0;
  const all = [pads, car, ...walls]; for (const a of all) for (let i = 0; i < a.mesh.count; i++) a.mesh.setMatrixAt(i, hidden);
  return {
    meshes: all.map((a) => a.mesh),
    frame(dt, state, time) {
      const hint = state.hintAt, boss = state.boss;
      ways.forEach((way, i) => {
        const at = spec.props.findIndex((p) => p.id === `pad-${way}`), p = spec.props[at], s = state.props[at], loose = boss?.parts?.[0], there = !loose || loose.act === "none" || loose.heading !== i, on = s.on > 0.5; down[i] += ((on ? 1 : 0) - down[i]) * (1 - Math.exp(-26 * dt));
        const called = !!state.hint && state.hint.endsWith(way) && !!hint && Math.hypot(hint[0] - p.pos[0], hint[2] - p.pos[2]) < 0.5, wants = on ? 2.1 : called ? 1.15 + 0.6 * Math.sin(time * 7) : boss && state.phase === "boss" ? 0.72 : 0.62; lit[i] += (wants - lit[i]) * (1 - Math.exp(-14 * dt));
        // A stolen arrow leaves an empty place. The thief holds it over his head like a tray, and on its way back it turns over and over.
        const turn = [0, Math.PI, Math.PI / 2, -Math.PI / 2][i]; if (there) m.makeRotationY(turn).setPosition(p.pos[0], -0.12 * down[i], p.pos[2]);
        else { const flies = loose!.act === "fly", k = flies ? Math.min(1, loose!.t / Math.max(0.01, loose!.dur)) : 0, size = flies ? 0.62 + 0.38 * k : 0.62, sway = flies ? 0 : 0.12 * Math.sin(time * 13); m.copy(put(loose!.pos[0], flies ? loose!.pos[1] + 1.9 * (1 - k) : 1.95 + 0.10 * Math.abs(Math.sin(time * 13)), loose!.pos[2], turn, (flies ? Math.PI * 4 * k : 0) + (flies ? 0 : 0.35) * Math.cos(turn), sway + (flies ? 0 : 0.35) * Math.sin(turn))); m.scale(one.setScalar(size)); lit[i] = 1.3 + 0.4 * Math.sin(time * 8); }
        pads.mesh.setMatrixAt(i, m); pads.move.setXY(i, lit[i], 0);
      });
      const t = state.idea?.parts[0], go = state.idea?.x.speed ?? 0; roll += go * dt; car.move.setXY(0, go > 1 ? 2 : 0.6, 0);
      // He nods when he starts, and he hums on the spot.
      car.mesh.setMatrixAt(0, t ? on2(put(t.pos[0], 0.03 * Math.abs(Math.sin(roll * 3)), t.pos[2], -t.heading), put(0, 0, 0, 0, 0.015 * Math.sin(roll * 5), 0.02 * Math.sin(roll * 3.4))) : hidden);
      // Socks fall from above, squash and settle. They leave by shrinking into the rug.
      ["socks-l", "socks-r", "socks-l2", "socks-r2"].forEach((id, i) => {
        const at = spec.props.findIndex((p) => p.id === id), on = state.props[at].on, p = spec.props[at], w = walls[i >> 1]; hop[at] = on > 0 ? hop[at] + dt : 0; const k = Math.min(1, hop[at] / FALL), after = Math.max(0, hop[at] - FALL), squash = Math.exp(-after * 7) * Math.sin(after * 21) * 0.24 * (k < 1 ? 0 : 1), high = (1 - k * k) * 7, size = on >= 1 || k < 1 ? 1 : on;
        w.mesh.setMatrixAt(i & 1, on > 0 ? m.makeScale((1 + squash * 0.5) * Math.max(0.01, size), (1 - squash) * Math.max(0.01, size), 1).setPosition(p.pos[0], high, p.pos[2]) : hidden); w.move.setXY(i & 1, 1, 0);
      });
      for (const a of all) { a.mesh.instanceMatrix.needsUpdate = true; a.move.needsUpdate = true; }
    },
    dispose() { for (const a of all) { a.mesh.geometry.dispose(); a.mesh.dispose(); } },
  };
}
